import { useState } from 'react'
import AppShell from '../components/AppShell'
import Companion from '../components/Companion'
import type { Language } from '../lib/mindmom-i18n'

export default function CompanionPage() {
  const [language, setLanguage] = useState<Language>('en')
  const isHindi = language === 'hi'

  return (
    <AppShell
      language={language}
      onLanguageChange={setLanguage}
      eyebrow={isHindi ? 'पूर्व-लिखित प्रदर्शन सहायता' : 'Scripted demonstration support'}
      title={isHindi ? 'एक समय में एक पल।' : 'One moment at a time.'}
      description={
        isHindi
          ? 'अपनी गति से बातचीत करें। आप तय करती हैं कि क्या साझा करना है और क्या सहेजना है।'
          : 'Take the conversation at your own pace. You decide what to share and whether conversation history may be saved.'
      }
      className="space-y-8"
    >
      <section aria-label={isHindi ? 'MindMom साथी' : 'MindMom companion'} className="relative">
        <Companion language={language} />
      </section>
    </AppShell>
  )
}