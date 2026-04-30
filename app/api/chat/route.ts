import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@auth0/nextjs-auth0';
import { connectDB } from '@/lib/mongodb';
import { askGemini, type ChatMessage } from '@/lib/gemini';
import { sanitizeInput } from '@/lib/sanitize';
import { chatRequestSchema } from '@/lib/validators';
import User from '@/models/User';
import Session from '@/models/Session';
import Message from '@/models/Message';
import { randomUUID } from 'crypto';

// Topics that must NOT be answered (political opinion guard)
const BLOCKED_PATTERNS = [
  /who should i vote for/i,
  /which party is better/i,
  /is [a-z]+ a good (president|leader|pm|candidate)/i,
  /vote for (bjp|congress|aap|inc|bsp)/i,
];

function isBlockedQuery(query: string): boolean {
  return BLOCKED_PATTERNS.some(p => p.test(query));
}

function hasAuthConfig() {
  return Boolean(process.env.AUTH0_ISSUER_BASE_URL) &&
    !process.env.AUTH0_ISSUER_BASE_URL?.includes('your-tenant') &&
    Boolean(process.env.AUTH0_CLIENT_ID) &&
    process.env.AUTH0_CLIENT_ID !== 'your_client_id' &&
    Boolean(process.env.AUTH0_CLIENT_SECRET) &&
    process.env.AUTH0_CLIENT_SECRET !== 'your_client_secret' &&
    Boolean(process.env.AUTH0_SECRET) &&
    process.env.AUTH0_SECRET !== 'your_auth0_secret' &&
    Boolean(process.env.AUTH0_BASE_URL);
}

function hasMongoConfig() {
  return Boolean(process.env.MONGODB_URI);
}

async function createStatelessReply(message: string, language: string, sessionToken?: string) {
  const { text, tokensUsed } = await askGemini([{ role: 'user', content: message }], language);
  return NextResponse.json({ reply: text, sessionToken: sessionToken || randomUUID(), tokensUsed });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request', details: parsed.error.flatten() }, { status: 400 });
    }

    const { message, sessionToken, language = 'en' } = parsed.data;

    // Sanitize input
    const cleanMessage = sanitizeInput(message);
    if (!cleanMessage) {
      return NextResponse.json({ error: 'Message cannot be empty after sanitization' }, { status: 400 });
    }

    // Block political opinion queries
    if (isBlockedQuery(cleanMessage)) {
      return NextResponse.json({
        reply: "I'm here to explain how elections work, not to share political views. Ask me about registration, voting procedures, or how results are counted!",
        flagged: true,
      });
    }

    if (!hasAuthConfig() || !hasMongoConfig()) {
      return createStatelessReply(cleanMessage, language, sessionToken);
    }

    const authSession = await getSession().catch(error => {
      console.warn('[AUTH0 SESSION ERROR] Falling back to stateless chat.', error);
      return null;
    });
    if (!authSession?.user) {
      return createStatelessReply(cleanMessage, language, sessionToken);
    }

    try {
      await connectDB();
    } catch (error) {
      console.warn('[MONGODB ERROR] Falling back to stateless chat.', error);
      return createStatelessReply(cleanMessage, language, sessionToken);
    }

    // Get or create user in MongoDB
    let user = await User.findOne({ auth0Id: authSession.user.sub });
    if (!user) {
      user = await User.create({
        auth0Id: authSession.user.sub,
        email: authSession.user.email,
        name: authSession.user.name,
      });
    }

    // Get or create session
    const effectiveSessionToken = sessionToken || randomUUID();
    let session = await Session.findOne({ sessionToken: effectiveSessionToken, userId: user._id });
    if (!session) {
      session = await Session.create({
        userId: user._id,
        sessionToken: effectiveSessionToken,
        language,
      });
    }

    // Load last 10 messages for context
    const history = await Message.find({ sessionId: session._id })
      .sort({ createdAt: -1 }).limit(10).lean();
    
    const contextMessages: ChatMessage[] = history.reverse().map(m => ({
      role: m.role,
      content: m.content,
    }));

    // Call Gemini
    const { text, tokensUsed } = await askGemini([...contextMessages, { role: 'user', content: cleanMessage }], language);

    // Persist both messages
    await Message.insertMany([
      { sessionId: session._id, userId: user._id, role: 'user', content: cleanMessage, language },
      { sessionId: session._id, userId: user._id, role: 'assistant', content: text, tokensUsed, language },
    ]);

    // Update counters
    await Promise.all([
      Session.findByIdAndUpdate(session._id, { $inc: { messageCount: 2 } }),
      User.findByIdAndUpdate(user._id, { $inc: { totalQueries: 1 }, lastActiveAt: new Date() }),
    ]);

    return NextResponse.json({ reply: text, sessionToken: session.sessionToken });

  } catch (error) {
    console.error('[CHAT API ERROR]', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
