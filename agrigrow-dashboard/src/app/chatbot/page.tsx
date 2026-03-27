"use client";

import { useState, useRef, useEffect } from "react";
import { chat, type ChatResult } from "@/lib/api";
import {
  MessageSquare,
  Send,
  Loader2,
  Leaf,
  User,
  WifiOff,
  Sparkles,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  isFallback?: boolean;
  agentName?: string;
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm the **AgriGrow Intelligence Assistant** 🌾\n\nI can help you with questions about crop management, soil health, pest control, disease diagnosis, fertilizers, and more.\n\nHow can I assist you today?",
      isFallback: false,
      agentName: "AgriGrow Intelligence",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const handleSend = async () => {
    const prompt = input.trim();
    if (!prompt || loading) return;

    const userMsg: Message = { role: "user", content: prompt };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res: ChatResult = await chat(prompt);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.response,
          isFallback: res.is_fallback,
          agentName: res.agent_name,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm sorry, I encountered an error processing your request. Please try again.",
          isFallback: true,
          agentName: "AgriGrow Intelligence",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatContent = (text: string) => {
    // Simple markdown-like formatting
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br/>")
      .replace(/• /g, "• ");
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-4rem)] flex flex-col ag-animate-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 flex-shrink-0">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center">
          <MessageSquare className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-ag-text">AI Assistant</h1>
          <p className="text-sm text-ag-text-muted">
            Powered by Google Gemini with offline fallback
          </p>
        </div>
      </div>

      {/* Chat Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 pr-2 min-h-0"
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ag-animate-in ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--ag-gradient-start)] to-[var(--ag-gradient-end)] flex items-center justify-center flex-shrink-0 mt-1">
                <Leaf className="w-4 h-4 text-white" />
              </div>
            )}

            <div
              className={`max-w-[75%] px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "ag-chat-user"
                  : "ag-chat-bot"
              }`}
            >
              {msg.role === "assistant" && !msg.isFallback && msg.agentName && (
                <div className="flex items-center gap-1.5 mb-2 text-xs text-ag-primary font-medium">
                  <Sparkles className="w-3 h-3" />
                  {msg.agentName}
                </div>
              )}
              <div
                dangerouslySetInnerHTML={{
                  __html: formatContent(msg.content),
                }}
              />
            </div>

            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-lg bg-ag-border flex items-center justify-center flex-shrink-0 mt-1">
                <User className="w-4 h-4 text-ag-text-muted" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 items-start">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--ag-gradient-start)] to-[var(--ag-gradient-end)] flex items-center justify-center flex-shrink-0">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <div className="ag-chat-bot px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-ag-text-muted">
                <Loader2 className="w-4 h-4 ag-spin" />
                Thinking…
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="flex-shrink-0 pt-4">
        <div className="ag-card p-3 flex items-end gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything about agriculture…"
            rows={1}
            className="flex-1 bg-transparent border-none outline-none resize-none text-sm text-ag-text placeholder:text-ag-text-muted/50 max-h-32"
            style={{ minHeight: "40px" }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="ag-btn-primary !p-3 !rounded-xl flex-shrink-0 disabled:opacity-30"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-ag-text-muted text-center mt-2">
          Press Enter to send • Shift+Enter for new line • Agriculture queries
          only
        </p>
      </div>
    </div>
  );
}
