# JustSay

语音转文字 + AI 润色的极简 Web App

## 功能

- **语音录制**: 高质量 MediaRecorder，支持降噪
- **AI 转录**: OpenAI Whisper-1，优化中英混杂
- **AI 润色**: DeepSeek Chat，移除填充词、纠正同音词
- **历史记录**: LocalStorage 本地存储
- **Linear 科技风**: 深色主题、霓虹紫蓝渐变、脉冲动画

## 环境变量

```bash
OPENAI_API_KEY=sk-xxx          # Whisper 转录
OPENROUTER_API_KEY=sk-or-xxx   # DeepSeek 润色
NEXT_PUBLIC_SITE_URL=          # 可选，Cloud Run URL
```

## 本地运行

```bash
npm install
npm run dev
```

## Docker 部署 (Cloud Run)

```bash
# 构建
gcloud builds submit --tag gcr.io/aidevbz/justsay

# 部署
gcloud run deploy justsay \
  --image gcr.io/aidevbz/justsay \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars="OPENAI_API_KEY=$OPENAI_API_KEY,OPENROUTER_API_KEY=$OPENROUTER_API_KEY"
```

## 技术栈

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- OpenAI Whisper API
- OpenRouter (DeepSeek)
