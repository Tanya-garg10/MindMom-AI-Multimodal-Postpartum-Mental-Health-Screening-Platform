import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  ClipboardCheck,
  RotateCw,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react'
import CaseList from '../components/CaseList'
import { Button } from '../components/ui/button'
import type { CaseReview } from '../lib/mindmom-data'
import { getMyCaseReviews } from '../lib/mindmom-data'
import { syntheticCases } from '../lib/mindmom-demo'
import type { Language } from '../lib/mindmom-i18n'
import { useUser } from '../lib/nova'
import type { NovaRecord } from '../lib/nova'

function formatDate(value: string, language: Language): string {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return language === 'hi' ? 'तारीख़ उपलब्ध नहीं' : 'Date unavailable'
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export default function ClinicianDashboardPage() {
  const { user, loading: userLoading } = useUser()
  const [language, setLanguage] = useState<Language>('en')
  const [reviews, setReviews] = useState<NovaRecord<CaseReview>[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const isHindi = language === 'hi'

  const loadReviews = useCallback(async () => {
    if (!user) {
      setReviews([])
      setError('')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    try {
      const result = await getMyCaseReviews(200)
      setReviews(Array.isArray(result.rows) ? result.rows : [])
    } catch {
      setError(
        isHindi
          ? 'आपकी अधिकृत समीक्षा गतिविधि लोड नहीं हो सकी।'
          : 'Your authorized review activity could not be loaded.',
      )
    } finally {
      setLoading(false)
    }
  }, [isHindi, user])

  useEffect(() => {
    if (!userLoading) void loadReviews()
  }, [loadReviews, userLoading])

  const latestReviews = useMemo(() => {
    const latestByCase = new Map<string, NovaRecord<CaseReview>>()
    for (const record of [...reviews].sort(
      (a, b) => Date.parse(b.data.updatedAt) - Date.parse(a.data.updatedAt),
    )) {
      if (record?.data?.caseId && !latestByCase.has(record.data.caseId)) {
        latestByCase.set(record.data.caseId, record)
      }
    }
    return Array.from(latestByCase.values())
  }, [reviews])

  const caseStatuses = useMemo(
    () =>
      syntheticCases.map((item) => {
        const latest = latestReviews.find((record) => record.data.caseId === item.id)
        return {
          reviewStatus: latest?.data.reviewStatus ?? item.reviewStatus,
          followUpStatus: latest?.data.followUpStatus ?? item.followUpStatus,
        }
      }),
    [latestReviews],
  )

  const pendingCount = caseStatuses.filter((item) => item.reviewStatus === 'pending').length
  const reviewedCount = caseStatuses.filter((item) => item.reviewStatus === 'reviewed').length
  const followUpCount = caseStatuses.filter((item) => item.followUpStatus === 'requested').length
  const recentActivity = [...reviews]
    .filter((record) => record?.data && Number.isFinite(Date.parse(record.data.updatedAt)))
    .sort((a, b) => Date.parse(b.data.updatedAt) - Date.parse(a.data.updatedAt))
    .slice(0, 4)

  const metrics = [
    {
      label: isHindi ? 'काल्पनिक केस' : 'Synthetic cases',
      value: syntheticCases.length,
      detail: isHindi ? 'स्मृति में रखे प्रदर्शन रिकॉर्ड' : 'In-memory demonstration records',
      icon: ClipboardCheck,
    },
    {
      label: isHindi ? 'समीक्षा बाकी' : 'Pending review',
      value: pendingCount,
      detail: isHindi ? 'केवल काल्पनिक केस सूची' : 'Within the synthetic case list',
      icon: Activity,
    },
    {
      label: isHindi ? 'समीक्षित' : 'Reviewed',
      value: reviewedCount,
      detail: isHindi ? 'वर्तमान केस स्थिति' : 'Current case status',
      icon: ShieldCheck,
    },
    {
      label: isHindi ? 'फ़ॉलो-अप दर्ज' : 'Follow-up recorded',
      value: followUpCount,
      detail: isHindi ? 'मानवीय कार्रवाई; कोई रेफ़रल नहीं भेजा गया' : 'Human-recorded; no referral sent',
      icon: Stethoscope,
    },
  ]

  return (
    <section
      aria-labelledby="clinician-dashboard-title"
      className="relative isolate overflow-clip bg-background px-4 py-10 text-foreground sm:px-6 sm:py-14 lg:px-10 lg:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-8 h-64 w-64 rounded-full bg-brand/20 blur-3xl"
      />
      <div className="relative z-[1] mx-auto w-full max-w-6xl">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#BFD8CC] bg-[#DCEBE3]/60 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border border-primary bg-background" />
              {isHindi ? 'चिकित्सक कार्यक्षेत्र' : 'Clinician workspace'}
            </p>
            <h1
              id="clinician-dashboard-title"
              className="mt-5 max-w-[17ch] text-4xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-5xl lg:text-6xl"
            >
              {isHindi ? 'समीक्षा, संदर्भ के साथ।' : 'Review, with context.'}
            </h1>
            <p className="mt-5 max-w-[66ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              {isHindi
                ? 'यह कार्यक्षेत्र काल्पनिक प्रदर्शन केस और आपके सहेजे गए समीक्षा कार्यों को अलग-अलग दिखाता है। कोई वास्तविक मरीज़ सूची यहाँ उपलब्ध नहीं है।'
                : 'This workspace separates synthetic demonstration cases from your saved review activity. No real-patient roster is presented here.'}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setLanguage((current) => (current === 'en' ? 'hi' : 'en'))}
            aria-label={isHindi ? 'भाषा English में बदलें' : 'Change language to Hindi'}
            className="min-h-11 shrink-0 rounded-full border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-muted"
          >
            {isHindi ? 'English' : 'हिन्दी'}
          </Button>
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#D8C1B5] bg-[#F3D9CC]/40 p-4 sm:p-5">
          <ShieldCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <h2 className="font-heading text-base font-semibold">
              {isHindi ? 'अधिकृत पहुँच सर्वर द्वारा लागू होती है' : 'Authorized access is enforced by the server'}
            </h2>
            <p className="mt-1 max-w-[70ch] text-sm leading-relaxed text-foreground/80">
              {isHindi
                ? 'इंटरफ़ेस में दिखाई गई भूमिका सुरक्षा सीमा नहीं है। वास्तविक केस डेटा केवल सर्वर नीति से अधिकृत होने पर उपलब्ध होता है। इस प्रदर्शन सूची में कोई वास्तविक मरीज़ नहीं है।'
                : 'A role shown in the interface is not a security boundary. Real case data is available only when authorized by server policy. The demonstration list contains no real patients.'}
            </p>
          </div>
        </div>

        <section aria-label={isHindi ? 'केस अवलोकन' : 'Case overview'} className="mt-7">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ label, value, detail, icon: Icon }) => (
              <article
                key={label}
                className="rounded-[1.35rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.05)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-muted-foreground">{label}</p>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-4 font-heading text-3xl font-semibold tracking-[-0.045em] text-foreground">
                  {userLoading || loading ? '—' : value}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{detail}</p>
              </article>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            {isHindi
              ? 'ऊपर के केस आँकड़े केवल स्मृति में रखे गए काल्पनिक प्रदर्शन रिकॉर्ड से निकाले गए हैं; वे पंजीकृत माताओं या वास्तविक केस की कुल संख्या नहीं हैं।'
              : 'Case figures above are computed only from in-memory synthetic demonstration records; they are not counts of registered mothers or real cases.'}
          </p>
        </section>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(17rem,0.55fr)]">
          <CaseList
            cases={syntheticCases}
            reviews={reviews.map((record) => record.data)}
            language={language}
            loading={userLoading || loading}
            error={error}
            onRetry={() => void loadReviews()}
          />

          <aside className="grid gap-5">
            <section
              aria-labelledby="review-activity-title"
              className="rounded-[1.5rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.05)] sm:p-6"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                {isHindi ? 'आपकी सहेजी गई गतिविधि' : 'Your saved activity'}
              </p>
              <h2 id="review-activity-title" className="mt-1 font-heading text-xl font-semibold tracking-[-0.035em]">
                {isHindi ? 'हाल की समीक्षाएँ' : 'Recent reviews'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {isHindi
                  ? 'यह सूची आपके खाते में सहेजे गए केस-समीक्षा रिकॉर्ड से बनती है।'
                  : 'This list is built from case-review records saved to your account.'}
              </p>

              {userLoading || loading ? (
                <div aria-live="polite" className="mt-5 flex min-h-24 items-center gap-3 rounded-xl border border-border bg-background/70 p-4 text-sm text-muted-foreground">
                  <RotateCw aria-hidden="true" className="h-4 w-4 animate-spin" />
                  {isHindi ? 'समीक्षा गतिविधि लोड हो रही है…' : 'Loading review activity…'}
                </div>
              ) : error ? (
                <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-900">
                  <p>{error}</p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void loadReviews()}
                    className="mt-3 min-h-10 rounded-full border-red-200 bg-white px-4 text-red-900 hover:bg-red-50"
                  >
                    <RotateCw aria-hidden="true" className="mr-2 h-4 w-4" />
                    {isHindi ? 'फिर कोशिश करें' : 'Try again'}
                  </Button>
                </div>
              ) : recentActivity.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-border bg-background/70 p-4">
                  <p className="font-heading text-base font-semibold">
                    {isHindi ? 'अभी कोई सहेजी गई समीक्षा नहीं' : 'No saved reviews yet'}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {isHindi
                      ? 'काल्पनिक केस खोलकर समीक्षा या फ़ॉलो-अप कार्रवाई दर्ज करें। यह प्रदर्शन कोई स्वचालित निर्णय या रेफ़रल नहीं करता।'
                      : 'Open a synthetic case to record a review or follow-up action. This demonstration makes no automated decisions or referrals.'}
                  </p>
                </div>
              ) : (
                <ol className="relative mt-5 space-y-0">
                  {recentActivity.map((record, index) => (
                    <li key={record.id} className="relative flex gap-3 pb-5 last:pb-0">
                      {index < recentActivity.length - 1 ? (
                        <span aria-hidden="true" className="absolute left-[0.45rem] top-3 h-full w-px bg-primary/25" />
                      ) : null}
                      <span aria-hidden="true" className="relative z-[1] mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-primary bg-card">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      </span>
                      <div className="min-w-0 flex-1 border-b border-border pb-4 last:border-0 last:pb-0">
                        <Link
                          to={`/clinician/cases/${encodeURIComponent(record.data.caseId)}`}
                          className="inline-flex min-h-6 items-center gap-1.5 font-semibold text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {record.data.caseId}
                          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                        </Link>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {record.data.reviewStatus === 'reviewed'
                            ? isHindi ? 'समीक्षित' : 'Marked reviewed'
                            : isHindi ? 'समीक्षा बाकी' : 'Pending review'}
                          {' · '}
                          {record.data.followUpStatus === 'requested'
                            ? isHindi ? 'फ़ॉलो-अप दर्ज' : 'Follow-up recorded'
                            : isHindi ? 'कोई फ़ॉलो-अप दर्ज नहीं' : 'No follow-up recorded'}
                        </p>
                        <time className="mt-1 block text-xs text-muted-foreground" dateTime={record.data.updatedAt}>
                          {formatDate(record.data.updatedAt, language)}
                        </time>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="rounded-[1.5rem] border border-[#BFD8CC] bg-[#DCEBE3]/55 p-5 sm:p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#BFD8CC] bg-card text-primary">
                <Stethoscope aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-heading text-lg font-semibold">
                {isHindi ? 'मानवीय समीक्षा ही अगला कदम तय करती है' : 'Human review guides what comes next'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                {isHindi
                  ? 'काल्पनिक केस किसी व्यक्ति का प्रतिनिधित्व नहीं करते। अनुपलब्ध जानकारी अज्ञात रहती है; कोई नैदानिक वर्गीकरण, स्वचालित निर्णय या रेफ़रल नहीं होता।'
                  : 'Synthetic cases do not represent people. Missing information remains unknown; no clinical classification, automated decision, or referral is made.'}
              </p>
            </section>
          </aside>
        </div>
      </div>
    </section>
  )
}