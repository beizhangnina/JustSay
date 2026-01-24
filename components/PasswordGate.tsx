"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";

const CORRECT_PASSWORD = "2026";

interface PasswordGateProps {
  children: React.ReactNode;
}

export function PasswordGate({ children }: PasswordGateProps) {
  const [password, setPassword] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  // Check if already unlocked in localStorage
  useEffect(() => {
    const unlocked = localStorage.getItem("justsay_unlocked");
    if (unlocked === "true") {
      setIsUnlocked(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === CORRECT_PASSWORD) {
      setIsUnlocked(true);
      localStorage.setItem("justsay_unlocked", "true");
    } else {
      setError(true);
      setShake(true);
      setPassword("");
      setTimeout(() => {
        setError(false);
        setShake(false);
      }, 500);
    }
  };

  if (isUnlocked) {
    return <>{children}</>;
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      {/* Password Gate */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{
          opacity: 1,
          y: 0,
          x: shake ? [0, -10, 10, -10, 10, 0] : 0,
        }}
        transition={{
          opacity: { duration: 0.5 },
          x: { duration: 0.4 },
        }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 shadow-2xl">
          {/* Lock Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="flex justify-center mb-6"
          >
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center neon-glow">
              <Lock className="w-10 h-10 text-white" />
            </div>
          </motion.div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-center text-white mb-2">
            JustSay
          </h1>
          <p className="text-zinc-500 text-center text-sm mb-8">
            请输入密码访问
          </p>

          {/* Password Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="密码"
                className={`w-full px-6 py-4 bg-zinc-800/50 border-2 rounded-xl text-white text-lg text-center tracking-widest placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 transition-colors ${
                  error ? "border-red-500" : "border-zinc-700"
                }`}
                maxLength={20}
                autoFocus
              />
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-sm text-center"
              >
                密码错误，请重试
              </motion.p>
            )}

            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 bg-gradient-to-r from-violet-600 to-blue-600 text-white font-semibold rounded-xl hover:from-violet-500 hover:to-blue-500 transition-all neon-glow-blue"
            >
              解锁
            </motion.button>
          </form>
        </div>
      </motion.div>
    </main>
  );
}
