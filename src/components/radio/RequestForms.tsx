"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";

const ASSUNTOS = ["Dúvida geral", "Pedido de oração", "Sugestão de programação", "Parceria / patrocínio", "Loja católica", "Outro"];

type Tab = "musica" | "oracao" | "contato";

/** Pedidos de música, intenções de oração e contato: tudo sai pronto para o WhatsApp da rádio. */
export function RequestForms({ stationName, initial = "musica" }: { stationName: string; initial?: Tab }) {
  const [tab, setTab] = useState<Tab>(initial);
  const [f, setF] = useState({ nome: "", cidade: "", musica: "", artista: "", intencao: "", assunto: ASSUNTOS[0], mensagem: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const quem = [f.nome && `Nome: ${f.nome}`, f.cidade && `Cidade: ${f.cidade}`].filter(Boolean).join("\n");
  const text =
    tab === "musica"
      ? [`Pedido de música para a ${stationName}`, `Música: ${f.musica || "(a escolher)"}`, f.artista && `Artista: ${f.artista}`, f.mensagem && `Recado: ${f.mensagem}`, quem]
      : tab === "oracao"
        ? [`Intenção de oração para a ${stationName}`, f.intencao || "(minha intenção)", quem]
        : [`Contato com a ${stationName}`, `Assunto: ${f.assunto}`, f.mensagem, quem];
  const href = `${SITE.whatsapp}?text=${encodeURIComponent(text.filter(Boolean).join("\n\n"))}`;
  const ready = tab === "musica" ? f.musica.trim() : tab === "oracao" ? f.intencao.trim() : f.mensagem.trim();

  const field = "mt-1 w-full rounded-lg border border-[var(--linha)] bg-[var(--papel)] px-3 py-2.5 text-[var(--tinta)] outline-none focus:border-[var(--manto)]";

  return (
    <div className="rounded-2xl border border-[var(--linha)] p-5 md:p-6">
      <div role="tablist" aria-label="Tipo de pedido" className="flex flex-wrap gap-2">
        {(
          [
            ["musica", "Pedir música"],
            ["oracao", "Intenção de oração"],
            ["contato", "Falar com a rádio"],
          ] as [Tab, string][]
        ).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className="chip aria-selected:border-[var(--manto)] aria-selected:bg-[var(--manto)] aria-selected:text-white">
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {tab === "musica" && (
          <>
            <label className="text-sm font-semibold">Música<input value={f.musica} onChange={set("musica")} className={field} placeholder="Ex.: Noites traiçoeiras" /></label>
            <label className="text-sm font-semibold">Artista<input value={f.artista} onChange={set("artista")} className={field} placeholder="Ex.: Padre Marcelo Rossi" /></label>
            <label className="text-sm font-semibold sm:col-span-2">Recado (opcional)<textarea value={f.mensagem} onChange={set("mensagem")} rows={2} className={field} placeholder="Ofereço para…" /></label>
          </>
        )}
        {tab === "oracao" && (
          <label className="text-sm font-semibold sm:col-span-2">Sua intenção<textarea value={f.intencao} onChange={set("intencao")} rows={3} className={field} placeholder="Pela saúde da minha mãe, pelo emprego do meu filho…" /></label>
        )}
        {tab === "contato" && (
          <>
            <label className="text-sm font-semibold sm:col-span-2">
              Assunto
              <select value={f.assunto} onChange={set("assunto")} className={field}>
                {ASSUNTOS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold sm:col-span-2">Mensagem<textarea value={f.mensagem} onChange={set("mensagem")} rows={3} className={field} /></label>
          </>
        )}
        <label className="text-sm font-semibold">Seu nome<input value={f.nome} onChange={set("nome")} className={field} autoComplete="name" /></label>
        <label className="text-sm font-semibold">Cidade<input value={f.cidade} onChange={set("cidade")} className={field} autoComplete="address-level2" /></label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <a
          href={ready ? href : undefined}
          aria-disabled={!ready}
          target="_blank"
          rel="noopener"
          className={`rounded-full px-5 py-3 font-bold ${ready ? "bg-[#25d366] text-[#062b16]" : "cursor-not-allowed bg-[var(--nevoa)] text-[var(--tinta-3)]"}`}
        >
          Enviar pelo WhatsApp
        </a>
        <p className="text-sm text-[var(--tinta-3)]">
          {ready ? "A mensagem abre pronta no WhatsApp da rádio." : tab === "musica" ? "Escreva o nome da música para enviar." : tab === "oracao" ? "Escreva sua intenção para enviar." : "Escreva sua mensagem para enviar."}
        </p>
      </div>
    </div>
  );
}
