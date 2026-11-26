"use client";

import { useEffect, useState } from "react";
import { Janela } from "@/components/InfoModais";
import type { Leitura } from "./dados";

type Resumo = { titulo: string; resumo: string; imagem: string | null; url: string };
type DoDia = { principal: Resumo | null; outros: Resumo[] };
type Historia = { ok: true; titulo: string; secoes: { titulo: string; texto: string }[]; url: string } | { ok: false };

/**
 * Nome do santo (ou de Nossa Senhora) celebrado no dia, tirado da celebração da liturgia:
 * "Santo André Dung-Lac, presbítero, e companheiros mártires, Memória" -> "Santo André Dung-Lac".
 */
export function santoDaCelebracao(celebracao: string | null | undefined): string | null {
  if (!celebracao) return null;
  const m = celebracao.match(/\b(S[ãa]o|Sant[oa]s?|Beat[oa]s?|Nossa Senhora|Bem-aventurada Virgem Maria)\b[^,]*/);
  return m ? m[0].trim() : null;
}

/** Busca com resultado guardado (a mesma chave não é pedida duas vezes). */
const guardados = new Map<string, Promise<unknown>>();
function buscar<T>(url: string, falha: T): Promise<T> {
  let p = guardados.get(url) as Promise<T> | undefined;
  if (!p) {
    p = fetch(url)
      .then((r) => r.json() as Promise<T>)
      .catch(() => falha);
    guardados.set(url, p);
  }
  return p;
}

function useBusca<T>(url: string | null, falha: T) {
  const [estado, setEstado] = useState<{ url: string; valor: T } | null>(null);
  useEffect(() => {
    if (!url) return;
    let vivo = true;
    buscar(url, falha).then((valor) => vivo && setEstado({ url, valor }));
    return () => {
      vivo = false;
    };
    // `falha` é sempre um valor fixo de quem chama
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);
  return estado && estado.url === url ? estado.valor : null;
}

const CREDITO = "Texto da Wikipédia em português, licença CC BY-SA 4.0.";

/** Janela com a história completa do santo, em seções, sem sair do portal. */
function JanelaSanto({ santo, onFechar }: { santo: Resumo | null; onFechar: () => void }) {
  const h = useBusca<Historia>(santo ? `/api/santo?titulo=${encodeURIComponent(santo.titulo)}` : null, { ok: false });
  return (
    <Janela aberta={Boolean(santo)} onFechar={onFechar} titulo={santo?.titulo ?? "Santo do dia"} subtitulo="História do santo" className="el-janela">
      {santo && (
        <article className="el-historia">
          {santo.imagem && <img className="el-historia-foto" src={santo.imagem} alt={`Imagem de ${santo.titulo}`} />}
          {!h ? (
            <p className="el-card-texto">Carregando a história…</p>
          ) : h.ok ? (
            h.secoes.map((s, k) => (
              <section key={k}>
                {s.titulo && <h3>{s.titulo}</h3>}
                {s.texto.split(/\n+/).map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </section>
            ))
          ) : (
            <p>{santo.resumo}</p>
          )}
          <p className="el-card-fonte">
            {CREDITO} Artigo: “{santo.titulo}” ({santo.url}).
          </p>
        </article>
      )}
    </Janela>
  );
}

/** Santo do dia: o da liturgia (ou o mais lembrado no dia), resumo no card e a história completa numa janela. */
export function SantoDoDia({ iso, celebracao }: { iso: string | null; celebracao: string | null | undefined }) {
  const nome = santoDaCelebracao(celebracao);
  const url = iso ? `/api/santo?dia=${iso.slice(5)}${nome ? `&nome=${encodeURIComponent(nome)}` : ""}` : null;
  const dados = useBusca<DoDia>(url, { principal: null, outros: [] });
  const [aberto, setAberto] = useState<Resumo | null>(null);
  const p = dados?.principal ?? null;

  return (
    <article className="el-card-lado">
      <p className="el-card-rotulo">Santo do dia</p>
      {!dados ? (
        <p className="el-card-texto">Carregando…</p>
      ) : p ? (
        <>
          <div className="el-santo">
            {p.imagem && <img src={p.imagem} alt="" loading="lazy" />}
            <h3>{nome ?? p.titulo}</h3>
          </div>
          <p className="el-card-texto el-card-resumo">{p.resumo}</p>
          <button type="button" className="el-card-link" onClick={() => setAberto(p)}>
            Ler a história completa
          </button>
          {dados.outros.length > 0 && (
            <div className="el-outros">
              <p>Também lembrados hoje</p>
              <div>
                {dados.outros.slice(0, 6).map((o) => (
                  <button key={o.titulo} type="button" onClick={() => setAberto(o)}>
                    {o.titulo}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="el-card-fonte">{CREDITO}</p>
        </>
      ) : (
        <p className="el-card-texto">{nome ?? "Não encontramos o santo deste dia agora. Tente de novo em instantes."}</p>
      )}
      <JanelaSanto santo={aberto} onFechar={() => setAberto(null)} />
    </article>
  );
}

type Homilia = { ok: true; id: string; titulo: string } | { ok: false };

/** Homilia do dia: o vídeo da homilia da missa da Canção Nova (player do YouTube) e o Evangelho, numa janela. */
export function HomiliaDoDia({ iso, evangelho }: { iso: string | null; evangelho: Leitura | null | undefined }) {
  const [aberta, setAberta] = useState(false);
  const h = useBusca<Homilia>(iso ? `/api/homilia?data=${iso}` : null, { ok: false });
  const temVideo = Boolean(h && h.ok);

  return (
    <article className="el-card-lado el-card-homilia">
      <p className="el-card-rotulo">Homilia do dia</p>
      <h3>Reflexão sobre o Evangelho</h3>
      <p className="el-card-texto">
        {!h ? "Procurando a homilia deste dia…" : temVideo ? "A homilia da Santa Missa da Canção Nova, com o Evangelho do dia." : "A homilia em vídeo deste dia não está disponível. Leia e reze o Evangelho do dia."}
      </p>
      <button
        type="button"
        className="btn btn-gold el-card-botao"
        onClick={() => {
          // A rádio para, para o som do vídeo não se misturar com ela.
          if (temVideo) document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => m.pause());
          setAberta(true);
        }}
      >
        {temVideo ? "Assistir à homilia" : "Ler o Evangelho do dia"}
      </button>

      <Janela aberta={aberta} onFechar={() => setAberta(false)} titulo="Homilia do dia" subtitulo={h && h.ok ? h.titulo : "Evangelho do dia"} className="el-janela">
        {h && h.ok && (
          <div className="el-homilia-video">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${h.id}?autoplay=1`}
              title={h.titulo}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
        {evangelho && (
          <section className="el-historia">
            <h3>Evangelho · {evangelho.referencia}</h3>
            {evangelho.titulo && <p className="el-anuncio">{evangelho.titulo}</p>}
            <p>{evangelho.texto}</p>
          </section>
        )}
        {h && h.ok && <p className="el-card-fonte">Vídeo: Canção Nova, pelo YouTube.</p>}
      </Janela>
    </article>
  );
}
