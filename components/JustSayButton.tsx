"use client";

import { motion } from "framer-motion";
import { Mic, Square, X } from "lucide-react";

interface JustSayButtonProps {
  isRecording: boolean;
  isProcessing: boolean;
  duration: string;
  onClick: () => void;
  onCancel?: () => void;
}

// Moon SVG component with craters
function MoonIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Moon base */}
      <circle cx="50" cy="50" r="45" fill="currentColor" opacity="0.9" />

      {/* Craters */}
      <circle cx="35" cy="35" r="8" fill="currentColor" opacity="0.3" />
      <circle cx="32" cy="32" r="3" fill="currentColor" opacity="0.2" />

      <circle cx="65" cy="45" r="12" fill="currentColor" opacity="0.25" />
      <circle cx="62" cy="42" r="4" fill="currentColor" opacity="0.15" />
      <circle cx="68" cy="48" r="2" fill="currentColor" opacity="0.15" />

      <circle cx="40" cy="65" r="6" fill="currentColor" opacity="0.3" />
      <circle cx="38" cy="63" r="2" fill="currentColor" opacity="0.2" />

      <circle cx="70" cy="70" r="5" fill="currentColor" opacity="0.25" />

      <circle cx="50" cy="25" r="4" fill="currentColor" opacity="0.2" />

      {/* Small surface details */}
      <circle cx="55" cy="60" r="2" fill="currentColor" opacity="0.15" />
      <circle cx="45" cy="50" r="3" fill="currentColor" opacity="0.1" />
      <circle cx="60" cy="30" r="2" fill="currentColor" opacity="0.15" />
    </svg>
  );
}

export function JustSayButton({
  isRecording,
  isProcessing,
  duration,
  onClick,
  onCancel,
}: JustSayButtonProps) {
  return (
    <div className="relative flex flex-col items-center gap-8">
      {/* 脉冲光晕效果 - 录音时用红色 */}
      {isRecording && (
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-r from-red-500 to-red-600 blur-xl"
          animate={{
            scale: [1, 1.5, 2],
            opacity: [0.5, 0.2, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: [0.4, 0, 0.2, 1],
          }}
        />
      )}

      {/* 主按钮 */}
      <motion.button
        onClick={onClick}
        disabled={isProcessing}
        className={`relative z-10 w-48 h-48 rounded-full font-bold text-2xl transition-all duration-300 ${
          isRecording
            ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30"
            : isProcessing
            ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
            : "bg-gradient-to-r from-violet-500 to-blue-500 text-white hover:from-violet-400 hover:to-blue-400 neon-glow-blue"
        }`}
        whileHover={!isRecording && !isProcessing ? { scale: 1.05 } : undefined}
        whileTap={!isRecording && !isProcessing ? { scale: 0.95 } : undefined}
        animate={
          isRecording
            ? {
                scale: [1, 1.05, 1],
                opacity: [0.9, 1, 0.9],
              }
            : { scale: 1, opacity: 1 }
        }
        transition={
          isRecording
            ? {
                duration: 1.5,
                repeat: Infinity,
                ease: [0.4, 0, 0.6, 1],
              }
            : undefined
        }
      >
        <div className="flex flex-col items-center gap-2">
          {isProcessing ? (
            <>
              <div className="relative w-16 h-16 flex items-center justify-center">
                {/* Outer glow ring - larger than moon */}
                <motion.div
                  className="absolute inset-[-8px] rounded-full"
                  style={{
                    background: "conic-gradient(from 0deg, transparent, rgba(139, 92, 246, 0.4), transparent)",
                  }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                />
                {/* Moon icon with explicit color */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  className="relative z-10"
                >
                  <MoonIcon className="w-14 h-14 text-violet-300" />
                </motion.div>
              </div>
              <span className="text-sm tracking-wider text-violet-300">PROCESSING</span>
            </>
          ) : isRecording ? (
            <>
              <Square className="w-10 h-10" fill="currentColor" />
              <span>Stop</span>
            </>
          ) : (
            <>
              <Mic className="w-10 h-10" />
              <span>JustSay</span>
            </>
          )}
        </div>
      </motion.button>

      {/* 取消按钮 - 仅录音时显示 */}
      {isRecording && onCancel && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          onClick={onCancel}
          className="absolute top-0 right-0 w-10 h-10 rounded-full bg-zinc-800/80 hover:bg-zinc-700/80 backdrop-blur-sm flex items-center justify-center text-zinc-400 hover:text-white transition-all z-20"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <X className="w-5 h-5" />
        </motion.button>
      )}

      {/* 录音时长 */}
      {isRecording && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-zinc-400 text-lg font-mono"
        >
          {duration}
        </motion.div>
      )}

      {/* 提示文字 */}
      {!isRecording && !isProcessing && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-zinc-500 text-sm"
        >
          点击开始录音
        </motion.p>
      )}
    </div>
  );
}
