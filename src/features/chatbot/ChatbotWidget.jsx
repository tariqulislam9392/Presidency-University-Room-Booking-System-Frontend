import { useEffect, useRef, useState } from 'react'
import {
  Bot,
  LoaderCircle,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react'
import { sendChatMessage } from './chatbotService.js'

const maxMessageLength = 1000
const maxHistoryLength = 8
const welcomeMessage = {
  id: 'welcome',
  role: 'assistant',
  isWelcome: true,
  content:
    "Hi! I’m PU Booking AI Assistant. Ask in English or বাংলা about room booking, cancellations, statuses, profiles, or admin workflows. I can explain the steps, but I can’t make changes for you.",
}

function getErrorMessage(error) {
  const status = error.response?.status
  const detail = error.response?.data?.detail

  if (status === 401) {
    return 'Your session has expired. Sign in again to use the assistant.'
  }
  if (status === 429) {
    return 'You have reached the message limit. Please wait a minute and try again.'
  }
  if (status === 503 && typeof detail === 'string') {
    return detail
  }
  if (status === 502) {
    return 'The assistant is temporarily unavailable. Please try again shortly.'
  }

  return 'Your message could not be sent. Please try again.'
}

function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([welcomeMessage])
  const [draft, setDraft] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const isSendingRef = useRef(false)
  const messageIdRef = useRef(0)
  const triggerRef = useRef(null)
  const inputRef = useRef(null)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
    }
  }, [isOpen])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [errorMessage, isOpen, isSending, messages])

  function closeChat() {
    setIsOpen(false)
    window.requestAnimationFrame(() => triggerRef.current?.focus())
  }

  function handlePanelKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeChat()
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const message = draft.trim()

    if (!message || isSendingRef.current) {
      return
    }

    isSendingRef.current = true
    setIsSending(true)
    setErrorMessage('')

    const userMessage = {
      id: `chat-${++messageIdRef.current}`,
      role: 'user',
      content: message,
    }
    const history = messages
      .filter(
        (item) =>
          !item.isWelcome &&
          !item.failed &&
          item.content.length <= maxMessageLength,
      )
      .slice(-maxHistoryLength)
      .map(({ role, content }) => ({ role, content }))

    setMessages((current) => [...current, userMessage])
    setDraft('')

    try {
      const result = await sendChatMessage({ message, history })
      if (typeof result?.reply !== 'string' || !result.reply.trim()) {
        throw new Error('The assistant returned an empty response.')
      }

      setMessages((current) => [
        ...current,
        {
          id: `chat-${++messageIdRef.current}`,
          role: 'assistant',
          content: result.reply.trim(),
        },
      ])
    } catch (error) {
      setMessages((current) =>
        current.map((item) =>
          item.id === userMessage.id ? { ...item, failed: true } : item,
        ),
      )
      setErrorMessage(getErrorMessage(error))
    } finally {
      isSendingRef.current = false
      setIsSending(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-[60] sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          id="pu-booking-ai-chat"
          role="dialog"
          aria-modal="false"
          aria-labelledby="pu-booking-ai-title"
          onKeyDown={handlePanelKeyDown}
          className="mb-3 flex h-[min(36rem,calc(100dvh-7rem))] max-h-[calc(100vh-7rem)] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/20"
        >
          <header className="flex items-center justify-between gap-3 bg-[#0b1d35] px-4 py-3.5 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-blue-100">
                <Bot size={21} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="pu-booking-ai-title"
                  className="truncate text-sm font-semibold"
                >
                  PU Booking AI Assistant
                </h2>
                <p className="mt-0.5 text-xs text-blue-100/75">
                  English and বাংলা
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeChat}
              aria-label="Close chat"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-blue-100 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          <div
            role="log"
            aria-label="Chat messages"
            aria-live="polite"
            aria-relevant="additions text"
            className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4"
          >
            {messages.map((item) => {
              const isUser = item.role === 'user'

              return (
                <div
                  key={item.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <p
                    className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${
                      isUser
                        ? 'rounded-br-md bg-blue-800 text-white'
                        : 'rounded-bl-md border border-slate-200 bg-white text-slate-700 shadow-sm'
                    }`}
                  >
                    {item.content}
                  </p>
                </div>
              )
            })}
            {isSending && (
              <div className="flex justify-start">
                <p
                  aria-label="Assistant is responding"
                  className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-600 shadow-sm"
                >
                  <LoaderCircle
                    size={15}
                    className="animate-spin text-blue-700"
                    aria-hidden="true"
                  />
                  Thinking...
                </p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="border-t border-red-100 bg-red-50 px-4 py-2.5 text-xs leading-5 text-red-700"
            >
              {errorMessage}
            </p>
          )}

          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-200 bg-white p-3"
          >
            <label htmlFor="pu-booking-ai-message" className="sr-only">
              Ask PU Booking AI Assistant
            </label>
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                id="pu-booking-ai-message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={maxMessageLength}
                rows={2}
                placeholder="Ask in English or বাংলা..."
                disabled={isSending}
                className="max-h-28 min-h-12 flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm leading-5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-70"
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={isSending || !draft.trim()}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-800 text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={17} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-[11px] leading-4 text-slate-500">
                AI can make mistakes. Confirm actions in the app.
              </p>
              <span className="shrink-0 text-[11px] text-slate-400">
                {draft.length}/{maxMessageLength}
              </span>
            </div>
          </form>
        </section>
      )}

      <button
        ref={triggerRef}
        type="button"
        aria-label={
          isOpen ? 'Close PU Booking AI Assistant' : 'Open PU Booking AI Assistant'
        }
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'pu-booking-ai-chat' : undefined}
        onClick={() => setIsOpen((open) => !open)}
        className="relative ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-800 text-white shadow-lg shadow-blue-950/25 transition hover:-translate-y-0.5 hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30"
      >
        {isOpen ? (
          <X size={22} aria-hidden="true" />
        ) : (
          <>
            <MessageCircle size={22} aria-hidden="true" />
            <Sparkles
              size={13}
              aria-hidden="true"
              className="absolute mb-8 ml-8 text-blue-100"
            />
          </>
        )}
      </button>
    </div>
  )
}

export default ChatbotWidget
