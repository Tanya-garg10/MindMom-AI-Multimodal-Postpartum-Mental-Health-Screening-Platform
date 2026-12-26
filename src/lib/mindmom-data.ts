import { db } from './nova'
import type { NovaRecord } from './nova'
import type { Language } from './mindmom-i18n'
import type { SyntheticPrompt } from './mindmom-demo'

export type ConsentPurpose = 'checkins' | 'screening' | 'companion'

export interface ConsentRecord {
  userId: string
  consentVersion: string
  acceptedAt: string
  withdrawnAt: string | null
  purposes: ConsentPurpose[]
}

export interface MotherProfile {
  userId: string
  preferredName: string
  language: Language
  createdAt: string
}

export interface WellbeingCheckin {
  userId: string
  moodReflection: string
  sleepReflection: string
  note: string
  createdAt: string
}

export interface ScreeningSession {
  userId: string
  sessionType: 'synthetic_reflection'
  language: Language
  completedAt: string
  simulationLabel: 'Synthetic demonstration; not EPDS; not clinically validated'
}

export interface ScreeningResponse {
  sessionId: string
  promptId: string
  response: string
  createdAt: string
}

export interface JournalEntry {
  userId: string
  language: Language
  text: string
  consentToHistory: boolean
  createdAt: string
}

export interface CaseReview {
  caseId: string
  clinicianId: string
  reviewStatus: 'pending' | 'reviewed'
  followUpStatus: 'not_requested' | 'requested'
  note: string
  updatedAt: string
}

export interface ReferralRecord {
  caseId: string
  clinicianId: string
  referralStatus: string
  note: string
  createdAt: string
}

export interface AuditLog {
  actorId: string
  action: string
  recordType: string
  recordId: string
  createdAt: string
}

export interface ScreeningSummary {
  simulationLabel: 'Synthetic demonstration; not EPDS; not clinically validated'
  availableInputs: string[]
  missingInputs: string[]
  observedPatterns: string[]
  uncertainty: string
  responses: Array<{
    promptId: string
    prompt: string
    response: string
  }>
}

const CONSENT_VERSION = 'mindmom-consent-v1'
const PERSONAL_COLLECTIONS = [
  'motherProfiles',
  'consentRecords',
  'wellbeingCheckins',
  'screeningSessions',
  'screeningResponses',
  'journalEntries',
] as const

type ListResult<T> = {
  rows: NovaRecord<T>[]
  total: number
}

function unwrapRows<T>(value: unknown): ListResult<T> {
  const result = value as {
    rows?: NovaRecord<T>[]
    records?: NovaRecord<T>[]
    total?: number
  } | null
  const rows = Array.isArray(result?.rows)
    ? result.rows
    : Array.isArray(result?.records)
      ? result.records
      : []
  return {
    rows,
    total: typeof result?.total === 'number' ? result.total : rows.length,
  }
}

async function listMine<T>(collection: string, limit = 100): Promise<ListResult<T>> {
  const result = await db.list<T>(collection, {
    mine: true,
    limit,
    order: 'desc',
  })
  return unwrapRows<T>(result)
}

function activeConsent(record: ConsentRecord | undefined): boolean {
  return Boolean(record?.acceptedAt && !record.withdrawnAt)
}

async function latestConsent(): Promise<NovaRecord<ConsentRecord> | null> {
  const result = await listMine<ConsentRecord>('consentRecords', 100)
  // Rows are requested newest-first. A withdrawn newer record must supersede
  // an older accepted record rather than silently reactivating that consent.
  return result.rows[0] ?? null
}

export async function getMyProfile(): Promise<NovaRecord<MotherProfile> | null> {
  const result = await listMine<MotherProfile>('motherProfiles')
  return result.rows[0] ?? null
}

export async function saveMyProfile(input: {
  userId: string
  preferredName: string
  language: Language
}): Promise<NovaRecord<MotherProfile>> {
  const preferredName = input.preferredName.trim()
  if (!input.userId.trim()) throw new Error('An authenticated account is required.')
  if (!preferredName) throw new Error('Enter a preferred name.')
  const existing = await getMyProfile()
  const data: MotherProfile = {
    userId: input.userId,
    preferredName,
    language: input.language,
    createdAt: existing?.data.createdAt ?? new Date().toISOString(),
  }
  if (existing) {
    return db.update<MotherProfile>('motherProfiles', existing.id, data)
  }
  return db.create<MotherProfile>('motherProfiles', data)
}

export async function getConsentRecords(): Promise<NovaRecord<ConsentRecord>[]> {
  return (await listMine<ConsentRecord>('consentRecords')).rows
}

export async function hasActiveConsent(purpose?: ConsentPurpose): Promise<boolean> {
  const record = await latestConsent()
  if (!record || !activeConsent(record.data)) return false
  if (!purpose) return true
  return record.data.purposes.includes(purpose)
}

export async function acceptConsent(input: {
  userId: string
  purposes: ConsentPurpose[]
}): Promise<NovaRecord<ConsentRecord>> {
  if (!input.userId.trim()) throw new Error('An authenticated account is required.')
  const purposes = Array.from(new Set(input.purposes))
  if (purposes.length === 0) throw new Error('Select at least one consent purpose.')
  const record: ConsentRecord = {
    userId: input.userId,
    consentVersion: CONSENT_VERSION,
    acceptedAt: new Date().toISOString(),
    withdrawnAt: null,
    purposes,
  }
  return db.create<ConsentRecord>('consentRecords', record)
}

export async function withdrawConsent(): Promise<NovaRecord<ConsentRecord>> {
  const record = await latestConsent()
  if (!record) throw new Error('No active consent record was found.')
  return db.update<ConsentRecord>('consentRecords', record.id, {
    withdrawnAt: new Date().toISOString(),
  })
}

export async function getCheckins(limit = 100): Promise<ListResult<WellbeingCheckin>> {
  return listMine<WellbeingCheckin>('wellbeingCheckins', limit)
}

export async function saveCheckin(input: {
  userId: string
  moodReflection: string
  sleepReflection: string
  note?: string
}): Promise<NovaRecord<WellbeingCheckin>> {
  if (!(await hasActiveConsent('checkins'))) {
    throw new Error('Active consent for wellbeing check-ins is required before saving.')
  }
  if (!input.userId.trim()) throw new Error('An authenticated account is required.')
  const moodReflection = input.moodReflection.trim()
  const sleepReflection = input.sleepReflection.trim()
  if (!moodReflection) throw new Error('Add a mood reflection.')
  if (!sleepReflection) throw new Error('Add a rest reflection.')
  return db.create<WellbeingCheckin>('wellbeingCheckins', {
    userId: input.userId,
    moodReflection,
    sleepReflection,
    note: input.note?.trim() ?? '',
    createdAt: new Date().toISOString(),
  })
}

export async function getScreeningSessions(limit = 100): Promise<ListResult<ScreeningSession>> {
  return listMine<ScreeningSession>('screeningSessions', limit)
}

export async function getScreeningResponses(limit = 300): Promise<ListResult<ScreeningResponse>> {
  return listMine<ScreeningResponse>('screeningResponses', limit)
}

export async function saveSyntheticScreening(input: {
  userId: string
  language: Language
  responses: Array<{ promptId: string; response: string }>
  prompts: SyntheticPrompt[]
}): Promise<{
  session: NovaRecord<ScreeningSession>
  responses: NovaRecord<ScreeningResponse>[]
  summary: ScreeningSummary
}> {
  if (!(await hasActiveConsent('screening'))) {
    throw new Error('Active consent for synthetic reflections is required before saving.')
  }
  if (!input.userId.trim()) throw new Error('An authenticated account is required.')
  if (input.responses.length === 0) throw new Error('Complete or skip at least one prompt before submitting.')

  const completedAt = new Date().toISOString()
  const session = await db.create<ScreeningSession>('screeningSessions', {
    userId: input.userId,
    sessionType: 'synthetic_reflection',
    language: input.language,
    completedAt,
    simulationLabel: 'Synthetic demonstration; not EPDS; not clinically validated',
  })

  const promptMap = new Map(input.prompts.map((prompt) => [prompt.id, prompt]))
  const savedResponses: NovaRecord<ScreeningResponse>[] = []
  for (const item of input.responses) {
    if (!item.promptId.trim()) continue
    const response = item.response.trim() || 'Skipped; no response submitted'
    const saved = await db.create<ScreeningResponse>('screeningResponses', {
      sessionId: session.id,
      promptId: item.promptId,
      response,
      createdAt: completedAt,
    })
    savedResponses.push(saved)
  }

  const responses = input.responses.map((item) => {
    const prompt = promptMap.get(item.promptId)
    const promptText = prompt?.text[input.language] ?? prompt?.text.en ?? 'Prompt not available'
    return {
      promptId: item.promptId,
      prompt: promptText,
      response: item.response.trim() || 'Skipped; no response submitted',
    }
  })
  const answeredCount = input.responses.filter((item) => item.response.trim()).length
  const skippedCount = input.responses.length - answeredCount
  const observedPatterns = [
    `${answeredCount} prompt${answeredCount === 1 ? '' : 's'} received a response.`,
    ...(skippedCount > 0 ? [`${skippedCount} prompt${skippedCount === 1 ? '' : 's'} were skipped or left unanswered.`] : []),
  ]

  return {
    session,
    responses: savedResponses,
    summary: {
      simulationLabel: 'Synthetic demonstration; not EPDS; not clinically validated',
      availableInputs: ['Mother-submitted demonstration reflections'],
      missingInputs: ['Clinical history', 'Voice', 'Wearable information', 'Validated screening instrument'],
      observedPatterns,
      uncertainty: 'This summary reports only response availability. It does not calculate a clinical score, infer risk, or establish a diagnosis. Missing information remains unknown and requires appropriate professional interpretation.',
      responses,
    },
  }
}

export async function saveCompanionTurn(input: {
  userId: string
  language: Language
  text: string
}): Promise<NovaRecord<JournalEntry> | null> {
  if (!(await hasActiveConsent('companion'))) {
    throw new Error('Active consent for companion history is required before saving.')
  }
  const text = input.text.trim()
  if (!text) return null
  return db.create<JournalEntry>('journalEntries', {
    userId: input.userId,
    language: input.language,
    text,
    consentToHistory: true,
    createdAt: new Date().toISOString(),
  })
}

export async function getCompanionHistory(limit = 100): Promise<ListResult<JournalEntry>> {
  return listMine<JournalEntry>('journalEntries', limit)
}

export async function clearCompanionHistory(): Promise<number> {
  const result = await listMine<JournalEntry>('journalEntries', 500)
  let removed = 0
  for (const row of result.rows) {
    await db.remove('journalEntries', row.id)
    removed += 1
  }
  return removed
}

export async function getMyActivity(): Promise<{
  checkins: NovaRecord<WellbeingCheckin>[]
  sessions: NovaRecord<ScreeningSession>[]
  responses: NovaRecord<ScreeningResponse>[]
}> {
  const [checkins, sessions, responses] = await Promise.all([
    listMine<WellbeingCheckin>('wellbeingCheckins', 100),
    listMine<ScreeningSession>('screeningSessions', 100),
    listMine<ScreeningResponse>('screeningResponses', 300),
  ])
  return {
    checkins: checkins.rows,
    sessions: sessions.rows,
    responses: responses.rows,
  }
}

export async function prepareMyDataExport(): Promise<Record<string, unknown[]>> {
  const collections: Record<string, unknown[]> = {}
  for (const collection of PERSONAL_COLLECTIONS) {
    const result = await listMine<unknown>(collection, 500)
    collections[collection] = result.rows.map((row) => ({
      id: row.id,
      data: row.data,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }))
  }
  return collections
}

export async function requestMyDataDeletion(): Promise<NovaRecord<AuditLog>> {
  const profile = await getMyProfile()
  const actorId = profile?.data.userId ?? 'authenticated-user'
  return db.create<AuditLog>('auditLogs', {
    actorId,
    action: 'personal_data_deletion_requested',
    recordType: 'personal_data',
    recordId: 'self',
    createdAt: new Date().toISOString(),
  })
}

export async function saveCaseReview(input: {
  caseId: string
  clinicianId: string
  reviewStatus: CaseReview['reviewStatus']
  followUpStatus: CaseReview['followUpStatus']
  note: string
}): Promise<NovaRecord<CaseReview>> {
  if (!input.caseId.trim()) throw new Error('A case identifier is required.')
  if (!input.clinicianId.trim()) throw new Error('An authenticated clinician account is required.')
  return db.create<CaseReview>('caseReviews', {
    caseId: input.caseId,
    clinicianId: input.clinicianId,
    reviewStatus: input.reviewStatus,
    followUpStatus: input.followUpStatus,
    note: input.note.trim(),
    updatedAt: new Date().toISOString(),
  })
}

export async function getMyCaseReviews(limit = 200): Promise<ListResult<CaseReview>> {
  return listMine<CaseReview>('caseReviews', limit)
}

export async function recordReferralStatus(input: {
  caseId: string
  clinicianId: string
  referralStatus: string
  note?: string
}): Promise<NovaRecord<ReferralRecord>> {
  if (!input.caseId.trim()) throw new Error('A case identifier is required.')
  if (!input.clinicianId.trim()) throw new Error('An authenticated clinician account is required.')
  const referralStatus = input.referralStatus.trim()
  if (!referralStatus) throw new Error('Enter a referral status.')
  return db.create<ReferralRecord>('referrals', {
    caseId: input.caseId,
    clinicianId: input.clinicianId,
    referralStatus,
    note: input.note?.trim() ?? '',
    createdAt: new Date().toISOString(),
  })
}