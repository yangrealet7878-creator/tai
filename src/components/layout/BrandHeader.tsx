"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/context/AppContext";
import DynamicIsland from "@/components/music/DynamicIsland";
import SettingsPanel from "@/components/settings/SettingsPanel";

export default function BrandHeader() {
  const { state, dispatch } = useApp();
  const [showSettings, setShowSettings] = useState(false);

  return (
    <>
      <header className="relative z-20 flex items-center justify-between px-6 py-4">
        <motion.div
          className="flex flex-col"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <h1
            className="text-lg md:text-xl font-bold tracking-wider leading-tight"
            style={{
              background:
                "linear-gradient(135deg, #c4b5e0, #8bb8e0, #c4b5e0)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 0 6px rgba(160,140,200,0.4))",
            }}
          >
            我的天才女友
          </h1>
          <p className="text-[10px] md:text-xs tracking-[0.2em] opacity-60 mt-0.5">
            My Brilliant Friend
          </p>
        </motion.div>

        <div className="flex items-center gap-3">
          <DynamicIsland />

          {/* Settings button */}
          <motion.button
            className="relative w-10 h-10 rounded-full flex items-center justify-center glass-card cursor-pointer"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowSettings(true)}
            title="设置"
          >
            <span className="text-lg">⚙</span>
          </motion.button>

          <motion.button
            className="relative w-10 h-10 rounded-full flex items-center justify-center glass-card cursor-pointer"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() =>
              dispatch({
                type: "SET_VIEW",
                payload: state.currentView === "globe" ? "chat" : "globe",
              })
            }
            title={state.currentView === "globe" ? "返回对话" : "探索地球"}
          >
            <span className="text-lg">
              {state.currentView === "globe" ? "💬" : "📖"}
            </span>
          </motion.button>
        </div>
      </header>

      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </>
  );
}
