# Content Management Guide

This guide explains how to manually add and manage content in the AMA & Spaces English Coach application.

## Overview

All content is stored in PostgreSQL and managed through:
1. Admin Panel (`/admin`) - Web interface
2. API endpoints - Programmatic access
3. Prisma Studio - Direct database editing

## Content Types

### 1. Phrase Banks

Phrases are organized by category:
- `greetings` - Opening statements
- `transitions` - Segue phrases
- `compliments` - Positive acknowledgments
- `hostile_handling` - Managing difficult questions
- `moderation` - Conversation control
- `closing` - Ending statements

**Required Fields:**
- `category`: One of the categories above
- `phrase`: English phrase text
- `translation`: Russian translation (optional)
- `difficulty`: 1-5 (1 = easiest, 5 = hardest)

**Example:**
```json
{
  "category": "greetings",
  "phrase": "Welcome, everyone! Thanks for joining today.",
  "translation": "Добро пожаловать всем! Спасибо, что присоединились сегодня.",
  "difficulty": 1
}
```

### 2. AMA Questions

Questions are categorized by type:
- `friendly` - Warm, supportive questions
- `technical` - Detailed, specific questions
- `challenging` - Thought-provoking questions
- `off_topic` - Unrelated questions
- `hostile` - Confrontational questions

**Required Fields:**
- `category`: Question category
- `question`: Question text
- `difficulty`: 1-5
- `suggestedMarkers`: Array of diplomatic phrases to suggest (optional)

**Example:**
```json
{
  "category": "challenging",
  "question": "What are the main weaknesses of your approach?",
  "difficulty": 4,
  "suggestedMarkers": ["I appreciate the question", "That's a challenging point"]
}
```

### 3. Shadowing Clips

Audio clips for shadowing practice.

**Required Fields:**
- `title`: Clip title
- `audioUrl`: URL to audio file (or path)
- `transcript`: Full transcript text
- `duration`: Length in seconds
- `difficulty`: 1-5

**Example:**
```json
{
  "title": "Introduction to Technology",
  "audioUrl": "/audio/shadowing/intro-tech.mp3",
  "transcript": "Technology has transformed the way we communicate...",
  "duration": 45,
  "difficulty": 2
}
```

### 4. Retelling Clips

Audio clips for retelling practice with key phrases.

**Required Fields:**
- `title`: Clip title
- `audioUrl`: URL to audio file
- `transcript`: Full transcript
- `keyPhrases`: Array of key phrases/concepts to check for
- `duration`: Length in seconds
- `difficulty`: 1-5

**Example:**
```json
{
  "title": "Climate Change Discussion",
  "audioUrl": "/audio/retelling/climate.mp3",
  "transcript": "Climate change is one of the most pressing issues...",
  "keyPhrases": [
    "climate change",
    "global warming",
    "carbon emissions",
    "renewable energy"
  ],
  "duration": 90,
  "difficulty": 3
}
```

## Adding Content via Admin Panel

1. Navigate to `http://localhost:3000/admin`
2. Select the content type tab
3. Fill in the form
4. Click "Add" button
5. Content is immediately available in practice modules

## Adding Content via API

### Phrases

```bash
curl -X POST http://localhost:3000/api/content/phrases \
  -H "Content-Type: application/json" \
  -d '{
    "category": "transitions",
    "phrase": "Moving on to the next point...",
    "translation": "Переходя к следующему пункту...",
    "difficulty": 2
  }'
```

### AMA Questions

```bash
curl -X POST http://localhost:3000/api/content/ama-questions \
  -H "Content-Type: application/json" \
  -d '{
    "category": "friendly",
    "question": "What inspired you to start this project?",
    "difficulty": 1,
    "suggestedMarkers": ["I appreciate the question"]
  }'
```

### Shadowing Clips

```bash
curl -X POST http://localhost:3000/api/content/shadowing-clips \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Clip Title",
    "audioUrl": "/audio/clip.mp3",
    "transcript": "Full transcript text here...",
    "duration": 60,
    "difficulty": 2
  }'
```

### Retelling Clips

```bash
curl -X POST http://localhost:3000/api/content/retelling-clips \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Clip Title",
    "audioUrl": "/audio/clip.mp3",
    "transcript": "Full transcript text here...",
    "keyPhrases": ["key phrase 1", "key phrase 2"],
    "duration": 90,
    "difficulty": 2
  }'
```

## Adding Content via Prisma Studio

1. Run `npm run db:studio`
2. Open the content table (e.g., `PhraseBank`)
3. Click "Add record"
4. Fill in fields
5. Save

## Audio File Management

### Local Development

Store audio files in `public/audio/`:
```
public/
  audio/
    shadowing/
      clip1.mp3
      clip2.mp3
    retelling/
      clip1.mp3
    phrases/
      phrase1.mp3
```

Reference in database as: `/audio/shadowing/clip1.mp3`

### Production

Upload to S3-compatible storage and use full URLs:
- `https://your-bucket.s3.amazonaws.com/audio/clip1.mp3`

## Content Guidelines

### Phrase Banks

- Keep phrases natural and conversational
- Provide accurate Russian translations
- Set appropriate difficulty (1 = beginner, 5 = advanced)
- Cover all 6 categories evenly

### AMA Questions

- Write questions as they would appear in real AMAs
- Include variety in difficulty and tone
- Add suggested markers for challenging questions
- Balance categories (aim for 10+ per category)

### Shadowing Clips

- Use clear, native speaker audio
- Keep duration 30-90 seconds
- Provide accurate transcripts
- Vary topics and difficulty

### Retelling Clips

- Include 3-7 key phrases per clip
- Key phrases should be distinct concepts
- Test coverage scoring with sample retellings
- Ensure audio quality is high

## Bulk Import

For bulk imports, use the seed file as a template:

1. Edit `prisma/seed.ts`
2. Add your content to the arrays
3. Run `npm run db:seed`

Note: The seed file will skip duplicates, so it's safe to run multiple times.

## Quality Checklist

Before adding content:

- [ ] English text is grammatically correct
- [ ] Russian translation is accurate (if provided)
- [ ] Difficulty level is appropriate
- [ ] Audio files are accessible (if applicable)
- [ ] Key phrases are distinct and testable (for retelling)
- [ ] Content fits the category

## Troubleshooting

**Content not appearing in practice modules:**
- Check that content is in the database
- Verify difficulty filters match
- Ensure API endpoints are working

**Audio not playing:**
- Check file path/URL is correct
- Verify file exists and is accessible
- Check browser console for errors

**Feedback not generating:**
- Verify metrics are being calculated
- Check feedback thresholds in `lib/feedback.ts`
- Ensure transcript is not empty

