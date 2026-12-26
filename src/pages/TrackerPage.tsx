import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  ClipboardCheck,
  RotateCw,
  Sparkles,
} from 'lucide-react'
import WellbeingChart from '../components/WellbeingChart'
import { Button } from '../components/ui/button'
import {
  getMyActivity,
} from '../lib/mindmom-data'
import type {
  ScreeningSession,
  WellbeingCheckin,
} from '../lib/mindmom-data'
import type { NovaRecord } from '../lib/nova'
import { useUser } from '../lib/nova'
import type { Language } from '../lib/mindmom-i18n'

function formatDate(value: string, language: Language, includeTime = false) {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) {
    return language === 'hi' ? 'तारीख़ उपलब्ध नहीं' : 'Date unavailable'
  }

  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en', {
    dateStyle: 'medium',
    ...(includeTime ? { timeStyle: 'short' as const } : {}),
  }).format(date)
}

export default function TrackerPage() {
  const { user, loading: userLoading } = useUser()
  const [language, setLanguage] = useState<Language>('en')
  const [checkins, setCheckins] = useState<NovaRecord<WellbeingCheckin>[]>([])
  const [sessions, setSessions] = useState<NovaRecord<ScreeningSession>[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const isHindi = language === 'hi'

  const loadActivity = useCallback(async () => {
    if (!user) {
      setCheckins([])
      setSessions([])
      setError('')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    try {
      const activity = await getMyActivity()
      setCheckins(activity.checkins)
      setSessions(activity.sessions)
    } catch {
      setError(
        isHindi
          ? 'आपकी निजी समयरेखा लोड नहीं हो सकी।'
          : 'Your personal timeline could not be loaded.',
      )
    } finally {
      setLoading(false)
    }
  }, [isHindi, user])

  useEffect(() => {
    if (!userLoading) void loadActivity()
  }, [loadActivity, userLoading])

  const sortedCheckins = [...checkins]
    .filter((record) => record?.data && Number.isFinite(Date.parse(record.data.createdAt)))
    .sort((a, b) => Date.parse(b.data.createdAt) - Date.parse(a.data.createdAt))

  const sortedSessions = [...sessions]
    .filter((record) => record?.data && Number.isFinite(Date.parse(record.data.completedAt)))
    .sort((a, b) => Date.parse(b.data.completedAt) - Date.parse(a.data.completedAt))

  const timeline = [
    ...sortedCheckins.map((record) => ({
      id: `checkin-${record.id}`,
      kind: 'checkin' as const,
      createdAt: record.data.createdAt,
      title: isHindi ? 'कल्याण चेक-इन' : 'Wellbeing check-in',
      detail: `${record.data.moodReflection || (isHindi ? 'मन का अनुभव अज्ञात' : 'Mood reflection unknown')} · ${record.data.sleepReflection || (isHindi ? 'आराम का अनुभव अज्ञात' : 'Rest reflection unknown')}`,
    })),
    ...sortedSessions.map((record) => ({
      id: `session-${record.id}`,
      kind: 'session' as const,
      createdAt: record.data.completedAt,
      title: isHindi ? 'काल्पनिक चिंतन पूरा हुआ' : 'Synthetic reflection completed',
      detail: isHindi
        ? 'प्रदर्शन गतिविधि · कोई चिकित्सकीय निष्कर्ष नहीं'
        : 'Demonstration activity · not a clinical finding',
    })),
  ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))

  function changeLanguage() {
    setLanguage((current) => (current === 'en' ? 'hi' : 'en'))
  }

  return (
    <section
      aria-labelledby="tracker-title"
      className="relative isolate overflow-clip bg-background px-4 py-12 text-foreground sm:px-6 sm:py-16 lg:px-10 lg:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-12 h-64 w-64 rounded-full bg-brand/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 left-0 h-52 w-52 rounded-full bg-[#DCEBE3]/55 blur-3xl"
      />

      <div className="relative z-[1] mx-auto w-full max-w-6xl">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#BFD8CC] bg-[#DCEBE3]/60 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border border-primary bg-background" />
              {isHindi ? 'आपकी निजी समयरेखा' : 'Your personal timeline'}
            </p>
            <h1
              id="tracker-title"
              className="mt-5 max-w-[15ch] text-4xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-5xl lg:text-6xl"
            >
              {isHindi ? 'आपके अनुभव, समय के साथ।' : 'Your reflections, over time.'}
            </h1>
            <p className="mt-5 max-w-[66ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              {isHindi
                ? 'यह दृश्य आपके सहेजे गए चेक-इन और प्रदर्शन चिंतन को तारीख़ के साथ दिखाता है। बिंदु किसी स्कोर, दिशा या स्वास्थ्य स्थिति का संकेत नहीं हैं।'
                : 'See the dates and reflections you chose to save. Points do not represent a score, direction, health status, or clinical finding.'}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={changeLanguage}
            aria-label={isHindi ? 'भाषा English में बदलें' : 'Change language to Hindi'}
            className="min-h-11 shrink-0 rounded-full border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-muted"
          >
            {isHindi ? 'English' : 'हिन्दी'}
          </Button>
        </div>

        {!userLoading && !user ? (
          <div className="mt-8 rounded-[1.5rem] border border-border bg-card p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                <Activity aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-semibold tracking-[-0.035em]">
                  {isHindi ? 'अपनी निजी समयरेखा देखने के लिए साइन इन करें' : 'Sign in to see your personal timeline'}
                </h2>
                <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
                  {isHindi
                    ? 'यहाँ केवल आपके खाते के अपने सहेजे गए रिकॉर्ड दिखते हैं। आप बिना साइन इन किए सहायता केंद्र देख सकती हैं।'
                    : 'Only records saved to your own account appear here. You can explore the support center without signing in.'}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to="/mother"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {isHindi ? 'मदर पोर्टल खोलें' : 'Open the mother portal'}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/resources"
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-semibold text-foreground hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {isHindi ? 'सहायता केंद्र' : 'Support center'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {user ? (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <article className="rounded-[1.35rem] border border-border bg-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                    <Activity aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <span aria-hidden="true" className="h-3 w-3 rounded-full border border-primary" />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {isHindi ? 'सहेजे गए चेक-इन' : 'Saved check-ins'}
                </p>
                <p className="mt-1 font-heading text-4xl font-semibold tracking-[-0.05em] text-foreground">
                  {loading || userLoading ? '—' : checkins.length}
                </p>
                <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-muted-foreground">
                  {isHindi
                    ? 'केवल आपके खाते में उपलब्ध चेक-इन की गिनती।'
                    : 'A count of check-ins available in your account.'}
                </p>
              </article>

              <article className="rounded-[1.35rem] border border-border bg-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3D9CC]/60 text-primary">
                    <Sparkles aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/35 px-2.5 py-1 text-[0.68rem] font-semibold text-foreground">
                    {isHindi ? 'प्रदर्शन' : 'Demonstration'}
                  </span>
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {isHindi ? 'काल्पनिक चिंतन' : 'Synthetic reflections'}
                </p>
                <p className="mt-1 font-heading text-4xl font-semibold tracking-[-0.05em] text-foreground">
                  {loading || userLoading ? '—' : sessions.length}
                </p>
                <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-muted-foreground">
                  {isHindi
                    ? 'गिनती केवल सहेजे गए गैर-नैदानिक प्रदर्शन सत्रों की है।'
                    : 'Counts only saved, non-clinical demonstration sessions.'}
                </p>
              </article>
            </div>

            <div className="mt-6">
              <WellbeingChart
                checkins={checkins}
                language={language}
                loading={loading || userLoading}
                error={error}
                onRetry={() => void loadActivity()}
              />
            </div>

            <section
              aria-labelledby="tracker-timeline-title"
              className="mt-6 rounded-[1.5rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.06)] sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                    <ClipboardCheck aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      {isHindi ? 'तारीख़ के अनुसार' : 'By date'}
                    </p>
                    <h2
                      id="tracker-timeline-title"
                      className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em]"
                    >
                      {isHindi ? 'गतिविधि की समयरेखा' : 'Activity timeline'}
                    </h2>
                    <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
                      {isHindi
                        ? 'यह क्रम आपके वास्तविक सहेजे गए रिकॉर्ड से बनता है। प्रदर्शन चिंतन स्पष्ट रूप से अलग चिह्नित हैं।'
                        : 'This sequence is built from your saved records. Demonstration reflections are clearly identified.'}
                    </p>
                  </div>
                </div>
                <Link
                  to="/mother/check-in"
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-semibold text-primary hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {isHindi ? 'चेक-इन करें' : 'Check in'}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>

              {loading || userLoading ? (
                <div aria-live="polite" className="mt-6 flex min-h-28 items-center gap-3 rounded-2xl border border-border bg-background/70 px-4 py-5 text-sm text-muted-foreground">
                  <RotateCw aria-hidden="true" className="h-4 w-4 animate-spin" />
                  {isHindi ? 'समयरेखा लोड हो रही है…' : 'Loading your timeline…'}
                </div>
              ) : error ? (
                <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm leading-relaxed text-red-900">
                  <p>{error}</p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void loadActivity()}
                    className="mt-4 min-h-10 rounded-full border-red-200 bg-white px-4 text-red-900 hover:bg-red-50"
                  >
                    <RotateCw aria-hidden="true" className="mr-2 h-4 w-4" />
                    {isHindi ? 'फिर कोशिश करें' : 'Try again'}
                  </Button>
                </div>
              ) : timeline.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-border bg-background/70 px-5 py-8 text-center sm:px-8">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                    <Activity aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-semibold">
                    {isHindi ? 'आपकी समयरेखा यहीं से शुरू होती है' : 'Your timeline starts here'}
                  </h3>
                  <p className="mx-auto mt-2 max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
                    {isHindi
                      ? 'अभी कोई निजी चेक-इन या प्रदर्शन चिंतन सहेजा नहीं गया है। कोई व्यक्तिगत रुझान या रिकॉर्ड यहाँ नहीं बनाया गया है।'
                      : 'No personal check-ins or demonstration reflections have been saved yet. No personal trends or records have been invented.'}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <Link
                      to="/mother/check-in"
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {isHindi ? 'पहला चेक-इन शुरू करें' : 'Start your first check-in'}
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/mother/screening"
                      className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {isHindi ? 'प्रदर्शन चिंतन देखें' : 'Explore the demo reflection'}
                    </Link>
                  </div>
                </div>
              ) : (
                <ol className="relative mt-7 space-y-0">
                  {timeline.map((item, index) => (
                    <li key={item.id} className="relative grid grid-cols-[1.25rem_minmax(0,1fr)] gap-4 pb-6 last:pb-0">
                      {index < timeline.length - 1 ? (
                        <span aria-hidden="true" className="absolute bottom-0 left-[0.55rem] top-3 w-px bg-primary/25" />
                      ) : null}
                      <span
                        aria-hidden="true"
                        className="relative z-[1] mt-1 flex h-[1.15rem] w-[1.15rem] items-center justify-center rounded-full border border-primary bg-card"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      </span>
                      <article className="min-w-0 border-b border-border pb-5 last:border-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-heading text-base font-semibold text-foreground">{item.title}</h3>
                          <time className="text-xs text-muted-foreground" dateTime={item.createdAt}>
                            {formatDate(item.createdAt, language, true)}
                          </time>
                        </div>
                        <p className="mt-2 break-words text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
                        {item.kind === 'session' ? (
                          <span className="mt-3 inline-flex max-w-full rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/35 px-3 py-1.5 text-xs font-semibold text-foreground">
                            {isHindi ? 'काल्पनिक प्रदर्शन · चिकित्सकीय निष्कर्ष नहीं' : 'Synthetic demonstration · not a clinical finding'}
                          </span>
                        ) : null}
                      </article>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <aside className="mt-6 rounded-[1.5rem] border border-[#D8C1B5] bg-[#F3D9CC]/40 p-5 sm:p-6">
              <h2 className="font-heading text-lg font-semibold">
                {isHindi ? 'समयरेखा की सीमाएँ' : 'A note about this timeline'}
              </h2>
              <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-foreground/80">
                {isHindi
                  ? 'यह दृश्य आपके द्वारा सहेजी गई जानकारी को व्यवस्थित करता है। यह रुझान की गुणवत्ता, जोखिम या निदान का आकलन नहीं करता। आवाज़ और पहनने योग्य उपकरण की जानकारी व्यक्तिगत आकलन के लिए उपलब्ध नहीं है; अनुपलब्ध जानकारी अज्ञात रहती है।'
                  : 'This view organizes information you saved. It does not assess the meaning of a trend, risk, or diagnosis. Voice and wearable information are unavailable for personal assessment; missing information remains unknown.'}
              </p>
            </aside>
          </>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <p className="max-w-[64ch] text-xs leading-relaxed text-muted-foreground">
            {isHindi
              ? 'MindMom स्क्रीनिंग-सहायता का प्रदर्शन है, निदान नहीं। यह चिकित्सकीय रूप से सत्यापित सेवा नहीं है और संदेशों की निगरानी नहीं करता।'
              : 'MindMom is a screening-support demonstration, not a diagnosis. It is not a clinically validated service, and messages are not monitored.'}
          </p>
          <Link
            to="/resources"
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-primary hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isHindi ? 'सहायता केंद्र देखें' : 'Explore the support center'}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}