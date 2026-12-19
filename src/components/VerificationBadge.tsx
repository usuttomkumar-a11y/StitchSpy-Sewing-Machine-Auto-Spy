import { AlertCircle, BadgeCheck } from 'lucide-react';
import { Language } from '../types/stitchspy';

export type VerificationStatus = 'needs_manual_check' | 'verified';

interface VerificationBadgeProps {
  status?: VerificationStatus;
  language: Language;
}

export function VerificationBadge({
  status = 'needs_manual_check',
  language,
}: VerificationBadgeProps) {
  const isVerified = status === 'verified';

  return (
    <span
      data-testid="verification-badge"
      data-status={status}
      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
        isVerified
          ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300'
          : 'border-amber-500/40 bg-amber-500/12 text-amber-200'
      }`}
    >
      {isVerified ? (
        <BadgeCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>
        {isVerified
          ? language === 'bn'
            ? 'যাচাইকৃত'
            : 'Verified'
          : language === 'bn'
          ? 'ম্যানুয়াল যাচাই প্রয়োজন'
          : 'Needs Check'}
      </span>
    </span>
  );
}
