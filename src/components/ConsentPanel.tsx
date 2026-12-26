import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, Check, Download, LockKeyhole, RotateCw, Shield, Trash2 } from 'lucide-react'
import { useUser } from '../lib/nova'
import {
  acceptConsent,
  getConsentRecords,
  prepareMyDataExport,
  requestMyDataDeletion,
  withdrawConsent,
} from '../lib/mindmom-data'
import type { ConsentPurpose, ConsentRecord } from '../lib/mindmom-data'
import { getCopy } from '../lib/mindmom-i18n'
import type { Language } from '../lib/mindmom-i18n'
import { Button } from '../components/ui/button'
import { Checkbox } from '../components/ui/checkbox'
import { Label } from '../components/ui/label'
import { cn } from '../lib/utils'

interface ConsentPanelProps {
  language?: Language
  className?: string
  onConsentChange?: (active: boolean) => void
}

const purposeOrder: ConsentPurpose[] = ['checkins', 'screening', 'companion']

export default function ConsentPanel({
  language = 'en',
  className,
  onConsentChange,
}: ConsentPanelProps) {
  const copy = getCopy(language)
  const { user, loading: userLoading } = useUser()
  const [purposes, setPurposes] = useState<ConsentPurpose[]>([])
  const [activeRecord, setActiveRecord] = useState<ConsentRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<'accept' | 'withdraw' | 'export' | 'delete' | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadConsent = useCallback(async () => {
    if (!user) {
      setActiveRecord(null)
      setPurposes([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      const records = await getConsentRecords()
      // The first record is newest-first; a withdrawal supersedes any older acceptance.
      const current = records[0]
      const active = current?.data.acceptedAt && !current.data.withdrawnAt ? current : null
      setActiveRecord(active?.data ?? null)
      setPurposes(active?.data.purposes ?? [])
    } catch {
      setError(copy.loadingError)
    } finally {
      setLoading(false)
    }
  }, [user, copy.loadingError])

  useEffect(() => {
    if (!userLoading) void loadConsent()
  }, [loadConsent, userLoading])

  const purposeLabel: Record<ConsentPurpose, string> = {
    checkins: copy.consentPurposeCheckins,
    screening: copy.consentPurposeScreening,
    companion: copy.consentPurposeCompanion,
  }

  function togglePurpose(purpose: ConsentPurpose, checked: boolean) {
    setPurposes((current) => {
      const next = checked
        ? Array.from(new Set([...current, purpose]))
        : current.filter((item) => item !== purpose)
      return purposeOrder.filter((item) => next.includes(item))
    })
    setMessage('')
    setError('')
  }

  async function handleAccept() {
    if (!user) return
    setBusy('accept')
    setError('')
    setMessage('')
    try {
      const record = await acceptConsent({ userId: user.id, purposes })
      setActiveRecord(record.data)
      onConsentChange?.(true)
      setMessage(copy.saved)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : copy.unexpectedError)
    } finally {
      setBusy(null)
    }
  }

  async function handleWithdraw() {
    setBusy('withdraw')
    setError('')
    setMessage('')
    try {
      await withdrawConsent()
      setActiveRecord(null)
      onConsentChange?.(false)
      setMessage(copy.consentWithdrawn)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : copy.unexpectedError)
    } finally {
      setBusy(null)
    }
  }

  async function handleExport() {
    setBusy('export')
    setError('')
    setMessage('')
    try {
      const records = await prepareMyDataExport()
      const blob = new Blob([JSON.stringify(records, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'mindmom-personal-data.json'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
      setMessage(copy.exportReady)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : copy.unexpectedError)
    } finally {
      setBusy(null)
    }
  }

  async function handleDeletionRequest() {
    setBusy('delete')
    setError('')
    setMessage('')
    try {
      await requestMyDataDeletion()
      setMessage(copy.deletionRequested)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : copy.unexpectedError)
    } finally {
      setBusy(null)
    }
  }

  const panelTitle = language === 'hi' ? 'आपकी जानकारी, आपकी पसंद' : copy.consentTitle

  return (
    <section
      aria-labelledby="consent-panel-title"
      className={cn(
        'rounded-[1.5rem] border border-border bg-card p-5 shadow-[0_12px_36px_rgba(36,51,49,0.06)] sm:p-7',
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEBE3] text-[#164E4A]">
          <LockKeyhole aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {language === 'hi' ? 'गोपनीयता और सहमति' : 'Privacy and consent'}
          </p>
          <h2 id="consent-panel-title" className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground">
            {panelTitle}
          </h2>
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
            {copy.consentIntro}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-background/70 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Shield aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <p className="text-sm leading-relaxed text-foreground">
            {copy.privacyBody}
          </p>
        </div>
      </div>

      {userLoading || loading ? (
        <div aria-live="polite" className="mt-6 flex items-center gap-3 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
          <RotateCw aria-hidden="true" className="h-4 w-4 animate-spin" />
          {copy.loading}
        </div>
      ) : !user ? (
        <p className="mt-6 rounded-2xl border border-border bg-muted/40 p-4 text-sm leading-relaxed text-muted-foreground">
          {language === 'hi'
            ? 'अपनी सहमति और व्यक्तिगत डेटा विकल्प प्रबंधित करने के लिए पहले साइन इन करें।'
            : 'Sign in to manage consent and your personal data choices.'}
        </p>
      ) : (
        <>
          <fieldset className="mt-6 space-y-4">
            <legend className="mb-4 font-heading text-lg font-semibold text-foreground">
              {language === 'hi' ? 'आप क्या सहेजना चाहती हैं?' : 'Choose what you allow this demonstration to save'}
            </legend>
            {purposeOrder.map((purpose) => {
              const id = `consent-${purpose}`
              return (
                <div key={purpose} className="flex items-start gap-3">
                  <Checkbox
                    id={id}
                    checked={purposes.includes(purpose)}
                    onCheckedChange={(checked) => togglePurpose(purpose, checked === true)}
                    className="mt-0.5 h-5 w-5 rounded-md border-border data-[state=checked]:border-primary data-[state=checked]:bg-primary"
                  />
                  <Label htmlFor={id} className="cursor-pointer text-sm font-normal leading-relaxed text-foreground">
                    {purposeLabel[purpose]}
                  </Label>
                </div>
              )
            })}
          </fieldset>

          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            {language === 'hi'
              ? 'आपकी पसंद के उद्देश्य ही चुने जाते हैं। सहमति वापस लेने से आगे की बचत रुकती है; पहले से सहेजे गए रिकॉर्ड अपने-आप नहीं मिटते।'
              : 'Only the purposes you select are included. Withdrawing consent stops future saving; it does not automatically erase records already saved.'}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={handleAccept}
              disabled={busy !== null || purposes.length === 0}
              className="min-h-11 rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90"
            >
              {busy === 'accept' ? copy.saving : activeRecord ? (language === 'hi' ? 'सहमति अपडेट करें' : 'Update consent') : (language === 'hi' ? 'सहमति स्वीकार करें' : 'Accept selected consent')}
            </Button>
            {activeRecord && (
              <Button
                type="button"
                variant="outline"
                onClick={handleWithdraw}
                disabled={busy !== null}
                className="min-h-11 rounded-full border-border bg-card px-5 text-foreground hover:bg-muted"
              >
                {busy === 'withdraw' ? copy.saving : copy.withdrawConsent}
              </Button>
            )}
          </div>

          <div className="mt-7 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleExport}
              disabled={busy !== null}
              className="min-h-11 justify-start rounded-xl border-border bg-card px-4 text-foreground hover:bg-muted"
            >
              <Download aria-hidden="true" className="mr-2 h-4 w-4 text-primary" />
              {busy === 'export' ? copy.saving : copy.requestExport}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleDeletionRequest}
              disabled={busy !== null}
              className="min-h-11 justify-start rounded-xl border-[#D8C1B5] bg-[#F3D9CC]/35 px-4 text-foreground hover:bg-[#F3D9CC]/60"
            >
              <Trash2 aria-hidden="true" className="mr-2 h-4 w-4 text-primary" />
              {busy === 'delete' ? copy.saving : copy.requestDeletion}
            </Button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            {language === 'hi'
              ? 'निर्यात आपके उपलब्ध रिकॉर्ड की JSON फ़ाइल डाउनलोड करता है। हटाने का विकल्प अनुरोध दर्ज करता है; यह तत्काल डेटा मिटाने की कार्रवाई नहीं है।'
              : 'Export downloads your available records as a JSON file. The deletion control records a request; it does not immediately erase data.'}
          </p>
        </>
      )}

      {(error || message) && (
        <div
          role={error ? 'alert' : 'status'}
          aria-live="polite"
          className={cn(
            'mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed',
            error
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-[#BFD8CC] bg-[#DCEBE3]/60 text-[#164E4A]',
          )}
        >
          {error ? (
            <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{error || message}</span>
        </div>
      )}

      {error && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => void loadConsent()}
          disabled={busy !== null}
          className="mt-3 rounded-full px-3 text-primary hover:bg-muted"
        >
          <RotateCw aria-hidden="true" className="mr-2 h-4 w-4" />
          {copy.retry}
        </Button>
      )}
    </section>
  )
}