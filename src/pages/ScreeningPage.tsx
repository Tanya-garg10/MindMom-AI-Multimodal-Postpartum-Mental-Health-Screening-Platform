import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CircleHelp, ShieldCheck, Sparkles } from 'lucide-react'
import SyntheticScreeningFlow from '../components/SyntheticScreeningFlow'
import { Button } from '../components/ui/button'
import type { Language } from '../lib/mindmom-i18n'

export default function ScreeningPage() {
  const [language, setLanguage] = useState<Language>('en')
  const isHindi = language === 'hi'

  function changeLanguage() {
    setLanguage((current) => (current === 'en' ? 'hi' : 'en'))
  }

  return (
    <section
      aria-labelledby="screening-page-title"
      className="relative isolate overflow-clip bg-background px-4 py-12 text-foreground sm:px-6 sm:py-16 lg:px-10 lg:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-8 h-72 w-72 rounded-full bg-brand/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-8 left-0 h-56 w-56 rounded-full bg-[#DCEBE3]/60 blur-3xl" />

      <div className="relative z-[1] mx-auto w-full max-w-6xl">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/45 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
              <Sparkles aria-hidden="true" className="h-4 w-4 text-primary" />
              {isHindi ? 'स्पष्ट रूप से चिह्नित प्रदर्शन' : 'Clearly labelled demonstration'}
            </p>
            <h1
              id="screening-page-title"
              className="mt-5 max-w-[16ch] text-4xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-5xl lg:text-6xl"
            >
              {isHindi ? 'चिंतन, बिना किसी निष्कर्ष के।' : 'Reflection, without a verdict.'}
            </h1>
            <p className="mt-5 max-w-[66ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              {isHindi
                ? 'कुछ छोटे संकेतों के ज़रिए अपने अनुभव पर विचार करें। यह अभ्यास EPDS नहीं है, चिकित्सकीय रूप से सत्यापित नहीं है, और किसी स्थिति का आकलन या निदान नहीं करता।'
                : 'Use a few short prompts to reflect on your experience. This exercise is not the EPDS, is not clinically validated, and does not assess or diagnose a condition.'}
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

        <div className="mt-9 grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(16rem,0.55fr)] lg:gap-8">
          <SyntheticScreeningFlow language={language} />

          <aside className="grid gap-4">
            <div className="rounded-[1.5rem] border border-[#BFD8CC] bg-[#DCEBE3]/60 p-5 sm:p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#BFD8CC] bg-card text-primary">
                <ShieldCheck aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-heading text-xl font-semibold tracking-[-0.035em]">
                {isHindi ? 'आपकी पसंद और आपकी गति' : 'Your choice, at your pace'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                {isHindi
                  ? 'आप पीछे जा सकती हैं या किसी संकेत को छोड़ सकती हैं। इस प्रदर्शन को निजी इतिहास में सहेजने के लिए स्क्रीनिंग चिंतन की सक्रिय सहमति ज़रूरी है।'
                  : 'You can go back or skip a prompt. Active consent for screening reflections is required to save this demonstration to your personal history.'}
              </p>
              <Link
                to="/consent"
                className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {isHindi ? 'सहमति और गोपनीयता देखें' : 'Review consent and privacy'}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-[1.5rem] border border-border bg-card p-5 sm:p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-background text-primary">
                <CircleHelp aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-heading text-xl font-semibold tracking-[-0.035em]">
                {isHindi ? 'सारांश क्या बताएगा?' : 'What will the summary say?'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {isHindi
                  ? 'यह केवल यह दिखाएगा कि आपने कौन-से चिंतन साझा किए। कोई चिकित्सकीय स्कोर या सीमा नहीं निकाली जाएगी; अनुपलब्ध जानकारी अज्ञात रहेगी।'
                  : 'It reports only which reflections you submitted. No clinical score or threshold is calculated; unavailable information remains unknown.'}
              </p>
              <div className="mt-4 rounded-xl border border-border bg-background/75 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                  {isHindi ? 'सीमाएँ' : 'Limitations'}
                </p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-foreground">
                  <li className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {isHindi ? 'यह निदान या जोखिम आकलन नहीं है।' : 'It is not a diagnosis or risk assessment.'}
                  </li>
                  <li className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {isHindi ? 'कोई स्वचालित निर्णय या रेफ़रल नहीं होता।' : 'No automated decisions or referrals are made.'}
                  </li>
                  <li className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {isHindi ? 'कोई लाइव AI सेवा जुड़ी नहीं है।' : 'No live AI service is connected.'}
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <p className="max-w-[62ch] text-xs leading-relaxed text-muted-foreground">
            {isHindi
              ? 'यदि आप चिंतित हैं, तो किसी योग्य स्वास्थ्य पेशेवर से बात करने पर विचार करें। यदि तत्काल खतरा हो, तो सीधे स्थानीय आपातकालीन सेवाओं से संपर्क करें; इस प्रदर्शन में सत्यापित संपर्क उपलब्ध नहीं हैं।'
              : 'If you have concerns, consider speaking with a qualified healthcare professional. If there is immediate danger, contact local emergency services directly; no verified contacts are provided in this demonstration.'}
          </p>
          <Link
            to="/mother"
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-primary transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isHindi ? 'अपने कार्यक्षेत्र पर लौटें' : 'Return to your workspace'}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}