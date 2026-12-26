import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, HeartHandshake, ShieldCheck } from 'lucide-react'
import CheckInForm from '../components/CheckInForm'
import { Button } from '../components/ui/button'
import { InView } from '../registry/kit/motionprimitives-in-view/in-view'
import type { Language } from '../lib/mindmom-i18n'

export default function CheckInPage() {
  const [language, setLanguage] = useState<Language>('en')
  const isHindi = language === 'hi'

  function changeLanguage() {
    setLanguage((current) => (current === 'en' ? 'hi' : 'en'))
  }

  return (
    <section
      aria-labelledby="check-in-page-title"
      className="relative isolate overflow-clip bg-background px-4 py-12 text-foreground sm:px-6 sm:py-16 lg:px-10 lg:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-12 h-72 w-72 rounded-full bg-brand/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-10 left-0 h-48 w-48 rounded-full bg-[#DCEBE3]/60 blur-3xl" />

      <div className="relative z-[1] mx-auto w-full max-w-6xl">
        <InView>
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border border-primary bg-background" />
                {isHindi ? 'आपकी गति से · निजी चिंतन' : 'At your pace · personal reflection'}
              </p>
              <h1
                id="check-in-page-title"
                className="mt-5 max-w-[15ch] text-4xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-5xl lg:text-6xl"
              >
                {isHindi ? 'अपने अनुभव के लिए एक पल।' : 'A moment for your experience.'}
              </h1>
              <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
                {isHindi
                  ? 'अपने मन और आराम के बारे में अपने शब्दों में बताएं। यह छोटा चेक-इन आपके अनुभव को दर्ज करता है; यह कोई स्कोर, निदान या जोखिम आकलन नहीं है।'
                  : 'Reflect in your own words on how your days and rest have felt. This short check-in records your experience; it is not a score, diagnosis, or risk assessment.'}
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
            <CheckInForm language={language} />

            <aside className="grid gap-4">
              <div className="rounded-[1.5rem] border border-[#BFD8CC] bg-[#DCEBE3]/60 p-5 sm:p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#BFD8CC] bg-card text-primary">
                  <HeartHandshake aria-hidden="true" className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-heading text-xl font-semibold tracking-[-0.035em]">
                  {isHindi ? 'आप चुनती हैं कि क्या साझा करना है।' : 'You choose what to share.'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                  {isHindi
                    ? 'उत्तर आपके अपने अनुभव हैं। वैकल्पिक नोट खाली छोड़ सकती हैं और किसी भी प्रश्न का सही उत्तर खोजने की ज़रूरत नहीं है।'
                    : 'Your answers belong to your experience. The optional note can stay blank, and there is no right answer to find.'}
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
                  <ShieldCheck aria-hidden="true" className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-heading text-xl font-semibold tracking-[-0.035em]">
                  {isHindi ? 'एक स्पष्ट सीमा' : 'A clear boundary'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {isHindi
                    ? 'सहेजने के लिए चेक-इन उद्देश्य की सक्रिय सहमति और साइन-इन आवश्यक हैं। यह प्रदर्शन सत्यापित चिकित्सकीय सेवा नहीं है और संदेशों की निगरानी नहीं करता।'
                    : 'Saving requires sign-in and active consent for check-ins. This is not a verified clinical service, and messages are not monitored.'}
                </p>
                <div className="mt-4 flex items-start gap-2 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                  <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    {isHindi
                      ? 'आप अपने सहेजे गए चेक-इन अपनी समयरेखा में देख सकती हैं।'
                      : 'Your saved check-ins can be revisited on your personal timeline.'}
                  </span>
                </div>
                <Link
                  to="/mother/tracker"
                  className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {isHindi ? 'अपनी समयरेखा देखें' : 'View your timeline'}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <p className="max-w-[62ch] text-xs leading-relaxed text-muted-foreground">
              {isHindi
                ? 'यदि आप अभी सुरक्षित महसूस नहीं कर रही हैं, तो किसी भरोसेमंद व्यक्ति या योग्य स्वास्थ्य पेशेवर से सीधे संपर्क करें। इस प्रदर्शन में सत्यापित आपातकालीन संपर्क नहीं हैं।'
                : 'If you do not feel safe right now, contact someone you trust or a qualified healthcare professional directly. No verified emergency contacts are provided in this demonstration.'}
            </p>
            <Link
              to="/mother"
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-primary transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isHindi ? 'अपने कार्यक्षेत्र पर लौटें' : 'Return to your workspace'}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </InView>
      </div>
    </section>
  )
}