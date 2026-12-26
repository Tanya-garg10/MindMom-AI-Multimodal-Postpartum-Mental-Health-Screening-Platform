import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  BookOpen,
  Check,
  ClipboardCheck,
  HeartHandshake,
  Languages,
  RotateCw,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { BlurFade } from '../registry/kit/magicui-blur-fade/registry/magicui/blur-fade'
import { getMyActivity, getMyProfile, saveMyProfile } from '../lib/mindmom-data'
import type { MotherProfile, ScreeningSession, WellbeingCheckin } from '../lib/mindmom-data'
import type { NovaRecord } from '../lib/nova'
import { useUser } from '../lib/nova'
import type { Language } from '../lib/mindmom-i18n'
import { cn } from '../lib/utils'

type ActivityItem = {
  id: string
  kind: 'checkin' | 'screening'
  createdAt: string
  title: string
  detail: string
}

function displayDate(value: string, language: Language): string {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return language === 'hi' ? 'तारीख़ उपलब्ध नहीं' : 'Date unavailable'
  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en', {
    dateStyle: 'medium',
  }).format(date)
}

function timeSince(value: string): number {
  const timestamp = Date.parse(value)
  return Number.isFinite(timestamp) ? Date.now() - timestamp : Number.POSITIVE_INFINITY
}

export default function MotherDashboardPage() {
  const { user, loading: userLoading } = useUser()
  const [language, setLanguage] = useState<Language>('en')
  const [profile, setProfile] = useState<NovaRecord<MotherProfile> | null>(null)
  const [checkins, setCheckins] = useState<NovaRecord<WellbeingCheckin>[]>([])
  const [sessions, setSessions] = useState<NovaRecord<ScreeningSession>[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [preferredName, setPreferredName] = useState('')
  const [profileError, setProfileError] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [profileBusy, setProfileBusy] = useState(false)

  const isHindi = language === 'hi'

  const loadDashboard = useCallback(async () => {
    if (!user) {
      setProfile(null)
      setCheckins([])
      setSessions([])
      setLoading(false)
      setLoadError('')
      return
    }

    setLoading(true)
    setLoadError('')
    try {
      const [savedProfile, activity] = await Promise.all([
        getMyProfile(),
        getMyActivity(),
      ])
      setProfile(savedProfile)
      setPreferredName(savedProfile?.data.preferredName ?? '')
      if (savedProfile?.data.language) setLanguage(savedProfile.data.language)
      setCheckins(activity.checkins)
      setSessions(activity.sessions)
    } catch (caught) {
      setLoadError(
        caught instanceof Error
          ? caught.message
          : isHindi
            ? 'आपकी निजी गतिविधि लोड नहीं हो सकी।'
            : 'Your personal activity could not be loaded.',
      )
    } finally {
      setLoading(false)
    }
  }, [isHindi, user])

  useEffect(() => {
    if (!userLoading) void loadDashboard()
  }, [loadDashboard, userLoading])

  const nameFromAccount = user?.name?.trim().split(/\s+/)[0]
  const greetingName = profile?.data.preferredName || nameFromAccount
  const sortedCheckins = [...checkins]
    .filter((record) => record?.data)
    .sort((a, b) => Date.parse(b.data.createdAt) - Date.parse(a.data.createdAt))
  const sortedSessions = [...sessions]
    .filter((record) => record?.data)
    .sort((a, b) => Date.parse(b.data.completedAt) - Date.parse(a.data.completedAt))

  const latestCheckin = sortedCheckins[0]
  const hasRecentCheckin = latestCheckin
    ? timeSince(latestCheckin.data.createdAt) < 7 * 24 * 60 * 60 * 1000
    : false

  const recentActivity: ActivityItem[] = [
    ...sortedCheckins.map((record) => ({
      id: `checkin-${record.id}`,
      kind: 'checkin' as const,
      createdAt: record.data.createdAt,
      title: isHindi ? 'कल्याण चेक-इन' : 'Wellbeing check-in',
      detail: `${record.data.moodReflection || (isHindi ? 'मन का अनुभव अज्ञात' : 'Mood reflection unknown')} · ${record.data.sleepReflection || (isHindi ? 'आराम अज्ञात' : 'Rest reflection unknown')}`,
    })),
    ...sortedSessions.map((record) => ({
      id: `screening-${record.id}`,
      kind: 'screening' as const,
      createdAt: record.data.completedAt,
      title: isHindi ? 'काल्पनिक चिंतन पूरा हुआ' : 'Synthetic reflection completed',
      detail: isHindi
        ? 'प्रदर्शन सत्र · चिकित्सकीय निष्कर्ष नहीं'
        : 'Demonstration session · not a clinical finding',
    })),
  ]
    .filter((item) => Number.isFinite(Date.parse(item.createdAt)))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 5)

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProfileError('')
    setProfileMessage('')
    const trimmedName = preferredName.trim()

    if (!trimmedName) {
      setProfileError(isHindi ? 'अपना पसंदीदा नाम लिखें।' : 'Enter a preferred name.')
      return
    }
    if (!user) {
      setProfileError(isHindi ? 'प्रोफ़ाइल सहेजने के लिए साइन इन करें।' : 'Sign in to save your profile.')
      return
    }

    setProfileBusy(true)
    try {
      const saved = await saveMyProfile({
        userId: user.id,
        preferredName: trimmedName,
        language,
      })
      setProfile(saved)
      setPreferredName(saved.data.preferredName)
      setProfileMessage(isHindi ? 'आपकी पसंद सहेज दी गई है।' : 'Your preference has been saved.')
    } catch (caught) {
      setProfileError(
        caught instanceof Error
          ? caught.message
          : isHindi
            ? 'प्रोफ़ाइल सहेजी नहीं जा सकी।'
            : 'Your profile could not be saved.',
      )
    } finally {
      setProfileBusy(false)
    }
  }

  async function changeLanguage() {
    const nextLanguage: Language = language === 'en' ? 'hi' : 'en'
    setLanguage(nextLanguage)
    setProfileError('')
    setProfileMessage('')

    if (!user || !profile?.data.preferredName) return

    setProfileBusy(true)
    try {
      const saved = await saveMyProfile({
        userId: user.id,
        preferredName: profile.data.preferredName,
        language: nextLanguage,
      })
      setProfile(saved)
    } catch (caught) {
      setProfileError(
        caught instanceof Error
          ? caught.message
          : nextLanguage === 'hi'
            ? 'भाषा की पसंद सहेजी नहीं जा सकी।'
            : 'The language preference could not be saved.',
      )
    } finally {
      setProfileBusy(false)
    }
  }

  const cardClass =
    'rounded-[1.5rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.06)] sm:p-7'

  return (
    <section className="relative overflow-clip bg-background px-4 py-10 text-foreground sm:px-6 sm:py-14 lg:px-10 lg:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-10 h-64 w-64 rounded-full bg-brand/20 blur-3xl" />
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <BlurFade inView>
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {isHindi ? 'आपका निजी कार्यक्षेत्र' : 'Your personal workspace'}
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-[-0.045em] text-foreground sm:text-5xl">
                {greetingName
                  ? isHindi
                    ? `नमस्ते, ${greetingName}`
                    : `Hello, ${greetingName}`
                  : isHindi
                    ? 'आपकी देखभाल, आपकी गति से'
                    : 'Care, at your pace'}
              </h1>
              <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
                {isHindi
                  ? 'यह जगह आपके अपने चेक-इन और चिंतन को साथ रखती है। आप तय करती हैं कि क्या साझा करना है और क्या सहेजना है।'
                  : 'A place to keep your own check-ins and reflections together. You decide what to share and what to save.'}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => void changeLanguage()}
              disabled={profileBusy}
              aria-label={isHindi ? 'भाषा English में बदलें' : 'Change language to Hindi'}
              className="min-h-11 shrink-0 rounded-full border-border bg-card px-4 text-foreground hover:bg-muted"
            >
              <Languages aria-hidden="true" className="mr-2 h-4 w-4 text-primary" />
              {isHindi ? 'English' : 'हिन्दी'}
            </Button>
          </div>
        </BlurFade>

        <BlurFade inView>
          <div className="mt-8 rounded-[1.5rem] border border-[#BFD8CC] bg-[#DCEBE3]/55 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card text-primary">
                  <ClipboardCheck aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    {hasRecentCheckin
                      ? isHindi
                        ? 'इस सप्ताह आपने चेक-इन किया है'
                        : 'You have checked in this week'
                      : isHindi
                        ? 'इस सप्ताह अपने लिए एक पल रखें'
                        : 'Make a moment for yourself this week'}
                  </h2>
                  <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
                    {hasRecentCheckin && latestCheckin
                      ? isHindi
                        ? `आपका सबसे हाल का चेक-इन ${displayDate(latestCheckin.data.createdAt, language)} को सहेजा गया।`
                        : `Your latest check-in was saved on ${displayDate(latestCheckin.data.createdAt, language)}.`
                      : isHindi
                        ? 'एक छोटा, स्वैच्छिक चेक-इन आपके अपने अनुभव को दर्ज करने का अवसर है। कोई सही या गलत उत्तर नहीं है।'
                        : 'A short, optional check-in is a chance to record your own experience. There are no right or wrong answers.'}
                  </p>
                </div>
              </div>
              <Link
                to="/mother/check-in"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {isHindi ? 'चेक-इन खोलें' : 'Open check-in'}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </BlurFade>

        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(17rem,0.7fr)]">
          <BlurFade inView>
            <section aria-labelledby="dashboard-activity-title" className={cn(cardClass, 'h-full')}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    {isHindi ? 'आपके सहेजे गए रिकॉर्ड' : 'Your saved records'}
                  </p>
                  <h2 id="dashboard-activity-title" className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em]">
                    {isHindi ? 'हाल की गतिविधि' : 'Recent activity'}
                  </h2>
                  <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
                    {isHindi
                      ? 'यह सूची केवल आपके खाते में उपलब्ध वास्तविक रिकॉर्ड से बनती है।'
                      : 'This list is built only from real records available in your account.'}
                  </p>
                </div>
                <Link
                  to="/mother/tracker"
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-semibold text-primary transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {isHindi ? 'समयरेखा' : 'View timeline'}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-border bg-background/75 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {isHindi ? 'चेक-इन' : 'Check-ins'}
                  </p>
                  <p className="mt-2 font-heading text-3xl font-semibold tracking-[-0.04em] text-foreground">
                    {loading ? '—' : checkins.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-background/75 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {isHindi ? 'प्रदर्शन चिंतन' : 'Demo reflections'}
                  </p>
                  <p className="mt-2 font-heading text-3xl font-semibold tracking-[-0.04em] text-foreground">
                    {loading ? '—' : sessions.length}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                {loading || userLoading ? (
                  <div aria-live="polite" className="flex min-h-24 items-center gap-3 rounded-2xl border border-border bg-background/70 px-4 py-5 text-sm text-muted-foreground">
                    <RotateCw aria-hidden="true" className="h-4 w-4 animate-spin" />
                    {isHindi ? 'आपकी गतिविधि लोड हो रही है…' : 'Loading your activity…'}
                  </div>
                ) : loadError ? (
                  <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                    <p>{loadError}</p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void loadDashboard()}
                      className="mt-3 min-h-10 rounded-full border-red-200 bg-white px-4 text-red-900 hover:bg-red-50"
                    >
                      <RotateCw aria-hidden="true" className="mr-2 h-4 w-4" />
                      {isHindi ? 'फिर कोशिश करें' : 'Try again'}
                    </Button>
                  </div>
                ) : recentActivity.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-background/70 px-5 py-7">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                      <Activity aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-heading text-lg font-semibold">
                      {isHindi ? 'आपकी निजी गतिविधि यहाँ से शुरू होगी' : 'Your personal activity starts here'}
                    </h3>
                    <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-muted-foreground">
                      {isHindi
                        ? 'अभी कोई सहेजा गया चेक-इन या प्रदर्शन चिंतन नहीं है। जब आप कोई गतिविधि पूरी करेंगी, तो वह यहाँ दिखाई देगी।'
                        : 'There are no saved check-ins or demonstration reflections yet. Your activity will appear here when you complete one.'}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Link
                        to="/mother/check-in"
                        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                      >
                        {isHindi ? 'पहला चेक-इन' : 'First check-in'}
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </Link>
                      <Link
                        to="/mother/screening"
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-background"
                      >
                        {isHindi ? 'प्रदर्शन चिंतन' : 'Demo reflection'}
                      </Link>
                    </div>
                  </div>
                ) : (
                  <ol className="relative space-y-0">
                    {recentActivity.map((item, index) => (
                      <li key={item.id} className="relative flex gap-4 pb-5 last:pb-0">
                        {index < recentActivity.length - 1 ? (
                          <span aria-hidden="true" className="absolute left-[0.45rem] top-3 h-full w-px bg-primary/25" />
                        ) : null}
                        <span
                          aria-hidden="true"
                          className="relative z-[1] mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-primary bg-card"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        </span>
                        <div className="min-w-0 flex-1 border-b border-border pb-4 last:border-0 last:pb-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold text-foreground">{item.title}</p>
                            <time className="text-xs text-muted-foreground" dateTime={item.createdAt}>
                              {displayDate(item.createdAt, language)}
                            </time>
                          </div>
                          <p className="mt-1 break-words text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
                          {item.kind === 'screening' ? (
                            <span className="mt-2 inline-flex rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/40 px-2.5 py-1 text-xs font-semibold text-foreground">
                              {isHindi ? 'काल्पनिक · चिकित्सकीय निष्कर्ष नहीं' : 'Synthetic · not a clinical finding'}
                            </span>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>
          </BlurFade>

          <div className="grid content-start gap-5">
            <BlurFade inView>
              <section aria-labelledby="dashboard-next-title" className={cardClass}>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  {isHindi ? 'जब आप तैयार हों' : 'When you are ready'}
                </p>
                <h2 id="dashboard-next-title" className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em]">
                  {isHindi ? 'आपके अगले कदम' : 'Your next steps'}
                </h2>
                <div className="mt-5 space-y-3">
                  <Link
                    to="/mother/screening"
                    className="group flex items-start gap-3 rounded-2xl border border-border bg-background/70 p-4 transition-colors hover:border-primary/40 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                      <ClipboardCheck aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-foreground">{isHindi ? 'काल्पनिक चिंतन' : 'Synthetic reflection'}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                        {isHindi ? 'एक समय में एक संकेत; बिना स्कोर या निदान के।' : 'One prompt at a time, with no score or diagnosis.'}
                      </span>
                    </span>
                    <ArrowRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    to="/mother/companion"
                    className="group flex items-start gap-3 rounded-2xl border border-border bg-background/70 p-4 transition-colors hover:border-primary/40 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3D9CC]/60 text-primary">
                      <HeartHandshake aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-foreground">{isHindi ? 'स्क्रिप्टेड साथी' : 'Scripted companion'}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                        {isHindi ? 'द्विभाषी प्रदर्शन बातचीत; लाइव AI नहीं।' : 'A bilingual scripted conversation, not live AI.'}
                      </span>
                    </span>
                    <ArrowRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    to="/resources"
                    className="group flex items-start gap-3 rounded-2xl border border-border bg-background/70 p-4 transition-colors hover:border-primary/40 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                      <BookOpen aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-foreground">{isHindi ? 'सहायता केंद्र' : 'Support center'}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                        {isHindi ? 'स्व-देखभाल, साँस का अभ्यास और पेशेवर सहायता के बारे में पढ़ें।' : 'Explore self-care, a breathing exercise, and guidance on professional support.'}
                      </span>
                    </span>
                    <ArrowRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </section>
            </BlurFade>

            <BlurFade inView>
              <section aria-labelledby="dashboard-profile-title" className={cardClass}>
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                    <Check aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 id="dashboard-profile-title" className="font-heading text-xl font-semibold tracking-[-0.03em]">
                      {isHindi ? 'आपको किस नाम से पुकारें?' : 'What should we call you?'}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {isHindi ? 'आपका पसंदीदा नाम केवल आपके निजी अभिवादन के लिए है।' : 'Your preferred name is used for your personal greeting.'}
                    </p>
                  </div>
                </div>
                <form className="mt-5" onSubmit={handleProfileSubmit} noValidate>
                  <Label htmlFor="mother-preferred-name" className="text-sm font-semibold text-foreground">
                    {isHindi ? 'पसंदीदा नाम' : 'Preferred name'}
                  </Label>
                  <Input
                    id="mother-preferred-name"
                    name="preferredName"
                    value={preferredName}
                    onChange={(event) => {
                      setPreferredName(event.target.value)
                      setProfileError('')
                      setProfileMessage('')
                    }}
                    maxLength={80}
                    autoComplete="given-name"
                    className="mt-2 min-h-11 rounded-xl border-border bg-background px-4 text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    placeholder={isHindi ? 'अपना नाम लिखें' : 'Enter your name'}
                  />
                  {profileError ? (
                    <p role="alert" className="mt-2 text-sm text-red-800">{profileError}</p>
                  ) : profileMessage ? (
                    <p role="status" className="mt-2 text-sm text-primary">{profileMessage}</p>
                  ) : null}
                  <Button
                    type="submit"
                    disabled={profileBusy || loading || !user}
                    className="mt-4 min-h-10 rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                  >
                    {profileBusy
                      ? isHindi
                        ? 'सहेजा जा रहा है…'
                        : 'Saving…'
                      : isHindi
                        ? 'पसंद सहेजें'
                        : 'Save preference'}
                  </Button>
                </form>
              </section>
            </BlurFade>
          </div>
        </div>

        <BlurFade inView>
          <section aria-labelledby="dashboard-privacy-title" className="mt-8 rounded-[1.5rem] border border-[#D8C1B5] bg-[#F3D9CC]/45 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <h2 id="dashboard-privacy-title" className="font-heading text-lg font-semibold">
                    {isHindi ? 'आपके डेटा पर आपका नियंत्रण' : 'Your data stays your choice'}
                  </h2>
                  <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-foreground/80">
                    {isHindi
                      ? 'चेक-इन और साथी इतिहास सहेजने के लिए संबंधित उद्देश्य की सक्रिय सहमति आवश्यक है। यह प्रदर्शन Nova-प्रबंधित प्रमाणीकरण और डेटाबेस का उपयोग करता है; यह सत्यापित चिकित्सकीय सेवा नहीं है।'
                      : 'Saving check-ins or companion history requires active consent for that purpose. This demonstration uses Nova-managed authentication and database services; it is not a verified clinical service.'}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-foreground">
                    {isHindi
                      ? 'यह स्क्रीनिंग-सहायता प्रदर्शन है, निदान नहीं। कोई स्वचालित निर्णय या रेफ़रल नहीं होता।'
                      : 'This is a screening-support demonstration, not a diagnosis. No automated decisions or referrals are made.'}
                  </p>
                </div>
              </div>
              <Link
                to="/consent"
                className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-[#D8C1B5] bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {isHindi ? 'सहमति और गोपनीयता' : 'Consent and privacy'}
                <ArrowRight aria-hidden="true" className="h-4 w-4 text-primary" />
              </Link>
            </div>
            <p className="mt-4 flex items-start gap-2 border-t border-[#D8C1B5]/70 pt-4 text-xs leading-relaxed text-foreground/75">
              <HeartHandshake aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {isHindi
                ? 'यदि आप अभी सुरक्षित महसूस नहीं कर रही हैं, तो किसी भरोसेमंद व्यक्ति और योग्य स्वास्थ्य पेशेवर से सीधे संपर्क करें। इस प्रदर्शन में सत्यापित आपातकालीन संपर्क नहीं हैं और संदेशों की निगरानी नहीं होती।'
                : 'If you do not feel safe right now, contact someone you trust and a qualified healthcare professional directly. This demonstration provides no verified emergency contacts and does not monitor messages.'}
            </p>
          </section>
        </BlurFade>
      </div>
    </section>
  )
}