import React, { useState, useRef, useEffect } from 'react';
import Markdown from 'react-markdown';
import { Send, MapPin, Search, Loader2, ExternalLink, Compass } from 'lucide-react';
import { chatWithMaps, ChatMessage, MapGroundingChunk } from '../services/geminiService';
import { cn } from '../utils/cn';

export default function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: "Hi! I'm your GeoChat assistant. Ask me about restaurants, landmarks, or anything nearby! I can use real-time Google Maps data to help you.",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const getUserLocation = () => {
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setIsLocating(false);
      },
      (err) => {
        console.error("Location error:", err);
        setIsLocating(false);
      }
    );
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const response = await chatWithMaps(input, location || undefined);
    setMessages((prev) => [...prev, response]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-stone-50 text-stone-900 font-sans">
      {/* Header */}
      <header className="p-4 border-b border-stone-200 bg-white flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
            <Compass size={20} />
          </div>
          <h1 className="font-semibold text-lg tracking-tight">GeoChat</h1>
        </div>
        <button
          onClick={getUserLocation}
          disabled={isLocating}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all",
            location 
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
              : "bg-stone-100 text-stone-600 hover:bg-stone-200 border border-stone-200"
          )}
        >
          {isLocating ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} />}
          {location ? "Location Active" : "Share Location"}
        </button>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              "flex flex-col max-w-[85%]",
              msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
            )}
          >
            <div
              className={cn(
                "px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm",
                msg.role === 'user' 
                  ? "bg-emerald-600 text-white rounded-tr-none" 
                  : "bg-white border border-stone-200 text-stone-800 rounded-tl-none"
              )}
            >
              <div className="markdown-body prose prose-sm max-w-none">
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>

            {/* Grounding Chunks (Map Links) */}
            {msg.groundingChunks && msg.groundingChunks.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {msg.groundingChunks.map((chunk, j) => (
                  chunk.maps && (
                    <a
                      key={j}
                      href={chunk.maps.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1 bg-white border border-stone-200 rounded-full text-xs font-medium text-emerald-700 hover:bg-emerald-50 transition-colors shadow-sm"
                    >
                      <ExternalLink size={12} />
                      {chunk.maps.title || "View on Maps"}
                    </a>
                  )
                ))}
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-stone-400 text-sm animate-pulse">
            <Loader2 size={16} className="animate-spin" />
            <span>Searching real-time data...</span>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-stone-200">
        <div className="max-w-4xl mx-auto relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about a place or find something nearby..."
            className="w-full pl-4 pr-12 py-3 bg-stone-100 border-none rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all text-sm outline-none"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 disabled:hover:bg-emerald-600 transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-[10px] text-center mt-2 text-stone-400 uppercase tracking-widest font-semibold">
          Powered by Gemini & Google Maps
        </p>
      </div>
    </div>
  );
}
