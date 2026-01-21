"use client";

import { motion } from "framer-motion";
import { Mic } from "lucide-react";

interface JustSayButtonProps {
  isRecording: boolean;
  isProcessing: boolean;
  duration: string;
  onClick: () => void;
}

export function JustSayButton({
  isRecording,
  isProcessing,
  duration,
  onClick,
}: JustSayButtonProps) {
  return (
    <div className="relative flex flex-col items-center gap-8">
      {/* 脉冲光晕效果 */}
      {isRecording && (
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-500 to-blue-500 blur-xl"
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
            ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white neon-glow"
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
              <motion.div
                className="w-8 h-8 border-3 border-current border-t-transparent rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
              <span className="text-sm">处理中...</span>
            </>
          ) : (
            <>
              <Mic className="w-10 h-10" />
              <span>JustSay</span>
            </>
          )}
        </div>
      </motion.button>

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
