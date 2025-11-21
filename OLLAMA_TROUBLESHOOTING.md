# Устранение проблем с Ollama

## Проблема: "LLM configured but not responding: fetch failed"

### Быстрое решение:

1. **Убедитесь, что Ollama запущена:**
   ```powershell
   # Проверка
   curl http://127.0.0.1:11434/api/tags
   
   # Если не работает, запустите Ollama:
   Start-Process "C:\Users\$env:USERNAME\AppData\Local\Programs\Ollama\ollama.exe"
   ```

2. **Проверьте .env файл:**
   ```env
   LLM_PROVIDER=ollama
   LLM_MODEL=llama3.2
   LLM_BASE_URL=http://127.0.0.1:11434
   ```

3. **Перезапустите Next.js сервер:**
   ```powershell
   # Остановите сервер (Ctrl+C)
   # Запустите снова
   npm run dev
   ```

### Детальная диагностика:

#### Шаг 1: Проверка Ollama
```powershell
# Проверка, что Ollama установлена
Test-Path "C:\Users\$env:USERNAME\AppData\Local\Programs\Ollama\ollama.exe"

# Проверка, что порт открыт
Test-NetConnection -ComputerName 127.0.0.1 -Port 11434

# Проверка API
curl http://127.0.0.1:11434/api/tags
```

#### Шаг 2: Проверка модели
```powershell
# Список моделей
curl http://127.0.0.1:11434/api/tags

# Если модели нет, скачайте:
ollama pull llama3.2
```

#### Шаг 3: Тест API напрямую
```powershell
$body = @{
    model = "llama3.2"
    prompt = "Say OK"
    stream = $false
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://127.0.0.1:11434/api/generate" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"
```

#### Шаг 4: Проверка через API приложения
```powershell
# После перезапуска сервера
curl http://localhost:3000/api/llm/status
```

### Частые проблемы:

#### 1. Ollama не запущена
**Симптом:** `fetch failed` или `ECONNREFUSED`

**Решение:**
```powershell
# Запустите Ollama вручную
Start-Process "C:\Users\$env:USERNAME\AppData\Local\Programs\Ollama\ollama.exe"

# Или через командную строку (если в PATH)
ollama serve
```

#### 2. Модель не скачана
**Симптом:** `model not found`

**Решение:**
```powershell
ollama pull llama3.2
```

#### 3. Проблемы с IPv6
**Симптом:** `fetch failed` даже когда Ollama работает

**Решение:** Используйте `127.0.0.1` вместо `localhost`:
```env
LLM_BASE_URL=http://127.0.0.1:11434
```

#### 4. Next.js не подхватил изменения .env
**Симптом:** Настройки не применяются

**Решение:** Перезапустите сервер после изменения .env

#### 5. Порт занят другим процессом
**Симптом:** `port already in use`

**Решение:**
```powershell
# Найдите процесс на порту 11434
netstat -ano | findstr :11434

# Закройте процесс или измените порт Ollama
```

### Автоматическая проверка:

Запустите скрипт проверки:
```powershell
npm run check:ollama
```

### Ручная установка Ollama:

Если автоматическая установка не работает:

1. Скачайте с https://ollama.com/download
2. Установите Ollama
3. Скачайте модель:
   ```powershell
   ollama pull llama3.2
   ```
4. Добавьте в `.env`:
   ```env
   LLM_PROVIDER=ollama
   LLM_MODEL=llama3.2
   LLM_BASE_URL=http://127.0.0.1:11434
   ```
5. Перезапустите Next.js сервер

### Проверка логов:

Смотрите логи в:
- **Браузер:** F12 → Console tab
- **Сервер:** Терминал где запущен `npm run dev`
- **Ollama:** Обычно логи в консоли где запущена Ollama

### Тестирование после исправления:

1. Откройте `/practice/ama`
2. Проверьте индикатор статуса LLM (должен быть зеленый)
3. Запишите ответ на вопрос
4. Нажмите "Analyze Response"
5. Должны появиться:
   - 🤖 AI Feedback (from Llama)
   - Alternative Phrasings
   - Improvement Guide

