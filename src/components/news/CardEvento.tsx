import Link from "next/link";
import type { EventoDiocese } from "@/lib/agenda-santos";
import { type Article, articleHref } from "@/lib/news";
import { ImagemCard } from "@/components/ImagemCard";

export type EventoCapa = { tipo: "agenda"; e: EventoDiocese } | { tipo: "noticia"; a: Article };

const hora = (h: string) => h.replace(/^0/, "").replace(":00", "h").replace(":", "h");
const fonteCurta = (s: string) => (/S[aã]o Miguel/.test(s) ? "Diocese de São Miguel Paulista" : /^RCC/.test(s) ? "RCC Brasil" : s);

/** Card de evento da capa: data em destaque (agenda da diocese) ou foto (notícia de evento). */
export function CardEvento({ ev }: { ev: EventoCapa }) {
  if (ev.tipo === "agenda") {
    const { e } = ev;
    const d = new Date(`${e.inicio}T12:00:00`);
    return (
      <a href={e.link} target="_blank" rel="noopener" className="ev-card">
        <span className="ev-data" aria-hidden="true">
          <strong>{d.getDate()}</strong>
          {d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}
        </span>
        <span className="ev-corpo">
          <span className="ev-fonte">Diocese de Santos</span>
          <span className="ev-titulo">{e.titulo}</span>
          <span className="ev-quando">
            {d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
            {e.hora && `, ${hora(e.hora)}`}
          </span>
        </span>
      </a>
    );
  }
  const { a } = ev;
  return (
    <Link href={articleHref(a)} className="ev-card cartao-modal">
      {a.image ? <ImagemCard src={a.image} className="ev-foto" /> : <span className="ev-data ev-data-vazia" aria-hidden="true">✝</span>}
      <span className="ev-corpo cm-texto">
        <span className="ev-fonte">{fonteCurta(a.source)}</span>
        <span className="ev-titulo">{a.title}</span>
        <span className="ev-quando">{new Date(a.date).toLocaleDateString("pt-BR", { day: "numeric", month: "long", timeZone: "America/Sao_Paulo" })}</span>
      </span>
    </Link>
  );
}
