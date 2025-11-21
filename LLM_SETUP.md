# LLM Integration Setup Guide

This guide explains how to configure LLM (Large Language Model) integration for enhanced feedback and suggestions.

## Why Use LLM?

The app works perfectly fine without LLM using rule-based feedback. However, LLM integration adds:

- **Personalized Commentary**: Human-like feedback tailored to your specific performance
- **Alternative Phrasings**: Multiple ways to express the same idea more naturally
- **Improvement Scripts**: Actionable 30-60 second guides for improvement
- **Diplomatic Suggestions**: Better ways to handle difficult questions

## Supported Providers

### 1. OpenAI (Recommended for Beginners)

**Setup:**
```env
LLM_PROVIDER="openai"
LLM_API_KEY="sk-your-openai-api-key"
LLM_MODEL="gpt-4o-mini"  # Optional, defaults to gpt-4o-mini
```

**Cost:** ~$0.15 per 1M input tokens, ~$0.60 per 1M output tokens
- GPT-4o-mini is very affordable and works great
- Get API key: https://platform.openai.com/api-keys

### 2. Anthropic Claude

**Setup:**
```env
LLM_PROVIDER="anthropic"
LLM_API_KEY="sk-ant-your-anthropic-api-key"
LLM_MODEL="claude-3-5-sonnet-20241022"  # Optional
```

**Cost:** Similar to OpenAI, very competitive
- Get API key: https://console.anthropic.com/

### 3. Local Models (Ollama) - Рекомендуется для бесплатного использования

**Установка Ollama:**

1. **Windows:**
   - Скачайте с https://ollama.com/download
   - Или: `winget install Ollama.Ollama`
   - После установки Ollama запустится автоматически

2. **Скачайте модель:**
   ```powershell
   ollama pull llama3.2    # Рекомендуется: ~2GB, быстрая
   # или
   ollama pull mistral     # ~4GB, очень качественная
   # или
   ollama pull gemma2:2b   # ~1.6GB, самая легкая
   ```

3. **Настройка в проекте:**
   ```env
   LLM_PROVIDER="ollama"
   LLM_API_KEY="ollama"  # Не используется, но требуется
   LLM_BASE_URL="http://localhost:11434"  # Опционально, по умолчанию
   LLM_MODEL="llama3.2"  # Имя модели, которую вы скачали
   ```

**Или упрощенный вариант:**
```env
LLM_PROVIDER="ollama"
LLM_MODEL="llama3.2"
```

**Cost:** Бесплатно (работает на вашем компьютере)
- Требует ~4-8GB RAM для хороших моделей
- Полностью приватно - данные не покидают ваш компьютер
- Работает офлайн после скачивания модели

### 4. Other OpenAI-Compatible APIs

Many services provide OpenAI-compatible APIs:
- **Together AI**: `LLM_BASE_URL="https://api.together.xyz/v1"`
- **Groq**: `LLM_BASE_URL="https://api.groq.com/openai/v1"`
- **LocalAI**: Self-hosted OpenAI-compatible server

## Configuration Examples

### Minimal Setup (OpenAI)
```env
LLM_PROVIDER=openai
LLM_API_KEY=sk-...
```

### Full Configuration
```env
LLM_PROVIDER=openai
LLM_API_KEY=sk-...
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

### Using Free Tier (Ollama)
```env
LLM_PROVIDER=custom
LLM_API_KEY=ollama
LLM_BASE_URL=http://localhost:11434/v1/chat/completions
LLM_MODEL=llama2
```

## Testing LLM Integration

1. Set up your `.env` file with LLM credentials
2. Restart the dev server: `npm run dev`
3. Go to AMA Simulation practice
4. Record a response and click "Analyze Response"
5. You should see "AI Feedback" section if LLM is working

## Troubleshooting

### "LLM_API_KEY not set" Warning
- This is normal if you haven't configured LLM
- App will use rule-based feedback instead
- No action needed unless you want LLM features

### API Errors
- Check your API key is correct
- Verify you have credits/quota
- Check network connectivity
- Review server logs for detailed error messages

### Slow Responses
- Try a faster model (gpt-4o-mini, claude-3-haiku)
- Reduce `maxTokens` in `lib/llm-feedback.ts`
- Use local model (Ollama) for zero latency

## Cost Estimation

For typical usage (20-40 min/day, 5-6 days/week):

**OpenAI GPT-4o-mini:**
- ~100 feedback requests/week
- ~500 tokens per request
- ~$0.01-0.02 per week
- **~$0.50-1.00 per month**

**Anthropic Claude:**
- Similar pricing
- **~$0.50-1.50 per month**

**Ollama (Local):**
- **$0** (runs on your machine)
- Requires ~8GB RAM for good models

## Privacy Considerations

- **OpenAI/Anthropic**: Data sent to their servers (check their privacy policies)
- **Ollama/Local**: All processing happens on your machine, completely private
- Audio recordings are never sent to LLM (only transcripts)

## Disabling LLM

To disable LLM features:
1. Remove or comment out `LLM_API_KEY` in `.env`
2. App will automatically use rule-based feedback
3. All features work, just without AI commentary

## Custom LLM Adapter

To add support for another provider, edit `lib/llm-adapter.ts` and add a new case in the `generate()` method.

