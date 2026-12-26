import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CircleHelp,
  ClipboardCheck,
  RotateCw,
  Save,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import ExplainabilityPanel from '../components/ExplainabilityPanel'
import { syntheticCases } from '../lib/mindmom-demo'
import type { SyntheticCase } from '../lib/mindmom-demo'
import {
  getMyCaseReviews,
  recordReferralStatus,
  saveCaseReview,
} from '../lib/mindmom-data'
import type { CaseReview } from '../lib/mindmom-data'
import { useUser } from '../lib/nova'
import type { NovaRecord } from '../lib/nova'
import type { Language } from '../lib/mindmom-i18n'
import { cn } from '../lib/utils'

function formatDate(value: string, language: Language): string {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) {
    return language === 'hi' ? 'तारीख़ उपलब्ध नहीं' : 'Date unavailable'
  }
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export default function ClinicianCasePage() {
  const { caseId = '' } = useParams()
  const { user, loading: userLoading } = useUser()
  const [language, setLanguage] = useState<Language>('en')
  const [reviews, setReviews] = useState<NovaRecord<CaseReview>[]>([])
  const [caseItem, setCaseItem] = useState<SyntheticCase | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [note, setNote] = useState('')
  const [reviewStatus, setReviewStatus] = useState<CaseReview['reviewStatus']>('pending')
  const [followUpStatus, setFollowUpStatus] = useState<CaseReview['followUpStatus']>('not_requested')
  const [referralNote, setReferralNote] = useState('')
  const [busy, setBusy] = useState<'review' | 'follow-up' | null>(null)
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')

  const isHindi = language === 'hi'

  const loadCase = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    setActionError('')
    try {
      const match = syntheticCases.find((item) => item.id === caseId) ?? null
      setCaseItem(match)
      if (!match) {
        setReviews([])
        return
      }

      const result = await getMyCaseReviews(200)
      const caseReviews = result.rows
        .filter((row) => row.data?.caseId === match.id)
        .sort((a, b) => Date.parse(b.data.updatedAt) - Date.parse(a.data.updatedAt))
      setReviews(caseReviews)

      const latest = caseReviews[0]?.data
      setNote(latest?.note ?? '')
      setReviewStatus(latest?.reviewStatus ?? match.reviewStatus)
      setFollowUpStatus(latest?.followUpStatus ?? match.followUpStatus)
    } catch {
      setLoadError(
        isHindi
          ? 'केस समीक्षा जानकारी लोड नहीं हो सकी।'
          : 'Case review information could not be loaded.',
      )
    } finally {
      setLoading(false)
    }
  }, [caseId, isHindi])

  useEffect(() => {
    if (!userLoading) void loadCase()
  }, [loadCase, userLoading])

  async function saveReview() {
    if (!user || !caseItem) {
      setActionError(
        isHindi
          ? 'समीक्षा सहेजने के लिए साइन इन करें।'
          : 'Sign in to save a review.',
      )
      return
    }

    setBusy('review')
    setActionError('')
    setMessage('')
    try {
      await saveCaseReview({
        caseId: caseItem.id,
        clinicianId: user.id,
        reviewStatus,
        followUpStatus,
        note,
      })
      setMessage(isHindi ? 'समीक्षा सहेज दी गई।' : 'Review saved.')
      await loadCase()
    } catch (caught) {
      setActionError(
        caught instanceof Error
          ? caught.message
          : isHindi
            ? 'समीक्षा सहेजी नहीं जा सकी।'
            : 'The review could not be saved.',
      )
    } finally {
      setBusy(null)
    }
  }

  async function saveFollowUp() {
    if (!user || !caseItem) {
      setActionError(
        isHindi
          ? 'फ़ॉलो-अप दर्ज करने के लिए साइन इन करें।'
          : 'Sign in to record a follow-up action.',
      )
      return
    }

    setBusy('follow-up')
    setActionError('')
    setMessage('')
    try {
      await recordReferralStatus({
        caseId: caseItem.id,
        clinicianId: user.id,
        referralStatus: 'follow_up_requested',
        note: referralNote.trim(),
      })
      setFollowUpStatus('requested')
      await saveCaseReview({
        caseId: caseItem.id,
        clinicianId: user.id,
        reviewStatus,
        followUpStatus: 'requested',
        note,
      })
      setMessage(
        isHindi
          ? 'फ़ॉलो-अप कार्रवाई दर्ज की गई। कोई रेफ़रल भेजा नहीं गया।'
          : 'Follow-up action recorded. No referral was sent.',
      )
      await loadCase()
    } catch (caught) {
      setActionError(
        caught instanceof Error
          ? caught.message
          : isHindi
            ? 'फ़ॉलो-अप कार्रवाई दर्ज नहीं हो सकी।'
            : 'The follow-up action could not be recorded.',
      )
    } finally {
      setBusy(null)
    }
  }

  const latestReview = reviews[0]?.data
  const panelClass =
    'rounded-[1.5rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.06)] sm:p-7'

  return (
    <section className="relative overflow-clip bg-background px-4 py-10 text-foreground sm:px-6 sm:py-14 lg:px-10 lg:py-16">
      <div className="relative z-[1] mx-auto w-full max-w-6xl">
        <div className="flex flex-wrap items-start justify-between gap-5 border-b border-border pb-7">
          <div className="max-w-3xl">
            <Link
              to="/clinician"
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-primary transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              {isHindi ? 'चिकित्सक कार्यक्षेत्र' : 'Clinician workspace'}
            </Link>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {isHindi ? 'मानवीय समीक्षा' : 'Human review'}
            </p>
            <h1 className="mt-2 font-heading text-4xl font-semibold leading-tight tracking-[-0.05em] sm:text-5xl">
              {isHindi ? 'प्रदर्शन केस विवरण' : 'Demonstration case review'}
            </h1>
            <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-muted-foreground">
              {isHindi
                ? 'नीचे दिया गया रिकॉर्ड स्मृति में रखा गया काल्पनिक उदाहरण है, वास्तविक व्यक्ति या निजी मातृ रिकॉर्ड नहीं।'
                : 'The record below is an in-memory synthetic example, not a real person or a private mother record.'}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/45 px-3.5 py-2 text-xs font-semibold text-foreground">
            <span aria-hidden="true" className="h-2 w-2 rounded-full border border-primary" />
            {isHindi ? 'काल्पनिक प्रदर्शन केस' : 'Synthetic demonstration case'}
          </span>
        </div>

        {userLoading || loading ? (
          <div
            aria-live="polite"
            className="mt-8 flex min-h-48 items-center gap-3 rounded-[1.5rem] border border-border bg-card p-6 text-sm text-muted-foreground"
          >
            <RotateCw aria-hidden="true" className="h-4 w-4 animate-spin" />
            {isHindi ? 'केस समीक्षा लोड हो रही है…' : 'Loading case review…'}
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="mt-8 rounded-[1.5rem] border border-red-200 bg-red-50 p-5 text-red-900 sm:p-7"
          >
            <div className="flex items-start gap-3">
              <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <h2 className="font-heading text-xl font-semibold">
                  {isHindi ? 'समीक्षा लोड नहीं हो सकी' : 'Review could not be loaded'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed">{loadError}</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void loadCase()}
                  className="mt-4 min-h-10 rounded-full border-red-200 bg-white px-4 text-red-900 hover:bg-red-50"
                >
                  <RotateCw aria-hidden="true" className="mr-2 h-4 w-4" />
                  {isHindi ? 'फिर कोशिश करें' : 'Try again'}
                </Button>
              </div>
            </div>
          </div>
        ) : !caseItem ? (
          <div className="mt-8 rounded-[1.5rem] border border-border bg-card p-6 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
              <CircleHelp aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-heading text-2xl font-semibold">
              {isHindi ? 'यह प्रदर्शन केस उपलब्ध नहीं है' : 'This demonstration case is unavailable'}
            </h2>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
              {isHindi
                ? 'केस पहचान उपलब्ध नहीं है या अब सूची में नहीं है। कोई निजी केस जानकारी इस पृष्ठ पर नहीं दिखाई गई।'
                : 'The case identifier is missing or is not in the in-memory demonstration list. No private case information is shown here.'}
            </p>
            <Link
              to="/clinician"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isHindi ? 'केस सूची पर लौटें' : 'Return to case list'}
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="mt-8 grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(17rem,0.7fr)]">
              <div className="space-y-5">
                <article className={panelClass}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                        <Stethoscope aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                          {isHindi ? 'काल्पनिक पहचान' : 'Synthetic identifier'}
                        </p>
                        <h2 className="mt-1 font-heading text-3xl font-semibold tracking-[-0.04em]">
                          {caseItem.id}
                        </h2>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/40 px-3 py-1.5 text-xs font-semibold text-foreground">
                      {caseItem.label}
                    </span>
                  </div>
                  <p className="mt-5 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
                    {caseItem.description}
                  </p>
                  <div className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        {isHindi ? 'उपलब्ध प्रदर्शन जानकारी' : 'Available demonstration inputs'}
                      </h3>
                      {caseItem.availableInputs.length > 0 ? (
                        <ul className="mt-3 space-y-2">
                          {caseItem.availableInputs.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-sm leading-relaxed">
                              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-3 text-sm text-muted-foreground">
                          {isHindi ? 'कोई इनपुट उपलब्ध नहीं।' : 'No inputs are available.'}
                        </p>
                      )}
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        {isHindi ? 'अनुपलब्ध या अज्ञात' : 'Unavailable or unknown'}
                      </h3>
                      {caseItem.missingInputs.length > 0 ? (
                        <ul className="mt-3 space-y-2">
                          {caseItem.missingInputs.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
                              <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full border border-primary" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-3 text-sm text-muted-foreground">
                          {isHindi ? 'कोई अतिरिक्त अनुपलब्ध इनपुट सूचीबद्ध नहीं है।' : 'No additional missing inputs are listed.'}
                        </p>
                      )}
                    </div>
                  </div>
                </article>

                <ExplainabilityPanel
                  summary={caseItem}
                  language={language}
                  title={isHindi ? 'प्रदर्शन सारांश की व्याख्या' : 'Demonstration summary, in context'}
                />

                <section className={panelClass} aria-labelledby="case-review-actions-title">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                      <ClipboardCheck aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                        {isHindi ? 'स्पष्ट चिकित्सक कार्रवाई' : 'Deliberate clinician action'}
                      </p>
                      <h2 id="case-review-actions-title" className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em]">
                        {isHindi ? 'समीक्षा और नोट' : 'Review and note'}
                      </h2>
                      <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-muted-foreground">
                        {isHindi
                          ? 'ये क्रियाएँ केवल आपके खाते में केस समीक्षा रिकॉर्ड करती हैं। इस प्रदर्शन में कोई स्वचालित निर्णय या रेफ़रल नहीं किया जाता।'
                          : 'These actions record a case review under your account. This demonstration makes no automated decisions and sends no referrals.'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-border bg-background/70 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                        {isHindi ? 'समीक्षा स्थिति' : 'Review status'}
                      </p>
                      <p className="mt-2 font-semibold">
                        {reviewStatus === 'reviewed'
                          ? isHindi ? 'समीक्षित' : 'Reviewed'
                          : isHindi ? 'समीक्षा बाकी' : 'Pending review'}
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setReviewStatus((current) => current === 'reviewed' ? 'pending' : 'reviewed')
                          setMessage('')
                          setActionError('')
                        }}
                        className="mt-3 min-h-10 rounded-full border-border bg-card px-4 text-sm text-foreground hover:bg-muted"
                      >
                        {reviewStatus === 'reviewed'
                          ? isHindi ? 'समीक्षा बाकी करें' : 'Set pending'
                          : isHindi ? 'समीक्षित चिह्नित करें' : 'Mark reviewed'}
                      </Button>
                    </div>
                    <div className="rounded-2xl border border-border bg-background/70 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                        {isHindi ? 'फ़ॉलो-अप स्थिति' : 'Follow-up status'}
                      </p>
                      <p className="mt-2 font-semibold">
                        {followUpStatus === 'requested'
                          ? isHindi ? 'फ़ॉलो-अप दर्ज' : 'Follow-up recorded'
                          : isHindi ? 'अभी दर्ज नहीं' : 'Not recorded'}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {isHindi
                          ? 'यह रिकॉर्ड है, भेजा गया रेफ़रल नहीं।'
                          : 'This is a record, not a referral sent.'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <Label htmlFor="clinician-case-note" className="text-sm font-semibold text-foreground">
                      {isHindi ? 'समीक्षा नोट' : 'Review note'}
                    </Label>
                    <Textarea
                      id="clinician-case-note"
                      value={note}
                      onChange={(event) => {
                        setNote(event.target.value)
                        setMessage('')
                        setActionError('')
                      }}
                      maxLength={2000}
                      rows={5}
                      placeholder={isHindi ? 'इस काल्पनिक केस के बारे में अपना समीक्षा नोट लिखें…' : 'Write a review note about this synthetic case…'}
                      className="mt-2 min-h-32 w-full resize-y rounded-xl border-border bg-background px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {isHindi
                        ? 'यह नोट आपके खाते में सहेजा जाएगा। वास्तविक व्यक्ति की जानकारी यहाँ न लिखें।'
                        : 'This note is saved under your account. Do not enter information about a real person here.'}
                    </p>
                  </div>

                  <div className="mt-5 rounded-2xl border border-border bg-background/70 p-4">
                    <Label htmlFor="clinician-follow-up-note" className="text-sm font-semibold text-foreground">
                      {isHindi ? 'फ़ॉलो-अप रिकॉर्ड का वैकल्पिक संदर्भ' : 'Optional follow-up record note'}
                    </Label>
                    <Textarea
                      id="clinician-follow-up-note"
                      value={referralNote}
                      onChange={(event) => {
                        setReferralNote(event.target.value)
                        setMessage('')
                        setActionError('')
                      }}
                      maxLength={1200}
                      rows={3}
                      placeholder={isHindi ? 'केवल प्रदर्शन केस के लिए संदर्भ लिखें…' : 'Add context for this demonstration case only…'}
                      className="mt-2 min-h-24 w-full resize-y rounded-xl border-border bg-card px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {isHindi
                        ? 'यह केवल स्थानीय केस रिकॉर्ड में दर्ज होता है। कोई संदेश, रेफ़रल या बाहरी कार्रवाई नहीं होती।'
                        : 'This is recorded only in the case record. No message, referral, or external action occurs.'}
                    </p>
                  </div>

                  {(actionError || message) ? (
                    <div
                      role={actionError ? 'alert' : 'status'}
                      aria-live="polite"
                      className={cn(
                        'mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed',
                        actionError
                          ? 'border-red-200 bg-red-50 text-red-900'
                          : 'border-[#BFD8CC] bg-[#DCEBE3]/60 text-primary',
                      )}
                    >
                      {actionError
                        ? <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                        : <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />}
                      <span>{actionError || message}</span>
                    </div>
                  ) : null}

                  <div className="mt-5 flex flex-wrap gap-3 border-t border-border pt-5">
                    <Button
                      type="button"
                      onClick={() => void saveReview()}
                      disabled={busy !== null || loading || !user}
                      className="min-h-11 rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                    >
                      {busy === 'review'
                        ? <RotateCw aria-hidden="true" className="mr-2 h-4 w-4 animate-spin" />
                        : <Save aria-hidden="true" className="mr-2 h-4 w-4" />}
                      {busy === 'review'
                        ? isHindi ? 'सहेजा जा रहा है…' : 'Saving…'
                        : isHindi ? 'समीक्षा सहेजें' : 'Save review'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void saveFollowUp()}
                      disabled={busy !== null || loading || !user || followUpStatus === 'requested'}
                      className="min-h-11 rounded-full border-border bg-card px-5 text-foreground hover:bg-muted disabled:opacity-60"
                    >
                      {busy === 'follow-up'
                        ? <RotateCw aria-hidden="true" className="mr-2 h-4 w-4 animate-spin" />
                        : <ClipboardCheck aria-hidden="true" className="mr-2 h-4 w-4 text-primary" />}
                      {followUpStatus === 'requested'
                        ? isHindi ? 'फ़ॉलो-अप दर्ज है' : 'Follow-up recorded'
                        : isHindi ? 'फ़ॉलो-अप दर्ज करें' : 'Record follow-up'}
                    </Button>
                  </div>
                  {!user ? (
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {isHindi
                        ? 'समीक्षा या फ़ॉलो-अप रिकॉर्ड सहेजने के लिए साइन इन करें।'
                        : 'Sign in to save a review or follow-up record.'}
                    </p>
                  ) : null}
                </section>
              </div>

              <aside className="space-y-5">
                <section className="rounded-[1.5rem] border border-[#BFD8CC] bg-[#DCEBE3]/55 p-5 sm:p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#BFD8CC] bg-card text-primary">
                    <ShieldCheck aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h2 className="mt-4 font-heading text-lg font-semibold">
                    {isHindi ? 'अज्ञात जानकारी अज्ञात रहती है' : 'Unknown information stays unknown'}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                    {caseItem.uncertainty}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-foreground/80">
                    {isHindi
                      ? 'उपलब्ध न होना किसी निष्कर्ष का आधार नहीं है। यह प्रदर्शन जोखिम वर्गीकरण, निदान या उपचार का सुझाव नहीं देता।'
                      : 'Unavailable information is not a basis for a conclusion. This demonstration does not classify risk, diagnose, or suggest treatment.'}
                  </p>
                </section>

                <section className={panelClass} aria-labelledby="case-history-title">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    {isHindi ? 'आपके खाते के रिकॉर्ड' : 'Records under your account'}
                  </p>
                  <h2 id="case-history-title" className="mt-1 font-heading text-xl font-semibold">
                    {isHindi ? 'समीक्षा इतिहास' : 'Review history'}
                  </h2>
                  {latestReview ? (
                    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                      {isHindi ? 'सबसे हाल का अपडेट: ' : 'Most recent update: '}
                      {formatDate(latestReview.updatedAt, language)}
                    </p>
                  ) : null}
                  {reviews.length === 0 ? (
                    <p className="mt-4 rounded-xl border border-dashed border-border bg-background/70 p-4 text-sm leading-relaxed text-muted-foreground">
                      {isHindi
                        ? 'इस केस के लिए अभी कोई सहेजी गई समीक्षा नहीं है।'
                        : 'No saved review exists for this case yet.'}
                    </p>
                  ) : (
                    <ol className="relative mt-5 space-y-4">
                      {reviews.map((record, index) => (
                        <li key={record.id} className="relative flex gap-3">
                          {index < reviews.length - 1 ? (
                            <span aria-hidden="true" className="absolute bottom-[-1rem] left-[0.45rem] top-3 w-px bg-primary/25" />
                          ) : null}
                          <span aria-hidden="true" className="relative z-[1] mt-1 h-3.5 w-3.5 shrink-0 rounded-full border border-primary bg-card" />
                          <div className="min-w-0 flex-1 border-b border-border pb-4 last:border-0 last:pb-0">
                            <p className="text-sm font-semibold">
                              {record.data.reviewStatus === 'reviewed'
                                ? isHindi ? 'समीक्षित' : 'Marked reviewed'
                                : isHindi ? 'समीक्षा बाकी' : 'Pending review'}
                              {' · '}
                              {record.data.followUpStatus === 'requested'
                                ? isHindi ? 'फ़ॉलो-अप दर्ज' : 'Follow-up recorded'
                                : isHindi ? 'कोई फ़ॉलो-अप दर्ज नहीं' : 'No follow-up recorded'}
                            </p>
                            <time
                              className="mt-1 block text-xs text-muted-foreground"
                              dateTime={record.data.updatedAt}
                            >
                              {formatDate(record.data.updatedAt, language)}
                            </time>
                            {record.data.note ? (
                              <p className="mt-2 break-words text-sm leading-relaxed text-muted-foreground">
                                {record.data.note}
                              </p>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>

                <section className="rounded-[1.5rem] border border-[#D8C1B5] bg-[#F3D9CC]/45 p-5 sm:p-6">
                  <h2 className="font-heading text-lg font-semibold">
                    {isHindi ? 'प्रदर्शन की सुरक्षा सीमा' : 'Demonstration safety boundary'}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                    {isHindi
                      ? 'यह स्क्रीन आपातकालीन सहायता नहीं है और इसकी निगरानी नहीं होती। तत्काल खतरे में सीधे स्थानीय आपातकालीन सेवाओं या योग्य स्वास्थ्य पेशेवर से संपर्क करें। यहाँ सत्यापित संपर्क उपलब्ध नहीं हैं।'
                      : 'This screen is not emergency support and is not monitored. In immediate danger, contact local emergency services or a qualified healthcare professional directly. No verified contacts are provided here.'}
                  </p>
                </section>
              </aside>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <p className="max-w-[66ch] text-xs leading-relaxed text-muted-foreground">
                {isHindi
                  ? 'केस काल्पनिक है। स्क्रीनिंग और AI आउटपुट सिम्युलेटेड हैं, चिकित्सकीय रूप से सत्यापित नहीं हैं। कोई स्वचालित निर्णय या रेफ़रल नहीं होता।'
                  : 'This case is synthetic. Screening and AI outputs are simulated and not clinically validated. No automated decision or referral is made.'}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLanguage((current) => current === 'en' ? 'hi' : 'en')}
                className="min-h-10 rounded-full border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-muted"
              >
                {isHindi ? 'English' : 'हिन्दी'}
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}