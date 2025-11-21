# Как проверить работу Llama (Ollama)

## Где увидеть Llama в действии

Llama используется в модуле **AMA Simulation** для генерации улучшенной обратной связи.

### Шаги для проверки:

1. **Откройте страницу AMA Simulation:**
   - Перейдите на `/practice/ama` или через Dashboard → "AMA Simulation"

2. **Проверьте индикатор статуса LLM:**
   - Вверху страницы появится индикатор:
     - ✅ **Зеленый** = Llama работает и готова
     - ⚠️ **Оранжевый** = Llama не настроена или не отвечает
     - 🔵 **Синий** = Проверка статуса...

3. **Протестируйте LLM:**
   - Выберите вопрос
   - Нажмите "🔊 Play Question" чтобы услышать вопрос
   - Запишите свой ответ (нажмите "Start Recording" и говорите)
   - После записи нажмите "Analyze Response"
   - Дождитесь анализа (может занять 5-15 секунд)

4. **Что должно появиться, если Llama работает:**

   - **AI Feedback (from Llama):** - Развернутый комментарий от AI
   - **Alternative Phrasings:** - Альтернативные формулировки ваших фраз
   - **Improvement Guide:** - Руководство по улучшению

## Как должна выглядеть работа Llama

### Если Llama работает правильно:

```
🤖 AI Feedback (from Llama):
"Your response shows good structure with clear points. 
You used diplomatic language effectively. 
To improve, try varying your sentence length and 
adding more transition phrases."

Alternative Phrasings:
- "That's a great question" → "That's an excellent point to raise"
- "I think..." → "From my perspective..." or "In my experience..."

Improvement Guide:
"To enhance your response, consider:
1. Starting with a brief acknowledgment
2. Using more varied vocabulary
3. Adding examples to support your points"
```

### Если Llama НЕ работает:

Вы увидите только:
- Score (оценка)
- Standard Messages (стандартные сообщения)
- Suggestions (правила на основе метрик)

**БЕЗ:**
- AI Feedback
- Alternative Phrasings  
- Improvement Guide

## Проверка настроек

### 1. Проверьте, что Ollama запущена:

```powershell
npm run check:ollama
```

Или вручную:
```powershell
ollama list
```

### 2. Проверьте .env файл:

```env
LLM_PROVIDER=ollama
LLM_MODEL=llama3.2
# LLM_BASE_URL=http://localhost:11434  # Опционально, по умолчанию используется этот адрес
```

### 3. Проверьте API напрямую:

Откройте в браузере или через curl:
```
http://localhost:11434/api/tags
```

Должен вернуться JSON со списком моделей.

### 4. Проверьте статус через API приложения:

```
http://localhost:3000/api/llm/status
```

Должен вернуться:
```json
{
  "available": true,
  "provider": "ollama",
  "model": "llama3.2",
  "testResponse": "OK"
}
```

## Устранение проблем

### Проблема: "LLM not configured"
- **Решение:** Добавьте `LLM_PROVIDER=ollama` в `.env`

### Проблема: "LLM configured but not responding"
- **Решение:** 
  1. Проверьте, что Ollama запущена: `ollama list`
  2. Проверьте, что модель скачана: `ollama pull llama3.2`
  3. Проверьте порт: `http://localhost:11434/api/tags`

### Проблема: "Connection refused"
- **Решение:** Запустите Ollama:
  ```powershell
  # Если установлена через winget
  Start-Process "ollama"
  
  # Или просто запустите Ollama из меню Пуск
  ```

### Проблема: Индикатор показывает "unavailable", но Ollama работает
- **Решение:** Перезапустите Next.js сервер:
  ```powershell
  # Остановите (Ctrl+C) и запустите снова
  npm run dev
  ```

## Логи для отладки

Откройте консоль браузера (F12) и смотрите:
- Запросы к `/api/feedback/enhanced`
- Ошибки в Network tab
- Сообщения в Console tab

На сервере (терминал где запущен `npm run dev`):
- Ошибки LLM будут видны в консоли
- Проверьте сообщения типа "Error generating LLM feedback"

## Примеры тестовых запросов

1. **Короткий ответ:**
   - Transcript: "I think this is a good question. Let me think about it."
   - Ожидается: AI Feedback с комментарием о структуре

2. **Длинный ответ:**
   - Transcript: "Well, that's an interesting point. I believe that we should consider multiple perspectives. First, we need to understand the context. Second, we should evaluate the options. Finally, we can make a decision."
   - Ожидается: Развернутый AI Feedback + Alternative Phrasings

3. **Ответ с ошибками:**
   - Transcript: "I think... um... this is... like... good question... you know?"
   - Ожидается: Improvement Guide с конкретными рекомендациями

