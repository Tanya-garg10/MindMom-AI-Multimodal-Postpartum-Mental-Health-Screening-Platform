import { useState } from 'react'
import AppShell from '../components/AppShell'
import ConsentPanel from '../components/ConsentPanel'
import SafetyNotice from '../components/SafetyNotice'
import type { Language } from '../lib/mindmom-i18n'

export default function ConsentPage() {
  const [language, setLanguage] = useState<Language>('en')
  const isHindi = language === 'hi'

  return (
    <AppShell
      language={language}
      onLanguageChange={setLanguage}
      eyebrow={isHindi ? 'गोपनीयता और आपकी पसंद' : 'Privacy and your choices'}
      title={isHindi ? 'आपकी जानकारी, आपका निर्णय।' : 'Your information, your decision.'}
      description={
        isHindi
          ? 'सहेजने से पहले समझें कि यह प्रदर्शन कौन-सी जानकारी रख सकता है, किस उद्देश्य से रख सकता है, और आप अपनी पसंद कैसे बदल सकती हैं।'
          : 'Understand what this demonstration may save, why it may save it, and how you can change your choices before sharing personal reflections.'
      }
      className="space-y-8"
    >
      <section aria-labelledby="consent-overview-title" className="relative overflow-clip rounded-[1.5rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.06)] sm:p-8">
        <div className="grid gap-6 md:grid-cols-[0.75fr_1.25fr] md:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {isHindi ? 'पहले जानें' : 'Before you choose'}
            </p>
            <h2 id="consent-overview-title" className="mt-3 max-w-[14ch] font-heading text-2xl font-semibold leading-tight tracking-[-0.04em] text-foreground sm:text-3xl">
              {isHindi ? 'यह किसलिए है, और इसकी सीमाएँ क्या हैं।' : 'What this is for—and where it stops.'}
            </h2>
          </div>

          <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
            <p>
              {isHindi
                ? 'यह एक प्रदर्शन है, सत्यापित चिकित्सकीय सेवा नहीं। साझा की गई जानकारी आपके अपने व्यक्तिगत अनुभव को दिखाने के लिए सहेजी जा सकती है। इसे निदान, जोखिम वर्गीकरण या उपचार के लिए उपयोग नहीं किया जाता।'
                : 'This is a demonstration, not a verified clinical service. Information you submit may be saved to show your own personal history. It is not used here to diagnose, classify risk, or provide treatment.'}
            </p>
            <p>
              {isHindi
                ? 'आप सहेजने के उद्देश्य अलग-अलग चुन सकती हैं। सहमति वापस लेने से आगे की बचत रुकती है; पहले से सहेजे गए रिकॉर्ड अपने-आप नहीं मिटते।'
                : 'You can choose separately which purposes may save information. Withdrawing consent stops future saving; it does not automatically erase records already saved.'}
            </p>
            <p>
              {isHindi
                ? 'यह प्रदर्शन Nova-प्रबंधित प्रमाणीकरण और डेटाबेस का उपयोग करता है, Supabase का नहीं। यह कानूनी अनुपालन या सुरक्षा प्रमाणन का दावा नहीं करता।'
                : 'This demonstration uses Nova-managed authentication and database services, not Supabase. It does not claim legal compliance or security certification.'}
            </p>
          </div>
        </div>
      </section>

      <ConsentPanel language={language} />

      <section aria-labelledby="data-details-title" className="relative overflow-clip rounded-[1.5rem] border border-border bg-card p-5 sm:p-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {isHindi ? 'संग्रह की सीमाएँ' : 'What the demonstration can store'}
          </p>
          <h2 id="data-details-title" className="mt-3 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
            {isHindi ? 'केवल चुने गए उद्देश्य' : 'Only the purposes you select'}
          </h2>
          <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
            {isHindi
              ? 'आपकी पसंद के अनुसार, यह प्रदर्शन आपके चेक-इन, काल्पनिक चिंतन प्रतिक्रियाएँ और साथी बातचीत का इतिहास सहेज सकता है। आपकी निजी गतिविधि सार्वजनिक लैंडिंग पृष्ठ पर नहीं दिखाई जाती।'
              : 'Depending on your choices, this demonstration may save your check-ins, synthetic reflection responses, and companion conversation history. Your personal activity is not displayed on the public landing page.'}
          </p>

          <ol className="mt-7 grid gap-4 sm:grid-cols-3">
            {[
              {
                number: '01',
                title: isHindi ? 'चुनें' : 'Choose',
                text: isHindi ? 'हर उद्देश्य के लिए अलग से सहमति दें।' : 'Give consent separately for each purpose.',
              },
              {
                number: '02',
                title: isHindi ? 'बदलें' : 'Change',
                text: isHindi ? 'जब चाहें सहमति अपडेट करें या वापस लें।' : 'Update or withdraw consent when you choose.',
              },
              {
                number: '03',
                title: isHindi ? 'अनुरोध करें' : 'Request',
                text: isHindi ? 'अपने उपलब्ध डेटा का निर्यात या हटाने का अनुरोध करें।' : 'Request an export or deletion of your available data.',
              },
            ].map((item) => (
              <li key={item.number} className="rounded-2xl border border-border bg-background p-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/35 text-xs font-semibold text-primary">
                  {item.number}
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <SafetyNotice language={language} />
    </AppShell>
  )
}