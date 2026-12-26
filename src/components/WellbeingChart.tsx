import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Activity, RotateCw } from 'lucide-react'
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { NovaRecord } from '../lib/nova'
import type { WellbeingCheckin } from '../lib/mindmom-data'
import type { Language } from '../lib/mindmom-i18n'
import { Button } from '../components/ui/button'
import { cn } from '../lib/utils'

interface WellbeingChartProps {
  checkins: NovaRecord<WellbeingCheckin>[]
  language?: Language
  loading?: boolean
  error?: string
  onRetry?: () => void
  className?: string
}

interface ChartPoint {
  x: number
  y: number
  label: string
  kind: 'mood' | 'rest'
  createdAt: string
}

export default function WellbeingChart({
  checkins,
  language = 'en',
  loading = false,
  error = '',
  onRetry,
  className,
}: WellbeingChartProps) {
  const isHindi = language === 'hi'

  const points = useMemo(() => {
    const sorted = [...checkins]
      .filter((record) => record?.data && Number.isFinite(Date.parse(record.data.createdAt)))
      .sort((a, b) => Date.parse(a.data.createdAt) - Date.parse(b.data.createdAt))

    return sorted.flatMap((record) => {
      const timestamp = Date.parse(record.data.createdAt)
      const result: ChartPoint[] = []
      if (record.data.moodReflection?.trim()) {
        result.push({
          x: timestamp,
          y: 1,
          label: record.data.moodReflection,
          kind: 'mood',
          createdAt: record.data.createdAt,
        })
      }
      if (record.data.sleepReflection?.trim()) {
        result.push({
          x: timestamp,
          y: 0,
          label: record.data.sleepReflection,
          kind: 'rest',
          createdAt: record.data.createdAt,
        })
      }
      return result
    })
  }, [checkins])

  const moodPoints = useMemo(
    () => points.filter((point) => point.kind === 'mood'),
    [points],
  )
  const restPoints = useMemo(
    () => points.filter((point) => point.kind === 'rest'),
    [points],
  )

  const dateLabel = (value: number) =>
    new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(value))

  const exactDateLabel = (value: string) =>
    new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value))

  return (
    <section
      aria-labelledby="wellbeing-chart-title"
      className={cn(
        'rounded-[1.5rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.06)] sm:p-7',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
            <Activity aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {isHindi ? 'आपकी निजी समयरेखा' : 'Your personal timeline'}
            </p>
            <h2
              id="wellbeing-chart-title"
              className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground"
            >
              {isHindi ? 'कल्याण चेक-इन' : 'Wellbeing check-ins'}
            </h2>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
              {isHindi
                ? 'हर बिंदु आपके अपने शब्दों में साझा किया गया एक चेक-इन है। यह दृश्य किसी स्कोर, दिशा या चिकित्सकीय निष्कर्ष का संकेत नहीं देता।'
                : 'Each point is one check-in in your own words. This view does not represent a score, direction, or clinical finding.'}
            </p>
          </div>
        </div>
        {!loading && !error && checkins.length > 0 ? (
          <span className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            {isHindi
              ? `${checkins.length} ${checkins.length === 1 ? 'चेक-इन' : 'चेक-इन'}`
              : `${checkins.length} ${checkins.length === 1 ? 'check-in' : 'check-ins'}`}
          </span>
        ) : null}
      </div>

      <div className="mt-6">
        {loading ? (
          <div
            aria-live="polite"
            className="flex min-h-64 items-center justify-center rounded-2xl border border-border bg-background/70"
          >
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <RotateCw aria-hidden="true" className="h-4 w-4 animate-spin" />
              {isHindi ? 'आपकी समयरेखा लोड हो रही है…' : 'Loading your timeline…'}
            </div>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex min-h-64 flex-col items-start justify-center rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900 sm:p-6"
          >
            <p className="max-w-[55ch] text-sm leading-relaxed">{error}</p>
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
        ) : checkins.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-background/70 px-5 py-8 text-center sm:px-8">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
              <Activity aria-hidden="true" className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-heading text-xl font-semibold text-foreground">
              {isHindi ? 'आपकी समयरेखा यहीं से शुरू होती है' : 'Your timeline starts here'}
            </h3>
            <p className="mx-auto mt-2 max-w-[55ch] text-sm leading-relaxed text-muted-foreground">
              {isHindi
                ? 'व्यक्तिगत रुझान दिखाने के बजाय, यह समयरेखा आपके वास्तविक चेक-इन आने तक खाली रहती है।'
                : 'Your timeline stays empty until you have real check-ins to show; no personal trends are invented.'}
            </p>
            <Link
              to="/mother/check-in"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {isHindi ? 'चेक-इन शुरू करें' : 'Start a check-in'}
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap gap-x-6 gap-y-2">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-primary" />
                {isHindi ? 'मन का अनुभव' : 'Mood reflection'}
              </span>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#BD8066]" />
                {isHindi ? 'आराम का अनुभव' : 'Rest reflection'}
              </span>
            </div>
            <div
              role="img"
              aria-label={
                isHindi
                  ? 'आपके सहेजे गए मन और आराम के चेक-इन की तारीख़ के अनुसार समयरेखा। बिंदु स्कोर नहीं दर्शाते।'
                  : 'A date-based timeline of your saved mood and rest check-ins. Points do not represent scores.'
              }
              className="h-64 w-full min-w-0 rounded-2xl border border-border bg-background/65 p-3 sm:h-72 sm:p-4"
            >
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 14, right: 8, bottom: 4, left: 8 }}>
                  <CartesianGrid
                    vertical={false}
                    stroke="hsl(var(--border))"
                    strokeDasharray="3 5"
                  />
                  <XAxis
                    type="number"
                    dataKey="x"
                    domain={['dataMin', 'dataMax']}
                    tickFormatter={dateLabel}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                    padding={{ left: 10, right: 10 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="y"
                    domain={[-0.5, 1.5]}
                    ticks={[0, 1]}
                    tick={false}
                    tickLine={false}
                    axisLine={false}
                    width={4}
                  />
                  <Tooltip
                    cursor={{ stroke: 'hsl(var(--primary))', strokeDasharray: '3 4' }}
                    content={({ active, payload }) => {
                      const point = payload?.[0]?.payload as ChartPoint | undefined
                      if (!active || !point) return null
                      return (
                        <div className="max-w-64 rounded-xl border border-border bg-card p-3 shadow-[0_8px_24px_rgba(36,51,49,0.12)]">
                          <p className="text-xs font-semibold text-muted-foreground">
                            {exactDateLabel(point.createdAt)}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-primary">
                            {point.kind === 'mood'
                              ? isHindi
                                ? 'मन का अनुभव'
                                : 'Mood reflection'
                              : isHindi
                                ? 'आराम का अनुभव'
                                : 'Rest reflection'}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-foreground">{point.label}</p>
                        </div>
                      )
                    }}
                  />
                  <Scatter
                    name={isHindi ? 'मन का अनुभव' : 'Mood reflection'}
                    data={moodPoints}
                    fill="hsl(var(--primary))"
                    isAnimationActive={false}
                  />
                  <Scatter
                    name={isHindi ? 'आराम का अनुभव' : 'Rest reflection'}
                    data={restPoints}
                    fill="#BD8066"
                    isAnimationActive={false}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {isHindi
                ? 'बिंदुओं की ऊँचाई केवल दो अलग-अलग चिंतन पंक्तियों को अलग करती है। यह क्रम, गुणवत्ता या स्वास्थ्य स्थिति नहीं बताती।'
                : 'The two point rows separate reflection types only. Their position does not indicate rank, quality, or health status.'}
            </p>
          </>
        )}
      </div>
    </section>
  )
}