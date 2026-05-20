"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/context/AppContext";

export default function DynamicIsland() {
  const { state, dispatch, addTrack, deleteTrack } = useApp();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);

  const currentTrack = state.playlist[state.currentTrackIndex] ?? state.playlist[0];

  // Initialize audio element and autoplay muted (browsers allow muted autoplay)
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }

    const audio = audioRef.current;
    if (currentTrack) {
      audio.src = currentTrack.url;
    }

    // Play muted immediately — browsers allow muted autoplay
    audio.muted = true;
    audio.play().catch(() => {});

    // Expose for unmute on user gesture
    (window as any).__puppyAudio = audio;

    const handleEnded = () => {
      const nextIndex = (state.currentTrackIndex + 1) % state.playlist.length;
      dispatch({ type: "SET_TRACK", payload: nextIndex });
    };

    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle track change
  useEffect(() => {
    if (audioRef.current && currentTrack) {
      audioRef.current.src = currentTrack.url;
      if (state.isPlaying) {
        audioRef.current.play().catch(() => {
          dispatch({ type: "SET_PLAYING", payload: false });
        });
      }
    }
  }, [state.currentTrackIndex, currentTrack?.url, state.isPlaying, dispatch]);

  // Handle play/pause
  useEffect(() => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    if (state.isPlaying) {
      audio.muted = false;
      audio.play().catch(() => {
        dispatch({ type: "SET_PLAYING", payload: false });
      });
    } else {
      audio.pause();
    }
  }, [state.isPlaying, dispatch]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    // If already playing but muted, just unmute (was started muted for autoplay)
    if (state.isPlaying && audio && audio.muted) {
      audio.muted = false;
      return;
    }
    dispatch({ type: "TOGGLE_PLAYING" });
  }, [state.isPlaying, dispatch]);

  const playTrack = useCallback(
    (index: number) => {
      if (audioRef.current) audioRef.current.muted = false;
      dispatch({ type: "SET_TRACK", payload: index });
      dispatch({ type: "SET_PLAYING", payload: true });
    },
    [dispatch]
  );

  const nextTrack = useCallback(() => {
    const nextIndex = (state.currentTrackIndex + 1) % state.playlist.length;
    if (audioRef.current) audioRef.current.muted = false;
    dispatch({ type: "SET_TRACK", payload: nextIndex });
    dispatch({ type: "SET_PLAYING", payload: true });
  }, [state.currentTrackIndex, state.playlist.length, dispatch]);

  const prevTrack = useCallback(() => {
    const prevIndex =
      (state.currentTrackIndex - 1 + state.playlist.length) % state.playlist.length;
    if (audioRef.current) audioRef.current.muted = false;
    dispatch({ type: "SET_TRACK", payload: prevIndex });
    dispatch({ type: "SET_PLAYING", payload: true });
  }, [state.currentTrackIndex, state.playlist.length, dispatch]);

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    addTrack(trimmed);
    setUrlInput("");
    setShowUrlInput(false);
  };

  const handleDeleteTrack = (id: string) => {
    if (state.playlist.length <= 1) return;
    deleteTrack(id);
  };

  return (
    <div className="relative z-30">
      {/* Collapsed / Expanded toggle */}
      <motion.div
        className="glass-card-heavy cursor-pointer select-none"
        layout
        onClick={() => {
          if (!state.isMusicExpanded) {
            dispatch({ type: "SET_MUSIC_EXPANDED", payload: true });
          }
        }}
        style={{
          borderRadius: state.isMusicExpanded ? 28 : 9999,
          padding: state.isMusicExpanded ? "8px 20px" : "8px 14px",
        }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        <AnimatePresence mode="wait">
          {state.isMusicExpanded ? (
            /* Expanded - Dynamic Island */
            <motion.div
              key="expanded"
              className="flex items-center gap-4"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Cover emoji */}
              <motion.span
                className="text-xl cursor-pointer"
                animate={state.isPlaying ? { rotate: [0, 10, -10, 0] } : {}}
                transition={
                  state.isPlaying
                    ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
                    : {}
                }
                onClick={() => setShowPlaylist((p) => !p)}
              >
                {currentTrack?.coverEmoji ?? "🎵"}
              </motion.span>

              {/* Track info */}
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold truncate max-w-[140px]">
                  {currentTrack?.title ?? "未选择"}
                </span>
                <span className="text-[10px] opacity-50 truncate max-w-[140px]">
                  {currentTrack?.artist ?? ""}
                </span>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                <button
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                  onClick={prevTrack}
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                  </svg>
                </button>

                <button
                  className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--color-pearl-400), var(--color-pearl-500))",
                  }}
                  onClick={togglePlay}
                >
                  {state.isPlaying ? (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="white"
                    >
                      <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
                    </svg>
                  ) : (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="white"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>

                <button
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                  onClick={nextTrack}
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                  </svg>
                </button>

                {/* Playlist toggle */}
                <button
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                  onClick={() => setShowPlaylist((p) => !p)}
                  title="播放列表"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M3 6h18v2H3V6zm0 5h12v2H3v-2zm0 5h18v2H3v-2z" />
                  </svg>
                </button>

                {/* Close */}
                <button
                  className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors ml-1 cursor-pointer"
                  onClick={() => {
                    dispatch({ type: "SET_MUSIC_EXPANDED", payload: false });
                    setShowPlaylist(false);
                  }}
                >
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </motion.div>
          ) : (
            /* Collapsed - just music icon */
            <motion.div
              key="collapsed"
              className="flex items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.span
                className="text-base"
                animate={
                  state.isPlaying
                    ? {
                        scale: [1, 1.15, 1],
                      }
                    : {}
                }
                transition={
                  state.isPlaying
                    ? { duration: 1.5, repeat: Infinity }
                    : {}
                }
              >
                🎵
              </motion.span>
              {state.isPlaying && (
                <motion.span
                  className="text-[10px] opacity-60 hidden md:inline"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 0.6, width: "auto" }}
                >
                  {currentTrack?.title ?? ""}
                </motion.span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Playlist dropdown */}
      <AnimatePresence>
        {showPlaylist && state.isMusicExpanded && (
          <motion.div
            className="absolute right-0 mt-3 w-72 max-h-80 overflow-hidden rounded-2xl"
            style={{
              background: "rgba(15,15,35,0.92)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              border: "1px solid rgba(255,255,255,0.15)",
              boxShadow: "0 12px 48px rgba(0,0,0,0.3)",
            }}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {/* Header */}
            <div
              className="px-4 py-3 flex items-center justify-between flex-shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
            >
              <span className="text-xs font-semibold tracking-wider text-white/70">
                播放列表 · {state.playlist.length} 首
              </span>
            </div>

            {/* Track list */}
            <div className="overflow-y-auto max-h-52 px-2 py-2 space-y-1">
              {state.playlist.map((track, index) => {
                const isCurrent = index === state.currentTrackIndex;
                return (
                  <motion.div
                    key={track.id}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer group"
                    style={{
                      background: isCurrent
                        ? "rgba(255,255,255,0.12)"
                        : "transparent",
                    }}
                    onClick={() => playTrack(index)}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="text-lg flex-shrink-0">
                      {track.coverEmoji}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span
                        className="text-xs font-medium block truncate"
                        style={{
                          color: isCurrent
                            ? "rgba(255,255,255,0.95)"
                            : "rgba(255,255,255,0.7)",
                        }}
                      >
                        {track.title}
                      </span>
                      <span className="text-[10px] block truncate text-white/40">
                        {track.artist}
                      </span>
                    </div>
                    {isCurrent && state.isPlaying && (
                      <motion.span
                        className="text-[10px] flex-shrink-0"
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      >
                        ▶
                      </motion.span>
                    )}
                    {/* Delete button (only for user-added tracks, not defaults) */}
                    {!track.id.startsWith("default-") && (
                      <button
                        className="w-5 h-5 rounded-full items-center justify-center hover:bg-red-500/20 transition-colors cursor-pointer flex-shrink-0 opacity-0 group-hover:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTrack(track.id);
                        }}
                        title="删除"
                      >
                        <svg
                          width="8"
                          height="8"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Add music section */}
            <div
              className="px-2 py-2 flex-shrink-0"
              style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
            >
              <AnimatePresence mode="wait">
                {showUrlInput ? (
                  <motion.div
                    key="input"
                    className="flex items-center gap-2 px-2"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <input
                      type="text"
                      className="flex-1 bg-white/8 rounded-lg px-3 py-1.5 text-xs outline-none text-white/90 placeholder:text-white/30"
                      style={{
                        border: "1px solid rgba(255,255,255,0.15)",
                      }}
                      placeholder="输入音频URL链接..."
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddUrl();
                        if (e.key === "Escape") {
                          setShowUrlInput(false);
                          setUrlInput("");
                        }
                      }}
                      autoFocus
                    />
                    <button
                      className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer flex-shrink-0"
                      style={{
                        background: "rgba(255,255,255,0.12)",
                        color: "rgba(255,255,255,0.8)",
                      }}
                      onClick={handleAddUrl}
                    >
                      添加
                    </button>
                    <button
                      className="text-white/40 hover:text-white/70 text-xs cursor-pointer"
                      onClick={() => {
                        setShowUrlInput(false);
                        setUrlInput("");
                      }}
                    >
                      ✕
                    </button>
                  </motion.div>
                ) : (
                  <motion.button
                    key="add-btn"
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs cursor-pointer transition-colors"
                    style={{
                      color: "rgba(255,255,255,0.55)",
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowUrlInput(true)}
                    whileHover={{
                      background: "rgba(255,255,255,0.06)",
                      color: "rgba(255,255,255,0.8)",
                    }}
                  >
                    <span>+</span>
                    <span>添加音乐链接</span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
