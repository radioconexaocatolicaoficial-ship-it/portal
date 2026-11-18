import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { salvarDados } from "@/lib/baixada-dados";

// Um voto por pessoa e enquete: guarda (em memória) a marca do IP e do navegador de quem já votou.
const votos = new Set<string>();

export async function POST(request: NextRequest) {
  const { enquete, opcao } = (await request.json().catch(() => ({}))) as { enquete?: string; opcao?: string };
  if (!enquete || !opcao) return Response.json({ erro: "Escolha uma opção." }, { status: 400 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  const marca = createHash("sha256").update(`${enquete}|${ip}|${request.headers.get("user-agent") ?? ""}`).digest("hex");
  if (votos.has(marca) || request.cookies.get(`voto-${enquete}`)) return Response.json({ erro: "Você já votou nesta enquete." }, { status: 409 });

  let achou = false;
  const d = await salvarDados((dados) => {
    const e = dados.enquetes.find((x) => x.id === enquete && x.ativa);
    const o = e?.opcoes.find((x) => x.id === opcao);
    if (o) {
      o.votos++;
      achou = true;
    }
  });
  if (!achou) return Response.json({ erro: "Enquete encerrada." }, { status: 404 });
  votos.add(marca);
  const r = Response.json({ enquete: d.enquetes.find((x) => x.id === enquete) });
  r.headers.append("Set-Cookie", `voto-${enquete}=1; Path=/; Max-Age=31536000; SameSite=Lax; Secure`);
  return r;
}
