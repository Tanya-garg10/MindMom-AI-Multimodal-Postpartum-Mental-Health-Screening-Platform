import { AlertCircle, CircleHelp, ClipboardList, Eye, MinusCircle } from 'lucide-react'
import type { SyntheticCase } from '../lib/mindmom-demo'
import type { ScreeningSummary } from '../lib/mindmom-data'
import type { Language } from '../lib/mindmom-i18n'
import { cn } from '../lib/utils'

interface ExplainabilityPanelProps {
  summary?: ScreeningSummary | SyntheticCase | null
  language?: Language
  className?: string
  title?: string
}

export default function ExplainabilityPanel({
  summary,
  language = 'en',
  className,
  title,
}: ExplainabilityPanelProps) {
  const isHindi = language === 'hi'
  const availableInputs = summary?.availableInputs ?? []
  const missingInputs = summary?.missingInputs ?? []
  const observedPatterns = summary?.observedPatterns ?? []
  const uncertainty = summary?.uncertainty
  const simulationLabel = summary && 'simulationLabel' in summary
    ? summary.simulationLabel
    : isHindi
      ? 'काल्पनिक प्रदर्शन सारांश'
      : 'Synthetic demonstration summary'

  const heading = title ?? (isHindi ? 'सारांश को समझें' : 'Understand this summary')

  return (
    <section
      aria-labelledby="explainability-title"
      className={cn(
        'overflow-clip rounded-[1.5rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.06)] sm:p-7',
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
          <Eye aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {isHindi ? 'पारदर्शी प्रदर्शन' : 'Transparent demonstration'}
          </p>
          <h2
            id="explainability-title"
            className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground"
          >
            {heading}
          </h2>
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
            {isHindi
              ? 'यह सारांश केवल उपलब्ध प्रदर्शन जानकारी बताता है। यह निदान, जोखिम का आकलन या चिकित्सकीय निर्णय नहीं है।'
              : 'This summary describes only the demonstration information available. It is not a diagnosis, risk assessment, or clinical decision.'}
          </p>
        </div>
      </div>

      <div className="mt-6 inline-flex max-w-full items-start gap-2 rounded-full border border-[#D8C1B5] bg-[#F3D9CC]/50 px-3.5 py-2 text-xs font-semibold leading-relaxed text-[#243331]">
        <ClipboardList aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <span>{simulationLabel}</span>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
          <h3 className="flex items-center gap-2 font-heading text-lg font-semibold text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
              <Eye aria-hidden="true" className="h-4 w-4" />
            </span>
            {isHindi ? 'उपलब्ध जानकारी' : 'Information available'}
          </h3>
          {availableInputs.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {availableInputs.map((item, index) => (
                <li key={`${item}-${index}`} className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
                  <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {isHindi ? 'अभी कोई जानकारी उपलब्ध नहीं है।' : 'No information is available yet.'}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
          <h3 className="flex items-center gap-2 font-heading text-lg font-semibold text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F3D9CC]/70 text-primary">
              <MinusCircle aria-hidden="true" className="h-4 w-4" />
            </span>
            {isHindi ? 'उपलब्ध नहीं जानकारी' : 'Information not available'}
          </h3>
          {missingInputs.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {missingInputs.map((item, index) => (
                <li key={`${item}-${index}`} className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
                  <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full border border-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {isHindi ? 'कोई अनुपलब्ध जानकारी सूचीबद्ध नहीं है।' : 'No unavailable information is listed.'}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h3 className="flex items-center gap-2 font-heading text-lg font-semibold text-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
            <CircleHelp aria-hidden="true" className="h-4 w-4" />
          </span>
          {isHindi ? 'साझा चिंतन में दिखाई गई बातें' : 'What submitted reflections show'}
        </h3>
        {observedPatterns.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {observedPatterns.map((item, index) => (
              <li key={`${item}-${index}`} className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
                <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary/70" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {isHindi
              ? 'अभी कोई साझा चिंतन उपलब्ध नहीं है। अनुपलब्ध जानकारी अज्ञात ही रहती है।'
              : 'No submitted reflections are available yet. Unavailable information remains unknown.'}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#D8C1B5] bg-[#F3D9CC]/40 p-4 sm:p-5">
        <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div>
          <h3 className="font-heading text-base font-semibold text-foreground">
            {isHindi ? 'सीमाएँ और अनिश्चितता' : 'Limitations and uncertainty'}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-foreground">
            {uncertainty || (isHindi
              ? 'यह प्रदर्शन चिकित्सकीय रूप से सत्यापित नहीं है। यह कोई चिकित्सकीय स्कोर नहीं बनाता और अनुपलब्ध जानकारी के बारे में निष्कर्ष नहीं निकालता।'
              : 'This demonstration is not clinically validated. It does not produce a clinical score or draw conclusions from unavailable information.')}
          </p>
          <p className="mt-3 text-sm font-semibold leading-relaxed text-primary">
            {isHindi
              ? 'चिंताओं की व्याख्या योग्य स्वास्थ्य पेशेवर से करें। कोई स्वचालित निर्णय या रेफ़रल नहीं किया जाता।'
              : 'Discuss concerns with a qualified healthcare professional. No automated decisions or referrals are made.'}
          </p>
        </div>
      </div>
    </section>
  )
}