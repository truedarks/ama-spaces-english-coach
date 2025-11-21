'use client'

import { useState, useEffect } from 'react'
import Navigation from '@/components/Navigation'

type Tab = 'phrases' | 'questions' | 'shadowing' | 'retelling'

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>('phrases')
  const [phrases, setPhrases] = useState<any[]>([])
  const [questions, setQuestions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [llmStatus, setLlmStatus] = useState<'checking' | 'available' | 'unavailable' | null>(null)

  const loadPhrases = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/content/phrases')
      const data = await res.json()
      setPhrases(data)
    } catch (error) {
      console.error('Error loading phrases:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadQuestions = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/content/ama-questions')
      const data = await res.json()
      setQuestions(data)
    } catch (error) {
      console.error('Error loading questions:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'phrases') loadPhrases()
    if (activeTab === 'questions') loadQuestions()
    
    // Check LLM status
    checkLLMStatus()
  }, [activeTab])

  const checkLLMStatus = async () => {
    setLlmStatus('checking')
    try {
      const response = await fetch('/api/llm/status')
      if (response.ok) {
        const data = await response.json()
        setLlmStatus(data.available ? 'available' : 'unavailable')
      } else {
        setLlmStatus('unavailable')
      }
    } catch {
      setLlmStatus('unavailable')
    }
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Admin Panel - Content Management</h1>
          {llmStatus === 'checking' && (
            <div className="flex items-center gap-2 text-blue-600">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
              <span className="text-base font-semibold">Checking LLM...</span>
            </div>
          )}
          {llmStatus === 'available' && (
            <div className="flex items-center gap-2 text-green-700 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
              <span className="text-lg">✓</span>
              <span className="font-bold">LLM Available - AI Generation Enabled</span>
            </div>
          )}
          {llmStatus === 'unavailable' && (
            <div className="flex items-center gap-2 text-orange-700 bg-orange-50 px-3 py-2 rounded-lg border border-orange-200">
              <span className="text-lg">⚠</span>
              <span className="font-medium">LLM Unavailable - Manual Entry Only</span>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b">
          <button
            onClick={() => {
              setActiveTab('phrases')
              loadPhrases()
            }}
            className={`px-4 py-2 font-medium ${
              activeTab === 'phrases'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-700'
            }`}
          >
            Phrase Banks
          </button>
          <button
            onClick={() => {
              setActiveTab('questions')
              loadQuestions()
            }}
            className={`px-4 py-2 font-medium ${
              activeTab === 'questions'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-700'
            }`}
          >
            AMA Questions
          </button>
          <button
            onClick={() => setActiveTab('shadowing')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'shadowing'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-700'
            }`}
          >
            Shadowing Clips
          </button>
          <button
            onClick={() => setActiveTab('retelling')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'retelling'
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-gray-700'
            }`}
          >
            Retelling Clips
          </button>
        </div>

        {/* Content */}
        {activeTab === 'phrases' && (
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Phrase Banks</h2>
              <div className="flex gap-2">
                <PhraseGenerator onGenerated={loadPhrases} llmStatus={llmStatus} />
                <button
                  onClick={loadPhrases}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 font-medium"
                >
                  Refresh
                </button>
              </div>
            </div>
            {loading ? (
              <div className="text-lg font-semibold text-gray-900">Loading...</div>
            ) : (
              <div className="space-y-4">
                {phrases.map((phrase) => (
                  <div key={phrase.id} className="border-2 border-gray-200 p-4 rounded-lg bg-gray-50">
                    <div className="font-bold text-lg text-gray-900 mb-1">{phrase.phrase}</div>
                    <div className="text-base text-gray-700 mb-2">{phrase.translation}</div>
                    <div className="text-base font-semibold text-gray-800 mt-2">
                      Category: {phrase.category} | Difficulty: {phrase.difficulty}
                    </div>
                  </div>
                ))}
                <PhraseForm onSuccess={loadPhrases} />
              </div>
            )}
          </div>
        )}

        {activeTab === 'questions' && (
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">AMA Questions</h2>
              <div className="flex gap-2">
                <ColdCallQuestionGenerator onGenerated={loadQuestions} llmStatus={llmStatus} />
                <QuestionGenerator onGenerated={loadQuestions} llmStatus={llmStatus} />
                <button
                  onClick={loadQuestions}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 font-medium"
                >
                  Refresh
                </button>
              </div>
            </div>
            {loading ? (
              <div className="text-lg font-semibold text-gray-900">Loading...</div>
            ) : (
              <div className="space-y-4">
                {questions.map((q) => (
                  <div key={q.id} className="border-2 border-gray-200 p-4 rounded-lg bg-gray-50">
                    <div className="font-bold text-lg text-gray-900">{q.question}</div>
                    <div className="text-base font-semibold text-gray-800 mt-2">
                      Category: {q.category} | Difficulty: {q.difficulty}
                    </div>
                  </div>
                ))}
                <QuestionForm onSuccess={loadQuestions} />
              </div>
            )}
          </div>
        )}

        {activeTab === 'shadowing' && (
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Shadowing Clips</h2>
            <p className="text-gray-700 mb-4">Manage shadowing clips here</p>
            <ShadowingClipForm />
          </div>
        )}

        {activeTab === 'retelling' && (
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Retelling Clips</h2>
              {llmStatus === 'available' && <RetellingClipGenerator />}
            </div>
            <p className="text-gray-700 mb-4">Manage retelling clips here</p>
            <RetellingClipForm />
          </div>
        )}
      </div>
    </div>
    </>
  )
}

function PhraseForm({ onSuccess }: { onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    category: 'greetings',
    phrase: '',
    translation: '',
    difficulty: 1,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await fetch('/api/content/phrases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      onSuccess()
      setFormData({ category: 'greetings', phrase: '', translation: '', difficulty: 1 })
    } catch (error) {
      console.error('Error creating phrase:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-t-2 border-gray-200 pt-4 mt-4">
      <h3 className="font-bold text-lg text-gray-900 mb-4">Add New Phrase</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full border rounded px-3 py-2"
          >
            <option value="greetings">Greetings</option>
            <option value="transitions">Transitions</option>
            <option value="compliments">Compliments</option>
            <option value="hostile_handling">Hostile Handling</option>
            <option value="moderation">Moderation</option>
            <option value="closing">Closing</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Difficulty (1-5)</label>
          <input
            type="number"
            min="1"
            max="5"
            value={formData.difficulty}
            onChange={(e) => setFormData({ ...formData, difficulty: parseInt(e.target.value) })}
            className="w-full border-2 border-gray-300 rounded px-3 py-2 text-gray-900"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-bold text-gray-700 mb-1">Phrase (English)</label>
          <input
            type="text"
            value={formData.phrase}
            onChange={(e) => setFormData({ ...formData, phrase: e.target.value })}
            className="w-full border-2 border-gray-300 rounded px-3 py-2 text-gray-900"
            required
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-bold text-gray-700 mb-1">Translation (Russian)</label>
          <input
            type="text"
            value={formData.translation}
            onChange={(e) => setFormData({ ...formData, translation: e.target.value })}
            className="w-full border-2 border-gray-300 rounded px-3 py-2 text-gray-900"
          />
        </div>
      </div>
      <button
        type="submit"
        className="mt-4 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
      >
        Add Phrase
      </button>
    </form>
  )
}

function QuestionForm({ onSuccess }: { onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    category: 'friendly',
    question: '',
    difficulty: 1,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await fetch('/api/content/ama-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      onSuccess()
      setFormData({ category: 'friendly', question: '', difficulty: 1 })
    } catch (error) {
      console.error('Error creating question:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-t-2 border-gray-200 pt-4 mt-4">
      <h3 className="font-bold text-lg text-gray-900 mb-4">Add New Question</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full border-2 border-gray-300 rounded px-3 py-2 text-gray-900"
          >
            <option value="friendly">Friendly</option>
            <option value="technical">Technical</option>
            <option value="challenging">Challenging</option>
            <option value="off_topic">Off-topic</option>
            <option value="hostile">Hostile</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Difficulty (1-5)</label>
          <input
            type="number"
            min="1"
            max="5"
            value={formData.difficulty}
            onChange={(e) => setFormData({ ...formData, difficulty: parseInt(e.target.value) })}
            className="w-full border-2 border-gray-300 rounded px-3 py-2 text-gray-900"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-bold text-gray-700 mb-1">Question</label>
          <textarea
            value={formData.question}
            onChange={(e) => setFormData({ ...formData, question: e.target.value })}
            className="w-full border-2 border-gray-300 rounded px-3 py-2 text-gray-900"
            rows={3}
            required
          />
        </div>
      </div>
      <button
        type="submit"
        className="mt-4 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 font-semibold"
      >
        Add Question
      </button>
    </form>
  )
}

function ShadowingClipForm() {
  return (
    <div className="border-t-2 border-gray-200 pt-4 mt-4">
      <h3 className="font-bold text-lg text-gray-900 mb-4">Add Shadowing Clip</h3>
      <p className="text-gray-700">Form to upload audio and add transcript</p>
    </div>
  )
}

function RetellingClipForm() {
  return (
    <div className="border-t-2 border-gray-200 pt-4 mt-4">
      <h3 className="font-bold text-lg text-gray-900 mb-4">Add Retelling Clip</h3>
      <p className="text-gray-700">Form to upload audio, transcript, and key phrases</p>
    </div>
  )
}

function PhraseGenerator({ onGenerated, llmStatus }: { onGenerated: () => void; llmStatus: string | null }) {
  const [showForm, setShowForm] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [count, setCount] = useState(5)
  const [category, setCategory] = useState('')
  const [difficulty, setDifficulty] = useState('')

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const response = await fetch('/api/content/generate/phrases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          count: parseInt(count.toString()),
          category: category || undefined,
          difficulty: difficulty ? parseInt(difficulty) : undefined,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Save generated phrases
        for (const phrase of data.phrases) {
          await fetch('/api/content/phrases', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(phrase),
          })
        }
        alert(`Generated and saved ${data.phrases.length} phrases!`)
        setShowForm(false)
        onGenerated()
      } else {
        const error = await response.json()
        alert(`Error: ${error.error || 'Failed to generate phrases'}`)
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to generate phrases'}`)
    } finally {
      setGenerating(false)
    }
  }

  if (llmStatus !== 'available') {
    return null
  }

  return (
    <div>
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-medium"
        >
          🤖 Generate with AI
        </button>
      ) : (
        <div className="bg-green-50 border-2 border-green-200 p-4 rounded-lg mb-4">
          <h3 className="font-bold text-gray-900 mb-3">Generate Phrases with AI</h3>
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Count</label>
              <input
                type="number"
                min="1"
                max="10"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 5)}
                className="w-full border-2 border-gray-300 rounded px-2 py-1 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-2 py-1 text-gray-900"
              >
                <option value="">Any</option>
                <option value="greetings">Greetings</option>
                <option value="transitions">Transitions</option>
                <option value="compliments">Compliments</option>
                <option value="hostile_handling">Hostile Handling</option>
                <option value="moderation">Moderation</option>
                <option value="closing">Closing</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-2 py-1 text-gray-900"
              >
                <option value="">Any</option>
                <option value="1">1 - Easy</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5 - Hard</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
            >
              {generating ? 'Generating...' : 'Generate & Save'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function QuestionGenerator({ onGenerated, llmStatus }: { onGenerated: () => void; llmStatus: string | null }) {
  const [showForm, setShowForm] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [count, setCount] = useState(5)
  const [category, setCategory] = useState('')
  const [difficulty, setDifficulty] = useState('')

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const response = await fetch('/api/content/generate/ama-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          count: parseInt(count.toString()),
          category: category || undefined,
          difficulty: difficulty ? parseInt(difficulty) : undefined,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Save generated questions
        for (const question of data.questions) {
          await fetch('/api/content/ama-questions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(question),
          })
        }
        alert(`Generated and saved ${data.questions.length} questions!`)
        setShowForm(false)
        onGenerated()
      } else {
        const error = await response.json()
        alert(`Error: ${error.error || 'Failed to generate questions'}`)
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to generate questions'}`)
    } finally {
      setGenerating(false)
    }
  }

  if (llmStatus !== 'available') {
    return null
  }

  return (
    <div>
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-medium"
        >
          🤖 Generate with AI
        </button>
      ) : (
        <div className="bg-green-50 border-2 border-green-200 p-4 rounded-lg mb-4">
          <h3 className="font-bold text-gray-900 mb-3">Generate AMA Questions with AI</h3>
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Count</label>
              <input
                type="number"
                min="1"
                max="10"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 5)}
                className="w-full border-2 border-gray-300 rounded px-2 py-1 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-2 py-1 text-gray-900"
              >
                <option value="">Any</option>
                <option value="friendly">Friendly</option>
                <option value="technical">Technical</option>
                <option value="challenging">Challenging</option>
                <option value="off_topic">Off-topic</option>
                <option value="hostile">Hostile</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full border-2 border-gray-300 rounded px-2 py-1 text-gray-900"
              >
                <option value="">Any</option>
                <option value="1">1 - Easy</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5 - Hard</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
            >
              {generating ? 'Generating...' : 'Generate & Save'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ColdCallQuestionGenerator({ onGenerated, llmStatus }: { onGenerated: () => void; llmStatus: string | null }) {
  const [showForm, setShowForm] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [count, setCount] = useState(10)

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const response = await fetch('/api/content/generate/cold-call-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          count: parseInt(count.toString()),
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Save generated questions
        for (const question of data.questions) {
          await fetch('/api/content/ama-questions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(question),
          })
        }
        alert(`Generated and saved ${data.questions.length} Cold Call questions!`)
        setShowForm(false)
        onGenerated()
      } else {
        const error = await response.json()
        alert(`Error: ${error.error || 'Failed to generate Cold Call questions'}`)
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to generate Cold Call questions'}`)
    } finally {
      setGenerating(false)
    }
  }

  if (llmStatus !== 'available') {
    return null
  }

  return (
    <div>
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium"
        >
          ⚡ Generate Cold Call Questions
        </button>
      ) : (
        <div className="bg-blue-50 border-2 border-blue-200 p-4 rounded-lg mb-4">
          <h3 className="font-bold text-gray-900 mb-3">Generate Cold Call Questions with AI</h3>
          <div className="mb-3">
            <label className="block text-sm font-bold text-gray-700 mb-1">Count (5-20)</label>
            <input
              type="number"
              min="5"
              max="20"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value) || 10)}
              className="w-full border-2 border-gray-300 rounded px-2 py-1 text-gray-900"
            />
            <p className="text-xs text-gray-600 mt-1">Cold Call questions are quick-response questions (5-10 seconds to answer)</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
            >
              {generating ? 'Generating...' : 'Generate & Save'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function RetellingClipGenerator() {
  const [showForm, setShowForm] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [topic, setTopic] = useState('')
  const [duration, setDuration] = useState(60)

  const handleGenerate = async () => {
    if (!topic.trim()) {
      alert('Please enter a topic')
      return
    }

    setGenerating(true)
    try {
      const response = await fetch('/api/content/generate/retelling-clip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          duration: parseInt(duration.toString()),
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const clip = data.clip
        
        // Save to database
        try {
          const saveResponse = await fetch('/api/content/retelling-clips', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: clip.title,
              description: clip.description || '',
              audioUrl: '', // Audio URL would need to be generated separately
              transcript: clip.transcript,
              keyPhrases: clip.keyPhrases || [],
              duration: parseInt(duration.toString()),
              difficulty: 2, // Default difficulty
            }),
          })

          if (saveResponse.ok) {
            alert(`Generated and saved clip: "${clip.title}"`)
            setShowForm(false)
            setTopic('')
          } else {
            const error = await saveResponse.json()
            alert(`Clip generated but failed to save: ${error.error || 'Unknown error'}\n\nYou can copy the data from console.`)
            console.log('Generated clip (not saved):', clip)
          }
        } catch (saveError: any) {
          alert(`Clip generated but failed to save: ${saveError.message}\n\nYou can copy the data from console.`)
          console.log('Generated clip (not saved):', clip)
        }
      } else {
        const error = await response.json()
        alert(`Error: ${error.error || 'Failed to generate clip'}`)
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to generate clip'}`)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div>
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-medium"
        >
          🤖 Generate with AI
        </button>
      ) : (
        <div className="bg-green-50 border-2 border-green-200 p-4 rounded-lg mb-4">
          <h3 className="font-bold text-gray-900 mb-3">Generate Retelling Clip with AI</h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Topic</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Climate change, Technology trends..."
                className="w-full border-2 border-gray-300 rounded px-2 py-1 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Duration (seconds)</label>
              <input
                type="number"
                min="30"
                max="120"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 60)}
                className="w-full border-2 border-gray-300 rounded px-2 py-1 text-gray-900"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleGenerate}
              disabled={generating || !topic.trim()}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
            >
              {generating ? 'Generating...' : 'Generate'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

