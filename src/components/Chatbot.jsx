import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Trash2, Bot, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const CHAT_CACHE_KEY = 'dashboard_chat_history';

const Chatbot = ({ dashboardData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    const cached = localStorage.getItem(CHAT_CACHE_KEY);
    return cached ? JSON.parse(cached) : [{ 
      role: 'assistant', 
      content: "Hello! I am your Mission Control AI. I can answer questions about the ISS and today's news headlines. How can I help you?",
      timestamp: new Date().toISOString()
    }];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
    localStorage.setItem(CHAT_CACHE_KEY, JSON.stringify(messages.slice(-30)));
  }, [messages]);

  const generateResponse = async (userMessage) => {
    const apiToken = import.meta.env.VITE_AI_TOKEN;
    if (!apiToken) {
      return "Error: AI Token is missing. Please provide VITE_AI_TOKEN in .env.";
    }

    // Construct Context from dashboardData
    const systemPrompt = `DASHBOARD DATA:
    - ISS: Lat ${dashboardData.iss?.position?.lat}, Lng ${dashboardData.iss?.position?.lng}, Speed ${dashboardData.iss?.speed} km/h, Near ${dashboardData.iss?.place}
    - News: ${dashboardData.news?.map(a => a.title).slice(0, 5).join(' | ')}
    RULES: Answer ONLY based on this data. Be brief.`;

    try {
      // Using the OpenAI-compatible Chat Completions API on Hugging Face (Corrected format)
      const response = await axios.post(
        "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2/v1/chat/completions",
        {
          model: "mistralai/Mistral-7B-Instruct-v0.2",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage }
          ],
          max_tokens: 250,
          temperature: 0.7
        },
        { 
          headers: { 
            Authorization: `Bearer ${apiToken.trim()}`,
            'Content-Type': 'application/json'
          } 
        }
      );

      return response.data.choices[0].message.content.trim();
    } catch (error) {
      console.error("HF API Error:", error);
      const serverError = error.response?.data?.error || error.message;
      
      if (serverError.toString().toLowerCase().includes('currently loading')) {
        return `Mission Control AI is warming up (ETA: ${Math.round(error.response.data.estimated_time || 20)}s). Please try your question again in a minute!`;
      }
      
      return `Mission Control Error: ${serverError}. Please verify your HF Token and model availability.`;
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const aiResponse = await generateResponse(input);
    setMessages(prev => [...prev, { 
      role: 'assistant', 
      content: aiResponse,
      timestamp: new Date().toISOString()
    }]);
    setLoading(false);
  };

  const clearChat = () => {
    const initialMsg = { 
      role: 'assistant', 
      content: "Chat cleared. How can I assist you further?",
      timestamp: new Date().toISOString()
    };
    setMessages([initialMsg]);
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-[1000]"
      >
        <MessageSquare size={28} />
      </button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-24 right-6 w-[90vw] md:w-[400px] h-[600px] glass rounded-3xl shadow-2xl flex flex-col overflow-hidden z-[1000] border border-blue-500/20"
          >
            {/* Header */}
            <div className="p-4 bg-blue-600 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Mission Control AI</h3>
                  <p className="text-[10px] text-blue-100 uppercase">Live Dashboard Data</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={clearChat} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors" title="Clear Chat">
                  <Trash2 size={16} />
                </button>
                <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-100 dark:border-slate-700 shadow-sm'
                    }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-700 shadow-sm">
                    <Loader2 className="animate-spin text-blue-600" size={18} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 bg-white/50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700">
              <div className="relative">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about ISS or News..."
                  className="w-full pl-4 pr-12 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                />
                <button 
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:bg-slate-400"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
