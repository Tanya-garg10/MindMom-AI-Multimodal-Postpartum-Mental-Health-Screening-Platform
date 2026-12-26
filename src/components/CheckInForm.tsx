import * as React from 'react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Check, RotateCw } from 'lucide-react'
import type { NovaRecord } from '../lib/nova'
import { useUser } from '../lib/nova'
import { getCheckins, saveCheckin } from '../lib/mindmom-data'
import type { WellbeingCheckin } from '../lib/mindmom-data'
import { getCopy } from '../lib/mindmom-i18n'
import type { Language } from '../lib/mindmom-i18n'
import { Button } from '../components/ui/button'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { cn } from '../lib/utils'

interface CheckInFormProps {
  language?: Language
  className?: string
  onSaved?: (record: NovaRecord<WellbeingCheckin>) => void
}

type CheckInValues = {
  moodReflection: string
  sleepReflection: string
  note: string
}

type CheckInField = 'moodReflection' | 'sleepReflection'

export default function CheckInForm({
  language = 'en',
  className,
  onSaved,
}: CheckInFormProps) {
  const copy = getCopy(language)
  const isHindi = language === 'hi'
  const { user, loading: userLoading } = useUser()
  const [values, setValues] = useState<CheckInValues>({
    moodReflection: '',
    sleepReflection: '',
    note: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<CheckInField, string>>>({})
  const [historyCount, setHistoryCount] = useState(0)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState('')
  const [busy, setBusy] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [success, setSuccess] = useState('')

  const loadHistory = useCallback(async () => {
    if (!user) {
      setHistoryCount(0)
      setHistoryError('')
      setHistoryLoading(false)
      return
    }

    setHistoryLoading(true)
    setHistoryError('')
    try {
      const result = await getCheckins(100)
      setHistoryCount(result.total)
    } catch {
      setHistoryError(copy.loadingError)
    } finally {
      setHistoryLoading(false)
    }
  }, [copy.loadingError, user])

  useEffect(() => {
    if (!userLoading) void loadHistory()
  }, [loadHistory, userLoading])

  function updateField(field: keyof CheckInValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    if (field === 'moodReflection' || field === 'sleepReflection') {
      setFieldErrors((current) => ({ ...current, [field]: undefined }))
    }
    setSubmitError('')
    setSuccess('')
  }

  function validate(): boolean {
    const nextErrors: Partial<Record<CheckInField, string>> = {}
    if (!values.moodReflection.trim()) {
      nextErrors.moodReflection = isHindi ? 'कृपया अपने मन के अनुभव के बारे में चुनें।' : 'Choose a reflection about how your days have felt.'
    }
    if (!values.sleepReflection.trim()) {
      nextErrors.sleepReflection = isHindi ? 'कृपया आराम के बारे में चुनें।' : 'Choose a reflection about rest.'
    }
    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSuccess('')
    setSubmitError('')
    if (!validate()) return
    if (!user) {
      setSubmitError(isHindi ? 'आगे बढ़ने के लिए साइन इन करें।' : 'Sign in to save your check-in.')
      return
    }

    setBusy(true)
    try {
      const record = await saveCheckin({
        userId: user.id,
        moodReflection: values.moodReflection,
        sleepReflection: values.sleepReflection,
        note: values.note,
      })
      setValues({ moodReflection: '', sleepReflection: '', note: '' })
      setFieldErrors({})
      setSuccess(copy.checkInSaved)
      onSaved?.(record)
      void loadHistory()
    } catch (caught) {
      setSubmitError(caught instanceof Error ? caught.message : copy.unexpectedError)
    } finally {
      setBusy(false)
    }
  }

  const fieldClass = (invalid: boolean) => cn(
    'mt-2 min-h-12 w-full rounded-xl border bg-card px-4 py-3 text-base text-foreground shadow-none outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    invalid ? 'border-red-500' : 'border-border',
  )

  return (
    <section
      aria-labelledby="check-in-form-title"
      className={cn(
        'rounded-[1.5rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.06)] sm:p-7',
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <span aria-hidden="true" className="relative mt-1 flex h-10 w-10 shrink-0 items-center justify-center">
          <span className="absolute left-1/2 top-0 h-10 w-px -translate-x-1/2 bg-primary/30" />
          <span className="relative z-10 h-3 w-3 rounded-full border-2 border-primary bg-card" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {isHindi ? 'आपकी निजी प्रतिबिंब प्रक्रिया' : 'Your personal reflection'}
          </p>
          <h2
            id="check-in-form-title"
            className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground"
          >
            {copy.checkIn}
          </h2>
          <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-muted-foreground">
            {isHindi
              ? 'अपनी अनुभूति अपने शब्दों में साझा करें। यह जानकारी स्वयं बताई गई है और इसका उपयोग निदान या जोखिम निर्धारित करने के लिए नहीं होता।'
              : 'Share what feels true for you in your own words. These self-reported reflections are not used to diagnose or determine risk.'}
          </p>
        </div>
      </div>

      <div aria-live="polite" className="mt-5 min-h-10">
        {historyLoading || userLoading ? (
          <div className="flex items-center gap-3 rounded-xl border border-border bg-background/70 px-4 py-3 text-sm text-muted-foreground">
            <RotateCw aria-hidden="true" className="h-4 w-4 animate-spin" />
            <span>{isHindi ? 'आपका निजी इतिहास लोड हो रहा है…' : 'Loading your personal history…'}</span>
          </div>
        ) : historyError ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            <span>{historyError}</span>
            <Button
              type="button"
              variant="outline"
              onClick={() => void loadHistory()}
              className="min-h-9 rounded-full border-red-200 bg-white px-3 text-red-900 hover:bg-red-50"
            >
              <RotateCw aria-hidden="true" className="mr-2 h-4 w-4" />
              {copy.retry}
            </Button>
          </div>
        ) : historyCount === 0 ? (
          <p className="rounded-xl border border-border bg-background/70 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
            {copy.firstCheckIn}
          </p>
        ) : (
          <p className="rounded-xl border border-[#BFD8CC] bg-[#DCEBE3]/55 px-4 py-3 text-sm leading-relaxed text-[#164E4A]">
            {isHindi
              ? `आपके निजी इतिहास में ${historyCount} चेक-इन ${historyCount === 1 ? 'है' : 'हैं'}।`
              : `${historyCount} ${historyCount === 1 ? 'check-in is' : 'check-ins are'} in your personal history.`}
          </p>
        )}
      </div>

      {!userLoading && !user ? (
        <p className="mt-5 rounded-xl border border-border bg-muted/40 p-4 text-sm leading-relaxed text-muted-foreground">
          {isHindi
            ? 'चेक-इन सहेजने के लिए साइन इन करें। आपका खाता बनाते समय कोई भूमिका चुनने की आवश्यकता नहीं है।'
            : 'Sign in to save a check-in to your personal history. Account creation does not ask you to choose a role.'}
        </p>
      ) : null}

      <form className="mt-6 space-y-5" onSubmit={handleSubmit} noValidate>
        <div>
          <Label htmlFor="check-in-mood" className="text-sm font-semibold text-foreground">
            {copy.moodReflection}
            <span className="ml-1 text-primary" aria-hidden="true">*</span>
          </Label>
          <select
            id="check-in-mood"
            name="moodReflection"
            value={values.moodReflection}
            onChange={(event) => updateField('moodReflection', event.target.value)}
            aria-invalid={Boolean(fieldErrors.moodReflection)}
            aria-describedby={fieldErrors.moodReflection ? 'check-in-mood-error' : 'check-in-mood-help'}
            className={fieldClass(Boolean(fieldErrors.moodReflection))}
            required
          >
            <option value="">{isHindi ? 'एक विकल्प चुनें' : 'Choose a reflection'}</option>
            <option value={isHindi ? 'अधिकतर संभालने योग्य' : 'Mostly manageable'}>
              {isHindi ? 'अधिकतर संभालने योग्य' : 'Mostly manageable'}
            </option>
            <option value={isHindi ? 'आसान और कठिन पलों का मिश्रण' : 'A mixture of easier and harder moments'}>
              {isHindi ? 'आसान और कठिन पलों का मिश्रण' : 'A mixture of easier and harder moments'}
            </option>
            <option value={isHindi ? 'अक्सर भारी महसूस हुआ' : 'Often felt heavy'}>
              {isHindi ? 'अक्सर भारी महसूस हुआ' : 'Often felt heavy'}
            </option>
            <option value={isHindi ? 'अभी कहना कठिन है' : 'Hard to say right now'}>
              {isHindi ? 'अभी कहना कठिन है' : 'Hard to say right now'}
            </option>
          </select>
          {fieldErrors.moodReflection ? (
            <p id="check-in-mood-error" role="alert" className="mt-2 text-sm text-red-800">
              {fieldErrors.moodReflection}
            </p>
          ) : (
            <p id="check-in-mood-help" className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {isHindi ? 'कोई सही या गलत उत्तर नहीं है।' : 'There is no right or wrong answer.'}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="check-in-rest" className="text-sm font-semibold text-foreground">
            {copy.sleepReflection}
            <span className="ml-1 text-primary" aria-hidden="true">*</span>
          </Label>
          <select
            id="check-in-rest"
            name="sleepReflection"
            value={values.sleepReflection}
            onChange={(event) => updateField('sleepReflection', event.target.value)}
            aria-invalid={Boolean(fieldErrors.sleepReflection)}
            aria-describedby={fieldErrors.sleepReflection ? 'check-in-rest-error' : 'check-in-rest-help'}
            className={fieldClass(Boolean(fieldErrors.sleepReflection))}
            required
          >
            <option value="">{isHindi ? 'एक विकल्प चुनें' : 'Choose a reflection'}</option>
            <option value={isHindi ? 'आराम के कुछ पल मिले' : 'I found some moments to rest'}>
              {isHindi ? 'आराम के कुछ पल मिले' : 'I found some moments to rest'}
            </option>
            <option value={isHindi ? 'आराम में रुकावट आई' : 'Rest was interrupted'}>
              {isHindi ? 'आराम में रुकावट आई' : 'Rest was interrupted'}
            </option>
            <option value={isHindi ? 'आराम का बहुत कम अवसर मिला' : 'I had very little chance to rest'}>
              {isHindi ? 'आराम का बहुत कम अवसर मिला' : 'I had very little chance to rest'}
            </option>
            <option value={isHindi ? 'अभी कहना कठिन है' : 'Hard to say right now'}>
              {isHindi ? 'अभी कहना कठिन है' : 'Hard to say right now'}
            </option>
          </select>
          {fieldErrors.sleepReflection ? (
            <p id="check-in-rest-error" role="alert" className="mt-2 text-sm text-red-800">
              {fieldErrors.sleepReflection}
            </p>
          ) : (
            <p id="check-in-rest-help" className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {isHindi ? 'आराम के बारे में अपना अनुभव चुनें।' : 'Choose what best describes your experience of rest.'}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="check-in-note" className="text-sm font-semibold text-foreground">
            {copy.optionalNote}
          </Label>
          <Textarea
            id="check-in-note"
            name="note"
            value={values.note}
            onChange={(event) => updateField('note', event.target.value)}
            maxLength={1200}
            rows={4}
            className="mt-2 min-h-28 w-full resize-y rounded-xl border-border bg-card px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            placeholder={isHindi ? 'यदि चाहें, तो यहाँ लिखें…' : 'Write a little more, if you would like…'}
            aria-describedby="check-in-note-help"
          />
          <p id="check-in-note-help" className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {isHindi
              ? 'यह वैकल्पिक है। केवल वही साझा करें जिसे आप अपने निजी इतिहास में सहेजना चाहती हैं।'
              : 'Optional. Share only what you want saved in your personal history.'}
          </p>
        </div>

        <p className="rounded-xl border border-border bg-background/70 p-4 text-sm leading-relaxed text-muted-foreground">
          {isHindi
            ? 'सहेजने के लिए इस उद्देश्य की सक्रिय सहमति आवश्यक है। आप अपनी सहमति देख सकती हैं या वापस ले सकती हैं।'
            : 'Active consent for this purpose is required to save. You can review or withdraw your consent at any time.'}{' '}
          <Link to="/consent" className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {isHindi ? 'सहमति और गोपनीयता देखें' : 'Review consent and privacy'}
          </Link>
        </p>

        {(submitError || success) && (
          <div
            role={submitError ? 'alert' : 'status'}
            aria-live="polite"
            className={cn(
              'flex items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed',
              submitError
                ? 'border-red-200 bg-red-50 text-red-900'
                : 'border-[#BFD8CC] bg-[#DCEBE3]/60 text-[#164E4A]',
            )}
          >
            {submitError ? (
              <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{submitError || success}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <Button
            type="submit"
            disabled={busy || userLoading || !user}
            className="min-h-12 rounded-full bg-primary px-6 text-primary-foreground shadow-[0_8px_20px_rgba(22,78,74,0.15)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:translate-y-0 disabled:opacity-60 motion-reduce:transition-none"
          >
            {busy ? copy.saving : isHindi ? 'चेक-इन सहेजें' : 'Save check-in'}
          </Button>
          {submitError && (
            <Button
              type="button"
              variant="outline"
              onClick={(event) => {
                const form = event.currentTarget.form
                form?.requestSubmit()
              }}
              disabled={busy || userLoading || !user}
              className="min-h-12 rounded-full border-border bg-card px-5 text-foreground hover:bg-muted"
            >
              <RotateCw aria-hidden="true" className="mr-2 h-4 w-4" />
              {copy.retry}
            </Button>
          )}
        </div>
      </form>
    </section>
  )
}