# Где используется LLM в проекте

## 📍 Основное использование

### 1. **AMA Simulation** (`/practice/ama`) ⭐
**Главный модуль с LLM-обратной связью**

**Что делает LLM:**
- 🤖 **AI Feedback (Commentary)** - развернутый анализ ответа пользователя
- ✨ **Alternative Phrasings** - альтернативные, более естественные формулировки
- 📚 **Improvement Guide** - персонализированное руководство по улучшению

**Как работает:**
1. Пользователь записывает ответ на вопрос
2. Нажимает "Analyze Response"
3. Система отправляет запрос на `/api/feedback/enhanced`
4. LLM генерирует 3 типа обратной связи:
   - `generateLLMCommentary()` - комментарий
   - `generateAlternativePhrasings()` - альтернативные фразы
   - `generateImprovementScript()` - скрипт улучшения

**Файлы:**
- Frontend: `app/practice/ama/page.tsx`
- API: `app/api/feedback/enhanced/route.ts`
- Logic: `lib/llm-feedback.ts`

---

## 🔌 API Endpoints

### 1. `/api/feedback/enhanced` (POST)
**Основной endpoint для enhanced feedback**

**Используется в:**
- AMA Simulation модуле

**Что делает:**
- Принимает transcript, metrics, question
- Генерирует rule-based feedback
- Усиливает его LLM-комментариями
- Возвращает `EnhancedFeedbackResult`

**Файл:** `app/api/feedback/enhanced/route.ts`

---

### 2. `/api/llm/status` (GET)
**Проверка статуса LLM**

**Используется в:**
- AMA Simulation (индикатор статуса вверху страницы)

**Что делает:**
- Проверяет, настроен ли LLM
- Делает тестовый запрос к LLM
- Возвращает статус доступности

**Файл:** `app/api/llm/status/route.ts`

---

### 3. `/api/llm/diplomatic-phrasings` (POST)
**Генерация дипломатических формулировок**

**Используется в:**
- Пока не используется в UI (готов к использованию)

**Что делает:**
- Принимает текст и контекст
- Генерирует 3 альтернативные дипломатические формулировки
- Полезно для ответов на сложные/враждебные вопросы

**Файл:** `app/api/llm/diplomatic-phrasings/route.ts`

---

### 4. `/api/llm/retelling-analysis` (POST) ⭐ НОВОЕ
**Анализ структуры и логики пересказа**

**Используется в:**
- Retelling модуле

**Что делает:**
- Принимает пересказ пользователя, оригинальный текст и ключевые фразы
- Анализирует структуру и логический поток
- Выявляет пропущенные ключевые моменты
- Предоставляет рекомендации по улучшению

**Файл:** `app/api/llm/retelling-analysis/route.ts`

---

### 5. `/api/llm/pronunciation-feedback` (POST) ⭐ НОВОЕ
**Анализ произношения и интонации**

**Используется в:**
- Chunks & Phrases модуле

**Что делает:**
- Принимает произношение пользователя и целевую фразу
- Анализирует точность произношения
- Предоставляет советы по интонации
- Дает рекомендации для практики

**Файл:** `app/api/llm/pronunciation-feedback/route.ts`

---

## 🎨 Генерация контента через LLM ⭐ НОВОЕ

### 6. `/api/content/generate/ama-questions` (POST) ⭐ НОВОЕ
**Генерация AMA вопросов**

**Используется в:**
- Admin Panel → AMA Questions → "🤖 Generate with AI"

**Что делает:**
- Генерирует реалистичные вопросы для практики AMA
- Поддерживает фильтры по категории и сложности
- Автоматически сохраняет в базу данных
- Генерирует 1-10 вопросов за раз

**Параметры:**
- `count`: количество вопросов (1-10)
- `category`: friendly | technical | challenging | off_topic | hostile (опционально)
- `difficulty`: 1-5 (опционально)

**Файл:** `app/api/content/generate/ama-questions/route.ts`

---

### 7. `/api/content/generate/phrases` (POST) ⭐ НОВОЕ
**Генерация фраз для Chunks & Phrases**

**Используется в:**
- Admin Panel → Phrase Banks → "🤖 Generate with AI"

**Что делает:**
- Генерирует естественные фразы для практики
- Включает русский перевод
- Поддерживает фильтры по категории и сложности
- Автоматически сохраняет в базу данных

**Параметры:**
- `count`: количество фраз (1-10)
- `category`: greetings | transitions | compliments | hostile_handling | moderation | closing (опционально)
- `difficulty`: 1-5 (опционально)

**Файл:** `app/api/content/generate/phrases/route.ts`

---

### 8. `/api/content/generate/retelling-clip` (POST) ⭐ НОВОЕ
**Генерация клипов для Retelling**

**Используется в:**
- Admin Panel → Retelling Clips → "🤖 Generate with AI"

**Что делает:**
- Генерирует образовательный контент для пересказа
- Создает транскрипт и ключевые фразы
- Настраиваемая длительность
- Подходит для практики понимания

**Параметры:**
- `topic`: тема клипа (обязательно)
- `duration`: длительность в секундах (30-120)

**Файл:** `app/api/content/generate/retelling-clip/route.ts`

---

## 📚 Библиотеки и функции

### `lib/llm-adapter.ts`
**Адаптер для работы с разными LLM провайдерами**

**Поддерживаемые провайдеры:**
- ✅ Ollama (локально, бесплатно)
- ✅ OpenAI (GPT-4, GPT-3.5)
- ✅ Anthropic (Claude)
- ✅ Custom API

**Функции:**
- `createLLMAdapter()` - создание адаптера из .env
- `LLMAdapter.generate()` - генерация ответа

---

### `lib/llm-feedback.ts`
**Функции для генерации LLM-обратной связи**

**Основные функции:**

1. **`generateEnhancedFeedback(context)`**
   - Главная функция для enhanced feedback
   - Комбинирует rule-based и LLM feedback
   - Используется в `/api/feedback/enhanced`

2. **`generateLLMCommentary(llm, context)`**
   - Генерирует комментарий от AI
   - Анализирует performance
   - Выделяет сильные стороны и области улучшения

3. **`generateAlternativePhrasings(llm, context)`**
   - Генерирует альтернативные формулировки
   - Делает речь более естественной и профессиональной
   - 2-3 варианта на транскрипт

4. **`generateImprovementScript(llm, context, baseFeedback)`**
   - Создает персонализированный скрипт улучшения
   - 30-60 секунд чтения
   - Практические советы и упражнения

5. **`generateDiplomaticPhrasings(text, context?)`**
   - Генерирует дипломатические формулировки
   - Для ответов на сложные вопросы
   - Используется в `/api/llm/diplomatic-phrasings`

6. **`generateRetellingAnalysis(userRetelling, originalTranscript, keyPhrases)`** ⭐ НОВОЕ
   - Анализирует структуру и логику пересказа
   - Выявляет пропущенные ключевые моменты
   - Предоставляет рекомендации
   - Используется в `/api/llm/retelling-analysis`

7. **`generatePronunciationFeedback(userPhrase, targetPhrase)`** ⭐ НОВОЕ
   - Анализирует произношение и интонацию
   - Сравнивает с целевой фразой
   - Предоставляет советы по улучшению
   - Используется в `/api/llm/pronunciation-feedback`

---

## 🎨 Функции генерации контента (lib/llm-content-generator.ts) ⭐ НОВОЕ

8. **`generateAmaQuestions(count, category?, difficulty?)`**
   - Генерирует AMA вопросы для практики
   - Поддерживает фильтры
   - Возвращает массив вопросов с категориями и сложностью
   - Используется в `/api/content/generate/ama-questions`

9. **`generatePhrases(count, category?, difficulty?)`**
   - Генерирует фразы для практики
   - Включает английский текст и русский перевод
   - Поддерживает все категории фраз
   - Используется в `/api/content/generate/phrases`

10. **`generateRetellingClip(topic, duration)`**
    - Генерирует образовательный контент для пересказа
    - Создает транскрипт, ключевые фразы и описание
    - Настраиваемая длительность
    - Используется в `/api/content/generate/retelling-clip`

---

## ✅ Новые модули с LLM

### 2. **Retelling** (`/practice/retelling`) ⭐ НОВОЕ
**Анализ структуры и логики пересказа**

**Что делает LLM:**
- 📊 **Structure Analysis** - анализ структуры и логического потока пересказа
- 📝 **Missing Points** - список пропущенных ключевых моментов
- 💡 **Improvement Suggestions** - конкретные рекомендации по улучшению

**Как работает:**
1. Пользователь слушает аудио
2. Пересказывает услышанное
3. Нажимает "Analyze Retelling"
4. LLM анализирует структуру, логику и полноту пересказа

**API:** `/api/llm/retelling-analysis`

---

### 3. **Chunks & Phrases** (`/practice/chunks`) ⭐ НОВОЕ
**Анализ произношения и интонации**

**Что делает LLM:**
- 🎤 **Pronunciation Analysis** - анализ точности произношения
- 🎵 **Intonation Tips** - советы по интонации
- 📚 **Practice Suggestions** - рекомендации для практики

**Как работает:**
1. Пользователь записывает фразу
2. Нажимает "Calculate Similarity & Get Feedback"
3. LLM сравнивает произношение с целевой фразой
4. Предоставляет детальный анализ и советы

**API:** `/api/llm/pronunciation-feedback`

---

### 4. **Cold Call** (`/practice/cold-call`) ⭐ НОВОЕ
**Быстрая обратная связь для спонтанных ответов**

**Что делает LLM:**
- ⚡ **Quick Feedback** - быстрый анализ ответа
- 📊 **Relevance Score** - оценка релевантности ответа вопросу
- 💡 **Quick Tips** - краткие советы для улучшения

**Как работает:**
1. Пользователь отвечает на вопрос за 10 секунд
2. Нажимает "🤖 Get Quick AI Feedback"
3. LLM анализирует структуру и релевантность ответа
4. Предоставляет быструю обратную связь

**API:** `/api/feedback/enhanced` (использует существующий endpoint)

---

## 🎯 Где НЕ используется LLM (пока)

- ⚠️ **Shadowing** (`/practice/shadowing`)
  - Только accuracy, WER, dropped words
  - LLM можно добавить для детального анализа произношения и акцента

---

## 💡 Потенциальные улучшения

### Можно добавить LLM в:

1. **Chunks & Phrases:**
   - Анализ произношения и интонации
   - Альтернативные способы произношения фраз

2. **Shadowing:**
   - Детальный анализ акцента
   - Сравнение с native speaker
   - Рекомендации по улучшению произношения

3. **Retelling:**
   - Анализ логической структуры пересказа
   - Проверка связности и последовательности
   - Оценка использования ключевых фраз

4. **Cold Call:**
   - Быстрая обратная связь по структуре ответа
   - Оценка релевантности ответа вопросу
   - Рекомендации по улучшению спонтанности

---

## 🔧 Настройка

**Переменные окружения (.env):**
```env
LLM_PROVIDER=ollama          # ollama | openai | anthropic | custom
LLM_MODEL=llama3.2           # Модель для использования
LLM_BASE_URL=http://127.0.0.1:11434  # URL для Ollama или custom API
LLM_API_KEY=your-key         # Требуется для OpenAI/Anthropic
```

**Проверка статуса:**
- Откройте `/practice/ama` - индикатор вверху страницы
- Или: `http://localhost:3000/api/llm/status`

---

## 📊 Статистика использования

**Текущее состояние:**
- ✅ 4 модуля используют LLM для обратной связи:
  - AMA Simulation (полный анализ)
  - Retelling (анализ структуры)
  - Chunks & Phrases (анализ произношения)
  - Cold Call (быстрая обратная связь)
- ✅ **Генерация контента через LLM** ⭐ НОВОЕ:
  - AMA Questions (автогенерация вопросов)
  - Phrases (автогенерация фраз)
  - Retelling Clips (автогенерация клипов)
- ✅ 8 API endpoints для LLM (5 для feedback + 3 для генерации)
- ✅ 10 функций LLM (7 для feedback + 3 для генерации контента)
- ⚠️ 1 модуль без LLM (Shadowing - можно добавить)

**Где видно LLM в действии:**

1. **AMA Simulation** (`/practice/ama`):
   - Запишите ответ → "Analyze Response"
   - Увидите: 🤖 AI Feedback, ✨ Alternative Phrasings, 📚 Improvement Guide

2. **Retelling** (`/practice/retelling`): ⭐ НОВОЕ
   - Перескажите аудио → "Analyze Retelling"
   - Увидите: 📊 Structure Analysis, 📝 Missing Points, 💡 Suggestions

3. **Chunks & Phrases** (`/practice/chunks`): ⭐ НОВОЕ
   - Запишите фразу → "Calculate Similarity & Get Feedback"
   - Увидите: 🎤 Pronunciation Analysis, 🎵 Intonation Tips, 📚 Practice Suggestions

4. **Cold Call** (`/practice/cold-call`): ⭐ НОВОЕ
   - Ответьте за 10 секунд → "🤖 Get Quick AI Feedback"
   - Увидите: ⚡ Quick Feedback, 📊 Relevance Score, 💡 Quick Tips

---

## 🎨 Генерация контента через Admin Panel ⭐ НОВОЕ

**Где использовать:**

1. **Admin Panel** (`/admin`):
   - Откройте любой таб (Phrase Banks, AMA Questions, Retelling Clips)
   - Нажмите кнопку "🤖 Generate with AI" (появляется только если LLM доступна)
   - Настройте параметры генерации
   - Нажмите "Generate & Save"
   - Контент автоматически сохранится в базу данных

**Примеры использования:**

- **Генерация вопросов:** 5 friendly вопросов сложности 2
- **Генерация фраз:** 10 фраз категории "transitions"
- **Генерация клипов:** Клип на тему "Climate change" длительностью 60 секунд

