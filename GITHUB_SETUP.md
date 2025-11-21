# 🚀 Публикация на GitHub

Инструкция по публикации проекта на GitHub.

## Шаг 1: Создайте репозиторий на GitHub

1. Зайдите на https://github.com
2. Нажмите кнопку **"New"** (или **"+"** → **"New repository"**)
3. Заполните:
   - **Repository name**: `ama-spaces-english-coach` (или любое другое имя)
   - **Description**: `Production-ready English coaching app for AMA & Spaces conversations with AI-powered feedback`
   - **Visibility**: Public (или Private)
   - **НЕ** добавляйте README, .gitignore или LICENSE (они уже есть)
4. Нажмите **"Create repository"**

## Шаг 2: Подключите локальный репозиторий к GitHub

GitHub покажет инструкции. Выполните команды:

```bash
# Добавьте remote (замените YOUR_USERNAME на ваш GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/ama-spaces-english-coach.git

# Или если используете SSH:
git remote add origin git@github.com:YOUR_USERNAME/ama-spaces-english-coach.git
```

## Шаг 3: Создайте первый коммит

```bash
git add .
git commit -m "Initial commit: AMA & Spaces English Coach

- Complete Next.js application with TypeScript
- 5 practice modules (Chunks, AMA, Shadowing, Retelling, Cold Call)
- LLM integration (Ollama, OpenAI, Anthropic)
- AI-powered content generation
- One-command installation scripts
- Docker support
- Comprehensive documentation"
```

## Шаг 4: Загрузите на GitHub

```bash
git branch -M main
git push -u origin main
```

Если GitHub требует аутентификацию:
- Используйте Personal Access Token вместо пароля
- Или настройте SSH ключи

## Шаг 5: Настройте репозиторий (опционально)

### Добавьте описание и темы

На странице репозитория:
1. Нажмите **⚙️ Settings** (справа)
2. Добавьте **Topics**: `nextjs`, `typescript`, `english-learning`, `llm`, `ollama`, `education`, `speech-recognition`
3. Добавьте **Website**: `http://localhost:3000` (или ваш production URL)

### Настройте GitHub Pages (опционально)

Если хотите опубликовать документацию:
1. Settings → Pages
2. Source: `main` branch, `/docs` folder
3. Save

## Шаг 6: Создайте Release (опционально)

1. Перейдите в **Releases** → **Create a new release**
2. Tag: `v1.0.0`
3. Title: `v1.0.0 - Initial Release`
4. Description: Скопируйте из README.md
5. Publish release

## ✅ Готово!

Ваш репозиторий теперь доступен по адресу:
`https://github.com/YOUR_USERNAME/ama-spaces-english-coach`

---

## 📋 Чеклист перед публикацией

- [x] README.md создан и заполнен
- [x] LICENSE добавлен
- [x] .gitignore настроен
- [x] .gitattributes настроен
- [x] GitHub workflows добавлены
- [x] Issue templates созданы
- [x] PR template создан
- [x] CONTRIBUTING.md создан
- [x] Все секретные данные в .env (не коммитятся)
- [x] База данных не коммитится (в .gitignore)

---

## 🔐 Безопасность

**НЕ коммитьте:**
- `.env` файлы
- `dev.db` (база данных)
- `node_modules/`
- Личные API ключи
- Пароли и токены

Все это уже добавлено в `.gitignore`.

---

## 📝 После публикации

1. Обновите ссылки в README.md (замените `YOUR_USERNAME`)
2. Добавьте badges (если нужно)
3. Настройте GitHub Actions secrets (для CI/CD)
4. Добавьте collaborators (если работаете в команде)

---

## 🎉 Поздравляем!

Ваш проект теперь на GitHub! 🚀

