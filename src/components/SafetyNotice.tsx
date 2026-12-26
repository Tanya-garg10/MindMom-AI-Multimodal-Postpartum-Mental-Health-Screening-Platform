import { AlertTriangle, HeartHandshake, ShieldCheck } from 'lucide-react'
import { getCopy } from '../lib/mindmom-i18n'
import type { Language } from '../lib/mindmom-i18n'
import { cn } from '../lib/utils'

interface SafetyNoticeProps {
  language?: Language
  className?: string
  compact?: boolean
}

export default function SafetyNotice({
  language = 'en',
  className,
  compact = false,
}: SafetyNoticeProps) {
  const copy = getCopy(language)

  return (
    <aside
      aria-labelledby="mindmom-safety-title"
      className={cn(
        'overflow-clip rounded-[1.5rem] border border-[#D8C1B5] bg-[#F3D9CC] text-[#243331]',
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8',
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/75 text-[#164E4A]">
          <HeartHandshake aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#164E4A]">
            {language === 'hi' ? 'आपकी सुरक्षा और देखभाल' : 'Your safety and care'}
          </p>
          <h2
            id="mindmom-safety-title"
            className="mt-1 font-heading text-xl font-semibold tracking-[-0.03em] sm:text-2xl"
          >
            {language === 'hi' ? 'यह सेवा क्या कर सकती है — और क्या नहीं' : 'What this service can—and cannot—do'}
          </h2>
        </div>
      </div>

      <div className={cn('mt-5 grid gap-4', compact ? '' : 'md:grid-cols-2')}>
        <div className="flex gap-3 rounded-2xl border border-[#D8C1B5]/80 bg-white/65 p-4">
          <ShieldCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#164E4A]" />
          <p className="text-sm leading-relaxed">
            {copy.nonDiagnostic} {copy.noLiveAi}
          </p>
        </div>
        <div className="flex gap-3 rounded-2xl border border-[#D8C1B5]/80 bg-white/65 p-4">
          <AlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#164E4A]" />
          <p className="text-sm leading-relaxed">{copy.noEmergencyContacts}</p>
        </div>
      </div>

      <p className="mt-4 max-w-[70ch] text-sm leading-relaxed text-[#243331]/80">
        {language === 'hi'
          ? 'यदि आप अभी सुरक्षित महसूस नहीं कर रही हैं, तो किसी भरोसेमंद व्यक्ति को बताएं और सीधे स्थानीय आपातकालीन सेवाओं या योग्य स्वास्थ्य पेशेवर से संपर्क करें। इस स्क्रीन पर साझा की गई जानकारी की निगरानी नहीं होती।'
          : 'If you do not feel safe right now, tell someone you trust and contact local emergency services or a qualified healthcare professional directly. Information shared on this screen is not monitored.'}
      </p>
    </aside>
  )
}