import { UserRound } from 'lucide-react';
export function RecipientAvatar() {
  return (
    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-action/10 text-brand-action">
      <UserRound className="size-5" />
    </div>
  );
}

export function MarketBadge({ market }: { market: string }) {
  return (
    <span className="rounded-full bg-brand-action/10 px-2 py-0.5 text-[11px] font-semibold text-brand-action">
      {market}
    </span>
  );
}

export function formatPhone(phone: string): string {
  return phone.startsWith('+') ? phone : `+${phone}`;
}
