"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Copy, Trash2, History, Clock } from "lucide-react";
import { useState } from "react";
import type { HistoryItem } from "@/hooks/useHistory";

interface HistoryPanelProps {
  history: HistoryItem[];
  isLoaded: boolean;
  onCopy: (text: string) => Promise<boolean>;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export function HistoryPanel({
  history,
  isLoaded,
  onCopy,
  onDelete,
  onClear,
}: HistoryPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleCopy = async (item: HistoryItem) => {
    const success = await onCopy(item.text);
    if (success) {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return "刚刚";
    if (diffMins < 60) return `${diffMins} 分钟前`;
    if (diffHours < 24) return `${diffHours} 小时前`;
    return date.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
  };

  const truncateText = (text: string, maxLength: number = 50) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  return (
    <div className="fixed right-6 top-6 z-50">
      {/* 历史按钮 */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-3 bg-zinc-900/80 backdrop-blur-sm border border-zinc-800 rounded-xl hover:border-zinc-700 transition-colors"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <History className="w-5 h-5 text-zinc-400" />
        {history.length > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-violet-500 rounded-full text-xs flex items-center justify-center text-white">
            {history.length}
          </span>
        )}
      </motion.button>

      {/* 历史面板 */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95, x: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="absolute right-0 top-14 w-80 max-h-[70vh] overflow-hidden flex flex-col bg-zinc-900/95 backdrop-blur-md border border-zinc-800 rounded-2xl shadow-2xl"
          >
            {/* 头部 */}
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-zinc-400" />
                <h3 className="font-semibold text-zinc-200">历史记录</h3>
              </div>
              {history.length > 0 && (
                <button
                  onClick={onClear}
                  className="text-xs text-zinc-500 hover:text-red-400 transition-colors"
                >
                  清空
                </button>
              )}
            </div>

            {/* 列表 */}
            <div className="flex-1 overflow-y-auto p-2">
              {!isLoaded ? (
                <div className="flex items-center justify-center py-8 text-zinc-500 text-sm">
                  加载中...
                </div>
              ) : history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-zinc-500">
                  <Clock className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-sm">暂无历史记录</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {history.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group p-3 bg-zinc-800/50 rounded-xl hover:bg-zinc-800 transition-colors"
                    >
                      <p className="text-sm text-zinc-300 mb-2 line-clamp-2">
                        {truncateText(item.text)}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-zinc-500">
                          {formatTime(item.timestamp)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleCopy(item)}
                            className="p-1.5 rounded-lg hover:bg-zinc-700 transition-colors"
                          >
                            {copiedId === item.id ? (
                              <span className="text-xs text-green-400">已复制</span>
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-zinc-400" />
                            )}
                          </button>
                          <button
                            onClick={() => onDelete(item.id)}
                            className="p-1.5 rounded-lg hover:bg-zinc-700 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-zinc-400 hover:text-red-400" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
