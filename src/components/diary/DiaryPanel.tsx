"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/context/AppContext";

const MOODS = [
  { emoji: "💭", label: "思考" },
  { emoji: "😊", label: "开心" },
  { emoji: "💡", label: "感悟" },
  { emoji: "🌙", label: "随笔" },
];

function formatTime(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60000) return "刚刚";
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
  return `${Math.floor(diff / 86400000)} 天前`;
}

export default function DiaryPanel() {
  const { state, addDiaryEntry, deleteDiaryEntry, setNickname } = useApp();
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("感悟");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingNickname, setEditingNickname] = useState(false);
  const [nicknameInput, setNicknameInput] = useState(state.userNickname || "");

  const handleSubmit = async () => {
    const trimmed = content.trim();
    if (!trimmed || isSubmitting) return;
    setIsSubmitting(true);
    setContent("");
    await addDiaryEntry(trimmed, mood);
    setIsSubmitting(false);
  };

  return (
    <div
      className="flex flex-col h-full w-full overflow-hidden rounded-[28px]"
      style={{
        background: "rgba(255,255,255,0.1)",
        backdropFilter: "blur(28px)",
        WebkitBackdropFilter: "blur(28px)",
        border: "1px solid rgba(255,255,255,0.18)",
        boxShadow: "0 8px 40px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.12)",
      }}
    >
      {/* Header */}
      <div
        className="flex-shrink-0 px-6 py-5 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.15)" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <motion.h2
            className="font-bold text-xl tracking-wider flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, #e8cf8b, #c4b0e8, #7b9ff0)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            ✦ {state.userNickname ? `${state.userNickname}的日记` : "我的日记"}
          </motion.h2>
          {editingNickname ? (
            <div className="flex items-center gap-1">
              <input
                className="bg-white/10 rounded-lg px-2 py-0.5 text-xs outline-none text-white/90 min-w-0 w-24"
                style={{ border: "1px solid rgba(255,255,255,0.2)" }}
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setNickname(nicknameInput.trim());
                    setEditingNickname(false);
                  }
                  if (e.key === "Escape") {
                    setNicknameInput(state.userNickname || "");
                    setEditingNickname(false);
                  }
                }}
                placeholder="你的昵称"
                maxLength={12}
                autoFocus
              />
              <button
                className="text-xs text-white/50 hover:text-white/80 cursor-pointer"
                onClick={() => {
                  setNickname(nicknameInput.trim());
                  setEditingNickname(false);
                }}
              >
                ✓
              </button>
            </div>
          ) : (
            <button
              className="text-xs text-white/30 hover:text-white/60 cursor-pointer flex-shrink-0 transition-colors"
              onClick={() => {
                setNicknameInput(state.userNickname || "");
                setEditingNickname(true);
              }}
              title="修改昵称"
            >
              ✎
            </button>
          )}
        </div>
        <span
          className="text-sm tracking-wider flex-shrink-0"
          style={{ color: "rgba(255,255,255,0.55)" }}
        >
          {state.diaryEntries.length} 篇星光
        </span>
      </div>

      {/* New entry form */}
      <div
        className="flex-shrink-0 px-5 py-4"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.12)" }}
      >
        {/* Mood selector */}
        <div className="flex gap-2 mb-4">
          {MOODS.map((m) => (
            <motion.button
              key={m.label}
              className="px-4 py-2 rounded-full text-sm cursor-pointer tracking-wide"
              style={
                mood === m.label
                  ? {
                      background: "rgba(232,207,139,0.3)",
                      border: "1px solid rgba(232,207,139,0.5)",
                      color: "#f5e0a0",
                    }
                  : {
                      background: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.14)",
                      color: "rgba(255,255,255,0.7)",
                    }
              }
              onClick={() => setMood(m.label)}
              whileTap={{ scale: 0.95 }}
            >
              {m.emoji} {m.label}
            </motion.button>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          className="w-full rounded-2xl px-5 py-4 text-sm outline-none focus:border-pearl-400/50 resize-none h-[88px] font-serif leading-relaxed transition-colors"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.14)",
            color: "rgba(255,255,255,0.95)",
          }}
          placeholder="今天想记下什么？..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />

        {/* Submit button */}
        <motion.button
          className="w-full mt-3 py-3 rounded-2xl text-sm font-semibold tracking-wider cursor-pointer disabled:opacity-25 text-white"
          style={{
            background: "linear-gradient(135deg, rgba(232,207,139,0.5), rgba(196,176,232,0.5))",
            boxShadow: "0 2px 18px rgba(180,160,200,0.25)",
          }}
          onClick={handleSubmit}
          disabled={!content.trim() || isSubmitting}
          whileHover={content.trim() && !isSubmitting ? { scale: 1.02 } : {}}
          whileTap={content.trim() && !isSubmitting ? { scale: 0.97 } : {}}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                ✦
              </motion.span>
              Tai在读...
            </span>
          ) : (
            "写下来"
          )}
        </motion.button>
      </div>

      {/* Diary entries list */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <AnimatePresence>
          {state.diaryEntries.length === 0 ? (
            <motion.div
              className="flex flex-col items-center justify-center h-full gap-4"
              style={{ color: "rgba(255,255,255,0.4)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.span
                className="text-5xl"
                animate={{ y: [0, -8, 0], rotate: [0, 3, -3, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                📖
              </motion.span>
              <span className="text-base font-serif" style={{ color: "rgba(255,255,255,0.5)" }}>还没有写下任何星光</span>
              <span className="text-xs font-serif" style={{ color: "rgba(255,255,255,0.35)" }}>
                写下第一行，Tai会在这里回应你 ✨
              </span>
            </motion.div>
          ) : (
            state.diaryEntries.map((entry) => (
              <motion.div
                key={entry.id}
                className="rounded-[22px] overflow-hidden"
                style={{
                  background: "rgba(255,255,255,0.1)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  boxShadow: "0 3px 20px rgba(0,0,0,0.06)",
                }}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, x: -24 }}
                transition={{ type: "spring", stiffness: 280, damping: 24 }}
                layout
              >
                {/* Quote header */}
                <div
                  className="px-5 py-4"
                  style={{
                    background: "rgba(232,207,139,0.1)",
                    borderBottom: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  <p
                    className="text-sm leading-relaxed italic mb-1.5 font-serif"
                    style={{ color: "rgba(255,255,255,0.78)" }}
                  >
                    &ldquo;{entry.quote.text}&rdquo;
                  </p>
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
                    —— {entry.quote.source}
                  </p>
                </div>

                {/* Entry content */}
                <div className="px-5 py-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-base">
                        {MOODS.find((m) => m.label === entry.mood)?.emoji}
                      </span>
                      <span
                        className="text-sm font-medium tracking-wide"
                        style={{ color: "rgba(255,255,255,0.7)" }}
                      >
                        {entry.mood}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-serif" style={{ color: "rgba(255,255,255,0.5)" }}>
                        {formatTime(entry.timestamp)}
                      </span>
                      <motion.button
                        className="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer text-xs"
                        style={{
                          background: "rgba(255,255,255,0.08)",
                          color: "rgba(255,255,255,0.5)",
                        }}
                        onClick={() => deleteDiaryEntry(entry.id)}
                        whileHover={{
                          background: "rgba(255,80,80,0.25)",
                          color: "rgba(255,255,255,0.9)",
                        }}
                        whileTap={{ scale: 0.85 }}
                      >
                        ✕
                      </motion.button>
                    </div>
                  </div>
                  <p
                    className="text-[15px] leading-relaxed font-serif whitespace-pre-wrap"
                    style={{ color: "rgba(255,255,255,0.95)" }}
                  >
                    {entry.content}
                  </p>
                </div>

                {/* AI response */}
                <AnimatePresence>
                  {entry.aiResponse && (
                    <motion.div
                      className="px-5 py-4"
                      style={{
                        background: "rgba(123,159,240,0.1)",
                        borderTop: "1px solid rgba(255,255,255,0.08)",
                      }}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-lg flex-shrink-0 mt-0.5">✨</span>
                        <p
                          className="text-sm leading-relaxed font-serif"
                          style={{ color: "rgba(255,255,255,0.8)" }}
                        >
                          {entry.aiResponse}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
