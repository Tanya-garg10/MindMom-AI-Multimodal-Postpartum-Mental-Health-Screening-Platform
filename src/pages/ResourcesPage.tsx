import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  HeartHandshake,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Wind,
} from 'lucide-react'
import { Button } from '../components/ui/button'
import type { Language } from '../lib/mindmom-i18n'

type BreathPhase = 'in' | 'out'

export default function ResourcesPage() {
  const [language, setLanguage] = useState<Language>('en')
  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState<BreathPhase>('in')
  const [secondsLeft, setSecondsLeft] = useState(4)

  const isHindi = language === 'hi'

  useEffect(() => {
    if (!running) return

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current > 1) return current - 1
        setPhase((currentPhase) => (currentPhase === 'in' ? 'out' : 'in'))
        return phase === 'in' ? 6 : 4
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [phase, running])

  function changeLanguage() {
    setLanguage((current) => (current === 'en' ? 'hi' : 'en'))
  }

  function startExercise() {
    setRunning(true)
  }

  function pauseExercise() {
    setRunning(false)
  }

  function resetExercise() {
    setRunning(false)
    setPhase('in')
    setSecondsLeft(4)
  }

  const resources = isHindi
    ? [
        {
          number: '01',
          title: 'अपनी गति को जगह दें',
          description: 'दिन में एक छोटा विराम चुनें। किसी शांत जगह बैठें, अपने शरीर को आराम दें, और तय करें कि अभी आपके लिए क्या सहज है।',
        },
        {
          number: '02',
          title: 'मदद को स्पष्ट बनाएँ',
          description: 'किसी भरोसेमंद व्यक्ति से एक ठोस मदद माँगने पर विचार करें—जैसे भोजन, घर के काम, या आराम के लिए थोड़ी जगह।',
        },
        {
          number: '03',
          title: 'अपनी बात लिखें',
          description: 'यदि उपयोगी लगे, तो अपने अनुभव के कुछ शब्द लिखें। केवल वही साझा करें जिसे आप अपने निजी रिकॉर्ड में रखना चाहती हैं।',
        },
        {
          number: '04',
          title: 'किसी योग्य पेशेवर से बात करें',
          description: 'यदि कोई चिंता बनी हुई है, तो योग्य स्वास्थ्य पेशेवर से बातचीत का विकल्प चुनें। वे आपके संदर्भ और ज़रूरतों को समझने में मदद कर सकते हैं।',
        },
      ]
    : [
        {
          number: '01',
          title: 'Make a little room to pause',
          description: 'Choose a brief pause in your day. Sit somewhere comfortable, let your body settle, and decide what feels manageable right now.',
        },
        {
          number: '02',
          title: 'Make support specific',
          description: 'Consider asking someone you trust for one practical form of help, such as a meal, a household task, or a little protected time to rest.',
        },
        {
          number: '03',
          title: 'Put a moment into words',
          description: 'If it feels useful, write a few words about your experience. Share only what you want included in your personal record.',
        },
        {
          number: '04',
          title: 'Talk with a qualified professional',
          description: 'If a concern is staying with you, consider a conversation with a qualified healthcare professional who can understand your circumstances.',
        },
      ]

  return (
    <section
      aria-labelledby="resources-title"
      className="relative isolate overflow-clip bg-background px-4 py-12 text-foreground sm:px-6 sm:py-16 lg:px-10 lg:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full bg-[#DCEBE3]/65 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-0 h-48 w-48 rounded-full bg-brand/20 blur-3xl"
      />

      <div className="relative z-[1] mx-auto w-full max-w-6xl">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#BFD8CC] bg-[#DCEBE3]/60 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              <BookOpen aria-hidden="true" className="h-4 w-4" />
              {isHindi ? 'सहायता और स्व-देखभाल' : 'Support and self-care'}
            </p>
            <h1
              id="resources-title"
              className="mt-5 max-w-[15ch] text-4xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-5xl lg:text-6xl"
            >
              {isHindi ? 'अपने लिए एक छोटा विराम।' : 'A small pause, for you.'}
            </h1>
            <p className="mt-5 max-w-[66ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              {isHindi
                ? 'यहाँ कुछ सरल, बिना दबाव वाले विचार और साँस का अभ्यास है। चुनें कि इस समय आपके लिए क्या उपयोगी लगता है।'
                : 'Find a few gentle, pressure-free ideas and a paced breathing exercise. Choose what feels useful to you in this moment.'}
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

        <section
          aria-labelledby="breathing-title"
          className="mt-9 overflow-clip rounded-[1.75rem] border border-border bg-card shadow-[0_16px_44px_rgba(36,51,49,0.07)]"
        >
          <div className="grid lg:grid-cols-[1fr_0.9fr]">
            <div className="p-5 sm:p-8 lg:p-10">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                <Wind aria-hidden="true" className="h-5 w-5" />
              </span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                {isHindi ? 'अपनी सहज गति से' : 'At a comfortable pace'}
              </p>
              <h2
                id="breathing-title"
                className="mt-2 font-heading text-2xl font-semibold tracking-[-0.04em] sm:text-3xl"
              >
                {isHindi ? 'साँस का सरल अभ्यास' : 'A simple breathing pause'}
              </h2>
              <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
                {isHindi
                  ? 'आराम से बैठें और स्क्रीन के संकेतों को अपनी सहजता के अनुसार अपनाएँ। यदि अभ्यास असहज लगे या आपको चक्कर आए, तो रुकें और सामान्य रूप से साँस लें।'
                  : 'Sit comfortably and follow the gentle prompts only if they suit you. Stop and return to your natural breathing if this feels uncomfortable or makes you dizzy.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={running ? pauseExercise : startExercise}
                  className="min-h-11 rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90"
                >
                  {running ? (
                    <>
                      <Pause aria-hidden="true" className="mr-2 h-4 w-4" />
                      {isHindi ? 'रोकें' : 'Pause'}
                    </>
                  ) : (
                    <>
                      <Play aria-hidden="true" className="mr-2 h-4 w-4" />
                      {isHindi ? 'शुरू करें' : 'Start exercise'}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetExercise}
                  className="min-h-11 rounded-full border-border bg-background px-5 text-foreground hover:bg-muted"
                >
                  <RotateCcw aria-hidden="true" className="mr-2 h-4 w-4 text-primary" />
                  {isHindi ? 'रीसेट करें' : 'Reset'}
                </Button>
              </div>
            </div>

            <div className="flex min-h-72 items-center justify-center border-t border-border bg-[#DCEBE3]/35 p-6 sm:p-8 lg:border-l lg:border-t-0">
              <div className="text-center">
                <div
                  aria-hidden="true"
                  className="mx-auto flex h-40 w-40 items-center justify-center rounded-full border border-primary/30 bg-background shadow-[0_12px_32px_rgba(22,78,74,0.08)] sm:h-48 sm:w-48"
                >
                  <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border border-primary/20 bg-card sm:h-40 sm:w-40">
                    <span className="font-heading text-4xl font-semibold tracking-[-0.05em] text-primary">
                      {secondsLeft}
                    </span>
                    <span className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {isHindi ? 'सेकंड' : 'seconds'}
                    </span>
                  </div>
                </div>
                <p role="status" className="mt-5 font-heading text-lg font-semibold text-foreground">
                  {phase === 'in'
                    ? isHindi
                      ? 'धीरे से साँस लें'
                      : 'Breathe in gently'
                    : isHindi
                      ? 'धीरे से साँस छोड़ें'
                      : 'Breathe out slowly'}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {running
                    ? isHindi
                      ? 'अभ्यास चल रहा है'
                      : 'Exercise in progress'
                    : isHindi
                      ? 'जब तैयार हों, शुरू करें'
                      : 'Start whenever you feel ready'}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="self-care-title" className="mt-12 sm:mt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
              {isHindi ? 'छोटे और व्यावहारिक विचार' : 'Small, practical ideas'}
            </p>
            <h2
              id="self-care-title"
              className="mt-3 font-heading text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl"
            >
              {isHindi ? 'देखभाल आपके लिए भी है।' : 'Care includes you, too.'}
            </h2>
            <p className="mt-3 max-w-[64ch] text-base leading-relaxed text-muted-foreground">
              {isHindi
                ? 'इन सुझावों को नियम की तरह नहीं, विकल्प की तरह देखें। अपनी परिस्थिति के अनुसार चुनें, बदलें या छोड़ दें।'
                : 'Treat these suggestions as options, not rules. Choose, adapt, or leave aside whatever does not fit your circumstances.'}
            </p>
          </div>

          <ol className="relative mt-8 grid gap-x-10 gap-y-4 sm:grid-cols-2">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 left-5 top-6 hidden w-px bg-primary/20 sm:block"
            />
            {resources.map((item) => (
              <li
                key={item.number}
                className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-4 rounded-2xl border border-border bg-card p-5"
              >
                <span className="relative z-[1] flex h-10 w-10 items-center justify-center rounded-full border border-primary/35 bg-card text-xs font-semibold text-primary">
                  {item.number}
                </span>
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-semibold tracking-[-0.03em]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="professional-support-title"
          className="mt-12 grid gap-5 sm:mt-16 lg:grid-cols-[1.15fr_0.85fr]"
        >
          <article className="rounded-[1.5rem] border border-[#BFD8CC] bg-[#DCEBE3]/55 p-5 sm:p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#BFD8CC] bg-card text-primary">
              <HeartHandshake aria-hidden="true" className="h-5 w-5" />
            </span>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              {isHindi ? 'बातचीत का विकल्प' : 'A conversation is an option'}
            </p>
            <h2
              id="professional-support-title"
              className="mt-2 max-w-[20ch] font-heading text-2xl font-semibold leading-tight tracking-[-0.04em] sm:text-3xl"
            >
              {isHindi ? 'किसी योग्य स्वास्थ्य पेशेवर से बात करें।' : 'Talk with a qualified healthcare professional.'}
            </h2>
            <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-foreground/80">
              {isHindi
                ? 'यदि आपके अनुभव को लेकर चिंता बनी हुई है, तो किसी योग्य पेशेवर से बातचीत पर विचार करें। आप अपने शब्दों में बता सकती हैं कि क्या कठिन लग रहा है और किस तरह का सहयोग उपयोगी होगा।'
                : 'If you have ongoing concerns about your experience, consider speaking with a qualified professional. You can describe what has felt difficult and what kind of support might help.'}
            </p>
            <Link
              to="/mother/companion"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {isHindi ? 'अपने विचारों पर चिंतन करें' : 'Reflect on what you would like to share'}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </article>

          <article className="rounded-[1.5rem] border border-border bg-card p-5 sm:p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F3D9CC]/55 text-primary">
              <ShieldCheck aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-heading text-xl font-semibold tracking-[-0.035em]">
              {isHindi ? 'सुरक्षा की स्पष्ट सीमा' : 'A clear safety boundary'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {isHindi
                ? 'यह प्रदर्शन आपातकालीन सहायता नहीं है। संदेशों की निगरानी नहीं होती और यहाँ सत्यापित आपातकालीन संपर्क उपलब्ध नहीं हैं।'
                : 'This demonstration is not emergency support. Messages are not monitored, and no verified emergency contacts are provided here.'}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {isHindi
                ? 'यदि अभी तत्काल खतरा हो या आप सुरक्षित महसूस न करें, तो सीधे स्थानीय आपातकालीन सेवाओं, किसी भरोसेमंद व्यक्ति या योग्य स्वास्थ्य पेशेवर से संपर्क करें।'
                : 'If there is immediate danger or you do not feel safe right now, contact local emergency services, someone you trust, or a qualified healthcare professional directly.'}
            </p>
          </article>
        </section>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <p className="max-w-[65ch] text-xs leading-relaxed text-muted-foreground">
            {isHindi
              ? 'MindMom एक स्क्रीनिंग-सहायता प्रदर्शन है, निदान नहीं। यह चिकित्सकीय रूप से सत्यापित सेवा नहीं है और उपचार या पेशेवर देखभाल का विकल्प नहीं है।'
              : 'MindMom is a screening-support demonstration, not a diagnosis. It is not clinically validated and does not replace treatment or professional care.'}
          </p>
          <Link
            to="/mother"
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-primary hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isHindi ? 'मदर पोर्टल' : 'Mother portal'}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}