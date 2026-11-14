"use client";

import { formatDate, timeAgo } from "@/lib/text";
import { useClock } from "@/lib/useClock";

/** Data fixa no HTML do servidor; no navegador vira "há X min" e se atualiza sozinha. */
export function TimeAgo({ iso, className }: { iso: string; className?: string }) {
  const clock = useClock();
  const label = clock
    ? timeAgo(iso, clock.getTime())
    : formatDate(iso, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <time dateTime={iso} className={className}>
      {label}
    </time>
  );
}
