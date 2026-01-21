import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

// OpenRouter API 配置
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

// JustSay System Prompt
const JUSTSAY_SYSTEM_PROMPT = `You are the 'JustSay' AI engine. Your task is to clean up raw voice transcripts into polished Chinese or English text.

Language Scope: Only support Chinese and English. If the input contains other languages, treat them as noise or ignore.

Filler Removal: Aggressively remove filler words: '呃', '啊', '那个', '然后', '就是', '就', 'um', 'uh', 'so', 'like', 'you know'.

Chinglish Support: Naturally handle mixed Chinese and English. Keep technical terms in English (e.g., 'API', 'Code', 'Meeting').

Grammar & Homophones: Correct homophones (e.g., '公事' vs '公式') based on context.

Output: Output ONLY the refined text. No preamble, no 'Here is your text'.`;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 });
    }

    // 验证文件类型
    const validTypes = ["audio/webm", "audio/mp4", "audio/mpeg", "audio/wav", "audio/ogg"];
    if (!validTypes.includes(audioFile.type) && !audioFile.name.endsWith(".webm")) {
      return NextResponse.json({ error: "Invalid audio file type" }, { status: 400 });
    }

    // 检查环境变量
    const openaiApiKey = process.env.OPENAI_API_KEY;
    const openrouterApiKey = process.env.OPENROUTER_API_KEY;

    if (!openaiApiKey) {
      return NextResponse.json({ error: "OPENAI_API_KEY not configured" }, { status: 500 });
    }
    if (!openrouterApiKey) {
      return NextResponse.json({ error: "OPENROUTER_API_KEY not configured" }, { status: 500 });
    }

    // === Step A: Whisper 转录 ===
    const openai = new OpenAI({ apiKey: openaiApiKey });

    // 将 File 转换为 Blob
    const audioBlob = new Blob([await audioFile.arrayBuffer()], { type: audioFile.type });
    const audioFileObject = new File([audioBlob], "audio.webm", { type: audioFile.type });

    console.log("[JustSay] Starting Whisper transcription...");

    const transcription = await openai.audio.transcriptions.create({
      file: audioFileObject,
      model: "whisper-1",
      language: "zh", // 默认中文，Whisper 会自动处理中英混杂
      prompt: "Chinese and English speech, professional, tech-oriented, 中英混杂.",
    });

    const rawText = transcription.text;
    console.log("[JustSay] Whisper result:", rawText);

    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json({ error: "No speech detected" }, { status: 400 });
    }

    // === Step B: DeepSeek 润色 ===
    console.log("[JustSay] Starting DeepSeek refinement...");

    const openrouterResponse = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openrouterApiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://justsay.app",
        "X-Title": "JustSay",
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-chat",
        messages: [
          {
            role: "system",
            content: JUSTSAY_SYSTEM_PROMPT,
          },
          {
            role: "user",
            content: rawText,
          },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      }),
    });

    if (!openrouterResponse.ok) {
      const errorText = await openrouterResponse.text();
      console.error("[JustSay] OpenRouter error:", errorText);
      return NextResponse.json(
        { error: "LLM refinement failed", details: errorText },
        { status: 500 }
      );
    }

    const llmResult = await openrouterResponse.json();
    const refinedText = llmResult.choices?.[0]?.message?.content || rawText;

    console.log("[JustSay] Final result:", refinedText);

    return NextResponse.json({
      success: true,
      rawText,
      refinedText,
    });

  } catch (error) {
    console.error("[JustSay] Error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
