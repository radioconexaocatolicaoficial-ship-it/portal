"use client";

import { useClock } from "@/lib/useClock";

/** Contagem regressiva em dias e horas até o evento (calculada no navegador). */
export function Countdown({ target, className = "mt-4" }: { target: string; className?: string }) {
  const clock = useClock();
  if (!clock) return <div className={`h-[52px] ${className}`} aria-hidden="true" />;
  const diff = new Date(target).getTime() - clock.getTime();
  if (diff <= 0) return <p className={`font-bold ${className}`}>O encontro já começou. Acompanhe a cobertura no portal.</p>;
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  return (
    <p className={`flex items-baseline gap-2 ${className}`} aria-live="off">
      <span className="text-sm text-white/75">Faltam</span>
      <span className="headline text-4xl font-extrabold tabular-nums text-[var(--ouro)]">{days}</span>
      <span className="font-bold">dias</span>
      <span className="headline text-2xl font-extrabold tabular-nums text-[var(--ouro)]">{hours}</span>
      <span className="font-bold">horas</span>
    </p>
  );
}
