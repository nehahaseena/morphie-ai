import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, X, MessageSquare, Bot } from 'lucide-react';
import { useSessionStore } from '../../store/useSessionStore';
import { sendToMorphie } from '../../services/geminiService';
import { MorphieMascot } from './MorphieMascot';
import { cn } from '../../lib/utils';

export function MorphieChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatHistory = useSessionStore((state) => state.chatHistory);
  const addChatMessage = useSessionStore((state) => state.addChatMessage);
  const mutation = useSessionStore((state) => state.mutation);
  const selectedDrug = useSessionStore((state) => state.selectedDrug);
  const currentPage = useSessionStore((state) => state.currentPage);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setInput('');
    addChatMessage({ role: 'user', content: userMsg });
    setIsTyping(true);

    try {
      const response = await sendToMorphie(userMsg, {
        page: currentPage,
        mutation,
        drug: selectedDrug
      });
      addChatMessage({ role: 'assistant', content: response });
    } catch (error) {
      console.error(error);
      addChatMessage({ role: 'assistant', content: "My circuits are a bit fuzzy! Could you try again? 🐰" });
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-96 h-[500px] bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-2xl flex flex-col overflow-hidden glass"
          >
            {/* Header */}
            <div className="p-4 bg-[var(--accent)] text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Morphie</h3>
                  <p className="text-[10px] opacity-70">Bioinformatics Expert</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-1 rounded">
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatHistory.length === 0 && (
                <div className="text-center py-8">
                  <MorphieMascot />
                  <p className="text-sm text-[var(--text-muted)] mt-2">
                    "Welcome! I'm Morphie. Ready to decode some mutations?"
                  </p>
                </div>
              )}
              {chatHistory.map((msg, i) => (
                <div key={i} className={cn(
                  "flex transition-all",
                  msg.role === 'user' ? "justify-end" : "justify-start"
                )}>
                  <div className={cn(
                    "max-w-[80%] p-3 rounded-2xl text-sm",
                    msg.role === 'user' 
                      ? "bg-[var(--accent)] text-white rounded-tr-none" 
                      : "bg-white/5 border border-white/10 text-[var(--text-primary)] rounded-tl-none glass"
                  )}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 p-3 rounded-2xl rounded-tl-none glass animate-pulse">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-white/40" />
                      <div className="w-1.5 h-1.5 rounded-full bg-white/40" />
                      <div className="w-1.5 h-1.5 rounded-full bg-white/40" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/10 bg-black/20">
              <div className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask Morphie..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-4 pr-10 text-sm focus:border-[var(--accent)] outline-none"
                />
                <button 
                  onClick={handleSend}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--accent2)] hover:text-white transition-colors"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-95 relative"
      >
        <MessageSquare size={24} />
        {!isOpen && <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-[var(--bg-primary)] animate-bounce" />}
      </button>
    </div>
  );
}
