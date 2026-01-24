"use client";

import { useState } from "react";
import { JustSayButton } from "@/components/JustSayButton";
import { ResultDisplay } from "@/components/ResultDisplay";
import { HistoryPanel } from "@/components/HistoryPanel";
import { PasswordGate } from "@/components/PasswordGate";
import { useToast } from "@/components/Toast";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { useHistory } from "@/hooks/useHistory";

function AppContent() {
  const [resultText, setResultText] = useState("");
  const { showToast } = useToast();

  const {
    state,
    duration,
    formattedDuration,
    isRecording,
    isProcessing,
    startRecording,
    stopRecording,
    cancelRecording,
    setIdle,
  } = useVoiceRecorder({
    onRecordingComplete: async (audioBlob) => {
      await processAudio(audioBlob);
      setIdle(); // 处理完成后重置状态
    },
    onError: (error) => {
      console.error("[Home] Recording error:", error);
      showToast("录音失败: " + error.message, "error");
      setIdle(); // 出错时也重置状态
    },
  });

  const { history, isLoaded, addHistory, deleteHistory, clearHistory, copyToClipboard } =
    useHistory();

  // 处理音频
  const processAudio = async (audioBlob: Blob) => {
    const formData = new FormData();
    formData.append("audio", audioBlob, "recording.webm");

    try {
      const response = await fetch("/api/process-voice", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.details || error.error || "处理失败");
      }

      const data = await response.json();

      if (data.success && data.refinedText) {
        setResultText(data.refinedText);
        addHistory(data.refinedText);
        showToast("处理完成", "success");
      } else {
        throw new Error("未获取到结果");
      }
    } catch (error) {
      console.error("[Home] API error:", error);
      showToast("处理失败: " + (error instanceof Error ? error.message : "未知错误"), "error");
      setResultText("");
    }
  };

  // 处理按钮点击
  const handleButtonClick = () => {
    if (isRecording) {
      stopRecording();
    } else if (!isProcessing) {
      startRecording();
    }
  };

  // 处理复制
  const handleCopy = async () => {
    const success = await copyToClipboard(resultText);
    if (!success) {
      showToast("复制失败，请手动复制", "error");
    } else {
      showToast("已复制到剪贴板", "success");
    }
    return success;
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative">
      {/* 背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <h1 className="text-5xl font-bold bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
          JustSay
        </h1>
        <p className="text-zinc-500 text-center mt-2">语音转文字 · AI 润色</p>
      </motion.div>

      {/* 主按钮 */}
      <div className="mb-12">
        <JustSayButton
          isRecording={isRecording}
          isProcessing={isProcessing}
          duration={formattedDuration}
          onClick={handleButtonClick}
          onCancel={isRecording ? cancelRecording : undefined}
        />
      </div>

      {/* 结果显示 */}
      <ResultDisplay text={resultText} isProcessing={isProcessing} onCopy={handleCopy} />

      {/* 历史面板 */}
      <HistoryPanel
        history={history}
        isLoaded={isLoaded}
        onCopy={copyToClipboard}
        onDelete={deleteHistory}
        onClear={clearHistory}
      />

      {/* 底部信息 */}
      <footer className="fixed bottom-4 left-0 right-0 text-center">
        <p className="text-xs text-zinc-600">
          支持 · 中英混杂 · AI 润色
        </p>
      </footer>
    </main>
  );
}

// Import motion for the header animation
import { motion } from "framer-motion";

// Main page with password protection
export default function Home() {
  return <PasswordGate><AppContent /></PasswordGate>;
}
