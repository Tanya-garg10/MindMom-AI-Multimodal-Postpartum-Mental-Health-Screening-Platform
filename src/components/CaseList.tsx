import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ClipboardList,
  RotateCw,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import type { CaseReview } from '../lib/mindmom-data'
import type { SyntheticCase } from '../lib/mindmom-demo'
import { syntheticCases } from '../lib/mindmom-demo'
import type { Language } from '../lib/mindmom-i18n'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { cn } from '../lib/utils'

interface CaseListProps {
  cases?: SyntheticCase[]
  reviews?: CaseReview[]
  language?: Language
  loading?: boolean
  error?: string
  onRetry?: () => void
  className?: string
}

type CaseFilter = 'all' | 'pending' | 'reviewed' | 'follow-up'

interface DisplayCase extends SyntheticCase {
  currentReviewStatus: CaseReview['reviewStatus']
  currentFollowUpStatus: CaseReview['followUpStatus']
}

export default function CaseList({
  cases = syntheticCases,
  reviews = [],
  language = 'en',
  loading = false,
  error = '',
  onRetry,
  className,
}: CaseListProps) {
  const isHindi = language === 'hi'
  const [filter, setFilter] = useState<CaseFilter>('all')
  const [query, setQuery] = useState('')

  const displayCases = useMemo<DisplayCase[]>(() => {
    const latestReviews = new Map<string, CaseReview>()
    for (const review of [...reviews].sort(
      (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
    )) {
      if (!latestReviews.has(review.caseId)) latestReviews.set(review.caseId, review)
    }

    return cases.map((item) => {
      const review = latestReviews.get(item.id)
      return {
        ...item,
        currentReviewStatus: review?.reviewStatus ?? item.reviewStatus,
        currentFollowUpStatus: review?.followUpStatus ?? item.followUpStatus,
      }
    })
  }, [cases, reviews])

  const counts = useMemo(
    () => ({
      all: displayCases.length,
      pending: displayCases.filter((item) => item.currentReviewStatus === 'pending').length,
      reviewed: displayCases.filter((item) => item.currentReviewStatus === 'reviewed').length,
      followUp: displayCases.filter((item) => item.currentFollowUpStatus === 'requested').length,
    }),
    [displayCases],
  )

  const visibleCases = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    return displayCases.filter((item) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'pending' && item.currentReviewStatus === 'pending') ||
        (filter === 'reviewed' && item.currentReviewStatus === 'reviewed') ||
        (filter === 'follow-up' && item.currentFollowUpStatus === 'requested')
      const searchable = [
        item.id,
        item.label,
        item.description,
        ...item.availableInputs,
        ...item.missingInputs,
        ...item.observedPatterns,
      ]
        .join(' ')
        .toLocaleLowerCase()
      return matchesFilter && (!normalizedQuery || searchable.includes(normalizedQuery))
    })
  }, [displayCases, filter, query])

  const filters: Array<{ id: CaseFilter; label: string; count: number }> = [
    {
      id: 'all',
      label: isHindi ? 'सभी प्रदर्शन केस' : 'All demo cases',
      count: counts.all,
    },
    {
      id: 'pending',
      label: isHindi ? 'समीक्षा बाकी' : 'Pending review',
      count: counts.pending,
    },
    {
      id: 'reviewed',
      label: isHindi ? 'समीक्षित' : 'Reviewed',
      count: counts.reviewed,
    },
    {
      id: 'follow-up',
      label: isHindi ? 'फ़ॉलो-अप' : 'Follow-up',
      count: counts.followUp,
    },
  ]

  return (
    <section
      aria-labelledby="case-list-title"
      className={cn(
        'overflow-clip rounded-[1.5rem] border border-border bg-card shadow-[0_12px_36px_rgba(36,51,49,0.06)]',
        className,
      )}
    >
      <div className="border-b border-border bg-background/70 p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
              <ClipboardList aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {isHindi ? 'केवल स्मृति में रखा गया प्रदर्शन' : 'In-memory demonstration only'}
              </p>
              <h2
                id="case-list-title"
                className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground"
              >
                {isHindi ? 'प्रदर्शन केस' : 'Demonstration cases'}
              </h2>
              <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
                {isHindi
                  ? 'नीचे दिए गए सभी रिकॉर्ड काल्पनिक हैं, वास्तविक मरीज़ नहीं। ये निजी मातृ रिकॉर्ड से अलग हैं और डेटाबेस में सहेजे नहीं गए हैं।'
                  : 'Every record below is synthetic, not a real patient. These examples are separate from private mother records and are not seeded into the database.'}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/45 px-3 py-1.5 text-xs font-semibold text-foreground">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary" />
            {isHindi ? 'कोई वास्तविक मरीज़ डेटा नहीं' : 'No real patient data'}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        {!loading && !error && displayCases.length > 0 ? (
          <>
            <div className="flex flex-col gap-4">
              <div className="relative w-full">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={isHindi ? 'केस या जानकारी खोजें' : 'Search cases or details'}
                  aria-label={isHindi ? 'प्रदर्शन केस खोजें' : 'Search demonstration cases'}
                  className="min-h-11 w-full rounded-xl border-border bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div
                role="group"
                aria-label={isHindi ? 'केस फ़िल्टर' : 'Case filters'}
                className="flex flex-wrap gap-2"
              >
                {filters.map((item) => {
                  const selected = filter === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setFilter(item.id)}
                      className={cn(
                        'inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                        selected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-foreground hover:border-primary/50 hover:bg-background',
                      )}
                    >
                      <span>{item.label}</span>
                      <span
                        className={cn(
                          'rounded-full px-1.5 py-0.5 text-[0.68rem] leading-none',
                          selected ? 'bg-white/15 text-primary-foreground' : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {item.count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-b border-border pb-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <SlidersHorizontal aria-hidden="true" className="h-4 w-4 text-primary" />
                {isHindi
                  ? `${visibleCases.length} केस दिखाए जा रहे हैं`
                  : `Showing ${visibleCases.length} ${visibleCases.length === 1 ? 'case' : 'cases'}`}
              </p>
              {query || filter !== 'all' ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setQuery('')
                    setFilter('all')
                  }}
                  className="min-h-9 rounded-full px-3 text-xs font-semibold text-primary hover:bg-muted"
                >
                  {isHindi ? 'फ़िल्टर साफ़ करें' : 'Clear filters'}
                </Button>
              ) : null}
            </div>

            {visibleCases.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-border bg-background/65 px-5 py-8 text-center">
                <p className="font-heading text-lg font-semibold text-foreground">
                  {isHindi ? 'कोई मेल खाता केस नहीं' : 'No matching cases'}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {isHindi
                    ? 'अलग खोज शब्द आज़माएँ या फ़िल्टर साफ़ करें।'
                    : 'Try another search term or clear the filters to see the available demo cases.'}
                </p>
              </div>
            ) : (
              <>
                <div className="mt-2 hidden overflow-x-auto md:block">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-border text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                        <th scope="col" className="py-3 pr-4">
                          {isHindi ? 'केस' : 'Case'}
                        </th>
                        <th scope="col" className="py-3 pr-4">
                          {isHindi ? 'उपलब्ध जानकारी' : 'Available inputs'}
                        </th>
                        <th scope="col" className="py-3 pr-4">
                          {isHindi ? 'समीक्षा' : 'Review'}
                        </th>
                        <th scope="col" className="py-3 pr-4">
                          {isHindi ? 'फ़ॉलो-अप' : 'Follow-up'}
                        </th>
                        <th scope="col" className="py-3 text-right">
                          <span className="sr-only">{isHindi ? 'केस खोलें' : 'Open case'}</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleCases.map((item) => (
                        <tr
                          key={item.id}
                          className="border-b border-border/80 align-top last:border-0"
                        >
                          <td className="py-4 pr-4">
                            <Link
                              to={`/clinician/cases/${encodeURIComponent(item.id)}`}
                              className="group inline-flex items-center gap-2 font-heading text-base font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {item.id}
                              <ArrowRight
                                aria-hidden="true"
                                className="h-4 w-4 text-primary transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                              />
                            </Link>
                            <p className="mt-1 max-w-[30ch] text-sm leading-relaxed text-muted-foreground">
                              {item.description}
                            </p>
                            <span className="mt-2 inline-flex rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/35 px-2.5 py-1 text-[0.68rem] font-semibold text-foreground">
                              {isHindi ? 'काल्पनिक केस' : item.label}
                            </span>
                          </td>
                          <td className="py-4 pr-4">
                            <p className="max-w-[28ch] text-sm leading-relaxed text-foreground">
                              {item.availableInputs.join(' · ')}
                            </p>
                            <p className="mt-1 max-w-[28ch] text-xs leading-relaxed text-muted-foreground">
                              {isHindi ? 'अज्ञात: ' : 'Unknown: '}
                              {item.missingInputs.join(', ')}
                            </p>
                          </td>
                          <td className="py-4 pr-4">
                            <StatusPill
                              kind={item.currentReviewStatus}
                              language={language}
                            />
                          </td>
                          <td className="py-4 pr-4">
                            <StatusPill
                              kind={item.currentFollowUpStatus}
                              language={language}
                            />
                          </td>
                          <td className="py-4 text-right">
                            <Link
                              to={`/clinician/cases/${encodeURIComponent(item.id)}`}
                              aria-label={
                                isHindi
                                  ? `${item.id} केस खोलें`
                                  : `Open case ${item.id}`
                              }
                              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors hover:border-primary/50 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <ArrowRight aria-hidden="true" className="h-4 w-4" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="mt-4 space-y-3 md:hidden">
                  {visibleCases.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-2xl border border-border bg-background/55 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/clinician/cases/${encodeURIComponent(item.id)}`}
                            className="group inline-flex items-center gap-2 font-heading text-lg font-semibold text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {item.id}
                            <ArrowRight
                              aria-hidden="true"
                              className="h-4 w-4 text-primary transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                            />
                          </Link>
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {item.description}
                          </p>
                        </div>
                        <span className="rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/35 px-2.5 py-1 text-[0.68rem] font-semibold text-foreground">
                          {isHindi ? 'काल्पनिक केस' : item.label}
                        </span>
                      </div>

                      <div className="mt-4 grid gap-3 border-t border-border pt-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                            {isHindi ? 'उपलब्ध जानकारी' : 'Available inputs'}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-foreground">
                            {item.availableInputs.join(' · ')}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                            {isHindi ? 'अज्ञात जानकारी' : 'Unknown information'}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                            {item.missingInputs.join(', ')}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <StatusPill
                            kind={item.currentReviewStatus}
                            language={language}
                          />
                          <StatusPill
                            kind={item.currentFollowUpStatus}
                            language={language}
                          />
                        </div>
                      </div>

                      <Link
                        to={`/clinician/cases/${encodeURIComponent(item.id)}`}
                        className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        {isHindi ? 'केस विवरण देखें' : 'Review case details'}
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        ) : loading ? (
          <div
            aria-live="polite"
            className="flex min-h-56 items-center justify-center rounded-2xl border border-border bg-background/70"
          >
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <RotateCw aria-hidden="true" className="h-4 w-4 animate-spin" />
              {isHindi ? 'केस सूची लोड हो रही है…' : 'Loading the case list…'}
            </div>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-start rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900 sm:p-6"
          >
            <p className="max-w-[58ch] text-sm leading-relaxed">{error}</p>
            {onRetry ? (
              <Button
                type="button"
                variant="outline"
                onClick={onRetry}
                className="mt-4 min-h-10 rounded-full border-red-200 bg-white px-4 text-red-900 hover:bg-red-50"
              >
                <RotateCw aria-hidden="true" className="mr-2 h-4 w-4" />
                {isHindi ? 'फिर कोशिश करें' : 'Try again'}
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-background/65 px-5 py-8 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
              <ClipboardList aria-hidden="true" className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">
              {isHindi ? 'अभी कोई प्रदर्शन केस उपलब्ध नहीं है' : 'No demonstration cases are available'}
            </h3>
            <p className="mx-auto mt-2 max-w-[55ch] text-sm leading-relaxed text-muted-foreground">
              {isHindi
                ? 'यह सूची प्रदर्शन रिकॉर्ड से अलग है। यहाँ कोई निजी मातृ जानकारी नहीं दिखाई जाती।'
                : 'This list is separate from demonstration records. No private mother information is shown here.'}
            </p>
          </div>
        )}

        {!loading && !error ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-background/70 p-4">
            <span aria-hidden="true" className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full border border-primary" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              {isHindi
                ? 'अनुपलब्ध या परस्पर विरोधी जानकारी अज्ञात रहती है। ये प्रदर्शन उदाहरण किसी चिकित्सकीय निर्णय, जोखिम वर्गीकरण या स्वचालित रेफ़रल का आधार नहीं हैं।'
                : 'Unavailable or conflicting information remains unknown. These examples do not support a clinical decision, risk classification, or automated referral.'}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  )
}

function StatusPill({
  kind,
  language,
}: {
  kind: CaseReview['reviewStatus'] | CaseReview['followUpStatus']
  language: Language
}) {
  const isHindi = language === 'hi'
  const followUpRequested = kind === 'requested'
  const reviewed = kind === 'reviewed'

  const label = followUpRequested
    ? isHindi
      ? 'फ़ॉलो-अप दर्ज'
      : 'Follow-up recorded'
    : kind === 'not_requested'
      ? isHindi
        ? 'फ़ॉलो-अप नहीं'
        : 'No follow-up'
      : reviewed
        ? isHindi
          ? 'समीक्षित'
          : 'Reviewed'
        : isHindi
          ? 'समीक्षा बाकी'
          : 'Pending review'

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center rounded-full border px-2.5 py-1 text-xs font-semibold leading-snug',
        reviewed || followUpRequested
          ? 'border-[#BFD8CC] bg-[#DCEBE3]/65 text-primary'
          : 'border-border bg-background text-muted-foreground',
      )}
    >
      {label}
    </span>
  )
}