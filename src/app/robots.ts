import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** CSS, JS, imagens e /api ficam liberados: o Google precisa deles para renderizar as páginas. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/busca", "/admin/"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
