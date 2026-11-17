import Link from "next/link";
import { EDITORIAS } from "@/lib/news";
import { SITE } from "@/lib/site";
import { MascotAvatar } from "./Mascot";
import { RedesRodape } from "./RedesFaixa";

export function Footer() {
  return (
    <footer className="mt-16 bg-[var(--noite)] pb-44 text-white/80 md:pb-28">
      <RedesRodape />
      <div className="grid max-w-site gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))]">
        <div>
          <div className="flex items-center gap-3">
            <span className="inline-flex h-14 items-center rounded-xl bg-white px-3 py-1.5">
              <img src="/brand/logo.png" alt="Rádio Conexão Católica" className="h-full w-auto" />
            </span>
          </div>
          <p className="mt-4 max-w-[34ch] text-sm">
            O portal católico da Rádio Conexão Católica: notícias, Bíblia, liturgia e as rádios Conexão São Paulo e Conexão Litoral. Evangelizando desde 2013.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-white">Notícias</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {EDITORIAS.map((e) => (
              <li key={e.slug}>
                <Link href={`/noticias/${e.slug}`} className="hover:text-white">{e.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-bold text-white">Ouça</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/radio/sao-paulo" className="hover:text-white">Web Rádio Conexão Católica</Link></li>
            <li><Link href="/eventos" className="hover:text-white">Eventos católicos</Link></li>
            <li><Link href="/biblia" className="hover:text-white">Bíblia Sagrada</Link></li>
            <li><Link href="/loja" className="hover:text-white">Loja da rádio</Link></li>
            <li><Link href="/podcasts" className="hover:text-white">Podcasts</Link></li>
            <li><Link href="/liturgia" className="hover:text-white">Liturgia diária</Link></li>
            <li><a href={SITE.app} className="hover:text-white">App para Android</a></li>
          </ul>
        </div>

        <div>
          <div className="flex items-center">
            <MascotAvatar who="fone" className="size-11 ring-[var(--noite)]" />
            <MascotAvatar who="sorriso" className="-ml-3 size-11 ring-[var(--noite)]" />
            <h2 className="ml-3 font-bold text-white">Fale com a rádio</h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a href={SITE.whatsapp} className="hover:text-white">WhatsApp: (11) 96160-5164</a></li>
            <li><a href={`mailto:${SITE.email}`} className="break-all hover:text-white">{SITE.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="max-w-site py-5 text-xs text-white/55">
          As notícias são resumos com link para os veículos de origem, como Vatican News, Canção Nova, CNBB, Aleteia, RCC Brasil, Arquidiocese de São Paulo e as dioceses de São Miguel Paulista e de Santos. Liturgia diária conforme o calendário litúrgico da CNBB.
        </p>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-site flex flex-col gap-2 py-5 text-sm text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© conexaocatolica.com. Todos os direitos reservados.</p>
          <p>
            Desenvolvido por{" "}
            <a href="https://mktcenter.com.br" target="_blank" rel="noopener" className="font-bold text-white hover:underline">
              Mktcenter Marketing Digital
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
