import type { ReactNode } from 'react'
import { cn } from '../lib/utils'

export interface BrandMarkProps {
  className?: string
  compact?: boolean
  tagline?: ReactNode
}

export default function BrandMark({
  className,
  compact = false,
  tagline,
}: BrandMarkProps) {
  return (
    <span
      className={cn(
        'inline-flex min-w-0 items-center gap-3 text-foreground',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[17px] bg-primary text-primary-foreground"
      >
        <svg
          className="h-8 w-8"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M8 24.5C12.1 24.5 12.1 15.5 16.2 15.5C20.3 15.5 20.3 24.5 24.4 24.5C28.5 24.5 28.5 15.5 32 15.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="8" cy="24.5" r="3" fill="#164E4A" stroke="#F3D9CC" strokeWidth="1.8" />
          <circle cx="16.2" cy="15.5" r="3" fill="#164E4A" stroke="#F3D9CC" strokeWidth="1.8" />
          <circle cx="24.4" cy="24.5" r="3" fill="#164E4A" stroke="#F3D9CC" strokeWidth="1.8" />
          <circle cx="32" cy="15.5" r="3" fill="#164E4A" stroke="#F3D9CC" strokeWidth="1.8" />
        </svg>
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="font-heading text-[1.35rem] font-semibold leading-none tracking-[-0.045em]">
          MindMom
        </span>
        {!compact && (
          <span className="mt-1.5 text-[0.68rem] font-semibold leading-tight tracking-[0.11em] text-muted-foreground">
            {tagline ?? 'Screens, Never Diagnoses.'}
          </span>
        )}
      </span>
    </span>
  )
}