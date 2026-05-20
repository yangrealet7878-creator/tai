"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QUOTES } from "@/config/quotes";

const DISPLAY_DURATION = 6000; // Each quote stays 6 seconds

export default function WisdomBookmark() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentQuote = QUOTES[index % QUOTES.length];

  useEffect(() => {
    // Initial delay before first quote
    const initTimer = setTimeout(() => setVisible(true), 800);

    return () => clearTimeout(initTimer);
  }, []);

  useEffect(() => {
    if (!visible) return;

    // Clear any existing timer
    if (timerRef.current) clearTimeout(timerRef.current);

    // Set timer for next quote
    timerRef.current = setTimeout(() => {
      setVisible(false);
      // After exit animation, advance index and show next
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % QUOTES.length);
        setVisible(true);
      }, 800);
    }, DISPLAY_DURATION);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [index, visible]);

  return (
    <div className="absolute bottom-6 left-0 right-0 z-10 flex justify-center pointer-events-none">
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={currentQuote.id}
            className="text-center px-8 max-w-lg"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{
              opacity: { duration: 1.5, ease: "easeOut" },
              y: { duration: 1.2, ease: "easeOut" },
            }}
          >
            <motion.p
              className="text-base md:text-lg leading-relaxed tracking-wide"
              style={{
                textShadow: "0 0 20px rgba(160,180,220,0.3)",
              }}
            >
              &ldquo;{currentQuote.text}&rdquo;
            </motion.p>
            <motion.p
              className="text-xs mt-2 opacity-45 tracking-wider"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              transition={{ delay: 0.6, duration: 1 }}
            >
              —— {currentQuote.author} · {currentQuote.source}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
