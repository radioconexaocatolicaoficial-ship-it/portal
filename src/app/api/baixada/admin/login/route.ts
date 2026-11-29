import type { NextRequest } from "next/server";
import { COOKIE, conferirSenha, criarSessao, definirSenha, pastaDados, senhaDefinida, sessaoValida } from "@/lib/baixada-dados";

/** Situação do painel: logado? senha já criada? onde os dados ficam guardados? */
export async function GET(request: NextRequest) {
  const logado = await sessaoValida(request.cookies.get(COOKIE)?.value);
  return Response.json(
    { logado, senhaDefinida: senhaDefinida(), pasta: logado ? pastaDados() : "" },
    { headers: { "Cache-Control": "no-store" } },
  );
}

// Tentativas erradas por IP, para dificultar quem tenta adivinhar a senha.
const erros = new Map<string, { n: number; ate: number }>();

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  const e = erros.get(ip);
  if (e && e.n >= 5 && e.ate > Date.now()) return Response.json({ erro: "Muitas tentativas. Espere 10 minutos." }, { status: 429 });

  const { senha, sair, nova } = (await request.json().catch(() => ({}))) as { senha?: string; sair?: boolean; nova?: string };
  if (sair) {
    const r = Response.json({ ok: true });
    r.headers.append("Set-Cookie", `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax; Secure`);
    return r;
  }
  // Trocar a senha: precisa estar no painel e confirmar a senha atual.
  if (nova !== undefined) {
    if (!(await sessaoValida(request.cookies.get(COOKIE)?.value))) return Response.json({ erro: "Entre no painel primeiro." }, { status: 401 });
    if (process.env.ADMIN_SENHA) return Response.json({ erro: "A senha está definida no servidor (ADMIN_SENHA); troque por lá." }, { status: 400 });
    if (!senha || !(await conferirSenha(senha))) {
      erros.set(ip, { n: (e && e.ate > Date.now() ? e.n : 0) + 1, ate: Date.now() + 10 * 60_000 });
      return Response.json({ erro: "A senha atual não confere." }, { status: 401 });
    }
    if (nova.length < 8) return Response.json({ erro: "A nova senha precisa ter pelo menos 8 caracteres." }, { status: 400 });
    // Gera um novo segredo: as outras sessões abertas saem e esta continua com um cookie novo.
    await definirSenha(nova);
    const { valor, ate } = await criarSessao();
    const r = Response.json({ ok: true });
    r.headers.append("Set-Cookie", `${COOKIE}=${valor}; Path=/; Expires=${new Date(ate).toUTCString()}; HttpOnly; SameSite=Lax; Secure`);
    return r;
  }
  if (!senha || senha.length < 8) return Response.json({ erro: "A senha precisa ter pelo menos 8 caracteres." }, { status: 400 });

  // Primeiro acesso (sem ADMIN_SENHA no servidor): a senha digitada passa a ser a senha do painel.
  if (!senhaDefinida()) await definirSenha(senha);
  else if (!(await conferirSenha(senha))) {
    erros.set(ip, { n: (e && e.ate > Date.now() ? e.n : 0) + 1, ate: Date.now() + 10 * 60_000 });
    return Response.json({ erro: "Senha incorreta." }, { status: 401 });
  }
  erros.delete(ip);
  const { valor, ate } = await criarSessao();
  const r = Response.json({ ok: true });
  r.headers.append("Set-Cookie", `${COOKIE}=${valor}; Path=/; Expires=${new Date(ate).toUTCString()}; HttpOnly; SameSite=Lax; Secure`);
  return r;
}
