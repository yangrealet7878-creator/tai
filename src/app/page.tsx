"use client";

import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { AppProvider, useApp } from "@/context/AppContext";
import PixelIntro from "@/components/intro/PixelIntro";
import BrandHeader from "@/components/layout/BrandHeader";
import ChatInterface from "@/components/chat/ChatInterface";
import WisdomBookmark from "@/components/globe/WisdomBookmark";
import DiaryPanel from "@/components/diary/DiaryPanel";

const GlobeView = dynamic(() => import("@/components/globe/GlobeView"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-full animate-bounce"
            style={{
              background: "var(--color-pearl-400)",
              animationDelay: `${i * 0.15}s`,
            }}
          />
        ))}
      </div>
    </div>
  ),
});

function MainApp() {
  const { state, dispatch } = useApp();

  return (
    <main className="relative flex flex-col h-screen w-full overflow-hidden">
      <AnimatePresence>
        {state.showIntro && (
          <PixelIntro onComplete={() => dispatch({ type: "DISMISS_INTRO" })} />
        )}
      </AnimatePresence>

      <motion.div
        className="flex flex-col h-full w-full relative"
        initial={state.showIntro ? { opacity: 0 } : { opacity: 1 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        style={{
          background: state.currentView === "chat"
            ? "url('https://img.heliar.top/file/1779175822557_Screenshot_20260519_152901.jpg') center/cover no-repeat fixed"
            : "url('https://img.heliar.top/file/1779175828612_Screenshot_20260519_153008.jpg') center/cover no-repeat fixed",
        }}
      >
        <div className="fixed inset-0 bg-[rgba(10,10,30,0.45)] pointer-events-none z-0" />

        <BrandHeader />

        <div className="flex-1 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {state.currentView === "chat" ? (
              <motion.div
                key="chat"
                className="absolute inset-0 flex flex-col"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              >
                <ChatInterface />
              </motion.div>
            ) : (
              <motion.div
                key="globe"
                className="absolute inset-0 flex"
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              >
                <div className="flex-1 h-full py-2 pl-6 pr-2">
                  <DiaryPanel />
                </div>
                <div className="flex-1 relative">
                  <GlobeView />
                  <WisdomBookmark />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="text-center pb-2 opacity-25 text-[10px] pointer-events-none select-none">
          我的天才女友 · 2026
        </div>
      </motion.div>
    </main>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
