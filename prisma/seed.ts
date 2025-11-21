import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Seed Phrase Banks
  const phrases = [
    // Greetings
    {
      category: 'greetings',
      phrase: 'Welcome, everyone! Thanks for joining today.',
      translation: 'Добро пожаловать всем! Спасибо, что присоединились сегодня.',
      difficulty: 1,
    },
    {
      category: 'greetings',
      phrase: 'Hello and thank you for being here.',
      translation: 'Привет и спасибо, что вы здесь.',
      difficulty: 1,
    },
    {
      category: 'greetings',
      phrase: 'I\'m excited to have this conversation with you all.',
      translation: 'Я рад провести этот разговор со всеми вами.',
      difficulty: 2,
    },
    // Transitions
    {
      category: 'transitions',
      phrase: 'Moving on to the next point...',
      translation: 'Переходя к следующему пункту...',
      difficulty: 2,
    },
    {
      category: 'transitions',
      phrase: 'Let me shift gears for a moment...',
      translation: 'Позвольте мне на мгновение переключиться...',
      difficulty: 3,
    },
    {
      category: 'transitions',
      phrase: 'That brings us to...',
      translation: 'Это подводит нас к...',
      difficulty: 2,
    },
    // Compliments
    {
      category: 'compliments',
      phrase: 'That\'s a really insightful question.',
      translation: 'Это действительно проницательный вопрос.',
      difficulty: 2,
    },
    {
      category: 'compliments',
      phrase: 'I appreciate you bringing that up.',
      translation: 'Я ценю, что вы это подняли.',
      difficulty: 2,
    },
    {
      category: 'compliments',
      phrase: 'You\'ve raised an excellent point.',
      translation: 'Вы подняли отличный вопрос.',
      difficulty: 2,
    },
    // Hostile Handling
    {
      category: 'hostile_handling',
      phrase: 'I understand your concern. Let me address that directly.',
      translation: 'Я понимаю ваше беспокойство. Позвольте мне ответить на это напрямую.',
      difficulty: 3,
    },
    {
      category: 'hostile_handling',
      phrase: 'I appreciate the question, even if we may disagree.',
      translation: 'Я ценю вопрос, даже если мы можем не согласиться.',
      difficulty: 3,
    },
    {
      category: 'hostile_handling',
      phrase: 'That\'s a challenging point. Here\'s my perspective...',
      translation: 'Это сложный момент. Вот моя точка зрения...',
      difficulty: 3,
    },
    // Moderation
    {
      category: 'moderation',
      phrase: 'Let\'s keep the conversation focused on the topic.',
      translation: 'Давайте сосредоточимся на теме разговора.',
      difficulty: 2,
    },
    {
      category: 'moderation',
      phrase: 'I\'d like to give others a chance to speak.',
      translation: 'Я хотел бы дать другим возможность высказаться.',
      difficulty: 2,
    },
    // Closing
    {
      category: 'closing',
      phrase: 'Thank you all for your thoughtful questions today.',
      translation: 'Спасибо всем за ваши вдумчивые вопросы сегодня.',
      difficulty: 2,
    },
    {
      category: 'closing',
      phrase: 'I really enjoyed our conversation. Stay in touch!',
      translation: 'Мне очень понравился наш разговор. Оставайтесь на связи!',
      difficulty: 2,
    },
    {
      category: 'closing',
      phrase: 'That\'s all the time we have. Thanks for joining!',
      translation: 'Это все время, которое у нас есть. Спасибо, что присоединились!',
      difficulty: 1,
    },
  ]

  for (const phrase of phrases) {
    await prisma.phraseBank.create({
      data: phrase,
    }).catch(() => {
      // Ignore duplicates
    })
  }

  console.log(`Seeded ${phrases.length} phrases`)

  // Seed AMA Questions
  const amaQuestions = [
    // Friendly
    {
      category: 'friendly',
      question: 'What inspired you to start this project?',
      difficulty: 1,
      suggestedMarkers: ['I appreciate the question', 'That\'s a great question'],
    },
    {
      category: 'friendly',
      question: 'Can you tell us about your background?',
      difficulty: 1,
      suggestedMarkers: ['Thank you for asking', 'I\'d be happy to'],
    },
    // Technical
    {
      category: 'technical',
      question: 'How does the technical architecture work?',
      difficulty: 3,
      suggestedMarkers: ['Let me clarify', 'That\'s a technical question'],
    },
    {
      category: 'technical',
      question: 'What are the performance considerations?',
      difficulty: 4,
      suggestedMarkers: ['Great technical question', 'Let me break this down'],
    },
    // Challenging
    {
      category: 'challenging',
      question: 'What are the main weaknesses of your approach?',
      difficulty: 4,
      suggestedMarkers: ['I appreciate the question', 'That\'s a challenging point'],
    },
    {
      category: 'challenging',
      question: 'How do you respond to criticism?',
      difficulty: 3,
      suggestedMarkers: ['I understand the concern', 'Let me address that'],
    },
    // Off-topic
    {
      category: 'off_topic',
      question: 'What\'s your favorite food?',
      difficulty: 1,
      suggestedMarkers: ['That\'s an interesting question', 'Let me shift gears'],
    },
    // Hostile
    {
      category: 'hostile',
      question: 'Why should anyone trust what you\'re saying?',
      difficulty: 5,
      suggestedMarkers: ['I understand your concern', 'Let me address that directly'],
    },
    {
      category: 'hostile',
      question: 'This seems like a waste of time. Why are you doing this?',
      difficulty: 5,
      suggestedMarkers: ['I appreciate the question, even if we may disagree', 'Here\'s my perspective'],
    },
  ]

  for (const question of amaQuestions) {
    await prisma.amaQuestion.create({
      data: {
        ...question,
        suggestedMarkers: question.suggestedMarkers ? JSON.stringify(question.suggestedMarkers) : null,
      },
    })
  }

  console.log(`Seeded ${amaQuestions.length} AMA questions`)

  console.log('Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

