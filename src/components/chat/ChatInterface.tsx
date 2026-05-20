"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ChatMessage from "./ChatMessage";
import { useApp } from "@/context/AppContext";

export default function ChatInterface() {
  const { state, addMessage, generateAiResponse } = useApp();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages, state.isAiResponding]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || state.isAiResponding) return;

    addMessage("user", trimmed);
    setInput("");
    await generateAiResponse(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto w-full px-4">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto py-6 space-y-2 scroll-smooth">
        <AnimatePresence>
          {state.messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
        </AnimatePresence>

        {/* AI typing indicator */}
        {state.isAiResponding && (
          <motion.div
            className="flex justify-start mb-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="glass-card rounded-2xl rounded-bl-md px-5 py-3">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full"
                    style={{ background: "var(--color-pearl-400)" }}
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: i * 0.15,
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <motion.div
        className="glass-card-heavy p-2 mb-4 flex items-center gap-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="想说点什么？..."
          className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-sm md:text-base placeholder:opacity-40"
          style={{ color: "var(--pearl-text)" }}
          disabled={state.isAiResponding}
        />
        <motion.button
          className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
          style={{
            background:
              "linear-gradient(135deg, var(--color-pearl-400), var(--color-pearl-500))",
            boxShadow: "0 2px 12px rgba(92,126,232,0.3)",
          }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.93 }}
          onClick={handleSend}
          disabled={!input.trim() || state.isAiResponding}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 2L11 13" />
            <path d="M22 2L15 22L11 13L2 9L22 2Z" />
          </svg>
        </motion.button>
      </motion.div>
    </div>
  );
}
