'use client';
import { useState, useRef, useEffect } from 'react';
import { v4 as randomUUID } from 'uuid';
import { Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message { id: string; role: 'user' | 'assistant'; content: string; timestamp: Date; }

const SUGGESTIONS = [
  "How do I register to vote?",
  "Am I eligible to vote?",
  "What ID do I need at the polling booth?",
  "What happens at a polling station?",
  "Can I vote by post?",
  "How are votes counted?",
];

export function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'assistant', content: "Hello! I'm your election guide. Ask me anything about voter registration, polling procedures, how results are counted, or what your rights are as a voter.", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionToken] = useState(() => randomUUID());
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function sendMessage(text = input) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setInput('');

    const userMsg: Message = { id: randomUUID(), role: 'user', content: trimmed, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, sessionToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'The AI service did not return a response.');
      }
      const content = data.reply || 'The AI service returned an empty response.';
      setMessages(prev => [...prev, { id: randomUUID(), role: 'assistant', content, timestamp: new Date() }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: randomUUID(),
        role: 'assistant',
        content: error instanceof Error ? error.message : 'The AI service did not return a response.',
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex h-[600px] max-h-[80vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl glass-panel shadow-2xl border-white/20">
      <div className="flex-1 space-y-6 overflow-y-auto p-4 md:p-6 hide-scrollbar relative">
        <AnimatePresence initial={false}>
          {messages.map((m, index) => (
            <motion.div 
              key={m.id} 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] break-words px-5 py-3.5 text-sm md:text-base leading-relaxed md:max-w-[75%] shadow-lg ${
                m.role === 'user' 
                  ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-2xl rounded-br-sm' 
                  : 'glass-card border-white/20 text-white rounded-2xl rounded-bl-sm backdrop-blur-xl'
              }`}>
                {m.role === 'assistant' && (
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-300 mb-1.5 uppercase tracking-wider">
                    <Sparkles size={12} /> Election Guide
                  </div>
                )}
                {m.content}
              </div>
            </motion.div>
          ))}
          {loading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="glass-card rounded-2xl rounded-bl-sm px-5 py-4 max-w-[75%] border-white/20">
                <div className="flex space-x-2">
                  {[0,1,2].map(i => (
                    <motion.div 
                      key={i} 
                      className="w-2.5 h-2.5 bg-purple-400 rounded-full"
                      animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      <div className="bg-black/10 backdrop-blur-md border-t border-white/10 p-2">
        <div className="hide-scrollbar flex gap-2 overflow-x-auto whitespace-nowrap px-2 pb-2">
          {SUGGESTIONS.map(s => (
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              key={s} 
              onClick={() => sendMessage(s)} 
              className="shrink-0 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-purple-200 hover:bg-purple-600/30 hover:border-purple-400/50 hover:text-white transition-colors"
            >
              {s}
            </motion.button>
          ))}
        </div>

        <div className="flex items-center gap-2 p-2 md:gap-3">
          <input
            value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Ask about elections..." disabled={loading}
            className="glass-input min-w-0 flex-1 rounded-xl px-4 py-3.5 text-sm shadow-inner"
          />
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => sendMessage()} disabled={loading || !input.trim()}
            className="glass-button inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl disabled:opacity-40 md:w-auto md:px-6 md:font-medium"
          >
            <Send size={18} className="md:mr-2" />
            <span className="hidden md:inline font-semibold">Send</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
