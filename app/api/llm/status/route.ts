import { NextResponse } from 'next/server'
import { createLLMAdapter } from '@/lib/llm-adapter'

export async function GET() {
  try {
    const llm = createLLMAdapter()
    
    if (!llm) {
      return NextResponse.json({
        available: false,
        error: 'LLM not configured. Check LLM_PROVIDER in .env',
      })
    }

    // Try a simple test call to verify LLM is working
    try {
      const testResponse = await llm.generate([
        { role: 'user', content: 'Say "OK" if you can read this.' },
      ], { maxTokens: 10 })
      
      return NextResponse.json({
        available: true,
        provider: process.env.LLM_PROVIDER || 'unknown',
        model: process.env.LLM_MODEL || 'default',
        testResponse: testResponse.content.substring(0, 50),
      })
    } catch (error: any) {
      return NextResponse.json({
        available: false,
        error: `LLM configured but not responding: ${error.message}`,
        provider: process.env.LLM_PROVIDER || 'unknown',
      })
    }
  } catch (error: any) {
    return NextResponse.json({
      available: false,
      error: error.message || 'Unknown error',
    })
  }
}

