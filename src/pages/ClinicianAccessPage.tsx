import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CircleHelp,
  Languages,
  LockKeyhole,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { useUser } from '../lib/nova'
import type { Language } from '../lib/mindmom-i18n'

export default function ClinicianAccessPage() {
  const { user, loading } = useUser()
  const [language, setLanguage] = useState<Language>('en')
  const isHindi = language === 'hi'

  return (
    <section className="relative overflow-clip bg-background px-4 py-10 text-foreground sm:px-6 sm:py-14 lg:px-10 lg:py-16">
      <div className="relative z-[1] mx-auto w-full max-w-5xl">
        <div className="flex flex-wrap items-start justify-between gap-5 border-b border-border pb-7">
          <div className="max-w-3xl">
            <Link
              to="/clinician"
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-primary transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              {isHindi ? 'चिकित्सक कार्यक्षेत्र' : 'Clinician workspace'}
            </Link>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {isHindi ? 'भूमिका और पहुँच' : 'Roles and access'}
            </p>
            <h1 className="mt-2 font-heading text-4xl font-semibold leading-tight tracking-[-0.05em] sm:text-5xl">
              {isHindi ? 'खाता पहुँच प्रबंधन' : 'Account access management'}
            </h1>
            <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-muted-foreground">
              {isHindi
                ? 'भूमिका में बदलाव केवल सर्वर द्वारा अधिकृत कार्रवाई से होना चाहिए। यह स्क्रीन स्वयं किसी खाते की भूमिका नहीं बदलती।'
                : 'Role changes must be performed through an authorized server-side operation. This screen does not change any account role.'}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setLanguage((current) => current === 'en' ? 'hi' : 'en')}
            aria-label={isHindi ? 'भाषा English में बदलें' : 'Change language to Hindi'}
            className="min-h-11 shrink-0 rounded-full border-border bg-card px-4 text-foreground hover:bg-muted"
          >
            <Languages aria-hidden="true" className="mr-2 h-4 w-4 text-primary" />
            {isHindi ? 'English' : 'हिन्दी'}
          </Button>
        </div>

        {loading ? (
          <div
            aria-live="polite"
            className="mt-8 rounded-[1.5rem] border border-border bg-card p-6"
          >
            <p className="text-sm text-muted-foreground">
              {isHindi ? 'खाता स्थिति लोड हो रही है…' : 'Loading account status…'}
            </p>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(17rem,0.9fr)]">
              <section className="rounded-[1.5rem] border border-[#D8C1B5] bg-[#F3D9CC]/40 p-5 sm:p-7">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card text-primary">
                    <CircleHelp aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      {isHindi ? 'इस प्रदर्शन की सीमा' : 'Capability available in this demonstration'}
                    </p>
                    <h2 className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em]">
                      {isHindi ? 'भूमिका बदलाव उपलब्ध नहीं है' : 'Role changes are not available here'}
                    </h2>
                  </div>
                </div>
                <p className="mt-5 text-sm leading-relaxed text-foreground/85">
                  {isHindi
                    ? 'इस ऐप में अधिकृत मौजूदा खातों की सूची या सर्वर-सत्यापित भूमिका बदलने की कार्रवाई उपलब्ध नहीं है। इसलिए यहाँ किसी खाते को बढ़ावा देने, हटाने या भूमिका बदलने की सुविधा नहीं दी जाती।'
                    : 'This app does not expose an authorized directory of existing accounts or a server-verified role-change operation. For that reason, this screen cannot promote an account, remove access, or change a role.'}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-foreground/85">
                  {isHindi
                    ? 'ब्राउज़र में भूमिका बदलना सुरक्षा नहीं है। यह पृष्ठ कोई क्लाइंट-साइड टॉगल नहीं देता और न ही ऐसा बदलाव करने का दावा करता है।'
                    : 'Changing a role in the browser would not be secure. This page provides no client-only role toggle and does not claim to perform a role update.'}
                </p>
              </section>

              <section className="rounded-[1.5rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.06)] sm:p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                  <UsersRound aria-hidden="true" className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-heading text-xl font-semibold tracking-[-0.035em]">
                  {isHindi ? 'खाता सूची नहीं दिखाई गई' : 'No account directory is shown'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {isHindi
                    ? 'योग्य खातों की सूची नहीं लाई गई है। यह खाली सूची नहीं है और इससे यह निष्कर्ष नहीं निकलता कि कोई योग्य खाता मौजूद नहीं है।'
                    : 'An eligible-account directory has not been retrieved. This is not an empty account list and does not mean no eligible accounts exist.'}
                </p>
                <div className="mt-5 rounded-xl border border-border bg-background/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    {isHindi ? 'वर्तमान सत्र' : 'Current session'}
                  </p>
                  <p className="mt-2 break-words text-sm font-semibold text-foreground">
                    {user?.name?.trim() || user?.email || (isHindi ? 'खाता उपलब्ध नहीं' : 'Account unavailable')}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {isHindi
                      ? 'दिखाई गई भूमिका केवल इंटरफ़ेस प्रस्तुति है; यह अपने-आप अनुमति नहीं देती।'
                      : 'Any role displayed by the interface is presentation only; it does not grant authorization by itself.'}
                  </p>
                </div>
              </section>
            </div>

            <section className="mt-5 rounded-[1.5rem] border border-border bg-card p-5 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-primary">
                  <LockKeyhole aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    {isHindi ? 'सर्वर-सत्यापित अनुमति' : 'Server-enforced permissions'}
                  </p>
                  <h2 className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em]">
                    {isHindi ? 'भूमिका बदलाव सुरक्षित रूप से करें' : 'Role changes require a server-side path'}
                  </h2>
                  <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
                    {isHindi
                      ? 'इस प्रदर्शन में कोई भूमिका बदलाव सबमिट नहीं किया जाता। ऐप के सर्वर-साइड अनुमति नियमों के माध्यम से ही खातों को प्रबंधित किया जाना चाहिए, जिसमें अंतिम अधिकृत प्रशासक को हटाने या पदावनत करने से रोकना शामिल है।'
                      : 'No role change is submitted in this demonstration. Account management must go through the app’s server-side permission rules, including protection against removing or demoting the last authorized administrator.'}
                  </p>
                  <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
                    {isHindi
                      ? 'यदि आप साइट के मालिक हैं, तो Nova Site settings → Accounts में जाएँ। भूमिका असाइनमेंट वहीं प्रबंधित होते हैं; सामान्य साइट साइन-इन अपने-आप प्रशासक अधिकार नहीं देता।'
                      : 'If you own this site, open Nova Site settings → Accounts to manage role assignments. Signing in through the site does not automatically grant administrator authority.'}
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-5 rounded-[1.5rem] border border-[#BFD8CC] bg-[#DCEBE3]/55 p-5 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#BFD8CC] bg-card text-primary">
                  <ShieldCheck aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-heading text-xl font-semibold tracking-[-0.035em]">
                    {isHindi ? 'डेमो रिकॉर्ड अलग रहते हैं' : 'Demonstration records remain separate'}
                  </h2>
                  <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-foreground/80">
                    {isHindi
                      ? 'चिकित्सक कार्यक्षेत्र में दिखाए गए काल्पनिक केस स्मृति में रखे गए प्रदर्शन उदाहरण हैं। वे वास्तविक खातों, माताओं या निजी स्वास्थ्य रिकॉर्ड की सूची नहीं हैं।'
                      : 'Synthetic cases shown in the clinician workspace are in-memory demonstration examples. They are not a directory of real accounts, mothers, or private health records.'}
                  </p>
                  <Link
                    to="/clinician"
                    className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {isHindi ? 'चिकित्सक कार्यक्षेत्र पर लौटें' : 'Return to clinician workspace'}
                    <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </section>

            <p className="mt-6 flex items-start gap-2 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {isHindi
                ? 'यह इंटरफ़ेस भूमिका अधिकार लागू करने का विकल्प नहीं है। डेटा और खाते की पहुँच सर्वर पर लागू नियमों से नियंत्रित होती है।'
                : 'This interface is not an authorization boundary. Account and data access are governed by server-enforced rules.'}
            </p>
          </>
        )}
      </div>
    </section>
  )
}