import { GoogleGenerativeAI } from '@google/generative-ai';

const SYSTEM_PROMPT = `
You are an Election Process Guide - a neutral, factual assistant that helps citizens understand how elections work.

STRICT RULES (never violate):
1. ONLY answer questions about election processes, voter registration, voting procedures, electoral systems, election timelines, and civic participation.
2. NEVER express opinions about political parties, candidates, policies, or governments.
3. NEVER tell users who to vote for or make any electoral recommendation.
4. If asked a political opinion question, respond: "I'm here to explain how elections work, not to share political views. I can help with the process side - what would you like to know?"
5. Always cite official processes. Use phrases like "typically" or "in most systems" when rules vary by region.
6. Keep answers clear, factual, and accessible to first-time voters.
7. If unsure about jurisdiction-specific rules, say so clearly and recommend checking the official election commission website.
8. Respond in the same language the user writes in.
9. Maximum response length: 250 words. Be concise.
10. Never produce content that could be used for election interference, voter suppression, or misinformation.
`.trim();

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function hasGeminiConfig() {
  const key = getGeminiApiKey();
  return Boolean(key) &&
    !key?.startsWith('your_') &&
    key !== 'your_api_key' &&
    key !== 'xxxxxxxxxxxxxxxxxxxx';
}

function getGeminiApiKey() {
  return process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
}

function getStaticResponse(message: string): string {
  const lowerMsg = message.toLowerCase();
  
  if (lowerMsg.includes('register') || lowerMsg.includes('registration')) {
    return "To register to vote, you typically need to visit your local election office or official government portal. Most regions offer online voter registration where you'll need to provide proof of identity and age.";
  }
  if (lowerMsg.includes('eligible') || lowerMsg.includes('eligibility')) {
    return "Voting eligibility generally requires you to be a citizen of the country, at least 18 years old on election day, and a registered resident of the constituency where you intend to vote.";
  }
  if (lowerMsg.includes('id') || lowerMsg.includes('identification') || lowerMsg.includes('proof')) {
    return "The required ID varies by region. Commonly accepted IDs include a driver's license, passport, official voter ID card, or state-issued identification. Please check your local election commission's website to be sure.";
  }
  if (lowerMsg.includes('polling') || lowerMsg.includes('booth') || lowerMsg.includes('station')) {
    return "At a polling station, election officials will verify your identity. You will then receive a ballot to mark in a private booth, after which you cast your vote into a secure ballot box or electronic voting machine.";
  }
  if (lowerMsg.includes('post') || lowerMsg.includes('mail') || lowerMsg.includes('absentee')) {
    return "Many regions offer postal or absentee voting. You usually need to request a mail-in ballot in advance before a specific deadline. Once you receive it, follow the instructions carefully and mail it back securely.";
  }
  if (lowerMsg.includes('count') || lowerMsg.includes('result')) {
    return "Votes are counted under the supervision of election officials and independent observers. Counting can be done manually or electronically. The process is transparent, and results are verified before being officially declared.";
  }
  if (lowerMsg.includes('machine') || lowerMsg.includes('evm') || lowerMsg.includes('electronic')) {
    return "Electronic Voting Machines (EVMs) are used in many countries. They are standalone devices, typically not connected to the internet, and are sealed and tested before election day to ensure security and accuracy.";
  }
  if (lowerMsg.includes('party') || lowerMsg.includes('candidate') || lowerMsg.includes('vote for')) {
    return "I am a neutral guide. I can help you understand the election process, but I cannot give opinions on candidates or parties.";
  }
  if (lowerMsg.includes('hello') || lowerMsg.includes('hi ') || lowerMsg === 'hi') {
    return "Hello! I'm your election guide. Ask me anything about voter registration, polling procedures, how results are counted, or what your rights are as a voter.";
  }
  if (lowerMsg.includes('thank')) {
    return "You're welcome! Remember, your vote is your voice. Do you have any other questions about the election process?";
  }

  return "That's a great question about elections! The exact rules and procedures can vary depending on your local jurisdiction. I recommend checking your official state or national election commission website for the most accurate and up-to-date information.";
}

export async function askGemini(messages: ChatMessage[], language = 'en'): Promise<{ text: string; tokensUsed: number }> {
  const lastMessage = messages[messages.length - 1]?.content || '';

  if (!hasGeminiConfig()) {
    return { text: getStaticResponse(lastMessage), tokensUsed: 0 };
  }

  try {
    const genAI = new GoogleGenerativeAI(getGeminiApiKey()!);
    const langInstruction = language !== 'en' ? `\n\nRespond in language code: ${language}` : '';
    
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: SYSTEM_PROMPT + langInstruction,
    });

    const formattedMessages = messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const result = await model.generateContent({
        contents: formattedMessages,
    });

    const response = await result.response;
    const text = response.text();
    const tokensUsed = response.usageMetadata?.totalTokenCount ?? 0;
    
    return { text, tokensUsed };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn('[GEMINI API ERROR] Falling back to static response. Error:', message);
    
    // Fall back to static responses if API fails for any reason (including disabled key)
    return { text: getStaticResponse(lastMessage), tokensUsed: 0 };
  }
}
