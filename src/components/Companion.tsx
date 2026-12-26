import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, HeartHandshake, MessageCircle, RotateCw, Send, ShieldCheck, Trash2 } from 'lucide-react'
import { companionTurns } from '../lib/mindmom-demo'
import { clearCompanionHistory, getCompanionHistory, hasActiveConsent, saveCompanionTurn } from '../lib/mindmom-data'
import type { JournalEntry } from '../lib/mindmom-data'
import type { Language } from '../lib/mindmom-i18n'
import { getCopy } from '../lib/mindmom-i18n'
import { useUser } from '../lib/nova'
import { Button } from '../components/ui/button'
import { Label } from '../components/ui/label'
import { Switch } from '../components/ui/switch'
import { Textarea } from '../components/ui/textarea'
import { cn } from '../lib/utils'

interface CompanionProps {
  language?: Language
  className?: string
}

type Message = {
  id: string
  role: 'companion' | 'you'
  text: string
  createdAt: string
}

function MessageBubble({
  role,
  children,
}: {
  role: Message['role']
  children: ReactNode
}) {
  const isCompanion = role === 'companion'
  return (
    <div className={cn('flex', isCompanion ? 'justify-start' : 'justify-end')}>
      <div
        className={cn(
          'max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[78%]',
          isCompanion
            ? 'rounded-tl-sm border border-border bg-background text-foreground'
            : 'rounded-tr-sm bg-primary text-primary-foreground',
        )}
      >
        {children}
      </div>
    </div>
  )
}

function historyMessages(rows: Array<{ id: string; data: JournalEntry }>, language: Language): Message[] {
  return rows
    .map((row) => ({
      id: row.id,
      role: 'you' as const,
      text: row.data.text,
      createdAt: row.data.createdAt,
    }))
    .filter((message) => message.text.trim())
    .slice(-20)
    .map((message) => ({
      ...message,
      text:
        message.text ||
        (language === 'hi' ? 'सहेजा गया बातचीत अंश' : 'Saved conversation entry'),
    }))
}

export default function Companion({
  language = 'en',
  className,
}: CompanionProps) {
  const copy = getCopy(language)
  const isHindi = language === 'hi'
  const { user, loading: userLoading } = useUser()
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [turnId, setTurnId] = useState('start')
  const [historyEnabled, setHistoryEnabled] = useState(false)
  const [consentActive, setConsentActive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [historyError, setHistoryError] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [stopped, setStopped] = useState(false)

  const currentTurn = companionTurns[turnId] ?? companionTurns.start

  const loadConversation = useCallback(async () => {
    setLoading(true)
    setHistoryError('')
    if (!user) {
      setConsentActive(false)
      setHistoryEnabled(false)
      setMessages([])
      setLoading(false)
      return
    }

    try {
      const active = await hasActiveConsent('companion')
      setConsentActive(active)
      if (active) {
        const result = await getCompanionHistory(100)
        setMessages(historyMessages(result.rows, language))
      } else {
        setMessages([])
        setHistoryEnabled(false)
      }
    } catch {
      setHistoryError(copy.loadingError)
    } finally {
      setLoading(false)
    }
  }, [copy.loadingError, language, user])

  useEffect(() => {
    if (!userLoading) void loadConversation()
  }, [loadConversation, userLoading])

  useEffect(() => {
    setMessages((current) => {
      if (current.length > 0 || stopped) return current
      return [
        {
          id: 'opening',
          role: 'companion',
          text: companionTurns.start.text[language],
          createdAt: new Date().toISOString(),
        },
      ]
    })
  }, [language, stopped])

  function addMessage(role: Message['role'], text: string): Message {
    return {
      id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      role,
      text,
      createdAt: new Date().toISOString(),
    }
  }

  async function persistLines(lines: string[]) {
    if (!historyEnabled || !consentActive || !user) return
    for (const text of lines) {
      await saveCompanionTurn({
        userId: user.id,
        language,
        text,
      })
    }
  }

  async function respond(text: string, nextTurnId: string) {
    if (busy || stopped) return
    const cleanText = text.trim()
    const nextTurn = companionTurns[nextTurnId] ?? companionTurns.support
    const userMessage = cleanText ? addMessage('you', cleanText) : null
    const companionMessage = addMessage('companion', nextTurn.text[language])

    setBusy(true)
    setError('')
    setNotice('')
    setTurnId(nextTurn.id)
    setDraft('')
    if (userMessage) setMessages((current) => [...current, userMessage, companionMessage])
    else setMessages((current) => [...current, companionMessage])

    try {
      await persistLines(
        [userMessage?.text, companionMessage.text].filter(
          (line): line is string => Boolean(line),
        ),
      )
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : copy.unexpectedError)
    } finally {
      setBusy(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanText = draft.trim()
    if (!cleanText) {
      setError(isHindi ? 'पहले अपना संदेश लिखें।' : 'Write a message before sending.')
      return
    }

    // This is deliberately a narrow safety interruption, not an automated
    // assessment: do not send urgent disclosures through ordinary scripted turns.
    const urgentDisclosure = /\b(kill myself|suicid(?:e|al)|self[- ]?harm|hurt myself|end my life|immediate danger|not safe)\b/i.test(cleanText)
    if (urgentDisclosure) {
      setDraft('')
      setStopped(true)
      setError('')
      setNotice(
        isHindi
          ? 'आपकी सुरक्षा अभी सबसे महत्वपूर्ण है। यह प्रदर्शन निगरानी नहीं करता और संदेश किसी व्यक्ति तक नहीं पहुँचाता। यदि तत्काल खतरा है, तो स्थानीय आपातकालीन सेवाओं या निकटतम आपातकालीन विभाग से अभी संपर्क करें; यदि संभव हो तो किसी भरोसेमंद व्यक्ति को अपने पास बुलाएँ।'
          : 'Your immediate safety matters most. This demonstration is not monitored and does not send your message to a person. If you are in immediate danger, contact local emergency services or the nearest emergency department now; if possible, ask someone you trust to stay with you.'
      )
      return
    }

    const nextTurnId = currentTurn.nextPromptIds[0] ?? 'support'
    await respond(cleanText, nextTurnId)
  }

  async function skipPrompt() {
    const nextTurnId = currentTurn.nextPromptIds.find((id) => id !== 'pause') ?? 'pause'
    await respond(
      isHindi ? 'मैं इस प्रश्न को छोड़ना चाहती हूँ।' : 'I would like to skip this prompt.',
      nextTurnId,
    )
  }

  function stopConversation() {
    setStopped(true)
    setDraft('')
    setNotice(
      isHindi
        ? 'बातचीत रोक दी गई है। यह स्क्रीन निगरानी नहीं करती; तत्काल सहायता के लिए सीधे स्थानीय आपातकालीन सेवाओं या किसी योग्य पेशेवर से संपर्क करें।'
        : 'The conversation has stopped. This screen is not monitored; for urgent help, contact local emergency services or a qualified professional directly.',
    )
  }

  function restartConversation() {
    setTurnId('start')
    setStopped(false)
    setDraft('')
    setError('')
    setNotice('')
    setMessages([
      {
        id: `opening-${Date.now()}`,
        role: 'companion',
        text: companionTurns.start.text[language],
        createdAt: new Date().toISOString(),
      },
    ])
  }

  async function handleClearHistory() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const removed = await clearCompanionHistory()
      setMessages([
        {
          id: `opening-${Date.now()}`,
          role: 'companion',
          text: companionTurns.start.text[language],
          createdAt: new Date().toISOString(),
        },
      ])
      setTurnId('start')
      setNotice(
        isHindi
          ? `${removed} सहेजे गए अंश मिटाए गए।`
          : `${removed} saved entr${removed === 1 ? 'y' : 'ies'} cleared.`,
      )
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : copy.unexpectedError)
    } finally {
      setBusy(false)
    }
  }

  function toggleHistory(checked: boolean) {
    setHistoryEnabled(checked && consentActive && Boolean(user))
    setError('')
    setNotice(
      checked && consentActive && user
        ? isHindi
          ? 'आगे के संदेश सहेजे जाएँगे।'
          : 'Future conversation entries will be saved.'
        : isHindi
          ? 'बातचीत का इतिहास सहेजना बंद है।'
          : 'Conversation history saving is off.',
    )
  }

  const canSave = historyEnabled && consentActive && Boolean(user)

  return (
    <section
      aria-labelledby="companion-title"
      className={cn(
        'overflow-clip rounded-[1.5rem] border border-border bg-card shadow-[0_12px_36px_rgba(36,51,49,0.06)]',
        className,
      )}
    >
      <div className="border-b border-border bg-background/75 p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
            <HeartHandshake aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {isHindi ? 'पूर्व-लिखित प्रदर्शन सहायता' : 'Scripted demonstration support'}
            </p>
            <h2
              id="companion-title"
              className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl"
            >
              {copy.companion}
            </h2>
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
              {isHindi
                ? 'यह द्विभाषी, पूर्व-लिखित बातचीत है। कोई लाइव AI सेवा जुड़ी नहीं है; यह चिकित्सा सलाह नहीं देती और आपात स्थितियों की निगरानी नहीं करती।'
                : 'This bilingual conversation is scripted. No live AI service is connected; it does not provide medical advice or monitor emergencies.'}
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-background/70 p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                {isHindi ? 'बातचीत का इतिहास' : 'Conversation history'}
              </p>
              <p className="mt-1 max-w-[58ch] text-xs leading-relaxed text-muted-foreground">
                {copy.companionHistoryHelp}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Label
              htmlFor="companion-history-toggle"
              className="text-sm font-semibold text-foreground"
            >
              {historyEnabled ? (isHindi ? 'चालू' : 'On') : (isHindi ? 'बंद' : 'Off')}
            </Label>
            <Switch
              id="companion-history-toggle"
              checked={historyEnabled}
              onCheckedChange={toggleHistory}
              disabled={!consentActive || !user || loading || busy}
              aria-label={copy.companionHistory}
              className="data-[state=checked]:bg-primary"
            />
          </div>
        </div>

        {!user && !userLoading ? (
          <p className="mt-4 rounded-xl border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
            {isHindi
              ? 'आप बातचीत बिना सहेजे जारी रख सकती हैं। निजी इतिहास सहेजने के लिए मदर पोर्टल में साइन इन करें और साथी इतिहास के लिए सहमति दें।'
              : 'You can continue without saving. To save personal history, sign in through the mother portal and consent to companion history.'}{' '}
            <Link
              to="/mother"
              className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isHindi ? 'मदर पोर्टल' : 'Mother portal'}
            </Link>
          </p>
        ) : user && !consentActive && !loading ? (
          <p className="mt-4 rounded-xl border border-[#D8C1B5] bg-[#F3D9CC]/35 p-4 text-sm leading-relaxed text-foreground">
            {isHindi
              ? 'सहेजा गया इतिहास उपलब्ध नहीं है क्योंकि साथी इतिहास के लिए सक्रिय सहमति नहीं मिली। आप बातचीत बिना सहेजे जारी रख सकती हैं।'
              : 'Saved history is unavailable because active consent for companion history was not found. You can continue without saving.'}{' '}
            <Link
              to="/consent"
              className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isHindi ? 'सहमति देखें' : 'Review consent'}
            </Link>
          </p>
        ) : null}

        <div className="mt-5 rounded-[1.25rem] border border-border bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <MessageCircle aria-hidden="true" className="h-4 w-4 text-primary" />
              {isHindi ? 'आपकी बातचीत' : 'Your conversation'}
            </div>
            {canSave ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => void handleClearHistory()}
                disabled={busy}
                className="min-h-9 rounded-full px-3 text-xs font-semibold text-primary hover:bg-muted"
              >
                <Trash2 aria-hidden="true" className="mr-1.5 h-4 w-4" />
                {copy.clearHistory}
              </Button>
            ) : null}
          </div>

          <div
            aria-live="polite"
            aria-relevant="additions text"
            className="max-h-[28rem] min-h-56 space-y-3 overflow-y-auto p-4 sm:p-5"
          >
            {loading || userLoading ? (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-background/70 p-4 text-sm text-muted-foreground">
                <RotateCw aria-hidden="true" className="h-4 w-4 animate-spin" />
                {isHindi ? 'आपकी बातचीत लोड हो रही है…' : 'Loading your conversation…'}
              </div>
            ) : historyError ? (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                <p>{historyError}</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void loadConversation()}
                  className="mt-3 min-h-9 rounded-full border-red-200 bg-white px-3 text-red-900 hover:bg-red-50"
                >
                  <RotateCw aria-hidden="true" className="mr-2 h-4 w-4" />
                  {copy.retry}
                </Button>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <MessageBubble key={message.id} role={message.role}>
                    {message.text}
                  </MessageBubble>
                ))}
                {messages.length === 0 ? (
                  <p className="rounded-xl border border-border bg-background/70 p-4 text-sm leading-relaxed text-muted-foreground">
                    {isHindi
                      ? 'बातचीत शुरू करने के लिए एक छोटा संदेश लिखें या नीचे दिए गए विकल्पों में से चुनें।'
                      : 'Write a short message or choose one of the gentle prompts below to begin.'}
                  </p>
                ) : null}
              </>
            )}
          </div>

          {error ? (
            <div role="alert" className="mx-4 mb-3 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-900 sm:mx-5">
              <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}
          {notice ? (
            <div role="status" aria-live="polite" className="mx-4 mb-3 rounded-xl border border-[#BFD8CC] bg-[#DCEBE3]/60 p-3 text-sm leading-relaxed text-primary sm:mx-5">
              {notice}
            </div>
          ) : null}

          <div className="border-t border-border p-4 sm:p-5">
            {!stopped ? (
              <>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                  {isHindi ? 'यदि चाहें, इनमें से चुनें' : 'If you like, choose a next step'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {currentTurn.nextPromptIds.map((nextId) => {
                    const nextTurn = companionTurns[nextId]
                    if (!nextTurn) return null
                    const labels: Record<string, Record<Language, string>> = {
                      sharing: { en: 'Share a little more', hi: 'थोड़ा और साझा करें' },
                      rest: { en: 'Talk about rest', hi: 'आराम के बारे में बात करें' },
                      support: { en: 'Explore support', hi: 'सहयोग के बारे में सोचें' },
                      pause: { en: 'Pause here', hi: 'यहीं रुकें' },
                      start: { en: 'Begin again', hi: 'फिर से शुरू करें' },
                    }
                    return (
                      <Button
                        key={nextId}
                        type="button"
                        variant="outline"
                        onClick={() => void respond('', nextId)}
                        disabled={busy || loading}
                        className="min-h-10 rounded-full border-border bg-card px-4 text-sm text-foreground hover:border-primary/50 hover:bg-background"
                      >
                        {labels[nextId]?.[language] ?? nextTurn.text[language]}
                      </Button>
                    )
                  })}
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => void skipPrompt()}
                    disabled={busy || loading}
                    className="min-h-10 rounded-full px-4 text-sm text-primary hover:bg-muted"
                  >
                    {copy.skipPrompt}
                  </Button>
                </div>

                <form className="mt-4" onSubmit={handleSubmit}>
                  <Label htmlFor="companion-message" className="sr-only">
                    {isHindi ? 'आपका संदेश' : 'Your message'}
                  </Label>
                  <Textarea
                    id="companion-message"
                    value={draft}
                    onChange={(event) => {
                      setDraft(event.target.value)
                      setError('')
                    }}
                    maxLength={1200}
                    rows={3}
                    placeholder={isHindi ? 'यदि चाहें, तो अपने मन की बात लिखें…' : 'Write what is on your mind, if you would like…'}
                    disabled={busy || loading}
                    className="min-h-24 w-full resize-y rounded-xl border-border bg-background px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="max-w-[55ch] text-xs leading-relaxed text-muted-foreground">
                      {isHindi
                        ? 'संदेश तभी सहेजे जाते हैं जब इतिहास चालू हो और आपकी सक्रिय सहमति हो।'
                        : 'Messages are saved only when history is on and your active consent allows it.'}
                    </p>
                    <Button
                      type="submit"
                      disabled={busy || loading || !draft.trim()}
                      className="min-h-11 rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                    >
                      {busy ? copy.saving : isHindi ? 'संदेश भेजें' : 'Send message'}
                      {busy ? (
                        <RotateCw aria-hidden="true" className="ml-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Send aria-hidden="true" className="ml-2 h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
                  {isHindi ? 'बातचीत रुकी हुई है। जब चाहें फिर से शुरू करें।' : 'The conversation is paused. You can start again whenever you choose.'}
                </p>
                <Button
                  type="button"
                  onClick={restartConversation}
                  className="min-h-11 rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90"
                >
                  {copy.restartConversation}
                </Button>
              </div>
            )}

            {!stopped ? (
              <div className="mt-4 flex justify-end border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={stopConversation}
                  disabled={busy}
                  className="min-h-10 rounded-full border-[#D8C1B5] bg-[#F3D9CC]/35 px-4 text-foreground hover:bg-[#F3D9CC]/60"
                >
                  {copy.stopConversation}
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#D8C1B5] bg-[#F3D9CC]/45 p-4">
          <HeartHandshake aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <p className="text-sm leading-relaxed text-foreground">
            {isHindi
              ? 'यदि आप अभी सुरक्षित महसूस नहीं कर रही हैं, तो किसी भरोसेमंद व्यक्ति को बताएं और सीधे स्थानीय आपातकालीन सेवाओं या योग्य स्वास्थ्य पेशेवर से संपर्क करें। इस प्रदर्शन में सत्यापित आपातकालीन संपर्क उपलब्ध नहीं हैं।'
              : 'If you do not feel safe right now, tell someone you trust and contact local emergency services or a qualified healthcare professional directly. This demonstration has no verified emergency contacts.'}
          </p>
        </div>
      </div>
    </section>
  )
}