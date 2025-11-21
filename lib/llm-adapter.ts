// LLM Adapter for interchangeable LLM providers
// Supports OpenAI, Anthropic, and other compatible APIs

export interface LLMConfig {
  provider: 'openai' | 'anthropic' | 'custom' | 'ollama'
  apiKey: string
  baseURL?: string
  model?: string
}

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface LLMResponse {
  content: string
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export class LLMAdapter {
  private config: LLMConfig

  constructor(config: LLMConfig) {
    this.config = config
  }

  async generate(
    messages: LLMMessage[],
    options?: {
      temperature?: number
      maxTokens?: number
    }
  ): Promise<LLMResponse> {
    switch (this.config.provider) {
      case 'openai':
        return this.callOpenAI(messages, options)
      case 'anthropic':
        return this.callAnthropic(messages, options)
      case 'ollama':
        return this.callOllama(messages, options)
      case 'custom':
        return this.callCustom(messages, options)
      default:
        throw new Error(`Unsupported provider: ${this.config.provider}`)
    }
  }

  private async callOpenAI(
    messages: LLMMessage[],
    options?: { temperature?: number; maxTokens?: number }
  ): Promise<LLMResponse> {
    const url = this.config.baseURL || 'https://api.openai.com/v1/chat/completions'
    const model = this.config.model || 'gpt-4o-mini'

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1000,
      }),
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(`OpenAI API error: ${error.error?.message || JSON.stringify(error)}`)
    }

    const data = await response.json()
    return {
      content: data.choices[0]?.message?.content || '',
      usage: data.usage
        ? {
            promptTokens: data.usage.prompt_tokens,
            completionTokens: data.usage.completion_tokens,
            totalTokens: data.usage.total_tokens,
          }
        : undefined,
    }
  }

  private async callAnthropic(
    messages: LLMMessage[],
    options?: { temperature?: number; maxTokens?: number }
  ): Promise<LLMResponse> {
    const url = this.config.baseURL || 'https://api.anthropic.com/v1/messages'
    const model = this.config.model || 'claude-3-5-sonnet-20241022'

    // Convert messages format for Anthropic
    const systemMessage = messages.find((m) => m.role === 'system')
    const conversationMessages = messages.filter((m) => m.role !== 'system')

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        system: systemMessage?.content,
        messages: conversationMessages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1000,
      }),
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(`Anthropic API error: ${error.error?.message || JSON.stringify(error)}`)
    }

    const data = await response.json()
    return {
      content: data.content[0]?.text || '',
      usage: data.usage
        ? {
            promptTokens: data.usage.input_tokens,
            completionTokens: data.usage.output_tokens,
            totalTokens: data.usage.input_tokens + data.usage.output_tokens,
          }
        : undefined,
    }
  }

  private async callOllama(
    messages: LLMMessage[],
    options?: { temperature?: number; maxTokens?: number }
  ): Promise<LLMResponse> {
    // Use 127.0.0.1 instead of localhost to avoid IPv6 issues
    const defaultURL = 'http://127.0.0.1:11434'
    const baseURL = this.config.baseURL || defaultURL
    const model = this.config.model || 'llama3.2'

    // Convert messages to Ollama format
    // Ollama uses a simple prompt format, so we combine messages
    const systemMessage = messages.find((m) => m.role === 'system')
    const userMessages = messages.filter((m) => m.role === 'user')
    const assistantMessages = messages.filter((m) => m.role === 'assistant')

    // Build prompt for Ollama
    let prompt = ''
    if (systemMessage) {
      prompt += `System: ${systemMessage.content}\n\n`
    }
    
    // Combine conversation
    for (let i = 0; i < Math.max(userMessages.length, assistantMessages.length); i++) {
      if (userMessages[i]) {
        prompt += `User: ${userMessages[i].content}\n`
      }
      if (assistantMessages[i]) {
        prompt += `Assistant: ${assistantMessages[i].content}\n`
      }
    }
    prompt += 'Assistant:'

    try {
      const response = await fetch(`${baseURL}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          prompt,
          stream: false,
          options: {
            temperature: options?.temperature ?? 0.7,
            num_predict: options?.maxTokens ?? 1000,
          },
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        let errorData
        try {
          errorData = JSON.parse(errorText)
        } catch {
          errorData = { error: errorText || 'Unknown error' }
        }
        throw new Error(`Ollama API error (${response.status}): ${errorData.error || JSON.stringify(errorData)}`)
      }

      const data = await response.json()
      return {
        content: data.response || '',
        usage: data.eval_count
          ? {
              promptTokens: data.prompt_eval_count || 0,
              completionTokens: data.eval_count || 0,
              totalTokens: (data.prompt_eval_count || 0) + (data.eval_count || 0),
            }
          : undefined,
      }
    } catch (error: any) {
      // Provide more helpful error messages
      if (error.message?.includes('fetch failed') || error.message?.includes('ECONNREFUSED')) {
        throw new Error(`Cannot connect to Ollama at ${baseURL}. Make sure Ollama is running: ollama serve`)
      }
      throw error
    }
  }

  private async callCustom(
    messages: LLMMessage[],
    options?: { temperature?: number; maxTokens?: number }
  ): Promise<LLMResponse> {
    if (!this.config.baseURL) {
      throw new Error('Custom provider requires baseURL')
    }

    const response = await fetch(this.config.baseURL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.config.apiKey !== 'ollama' ? `Bearer ${this.config.apiKey}` : undefined,
      } as any,
      body: JSON.stringify({
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1000,
      }),
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }))
      throw new Error(`Custom API error: ${error.error?.message || JSON.stringify(error)}`)
    }

    const data = await response.json()
    return {
      content: data.content || data.text || '',
      usage: data.usage,
    }
  }
}

// Factory function to create LLM adapter from environment
export function createLLMAdapter(): LLMAdapter | null {
  const provider = (process.env.LLM_PROVIDER || 'openai').toLowerCase() as 'openai' | 'anthropic' | 'custom' | 'ollama'
  const apiKey = process.env.LLM_API_KEY

  // Ollama doesn't require API key, but we check for other providers
  if (provider !== 'ollama' && !apiKey) {
    console.warn('LLM_API_KEY not set. LLM features will be disabled.')
    return null
  }

  // Auto-detect Ollama if baseURL points to localhost:11434 or 127.0.0.1:11434
  const baseURL = process.env.LLM_BASE_URL
  const detectedProvider = baseURL?.includes('localhost:11434') || baseURL?.includes('127.0.0.1:11434')
    ? 'ollama'
    : provider

  return new LLMAdapter({
    provider: detectedProvider,
    apiKey: apiKey || 'ollama', // Ollama doesn't need real key
    // Use 127.0.0.1 instead of localhost to avoid IPv6 issues
    baseURL: baseURL || (detectedProvider === 'ollama' ? 'http://127.0.0.1:11434' : undefined),
    model: process.env.LLM_MODEL || (detectedProvider === 'ollama' ? 'llama3.2' : undefined),
  })
}

