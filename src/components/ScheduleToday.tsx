"use client";

import { isProgramLive, isProgramPast, nowInSaoPaulo, programsFor, WEEKDAYS } from "@/lib/site";
import { useClock } from "@/lib/useClock";

/** Programação do dia com o programa atual destacado (horário de Brasília). */
export function ScheduleToday({ compact = false }: { compact?: boolean }) {
  const clock = useClock();
  const now = clock ? nowInSaoPaulo(clock) : null;

  const day = now?.day ?? 1;
  const list = programsFor(day);

  return (
    <div>
      <p className="text-sm text-[var(--tinta-3)]">{now ? `Hoje, ${WEEKDAYS[day].toLowerCase()}` : "Programação diária"}, horário de Brasília</p>
      <ol className="mt-3 border-l-2 border-[var(--linha)]">
        {list.map((p) => {
          const live = now ? isProgramLive(p, now.minutes) : false;
          const past = now ? isProgramPast(p, now.minutes) : false;
          return (
            <li key={p.hora} className={`relative py-2 pl-5 ${past ? "opacity-75" : ""}`}>
              <span
                className={`absolute -left-[7px] top-[0.95rem] size-3 rounded-full border-2 border-white ${live ? "bg-[var(--vivo)]" : "bg-[var(--linha)]"}`}
              />
              <p className="flex items-baseline gap-3">
                <span className="headline w-12 shrink-0 text-lg font-bold tabular-nums text-[var(--acento)]">{p.hora}</span>
                <span className="font-semibold text-[var(--tinta)]">
                  {p.nome}
                  {live && <span className="ml-2 rounded bg-[var(--vivo)] px-1.5 py-0.5 text-[0.68rem] font-bold text-white">No ar</span>}
                </span>
              </p>
              {!compact && <p className="pl-15 text-sm text-[var(--tinta-2)]">{p.desc}</p>}
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-sm text-[var(--tinta-3)]">Nos demais horários, Conexão Musical com música católica 24 horas.</p>
    </div>
  );
}
