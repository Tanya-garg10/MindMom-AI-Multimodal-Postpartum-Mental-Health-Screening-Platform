import type { NovaUser } from './nova'

export type MindMomRole = 'clinician' | 'mother'
export type MindMomRoleLabel = MindMomRole | 'admin' | 'unknown'

export interface RolePresentation {
  role: MindMomRoleLabel
  isSignedIn: boolean
  showMotherWorkspace: boolean
  showClinicianWorkspace: boolean
  showClinicianAccessManagement: boolean
  label: string
}

const roleLabels: Record<MindMomRoleLabel, string> = {
  clinician: 'Clinician',
  mother: 'Mother',
  admin: 'Administrator',
  unknown: 'Account',
}

function normalizedRole(user: NovaUser | null | undefined): MindMomRoleLabel {
  const role = user?.role?.trim().toLowerCase()
  if (role === 'clinician' || role === 'mother' || role === 'admin') return role
  return 'unknown'
}

export function isClinicianRole(user: NovaUser | null | undefined): boolean {
  const role = normalizedRole(user)
  return role === 'clinician' || role === 'admin'
}

export function getRolePresentation(
  user: NovaUser | null | undefined,
): RolePresentation {
  const role = normalizedRole(user)
  const isSignedIn = Boolean(user)
  const isClinician = role === 'clinician' || role === 'admin'

  return {
    role,
    isSignedIn,
    showMotherWorkspace: isSignedIn && role === 'mother',
    showClinicianWorkspace: isSignedIn && isClinician,
    showClinicianAccessManagement: isSignedIn && role === 'admin',
    label: roleLabels[role],
  }
}

export function canShowClinicianWorkspace(
  user: NovaUser | null | undefined,
): boolean {
  return getRolePresentation(user).showClinicianWorkspace
}

export function canShowClinicianAccessManagement(
  user: NovaUser | null | undefined,
): boolean {
  return getRolePresentation(user).showClinicianAccessManagement
}

export function getRoleLabel(user: NovaUser | null | undefined): string {
  return getRolePresentation(user).label
}