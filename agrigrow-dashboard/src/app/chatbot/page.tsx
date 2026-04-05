"use client";

import { useState, useRef, useEffect } from "react";
import { sendChatMessage } from "@/lib/api";
import { Send, Bot, User, Loader2 } from "lucide-react";

interface ChatMessage {
  role: "user" | "bot";
  content: string;
}

export default function Chatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    role: "bot",
    content: "Hello! I am your AgriGrow AI Agronomist. How can I help you with your crops today?"
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (text: string) => {
    const prompt = text.trim();
    if (!prompt) return;

    // Add user message
    setMessages(prev => [...prev, { role: "user", content: prompt }]);
    setInput("");
    setLoading(true);

    const res = await sendChatMessage(prompt);
    
    // Add bot response Handle both reply or error 
    const reply = res.reply || res.error || "I'm sorry, I couldn't process that request.";
    
    setMessages(prev => [...prev, { role: "bot", content: reply }]);
    setLoading(false);
  };

  const SUGGESTIONS = [
    "What fertilizer should I use for rice?",
    "How do I identify early blight in tomatoes?",
    "Best crops for black cotton soil in Maharashtra?"
  ];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-6rem)] flex flex-col animate-fade-in relative z-10">
      <div className="mb-4">
        <h1 className="text-3xl font-bold text-white mb-1">AgriGrow AI Agronomist</h1>
        <p className="text-green-200/70">Powered by Google Gemini — specialized agricultural assistant</p>
      </div>

      <div className="flex-1 ag-card flex flex-col overflow-hidden mb-4 shadow-[0_0_40px_rgba(34,197,94,0.05)] border-green-900/60">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto" : ""}`}>
              {msg.role === "bot" && (
                <div className="w-8 h-8 rounded-full bg-green-900/60 border border-green-600 flex items-center justify-center shrink-0">
                  <span className="text-sm">🌾</span>
                </div>
              )}
              
              <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user" 
                  ? "bg-green-600 text-white rounded-br-sm" 
                  : "bg-black/60 border border-green-900/40 text-green-50 rounded-bl-sm"
              }`}>
                {msg.content}
              </div>

              {msg.role === "user" && (
                 <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center shrink-0">
                 <User className="w-4 h-4 text-white" />
               </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 max-w-[85%]">
               <div className="w-8 h-8 rounded-full bg-green-900/60 border border-green-600 flex items-center justify-center shrink-0">
                  <span className="text-sm">🌾</span>
                </div>
                <div className="bg-black/60 border border-green-900/40 p-4 rounded-2xl rounded-bl-sm flex items-center gap-1.5 h-12">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        {/* Chat Input Area */}
        <div className="p-4 bg-black/60 border-t border-green-900/40">
          {/* Chips */}
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(s)}
                  className="text-xs bg-green-900/30 text-green-300 hover:bg-green-800/50 hover:text-white px-3 py-1.5 rounded-full border border-green-700/50 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
            className="relative flex items-center"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about crops, pests, or farming..."
              className="w-full bg-black/80 border border-green-900/50 focus:border-green-500 rounded-xl py-4 pl-4 pr-16 text-white outline-none shadow-inner"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="absolute right-2 top-2 bottom-2 bg-green-600 hover:bg-green-500 disabled:bg-green-900/50 disabled:text-green-500/50 text-white rounded-lg px-4 flex items-center justify-center transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
