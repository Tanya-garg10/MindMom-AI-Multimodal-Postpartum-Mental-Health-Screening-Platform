import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  HeartHandshake,
  Home,
  Languages,
  LogOut,
  Menu,
  MessageCircle,
  ShieldCheck,
  Stethoscope,
  X,
} from 'lucide-react'
import BrandMark from './BrandMark'
import { Button } from '../components/ui/button'
import { auth, useUser } from '../lib/nova'
import { getRolePresentation } from '../lib/mindmom-access'
import type { Language } from '../lib/mindmom-i18n'
import { cn } from '../lib/utils'

interface AppShellProps {
  children: ReactNode
  language?: Language
  onLanguageChange?: (language: Language) => void
  title?: string
  description?: string
  eyebrow?: string
  actions?: ReactNode
  className?: string
}

export default function AppShell({
  children,
  language,
  onLanguageChange,
  title,
  description,
  eyebrow,
  actions,
  className,
}: AppShellProps) {
  const location = useLocation()
  const { user, refresh } = useUser()
  const role = getRolePresentation(user)
  const [localLanguage, setLocalLanguage] = useState<Language>('en')
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const activeLanguage = language ?? localLanguage
  const isHindi = activeLanguage === 'hi'

  const labels = isHindi
    ? {
        home: 'होम',
        mother: 'मदर पोर्टल',
        checkIn: 'कल्याण चेक-इन',
        screening: 'चिंतन',
        companion: 'साथी',
        tracker: 'समयरेखा',
        privacy: 'सहमति और गोपनीयता',
        resources: 'सहायता केंद्र',
        clinician: 'चिकित्सक कार्यक्षेत्र',
        access: 'खाता पहुँच',
        language: 'भाषा बदलें',
        signIn: 'मदर पोर्टल खोलें',
        signOut: 'साइन आउट',
        signOutError: 'साइन आउट नहीं हो सका। फिर कोशिश करें।',
        account: 'आपका खाता',
        dashboard: 'व्यक्तिगत कार्यक्षेत्र',
        safety: 'स्क्रीनिंग, निदान नहीं। यह प्रदर्शन चिकित्सकीय सेवा नहीं है।',
        footer: 'व्यक्तिगत प्रतिबिंब और योग्य स्वास्थ्य पेशेवरों के साथ बातचीत के लिए एक सहायक स्थान।',
      }
    : {
        home: 'Home',
        mother: 'Mother portal',
        checkIn: 'Wellbeing check-in',
        screening: 'Reflection',
        companion: 'Companion',
        tracker: 'Your timeline',
        privacy: 'Consent and privacy',
        resources: 'Support center',
        clinician: 'Clinician workspace',
        access: 'Account access',
        language: 'Change language',
        signIn: 'Open mother portal',
        signOut: 'Sign out',
        signOutError: 'Could not sign out. Please try again.',
        account: 'Your account',
        dashboard: 'Personal workspace',
        safety: 'Screens, never diagnoses. This demonstration is not a clinical service.',
        footer: 'A supportive place for personal reflection and conversations with qualified healthcare professionals.',
      }

  const navigation = [
    { to: '/mother', label: labels.mother, icon: Home },
    { to: '/mother/check-in', label: labels.checkIn, icon: ClipboardCheck },
    { to: '/mother/screening', label: labels.screening, icon: Activity },
    { to: '/mother/companion', label: labels.companion, icon: MessageCircle },
    { to: '/mother/tracker', label: labels.tracker, icon: HeartHandshake },
    { to: '/consent', label: labels.privacy, icon: ShieldCheck },
    { to: '/resources', label: labels.resources, icon: BookOpen },
    ...(role.showClinicianWorkspace
      ? [{ to: '/clinician', label: labels.clinician, icon: Stethoscope }]
      : []),
    ...(role.showClinicianAccessManagement
      ? [{ to: '/clinician/access', label: labels.access, icon: ShieldCheck }]
      : []),
  ]

  function changeLanguage() {
    const nextLanguage: Language = activeLanguage === 'en' ? 'hi' : 'en'
    setLocalLanguage(nextLanguage)
    onLanguageChange?.(nextLanguage)
  }

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await auth.logout()
      await refresh()
      setMenuOpen(false)
    } catch {
      setSigningOut(false)
      return
    }
    setSigningOut(false)
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  const activePath = location.pathname

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#app-main"
        className="sr-only z-50 rounded-lg bg-card px-4 py-3 text-sm font-semibold text-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-ring"
      >
        {isHindi ? 'मुख्य सामग्री पर जाएँ' : 'Skip to main content'}
      </a>

      <header className="relative z-20 border-b border-border bg-background">
        <div className="mx-auto flex min-h-[4.5rem] max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            aria-label={isHindi ? 'MindMom होम' : 'MindMom home'}
            className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onClick={closeMenu}
          >
            <BrandMark compact />
          </Link>

          <div className="flex items-center gap-2">
            {user ? (
              <span className="hidden max-w-48 truncate rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground sm:inline-flex">
                {user.name?.trim() || user.email || labels.account}
                <span className="ml-2 border-l border-border pl-2 text-primary">{role.label}</span>
              </span>
            ) : (
              <Link
                to="/mother"
                className="hidden min-h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:inline-flex"
              >
                {labels.signIn}
              </Link>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={changeLanguage}
              aria-label={labels.language}
              className="min-h-10 rounded-full border-border bg-card px-3 text-foreground hover:bg-muted"
            >
              <Languages aria-hidden="true" className="mr-2 h-4 w-4 text-primary" />
              {activeLanguage === 'en' ? 'हिन्दी' : 'English'}
            </Button>

            {user ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => void handleSignOut()}
                disabled={signingOut}
                className="hidden min-h-10 rounded-full px-3 text-sm font-semibold text-primary hover:bg-muted sm:inline-flex"
              >
                <LogOut aria-hidden="true" className="mr-2 h-4 w-4" />
                {signingOut ? (isHindi ? 'साइन आउट हो रहा है…' : 'Signing out…') : labels.signOut}
              </Button>
            ) : null}

            <Button
              type="button"
              variant="outline"
              aria-expanded={menuOpen}
              aria-controls="app-mobile-navigation"
              aria-label={menuOpen ? (isHindi ? 'मेनू बंद करें' : 'Close menu') : (isHindi ? 'मेनू खोलें' : 'Open menu')}
              onClick={() => setMenuOpen((open) => !open)}
              className="min-h-10 min-w-10 rounded-full border-border bg-card p-2 text-foreground hover:bg-muted md:hidden"
            >
              {menuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        <div
          id="app-mobile-navigation"
          hidden={!menuOpen}
          className="border-t border-border bg-card px-4 py-4 md:hidden"
        >
          <nav aria-label={isHindi ? 'मुख्य नेविगेशन' : 'Main navigation'} className="grid gap-1">
            {navigation.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={closeMenu}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isActive
                      ? 'bg-[#DCEBE3] text-primary'
                      : 'text-foreground hover:bg-background',
                  )
                }
              >
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                <span>{label}</span>
                {activePath === to ? <span className="sr-only">{isHindi ? 'वर्तमान पृष्ठ' : 'Current page'}</span> : null}
              </NavLink>
            ))}
            {user ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => void handleSignOut()}
                disabled={signingOut}
                className="mt-2 min-h-11 justify-start rounded-xl px-3 text-sm font-semibold text-primary hover:bg-background"
              >
                <LogOut aria-hidden="true" className="mr-3 h-4 w-4" />
                {signingOut ? (isHindi ? 'साइन आउट हो रहा है…' : 'Signing out…') : labels.signOut}
              </Button>
            ) : (
              <Link
                to="/mother"
                onClick={closeMenu}
                className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {labels.signIn}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            )}
          </nav>
        </div>
      </header>

      <div className="mx-auto grid max-w-[90rem] md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="hidden border-r border-border bg-background md:block">
          <div className="sticky top-0 flex max-h-screen flex-col px-4 py-7 lg:px-5">
            <div className="mb-6 px-3">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-primary">
                {labels.dashboard}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {labels.safety}
              </p>
            </div>

            <nav aria-label={isHindi ? 'मुख्य नेविगेशन' : 'Main navigation'} className="space-y-1">
              {navigation.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      isActive
                        ? 'bg-[#DCEBE3] text-primary'
                        : 'text-foreground hover:bg-card',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon aria-hidden="true" className={cn('h-4 w-4 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-primary')} />
                      <span className="min-w-0 flex-1">{label}</span>
                      {isActive ? <span aria-hidden="true" className="h-2 w-2 rounded-full border border-primary" /> : null}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="mt-auto border-t border-border pt-5">
              <Link
                to="/resources"
                className="flex items-center justify-between gap-3 rounded-xl bg-[#F3D9CC]/45 px-3 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-[#F3D9CC]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <HeartHandshake aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                  <span>{labels.resources}</span>
                </span>
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
              </Link>
              <p className="mt-4 px-1 text-xs leading-relaxed text-muted-foreground">
                {isHindi
                  ? 'यदि अभी सुरक्षित महसूस न हो, तो सीधे स्थानीय आपातकालीन सेवा या योग्य स्वास्थ्य पेशेवर से संपर्क करें। इस प्रदर्शन में सत्यापित संपर्क उपलब्ध नहीं हैं।'
                  : 'If you do not feel safe right now, contact local emergency services or a qualified healthcare professional directly. No verified contacts are provided in this demonstration.'}
              </p>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <main id="app-main" className={cn('min-h-[70vh] px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-12', className)}>
            {(eyebrow || title || description || actions) ? (
              <div className="mb-8 flex flex-col justify-between gap-5 border-b border-border pb-7 sm:flex-row sm:items-end">
                <div className="min-w-0">
                  {eyebrow ? (
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>
                  ) : null}
                  {title ? (
                    <h1 className="mt-2 max-w-[22ch] text-3xl font-semibold leading-tight tracking-[-0.045em] text-foreground sm:text-4xl">
                      {title}
                    </h1>
                  ) : null}
                  {description ? (
                    <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-muted-foreground">{description}</p>
                  ) : null}
                </div>
                {actions ? <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div> : null}
              </div>
            ) : null}

            {children}
          </main>

          <footer className="border-t border-border bg-card">
            <div className="grid gap-8 px-4 py-8 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr] lg:px-10">
              <div>
                <Link to="/" className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <BrandMark />
                </Link>
                <p className="mt-4 max-w-[45ch] text-sm leading-relaxed text-muted-foreground">{labels.footer}</p>
              </div>
              <div>
                <h2 className="font-heading text-sm font-semibold text-foreground">
                  {isHindi ? 'नेविगेशन' : 'Explore'}
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  <li><Link to="/" className="text-muted-foreground hover:text-primary">{labels.home}</Link></li>
                  <li><Link to="/mother" className="text-muted-foreground hover:text-primary">{labels.mother}</Link></li>
                  <li><Link to="/resources" className="text-muted-foreground hover:text-primary">{labels.resources}</Link></li>
                </ul>
              </div>
              <div>
                <h2 className="font-heading text-sm font-semibold text-foreground">
                  {isHindi ? 'सीमाएँ और सुरक्षा' : 'Safety and limitations'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {isHindi
                    ? 'यह प्रदर्शन चिकित्सकीय रूप से सत्यापित नहीं है। कोई निदान, स्वचालित निर्णय या रेफ़रल नहीं किया जाता।'
                    : 'This demonstration is not clinically validated. It does not diagnose, make automated decisions, or send referrals.'}
                </p>
                <Link to="/consent" className="mt-3 inline-flex text-sm font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">
                  {labels.privacy}
                </Link>
              </div>
            </div>
            <div className="border-t border-border px-4 py-4 text-center text-xs leading-relaxed text-muted-foreground sm:px-6 lg:px-10">
              {labels.safety}
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}