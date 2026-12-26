import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ArrowRight, Check, RotateCw, Sparkles } from 'lucide-react'
import type { Language } from '../lib/mindmom-i18n'
import { syntheticPrompts, syntheticQuestionnaireLabel, syntheticQuestionnaireNotice } from '../lib/mindmom-demo'
import type { ScreeningSummary } from '../lib/mindmom-data'
import { getScreeningSessions, hasActiveConsent, saveSyntheticScreening } from '../lib/mindmom-data'
import { useUser } from '../lib/nova'
import { getCopy } from '../lib/mindmom-i18n'
import { Button } from '../components/ui/button'
import { cn } from '../lib/utils'

interface SyntheticScreeningFlowProps {
  language?: Language
  className?: string
  onComplete?: (summary: ScreeningSummary) => void
}

type Answer = {
  promptId: string
  response: string
}

function buildSummary(answers: Answer[], language: Language): ScreeningSummary {
  const completed = answers.filter((answer) => answer.response.trim())
  const skipped = answers.length - completed.length
  const isHindi = language === 'hi'

  return {
    simulationLabel: 'Synthetic demonstration; not EPDS; not clinically validated',
    availableInputs: [
      isHindi
        ? 'माँ द्वारा साझा किए गए प्रदर्शन चिंतन'
        : 'Mother-submitted demonstration reflections',
    ],
    missingInputs: [
      isHindi ? 'चिकित्सकीय इतिहास' : 'Clinical history',
      isHindi ? 'आवाज़' : 'Voice',
      isHindi ? 'पहनने योग्य उपकरण की जानकारी' : 'Wearable information',
      isHindi ? 'सत्यापित स्क्रीनिंग साधन' : 'Validated screening instrument',
    ],
    observedPatterns: [
      isHindi
        ? `${completed.length} चिंतन संकेतों का उत्तर दिया गया।`
        : `${completed.length} reflection prompt${completed.length === 1 ? ' received' : 's received'} a response.`,
      ...(skipped > 0
        ? [
            isHindi
              ? `${skipped} संकेत छोड़े गए या उनका उत्तर नहीं दिया गया।`
              : `${skipped} prompt${skipped === 1 ? ' was' : 's were'} skipped or left unanswered.`,
          ]
        : []),
    ],
    uncertainty: isHindi
      ? 'यह सारांश केवल उत्तरों की उपलब्धता बताता है। यह चिकित्सकीय स्कोर नहीं बनाता, जोखिम का अनुमान नहीं लगाता और निदान नहीं करता। अनुपलब्ध जानकारी अज्ञात रहती है।'
      : 'This summary reports only which reflections were submitted. It does not calculate a clinical score, infer risk, or establish a diagnosis. Missing information remains unknown.',
    responses: answers.map((answer) => {
      const prompt = syntheticPrompts.find((item) => item.id === answer.promptId)
      return {
        promptId: answer.promptId,
        prompt: prompt?.text[language] ?? prompt?.text.en ?? '',
        response:
          answer.response.trim() ||
          (isHindi ? 'उत्तर साझा नहीं किया गया' : 'No response submitted'),
      }
    }),
  }
}

export default function SyntheticScreeningFlow({
  language = 'en',
  className,
  onComplete,
}: SyntheticScreeningFlowProps) {
  const copy = getCopy(language)
  const isHindi = language === 'hi'
  const { user, loading: userLoading } = useUser()
  const [started, setStarted] = useState(false)
  const [promptIndex, setPromptIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [selected, setSelected] = useState('')
  const [consentActive, setConsentActive] = useState(false)
  const [consentLoading, setConsentLoading] = useState(true)
  const [sessionCount, setSessionCount] = useState(0)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState<ScreeningSummary | null>(null)

  const loadStatus = useCallback(async () => {
    if (!user) {
      setConsentActive(false)
      setConsentLoading(false)
      setSessionCount(0)
      setHistoryLoading(false)
      setHistoryError('')
      return
    }

    setConsentLoading(true)
    setHistoryLoading(true)
    setHistoryError('')
    try {
      const [active, sessions] = await Promise.all([
        hasActiveConsent('screening'),
        getScreeningSessions(100),
      ])
      setConsentActive(active)
      setSessionCount(sessions.total)
    } catch {
      setHistoryError(copy.loadingError)
    } finally {
      setConsentLoading(false)
      setHistoryLoading(false)
    }
  }, [copy.loadingError, user])

  useEffect(() => {
    if (!userLoading) void loadStatus()
  }, [loadStatus, userLoading])

  const currentPrompt = syntheticPrompts[promptIndex]
  const progress = started
    ? Math.round(((promptIndex + 1) / syntheticPrompts.length) * 100)
    : 0

  function chooseOption(value: string) {
    setSelected(value)
    setError('')
  }

  function goBack() {
    if (promptIndex === 0) {
      setStarted(false)
      setSelected('')
      return
    }
    const previousIndex = promptIndex - 1
    setPromptIndex(previousIndex)
    setSelected(answers[previousIndex]?.response ?? '')
    setError('')
  }

  function advance(response: string) {
    const nextAnswers = [...answers]
    nextAnswers[promptIndex] = {
      promptId: currentPrompt.id,
      response,
    }
    setAnswers(nextAnswers)
    setError('')
    if (promptIndex < syntheticPrompts.length - 1) {
      const nextIndex = promptIndex + 1
      setPromptIndex(nextIndex)
      setSelected(nextAnswers[nextIndex]?.response ?? '')
      return
    }
    void finish(nextAnswers)
  }

  async function finish(nextAnswers: Answer[]) {
    setBusy(true)
    setError('')
    try {
      let result = buildSummary(nextAnswers, language)
      if (user && consentActive) {
        const saved = await saveSyntheticScreening({
          userId: user.id,
          language,
          responses: nextAnswers,
          prompts: syntheticPrompts,
        })
        result = saved.summary
        await loadStatus()
      }
      setSummary(result)
      onComplete?.(result)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : copy.unexpectedError)
    } finally {
      setBusy(false)
    }
  }

  function restart() {
    setStarted(false)
    setPromptIndex(0)
    setAnswers([])
    setSelected('')
    setSummary(null)
    setError('')
  }

  return (
    <section
      aria-labelledby="synthetic-screening-title"
      className={cn(
        'overflow-clip rounded-[1.5rem] border border-border bg-card shadow-[0_12px_36px_rgba(36,51,49,0.06)]',
        className,
      )}
    >
      <div className="border-b border-border bg-background/75 p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
            <Sparkles aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {isHindi ? 'स्पष्ट रूप से चिह्नित प्रदर्शन' : 'Clearly labelled demonstration'}
            </p>
            <h2
              id="synthetic-screening-title"
              className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl"
            >
              {syntheticQuestionnaireLabel[language]}
            </h2>
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
              {syntheticQuestionnaireNotice[language]}
            </p>
          </div>
        </div>

        <div
          className="mt-5 flex flex-wrap gap-2"
          aria-label={isHindi ? 'प्रदर्शन सीमाएँ' : 'Demonstration limitations'}
        >
          {[
            isHindi ? 'EPDS नहीं' : 'Not the EPDS',
            isHindi ? 'चिकित्सकीय रूप से सत्यापित नहीं' : 'Not clinically validated',
            isHindi ? 'कोई चिकित्सकीय स्कोर नहीं' : 'No clinical score',
          ].map((label) => (
            <span
              key={label}
              className="rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/40 px-3 py-1.5 text-xs font-semibold text-foreground"
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-7">
        {userLoading || consentLoading || historyLoading ? (
          <div
            aria-live="polite"
            className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 p-4 text-sm text-muted-foreground"
          >
            <RotateCw aria-hidden="true" className="h-4 w-4 animate-spin" />
            <span>{isHindi ? 'आपकी निजी गतिविधि लोड हो रही है…' : 'Loading your personal activity…'}</span>
          </div>
        ) : historyError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
          >
            <span>{historyError}</span>
            <Button
              type="button"
              variant="outline"
              onClick={() => void loadStatus()}
              className="min-h-10 rounded-full border-red-200 bg-white px-4 text-red-900 hover:bg-red-50"
            >
              <RotateCw aria-hidden="true" className="mr-2 h-4 w-4" />
              {copy.retry}
            </Button>
          </div>
        ) : (
          <p className="rounded-2xl border border-border bg-background/70 p-4 text-sm leading-relaxed text-muted-foreground">
            {sessionCount === 0
              ? isHindi
                ? 'अभी कोई सहेजा गया प्रदर्शन चिंतन नहीं है। आप पहले उत्तर दे सकती हैं; सहेजने के लिए साइन इन और सक्रिय सहमति आवश्यक है।'
                : 'No completed demonstration reflections are saved yet. You can explore the questions; saving requires sign-in and active consent.'
              : isHindi
                ? `आपके निजी इतिहास में ${sessionCount} प्रदर्शन चिंतन ${sessionCount === 1 ? 'है' : 'हैं'}।`
                : `${sessionCount} demonstration reflection${sessionCount === 1 ? ' is' : 's are'} in your personal history.`}
          </p>
        )}

        {!user && !userLoading ? (
          <p className="mt-4 rounded-2xl border border-[#D8C1B5] bg-[#F3D9CC]/35 p-4 text-sm leading-relaxed text-foreground">
            {isHindi
              ? 'आप बिना सहेजे प्रश्न देख सकती हैं। अपने निजी इतिहास में परिणाम सहेजने के लिए मदर पोर्टल से साइन इन करें।'
              : 'You can explore the reflection without saving. Sign in through the mother portal to save results to your personal history.'}{' '}
            <Link
              to="/mother"
              className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isHindi ? 'मदर पोर्टल खोलें' : 'Open the mother portal'}
            </Link>
          </p>
        ) : user && !consentActive && !consentLoading ? (
          <p className="mt-4 rounded-2xl border border-[#D8C1B5] bg-[#F3D9CC]/35 p-4 text-sm leading-relaxed text-foreground">
            {isHindi
              ? 'आप प्रश्न देख सकती हैं, लेकिन सहेजने से पहले स्क्रीनिंग चिंतन के लिए अलग सहमति आवश्यक है।'
              : 'You can explore the prompts, but separate consent for screening reflections is required before saving.'}{' '}
            <Link
              to="/consent"
              className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isHindi ? 'सहमति देखें' : 'Review consent'}
            </Link>
          </p>
        ) : null}

        {summary ? (
          <div className="mt-6 rounded-[1.25rem] border border-[#BFD8CC] bg-[#DCEBE3]/45 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-primary">
                <Check aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  {isHindi ? 'प्रदर्शन सारांश' : 'Demonstration summary'}
                </p>
                <h3 className="mt-1 font-heading text-xl font-semibold text-foreground">
                  {copy.screeningComplete}
                </h3>
              </div>
            </div>
            <p className="mt-4 inline-flex max-w-full rounded-full border border-[#D8C1B5] bg-white/75 px-3 py-1.5 text-xs font-semibold text-foreground">
              {isHindi ? 'काल्पनिक प्रदर्शन • चिकित्सकीय निष्कर्ष नहीं' : 'Synthetic demonstration • not a clinical finding'}
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-white/80 p-4">
                <h4 className="font-heading text-base font-semibold text-foreground">
                  {isHindi ? 'आपके उत्तर' : 'Your submitted reflections'}
                </h4>
                <ul className="mt-3 space-y-3">
                  {summary.responses.map((item) => (
                    <li key={item.promptId} className="border-l border-primary/35 pl-3 text-sm leading-relaxed text-foreground">
                      <span className="block font-semibold">{item.prompt}</span>
                      <span className="mt-0.5 block text-muted-foreground">{item.response}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-border bg-white/80 p-4">
                <h4 className="font-heading text-base font-semibold text-foreground">
                  {isHindi ? 'सीमाएँ और अनिश्चितता' : 'Limitations and uncertainty'}
                </h4>
                <ul className="mt-3 space-y-2">
                  {summary.observedPatterns.map((pattern, index) => (
                    <li key={`${pattern}-${index}`} className="flex gap-2 text-sm leading-relaxed text-foreground">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {pattern}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{summary.uncertainty}</p>
              </div>
            </div>
            <p className="mt-4 text-sm font-semibold leading-relaxed text-primary">
              {isHindi
                ? 'यह सारांश निदान या जोखिम आकलन नहीं है। कोई स्वचालित निर्णय या रेफ़रल नहीं किया जाता।'
                : 'This summary is not a diagnosis or risk assessment. No automated decision or referral is made.'}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={restart}
              className="mt-5 min-h-11 rounded-full border-border bg-white px-5 text-foreground hover:bg-background"
            >
              {isHindi ? 'एक और चिंतन शुरू करें' : 'Start another reflection'}
            </Button>
          </div>
        ) : !started ? (
          <div className="mt-6 rounded-[1.25rem] border border-border bg-card p-5 sm:p-6">
            <p className="max-w-[68ch] text-sm leading-relaxed text-foreground">
              {isHindi
                ? 'चार छोटे, गैर-नैदानिक चिंतन संकेतों में से प्रत्येक पर एक समय में एक उत्तर दें। आप पीछे जा सकती हैं या किसी संकेत को छोड़ सकती हैं।'
                : 'Move through four short, non-clinical reflection prompts one at a time. You can go back or skip any prompt.'}
            </p>
            <Button
              type="button"
              onClick={() => {
                setStarted(true)
                setPromptIndex(0)
                setSelected(answers[0]?.response ?? '')
              }}
              className="mt-5 min-h-12 rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90"
            >
              {copy.screeningStart}
              <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="mt-6">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-semibold text-foreground">
                {isHindi
                  ? `चिंतन ${promptIndex + 1} / ${syntheticPrompts.length}`
                  : `Reflection ${promptIndex + 1} of ${syntheticPrompts.length}`}
              </span>
              <span className="text-muted-foreground">{progress}%</span>
            </div>
            <div
              className="mt-3 h-2 overflow-clip rounded-full bg-muted"
              role="progressbar"
              aria-label={isHindi ? 'चिंतन प्रगति' : 'Reflection progress'}
              aria-valuemin={0}
              aria-valuemax={syntheticPrompts.length}
              aria-valuenow={promptIndex + 1}
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="relative mt-7 pl-7">
              <span aria-hidden="true" className="absolute bottom-1 left-[7px] top-2 w-px bg-primary/25" />
              <span aria-hidden="true" className="absolute left-0 top-2 h-4 w-4 rounded-full border-2 border-primary bg-card" />
              <h3 className="font-heading text-xl font-semibold leading-snug tracking-[-0.03em] text-foreground sm:text-2xl">
                {currentPrompt.text[language]}
              </h3>
              <div className="mt-5 grid gap-3">
                {currentPrompt.options.map((option) => {
                  const label = option.label[language]
                  const active = selected === label
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => chooseOption(label)}
                      className={cn(
                        'min-h-12 w-full rounded-xl border px-4 py-3 text-left text-sm leading-relaxed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                        active
                          ? 'border-primary bg-[#DCEBE3]/75 font-semibold text-primary'
                          : 'border-border bg-card text-foreground hover:border-primary/50 hover:bg-background',
                      )}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

            {error ? (
              <div role="alert" className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-900">
                <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                disabled={busy}
                className="min-h-11 rounded-full border-border bg-card px-4 text-foreground hover:bg-muted"
              >
                <ArrowLeft aria-hidden="true" className="mr-2 h-4 w-4" />
                {copy.back}
              </Button>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => advance('')}
                  disabled={busy}
                  className="min-h-11 rounded-full px-4 text-primary hover:bg-muted"
                >
                  {copy.skipPrompt}
                </Button>
                <Button
                  type="button"
                  onClick={() => (selected ? advance(selected) : setError(copy.required))}
                  disabled={busy}
                  className="min-h-11 rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {busy ? copy.saving : promptIndex === syntheticPrompts.length - 1 ? (isHindi ? 'सारांश देखें' : 'View summary') : copy.continue}
                  {busy ? (
                    <RotateCw aria-hidden="true" className="ml-2 h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}