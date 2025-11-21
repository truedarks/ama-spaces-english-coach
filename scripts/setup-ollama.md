# Установка Ollama (Бесплатный локальный LLM)

Ollama позволяет запускать LLM модели локально на вашем компьютере - полностью бесплатно и приватно.

## Установка на Windows

1. **Скачайте Ollama:**
   - Перейдите на https://ollama.com/download
   - Скачайте установщик для Windows
   - Или используйте winget: `winget install Ollama.Ollama`

2. **Установите:**
   - Запустите скачанный установщик
   - Следуйте инструкциям установщика

3. **Проверьте установку:**
   ```powershell
   ollama --version
   ```

4. **Скачайте модель:**
   ```powershell
   # Рекомендуемые модели (выберите одну):
   ollama pull llama3.2        # ~2GB, быстрая и качественная
   ollama pull mistral         # ~4GB, очень хорошая
   ollama pull llama2          # ~3.8GB, популярная
   ollama pull gemma2:2b       # ~1.6GB, самая легкая
   ```

5. **Запустите Ollama сервер:**
   - Ollama обычно запускается автоматически после установки
   - Если нет, запустите: `ollama serve`
   - Сервер будет доступен на `http://localhost:11434`

## Использование в проекте

После установки Ollama, добавьте в `.env`:

```env
LLM_PROVIDER=custom
LLM_API_KEY=ollama
LLM_BASE_URL=http://localhost:11434/v1/chat/completions
LLM_MODEL=llama3.2
```

**Важно:** Ollama по умолчанию не предоставляет OpenAI-совместимый endpoint. Нужно использовать специальный формат или настроить прокси.

## Альтернатива: Использование прямого Ollama API

Если OpenAI-совместимый endpoint не работает, можно использовать прямой Ollama API через адаптер.

