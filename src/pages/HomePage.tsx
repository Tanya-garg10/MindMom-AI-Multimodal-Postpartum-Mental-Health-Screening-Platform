import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Check,
  HeartHandshake,
  LockKeyhole,
  Menu,
  MessageCircle,
  ShieldCheck,
  Stethoscope,
  X,
} from 'lucide-react'
import BrandMark from '../components/BrandMark'
import { BackgroundLines } from '../registry/kit/aceternity-background-lines/components/ui/background-lines'
import { FadeText } from '../registry/kit/eldora-fade-text/registry/eldoraui/fade-text'
import { OrganicCard } from '../registry/kit/cultui-organic-card/registry/default/ui/organic-card'

const steps = [
  {
    number: '01',
    title: 'Make an informed choice',
    description: 'Review purpose-specific consent before deciding what, if anything, to save.',
  },
  {
    number: '02',
    title: 'Choose your language',
    description: 'Use the experience in English or Hindi, and change language when you need to.',
  },
  {
    number: '03',
    title: 'Check in with yourself',
    description: 'Record a short, self-reported reflection about mood and rest.',
  },
  {
    number: '04',
    title: 'Explore a synthetic reflection',
    description: 'Try a non-clinical demonstration flow. It is not the EPDS and has no clinical score.',
  },
  {
    number: '05',
    title: 'Read what is known',
    description: 'See which inputs were shared, what is missing, and where uncertainty remains.',
  },
  {
    number: '06',
    title: 'Choose what comes next',
    description: 'Use your own judgment about whether to talk with a qualified healthcare professional.',
  },
]

const features = [
  {
    icon: HeartHandshake,
    title: 'A mother-led portal',
    description: 'Keep your own check-ins, reflections, and preferences together in a personal space.',
  },
  {
    icon: MessageCircle,
    title: 'A scripted companion',
    description: 'Explore gentle prompts in English or Hindi. No live AI service is connected.',
  },
  {
    icon: ArrowDownRight,
    title: 'A personal timeline',
    description: 'Revisit the check-ins you chose to save without turning them into a score or diagnosis.',
  },
  {
    icon: Stethoscope,
    title: 'A clinician workspace',
    description: 'Review clearly identified synthetic examples and record a human follow-up action.',
  },
]

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <section className="relative min-h-screen overflow-clip bg-background text-foreground">
      <header className="relative z-10 border-b border-border bg-background">
        <div className="mx-auto flex min-h-[5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            aria-label="MindMom home"
            className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onClick={closeMenu}
          >
            <BrandMark compact />
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
            <Link to="/" className="text-sm font-semibold text-primary">Home</Link>
            <a href="#about" className="text-sm font-semibold text-muted-foreground transition-colors hover:text-primary">About</a>
            <a href="#how-it-works" className="text-sm font-semibold text-muted-foreground transition-colors hover:text-primary">How it works</a>
            <Link to="/resources" className="text-sm font-semibold text-muted-foreground transition-colors hover:text-primary">Resources</Link>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/mother"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Mother portal
            </Link>
            <Link
              to="/clinician"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Clinician workspace
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mindmom-mobile-navigation"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            {menuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>

        <div
          id="mindmom-mobile-navigation"
          hidden={!menuOpen}
          className="border-t border-border bg-card px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="mx-auto grid max-w-7xl gap-1">
            <Link onClick={closeMenu} to="/" className="rounded-xl px-3 py-3 text-sm font-semibold text-primary">Home</Link>
            <a onClick={closeMenu} href="#about" className="rounded-xl px-3 py-3 text-sm font-semibold text-foreground hover:bg-background">About</a>
            <a onClick={closeMenu} href="#how-it-works" className="rounded-xl px-3 py-3 text-sm font-semibold text-foreground hover:bg-background">How it works</a>
            <Link onClick={closeMenu} to="/resources" className="rounded-xl px-3 py-3 text-sm font-semibold text-foreground hover:bg-background">Resources</Link>
            <Link onClick={closeMenu} to="/mother" className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground">Mother portal</Link>
            <Link onClick={closeMenu} to="/clinician" className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-4 text-sm font-semibold text-foreground">Clinician workspace</Link>
          </nav>
        </div>
      </header>

      <main>
        <section aria-labelledby="home-hero-title" className="relative isolate overflow-clip bg-background">
          <BackgroundLines className="pointer-events-none absolute inset-0 z-0 opacity-50">
            <div aria-hidden="true" />
          </BackgroundLines>

          <div className="relative z-[1] mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-28">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#BFD8CC] bg-[#DCEBE3]/65 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.13em] text-primary">
                <span aria-hidden="true" className="h-2 w-2 rounded-full border border-primary bg-background" />
                Maternal wellbeing, at your pace
              </p>
              <h1 id="home-hero-title" className="mt-7 max-w-[13ch] text-5xl font-semibold leading-[0.98] tracking-[-0.065em] text-foreground sm:text-6xl lg:text-7xl">
                <FadeText
                  text="Because Every Mother Deserves to Be Heard."
                  direction="in"
                  staggerDelay={0.04}
                  wordDelay={0.07}
                />
              </h1>
              <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-muted-foreground sm:text-xl">
                A supportive place for regular maternal wellbeing check-ins, personal reflections, and conversations to share with a qualified healthcare professional. MindMom AI supports screening; it does not diagnose.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/mother/check-in"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_8px_20px_rgba(22,78,74,0.15)] transition-transform hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
                >
                  Start your check-in
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Explore MindMom
                </a>
              </div>
              <p className="mt-5 max-w-[60ch] text-xs leading-relaxed text-muted-foreground">
                This is a demonstration, not a verified clinical service. No live AI, emergency monitoring, or validated screening is connected.
              </p>
            </div>

            <OrganicCard
              href="/"
              backgroundColor="hsl(var(--card))"
              className="relative mx-auto w-full max-w-[617px] overflow-clip rounded-[2rem] border border-border shadow-[0_24px_70px_rgba(36,51,49,0.10)]"
            >
              <div className="relative min-h-[25rem] bg-card p-5 sm:min-h-[29rem] sm:p-7">
                <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">A moment to check in</p>
                    <p className="mt-1 font-heading text-xl font-semibold tracking-[-0.04em] text-foreground">Your reflection, your words</p>
                  </div>
                  <span className="rounded-full border border-[#BFD8CC] bg-[#DCEBE3]/60 px-3 py-1.5 text-xs font-semibold text-primary">Personal</span>
                </div>

                <div className="mt-7 grid gap-5 sm:grid-cols-[3.5rem_minmax(0,1fr)]">
                  <div aria-hidden="true" className="relative hidden sm:block">
                    <span className="absolute bottom-3 left-1/2 top-3 w-px -translate-x-1/2 bg-primary/25" />
                    <span className="absolute left-1/2 top-4 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-primary bg-card" />
                    <span className="absolute left-1/2 top-[8.8rem] h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-primary bg-card" />
                    <span className="absolute bottom-4 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-primary bg-card" />
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-2xl border border-border bg-background p-4">
                      <p className="text-xs font-semibold text-muted-foreground">How have your days felt lately?</p>
                      <p className="mt-2 font-heading text-lg font-semibold text-foreground">A mixture of easier and harder moments</p>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">A reflection is information you chose to share—not a score.</p>
                    </div>
                    <div className="rounded-2xl border border-border bg-background p-4">
                      <p className="text-xs font-semibold text-muted-foreground">How has rest been lately?</p>
                      <p className="mt-2 font-heading text-lg font-semibold text-foreground">Rest has been interrupted</p>
                    </div>
                    <div className="rounded-2xl border border-[#BFD8CC] bg-[#DCEBE3]/45 p-4">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-card text-primary">
                          <Check aria-hidden="true" className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">A clear, non-diagnostic summary</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Submitted reflections are shown. Missing information stays unknown.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                  Interface preview only. Personal information is not shown on this public page.
                </p>
              </div>
            </OrganicCard>
          </div>
        </section>

        <section id="about" aria-labelledby="about-title" className="scroll-mt-8 border-y border-border bg-card">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-20 sm:px-6 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-14 lg:px-8 lg:py-24">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Care includes being heard</p>
              <h2 id="about-title" className="mt-3 max-w-[14ch] text-3xl font-semibold leading-tight tracking-[-0.05em] text-foreground sm:text-4xl">
                Your experience deserves room, not a label.
              </h2>
            </div>
            <div className="max-w-[68ch]">
              <p className="text-lg leading-relaxed text-foreground">
                The weeks and months around a new baby can hold many kinds of moments. A private check-in can help you put some of those moments into words, at a pace that feels manageable.
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                MindMom is designed to support reflection and conversations with qualified healthcare professionals. It does not diagnose, decide what you need, or replace care from someone who can understand your circumstances.
              </p>
              <a href="#how-it-works" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary">
                See how the experience works
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-8 bg-background">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">A thoughtful sequence</p>
              <h2 id="how-title" className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.05em] text-foreground sm:text-5xl">
                Six steps, with your choices at the center.
              </h2>
              <p className="mt-4 max-w-[66ch] text-base leading-relaxed text-muted-foreground">
                The care thread connects actions you choose to take. It is a guide through the experience, never an indication of risk or a health result.
              </p>
            </div>

            <ol className="relative mt-12 grid gap-x-12 gap-y-9 md:grid-cols-2">
              <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-5 top-4 hidden w-px bg-primary/20 md:block" />
              {steps.map((step) => (
                <li key={step.number} className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-4">
                  <span className="relative z-[1] flex h-10 w-10 items-center justify-center rounded-full border border-primary/40 bg-background text-xs font-semibold text-primary">
                    {step.number}
                  </span>
                  <div className="border-b border-border pb-6">
                    <h3 className="font-heading text-xl font-semibold tracking-[-0.03em] text-foreground">{step.title}</h3>
                    <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="features-title" className="bg-[#DCEBE3]/50">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">A connected experience</p>
                <h2 id="features-title" className="mt-3 max-w-[13ch] text-3xl font-semibold leading-tight tracking-[-0.05em] text-foreground sm:text-4xl">
                  Useful spaces for reflection and review.
                </h2>
                <p className="mt-4 max-w-[55ch] text-base leading-relaxed text-muted-foreground">
                  Each part has a clear purpose. Personal activity stays in the mother’s private workspace; public pages never display private health details.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {features.map(({ icon: Icon, title, description }, index) => (
                  <article key={title} className="rounded-[1.35rem] border border-border bg-card p-5 transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">0{index + 1}</span>
                    </div>
                    <h3 className="mt-5 font-heading text-lg font-semibold tracking-[-0.03em] text-foreground">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="workspaces-title" className="bg-card">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Two distinct views</p>
                <h2 id="workspaces-title" className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.05em] text-foreground sm:text-4xl">
                  Personal reflections. Human review.
                </h2>
              </div>
              <p className="max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                Demonstration records are synthetic and held separately from a mother’s personal history.
              </p>
            </div>

            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              <article className="rounded-[1.5rem] border border-border bg-background p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                    <HeartHandshake aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Mother portal</p>
                    <h3 className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground">A space that starts with you</h3>
                  </div>
                </div>
                <div className="mt-6 rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="relative flex h-9 w-9 items-center justify-center">
                      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-primary/25" />
                      <span className="relative h-3 w-3 rounded-full border-2 border-primary bg-card" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Your check-ins, in your own words</p>
                      <p className="mt-1 text-xs text-muted-foreground">A personal timeline, not a clinical score</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground">Consent choices</span>
                    <span className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground">English + Hindi</span>
                  </div>
                </div>
                <Link to="/mother" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Open mother portal <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </article>

              <article className="rounded-[1.5rem] border border-border bg-background p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3D9CC]/65 text-primary">
                    <Stethoscope aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Clinician workspace</p>
                    <h3 className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground">Review with context</h3>
                  </div>
                </div>
                <div className="mt-6 rounded-2xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Synthetic case</p>
                      <p className="mt-1 font-heading text-lg font-semibold text-foreground">DEMO-104</p>
                    </div>
                    <span className="rounded-full border border-[#BFD8CC] bg-[#DCEBE3]/60 px-3 py-1.5 text-xs font-semibold text-primary">Example only</span>
                  </div>
                  <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">Available</p>
                      <p className="mt-1 text-sm text-foreground">Synthetic reflections</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">Not available</p>
                      <p className="mt-1 text-sm text-foreground">Voice and wearable information</p>
                    </div>
                  </div>
                </div>
                <Link to="/clinician" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  View clinician workspace <ArrowRight aria-hidden="true" className="h-4 w-4 text-primary" />
                </Link>
              </article>
            </div>
          </div>
        </section>

        <section aria-labelledby="privacy-title" className="bg-background">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-[0.8fr_1.2fr] md:items-start lg:px-8 lg:py-24">
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                <LockKeyhole aria-hidden="true" className="h-5 w-5" />
              </span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Privacy and safety</p>
              <h2 id="privacy-title" className="mt-3 max-w-[13ch] text-3xl font-semibold leading-tight tracking-[-0.05em] text-foreground sm:text-4xl">
                Clear choices, careful limits.
              </h2>
              <Link to="/consent" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Read consent details <ArrowRight aria-hidden="true" className="h-4 w-4 text-primary" />
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <article className="rounded-2xl border border-border bg-card p-5">
                <ShieldCheck aria-hidden="true" className="h-5 w-5 text-primary" />
                <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">Purpose-specific consent</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Choose whether check-ins, screening reflections, or companion history may be saved. You can withdraw consent.</p>
              </article>
              <article className="rounded-2xl border border-border bg-card p-5">
                <LockKeyhole aria-hidden="true" className="h-5 w-5 text-primary" />
                <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">Role-aware access</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">The server enforces data permissions. A role shown in the interface is not itself a security boundary.</p>
              </article>
              <article className="rounded-2xl border border-border bg-card p-5">
                <Check aria-hidden="true" className="h-5 w-5 text-primary" />
                <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">Unknown stays unknown</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Missing or conflicting information is not treated as reassuring. Voice and wearable signals are unavailable for personal assessment.</p>
              </article>
              <article className="rounded-2xl border border-border bg-card p-5">
                <HeartHandshake aria-hidden="true" className="h-5 w-5 text-primary" />
                <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">No automated actions</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">No automated decisions or referrals occur. No verified emergency contacts are provided, and this prototype is not emergency support.</p>
              </article>
            </div>
            <p className="md:col-start-2 max-w-[70ch] text-xs leading-relaxed text-muted-foreground">
              This demonstration uses Nova-managed authentication and database services, not Supabase. It does not claim legal compliance, security certification, or clinical validation.
            </p>
          </div>
        </section>

        <section aria-labelledby="resources-title" className="border-y border-border bg-[#F3D9CC]/35">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-[1fr_auto] md:items-center lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Support, without pressure</p>
              <h2 id="resources-title" className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.05em] text-foreground sm:text-4xl">
                Small moments of care can start with a pause.
              </h2>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-foreground">
                Explore bilingual self-care reading, a paced breathing exercise, and guidance on talking with a qualified healthcare professional. This prototype is not monitored and does not provide emergency support.
              </p>
            </div>
            <Link to="/resources" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <BookOpen aria-hidden="true" className="h-4 w-4" />
              Visit the support center
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.25fr_0.75fr_1fr] lg:px-8 lg:py-14">
          <div>
            <Link to="/" className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <BrandMark />
            </Link>
            <p className="mt-4 max-w-[47ch] text-sm leading-relaxed text-muted-foreground">
              A supportive place for regular maternal wellbeing check-ins, personal reflections, and conversations to share with a qualified healthcare professional.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">Explore</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li><a href="#about" className="text-muted-foreground hover:text-primary">About MindMom</a></li>
              <li><a href="#how-it-works" className="text-muted-foreground hover:text-primary">How it works</a></li>
              <li><Link to="/resources" className="text-muted-foreground hover:text-primary">Support center</Link></li>
              <li><Link to="/mother" className="text-muted-foreground hover:text-primary">Mother portal</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">Safety and limitations</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Screens, Never Diagnoses. This demonstration is not clinically validated, does not diagnose, and does not monitor emergencies.
            </p>
            <Link to="/consent" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary">
              Consent and privacy <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="border-t border-border px-4 py-4 text-center text-xs leading-relaxed text-muted-foreground sm:px-6">
          If you may be in immediate danger, contact local emergency services or a qualified healthcare professional directly. No verified emergency contacts are provided in this demonstration.
        </div>
      </footer>
    </section>
  )
}