"use client";

import { motion } from "framer-motion";
import { Copy, Check } from "lucide-react";
import { useState } from "react";

interface ResultDisplayProps {
  text: string;
  isProcessing: boolean;
  onCopy: () => void;
}

export function ResultDisplay({ text, isProcessing, onCopy }: ResultDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isProcessing) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 text-zinc-400 mb-4">
            <motion.div
              className="w-5 h-5 border-2 border-current border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            <span className="text-sm">Refining your thoughts...</span>
          </div>
          {/* 骨架屏 */}
          <div className="space-y-3">
            <div className="h-4 bg-zinc-800 rounded animate-pulse" />
            <div className="h-4 bg-zinc-800 rounded animate-pulse w-4/5" />
            <div className="h-4 bg-zinc-800 rounded animate-pulse w-3/5" />
          </div>
        </div>
      </motion.div>
    );
  }

  if (!text) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="w-full max-w-2xl"
    >
      <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-2xl p-6">
        {/* 结果文本 */}
        <p className="text-lg text-zinc-100 leading-relaxed whitespace-pre-wrap mb-6">
          {text}
        </p>

        {/* 复制按钮 */}
        <motion.button
          onClick={handleCopy}
          className={`w-full py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 transition-all ${
            copied
              ? "bg-green-500/20 text-green-400 border border-green-500/30"
              : "bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:from-violet-500 hover:to-blue-500"
          }`}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {copied ? (
            <>
              <Check className="w-5 h-5" />
              已复制
            </>
          ) : (
            <>
              <Copy className="w-5 h-5" />
              Copy Result
            </>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}
