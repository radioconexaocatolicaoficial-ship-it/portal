import { PaginaInicial } from "@/components/home/PaginaInicial";
import { lerSite } from "@/lib/editor/site-dados";
import { metaDe } from "@/lib/seo-paginas";

export const metadata = metaDe("/");

export default async function Home() {
  return <PaginaInicial site={await lerSite()} />;
}
