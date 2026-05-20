"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/context/AppContext";

export default function SettingsPanel({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { state, saveApiSettings, fetchModels, testApiConnection } = useApp();

  const [url, setUrl] = useState(state.apiSettings.apiUrl);
  const [key, setKey] = useState(state.apiSettings.apiKey);
  const [model, setModel] = useState(state.apiSettings.model);

  const [models, setModels] = useState<string[]>([]);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"" | "success" | "fail">("");
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setUrl(state.apiSettings.apiUrl);
      setKey(state.apiSettings.apiKey);
      setModel(state.apiSettings.model);
      setTestResult("");
      setFetchError("");
    }
  }, [isOpen, state.apiSettings]);

  const handleFetchModels = async () => {
    if (!url.trim() || !key.trim()) {
      setFetchError("请先填写 API 地址和密钥");
      return;
    }
    setFetchingModels(true);
    setFetchError("");
    try {
      const list = await fetchModels(url.trim(), key.trim());
      setModels(list);
      if (list.length === 0) setFetchError("未找到可用模型");
    } catch {
      setFetchError("拉取模型失败，请检查地址和密钥");
    }
    setFetchingModels(false);
  };

  const handleTest = async () => {
    if (!url.trim() || !key.trim() || !model.trim()) {
      setTestResult("fail");
      return;
    }
    setTesting(true);
    setTestResult("");
    try {
      const ok = await testApiConnection(url.trim(), key.trim(), model.trim());
      setTestResult(ok ? "success" : "fail");
    } catch {
      setTestResult("fail");
    }
    setTesting(false);
  };

  const handleSave = () => {
    saveApiSettings({
      apiUrl: url.trim(),
      apiKey: key.trim(),
      model: model.trim(),
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="relative w-[420px] max-w-[92vw] max-h-[85vh] overflow-y-auto rounded-[28px] p-6"
            style={{
              background: "rgba(15,15,40,0.95)",
              backdropFilter: "blur(32px)",
              WebkitBackdropFilter: "blur(32px)",
              border: "1px solid rgba(255,255,255,0.15)",
              boxShadow: "0 16px 64px rgba(0,0,0,0.4)",
            }}
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold tracking-wider text-white/85">
                ⚙ 设置
              </h2>
              <button
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer text-white/50 hover:text-white/80"
                onClick={onClose}
              >
                ✕
              </button>
            </div>

            {/* API URL */}
            <div className="mb-4">
              <label className="block text-xs font-medium mb-1.5 text-white/55 tracking-wide">
                API 地址
              </label>
              <input
                type="text"
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none text-white/90 placeholder:text-white/25"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.14)",
                }}
                placeholder="https://api.openai.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>

            {/* API Key */}
            <div className="mb-4">
              <label className="block text-xs font-medium mb-1.5 text-white/55 tracking-wide">
                API 密钥
              </label>
              <input
                type="password"
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none text-white/90 placeholder:text-white/25"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.14)",
                }}
                placeholder="sk-..."
                value={key}
                onChange={(e) => setKey(e.target.value)}
              />
            </div>

            {/* Fetch Models */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-white/55 tracking-wide">
                  模型
                </label>
                <button
                  className="text-xs px-3 py-1 rounded-lg cursor-pointer transition-colors"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    color: "rgba(255,255,255,0.7)",
                    border: "1px solid rgba(255,255,255,0.14)",
                  }}
                  onClick={handleFetchModels}
                  disabled={fetchingModels}
                >
                  {fetchingModels ? "拉取中..." : "拉取模型"}
                </button>
              </div>

              {fetchError && (
                <p className="text-xs mb-2 text-red-400/80">{fetchError}</p>
              )}

              {models.length > 0 ? (
                <select
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none text-white/90 cursor-pointer"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.14)",
                  }}
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                >
                  <option value="" disabled>
                    选择模型...
                  </option>
                  {models.map((m) => (
                    <option key={m} value={m} style={{ color: "#000" }}>
                      {m}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none text-white/90 placeholder:text-white/25"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.14)",
                  }}
                  placeholder="gpt-4o / claude-sonnet-4-6"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                />
              )}
            </div>

            {/* Test + Save buttons */}
            <div className="flex gap-3 mt-6">
              <button
                className="flex-1 py-2.5 rounded-xl text-sm font-medium tracking-wide cursor-pointer transition-all"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  color: "rgba(255,255,255,0.8)",
                }}
                onClick={handleTest}
                disabled={testing}
              >
                {testing ? (
                  <span className="flex items-center justify-center gap-2">
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                    >
                      ⟳
                    </motion.span>
                    测试中...
                  </span>
                ) : testResult === "success" ? (
                  <span className="text-green-400">✓ 连接成功</span>
                ) : testResult === "fail" ? (
                  <span className="text-red-400">✕ 连接失败</span>
                ) : (
                  "测试连接"
                )}
              </button>

              <button
                className="flex-1 py-2.5 rounded-xl text-sm font-medium tracking-wide cursor-pointer transition-all"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(123,159,240,0.5), rgba(92,126,232,0.5))",
                  border: "1px solid rgba(123,159,240,0.4)",
                  color: "#fff",
                  boxShadow: "0 2px 16px rgba(92,126,232,0.25)",
                }}
                onClick={handleSave}
              >
                保存设置
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
