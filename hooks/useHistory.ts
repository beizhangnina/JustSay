"use client";

import { useState, useEffect, useCallback } from "react";

const HISTORY_KEY = "justsay-history";
const MAX_HISTORY = 50;

export interface HistoryItem {
  id: string;
  text: string;
  timestamp: number;
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 初始化：从 LocalStorage 加载历史记录
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as HistoryItem[];
        setHistory(parsed);
      }
    } catch (error) {
      console.error("[useHistory] Failed to load history:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // 保存到 LocalStorage
  const saveToStorage = useCallback((items: HistoryItem[]) => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("[useHistory] Failed to save history:", error);
    }
  }, []);

  // 添加历史记录
  const addHistory = useCallback((text: string) => {
    if (!text || text.trim().length === 0) return;

    const newItem: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      text: text.trim(),
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      const updated = [newItem, ...prev].slice(0, MAX_HISTORY);
      saveToStorage(updated);
      return updated;
    });

    return newItem.id;
  }, [saveToStorage]);

  // 删除历史记录
  const deleteHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  // 清空历史记录
  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (error) {
      console.error("[useHistory] Failed to clear history:", error);
    }
  }, []);

  // 复制文本到剪贴板
  const copyToClipboard = useCallback(async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.error("[useHistory] Failed to copy:", error);
      return false;
    }
  }, []);

  return {
    history,
    isLoaded,
    addHistory,
    deleteHistory,
    clearHistory,
    copyToClipboard,
  };
}
