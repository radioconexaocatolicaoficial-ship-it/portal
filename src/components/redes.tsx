import { SITE } from "@/lib/site";

/** Redes sociais da rádio (rodapé e menu do celular). f = ícone preenchido. */
export const REDES: { n: string; u: string; f?: boolean; s: React.ReactNode }[] = [
  {
    n: "Instagram",
    u: SITE.social.instagram,
    f: false,
    s: <><rect x="3" y="3" width="18" height="18" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" /></>,
  },
  { n: "YouTube", u: SITE.social.youtube, f: true, s: <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9L15.5 12z" /> },
  { n: "Facebook", u: SITE.social.facebook, f: true, s: <path d="M13.6 22v-8.2h2.8l.4-3.3h-3.2V8.4c0-.9.3-1.6 1.6-1.6H17V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.5v3.3h2.8V22z" /> },
  { n: "TikTok", u: SITE.social.tiktok, f: true, s: <path d="M16.6 2.5c.4 2.4 1.9 3.9 4.3 4.1v3.4a7.4 7.4 0 0 1-4.3-1.4v6.5a6 6 0 1 1-6-6c.3 0 .7 0 1 .1v3.5a2.6 2.6 0 1 0 1.8 2.4V2.5z" /> },
  { n: "X", u: SITE.social.x, f: true, s: <path d="M18.9 1.2h3.7l-8 9.2L24 22.8h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9ZM17.6 20.6h2L6.5 3.2H4.3Z" /> },
  { n: "WhatsApp", u: SITE.whatsapp, f: true, s: <path d="M20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.5 23.5l6-1.6A11.8 11.8 0 0 0 20.5 3.5zM12 21.3c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.6.9 1-3.5-.2-.4A9.4 9.4 0 1 1 12 21.3z" /> },
];
