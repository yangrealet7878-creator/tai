"use client";

import { motion } from "framer-motion";
import type { Message } from "@/types";

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div
        className={`max-w-[80%] md:max-w-[65%] px-5 py-3 whitespace-pre-wrap ${
          isUser
            ? "glass-card rounded-2xl rounded-br-md"
            : "glass-card-heavy rounded-2xl rounded-bl-md"
        }`}
        style={
          isUser
            ? {
                background:
                  "linear-gradient(135deg, rgba(140,170,220,0.25), rgba(180,160,220,0.2))",
              }
            : {}
        }
      >
        {!isUser && (
          <div className="text-xs font-bold mb-1 opacity-60" style={{ fontSize: "0.85rem" }}>
            ✦ Tai
          </div>
        )}
        <p className="text-sm md:text-base leading-relaxed">
          {message.content}
        </p>
      </div>
    </motion.div>
  );
}
