import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PaperPlaneTilt, ChatDots, X } from '@phosphor-icons/react'

const API_BASE = import.meta.env.DEV ? 'http://localhost:8000' : '/api'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface AblationData {
  normal_prob: number
  anemia_prob: number
  mean_r: number
  mean_g: number
  mean_b: number
  std_r: number
  std_g: number
  std_b: number
}

interface Recommendations {
  action: string
  prevention: string
  risks: string
  treatment: string
  lifestyle: string
}

interface InlineChatProps {
  detectionResult: 'Normal' | 'Anemia'
  confidence: number
  accuracy: string
  description: string
  symptoms: string
  recommendations: Recommendations
  ablation: AblationData
}

const QUICK_ASKS_ANEMIA = [
  'What foods help with anemia?',
  'Should I see a doctor?',
  'What does this result mean?',
  'How serious is anemia?',
]

const QUICK_ASKS_NORMAL = [
  'How can I stay healthy?',
  'What does this confidence score mean?',
  'How often should I get checked?',
  'What causes anemia?',
]

export default function InlineChat({ detectionResult, confidence, accuracy, description, symptoms, recommendations, ablation }: InlineChatProps) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const quickAsks = detectionResult === 'Anemia' ? QUICK_ASKS_ANEMIA : QUICK_ASKS_NORMAL

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const sendMessage = async (text: string) => {
    if (!text.trim() || streaming) return

    const trimmed = text.trim().slice(0, 500) // Client-side cap matching backend
    const userMsg: ChatMessage = { role: 'user', content: trimmed }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setStreaming(true)

    // Add placeholder assistant message
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-10),
          detection_result: detectionResult,
          confidence,
          accuracy,
          description,
          symptoms,
          recommendations,
          ablation,
        }),
      })

      if (!res.ok) {
        // Show guardrail/validation message from server
        let errMsg = 'Sorry, I could not process your request right now.'
        try {
          const errData = await res.json()
          if (errData.detail) errMsg = errData.detail
        } catch {}
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: 'assistant', content: errMsg }
          return updated
        })
        setStreaming(false)
        return
      }

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) throw new Error('No stream reader')

      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6).trim()
          if (data === '[DONE]') continue

          try {
            const parsed = JSON.parse(data)
            const delta = parsed.choices?.[0]?.delta
            // Step 3.7 Flash is a reasoning model: it outputs reasoning_content
            // (chain-of-thought) first, then actual content. We only show content.
            const text = delta?.content
            if (text) {
              fullText += text
              setMessages((prev) => {
                const updated = [...prev]
                updated[updated.length - 1] = { role: 'assistant', content: fullText }
                return updated
              })
            }
          } catch {
            // Skip unparseable chunks
          }
        }
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev]
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'Sorry, I could not process your request right now. Please try again.',
        }
        return updated
      })
    } finally {
      setStreaming(false)
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-4 w-full flex items-center justify-center gap-2 py-3 text-sm font-medium text-zinc-400 border border-zinc-800 hover:border-zinc-600 hover:text-zinc-200 bg-zinc-900/20 transition-all duration-200"
      >
        <ChatDots size={16} />
        Ask a follow-up question
      </button>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="mt-4 border border-zinc-800 bg-zinc-900/30 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-800/60">
        <div className="flex items-center gap-2">
          <ChatDots size={16} className="text-blue-500" />
          <span className="text-xs font-semibold text-zinc-300 tracking-wide uppercase">
            Health Assistant
          </span>
        </div>
        <button
          onClick={() => setOpen(false)}
          className="text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      {/* Messages area */}
      <div ref={scrollRef} className="max-h-72 overflow-y-auto px-5 py-4 space-y-4">
        {messages.length === 0 && (
          <div>
            <p className="text-xs text-zinc-500 mb-3">Quick questions:</p>
            <div className="flex flex-wrap gap-2">
              {quickAsks.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-300 border border-zinc-700 hover:border-blue-600/50 hover:text-blue-400 transition-all duration-200"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600/20 text-zinc-200 border border-blue-600/30'
                  : 'bg-zinc-800/50 text-zinc-300 border border-zinc-700/50'
              }`}
            >
              {msg.content || (
                <span className="inline-block w-2 h-4 bg-zinc-500 animate-pulse" />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="px-5 py-3 border-t border-zinc-800/60">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            sendMessage(input)
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your results..."
            disabled={streaming}
            maxLength={500}
            className="flex-1 bg-zinc-800/50 border border-zinc-700 text-sm text-zinc-200 px-3 py-2 placeholder-zinc-500 focus:outline-none focus:border-blue-600/50 transition-colors disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || streaming}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:hover:bg-blue-600 transition-colors"
          >
            <PaperPlaneTilt size={16} weight="bold" className="text-white" />
          </button>
        </form>
        {input.length > 400 && (
          <p className="text-[10px] text-zinc-600 mt-1 text-right">
            {input.length}/500
          </p>
        )}
      </div>
    </motion.div>
  )
}
