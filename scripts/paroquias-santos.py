"""Paróquias da Diocese de Santos, lidas do site oficial (diocesedesantos.org.br/paroquias/<cidade>).

Uso: python -I scripts/paroquias-santos.py src/lib/paroquias-santos.json
"""
import html
import json
import re
import sys
import time
import urllib.request

BASE = "https://www.diocesedesantos.org.br"
CIDADES = {
    "bertioga": "Bertioga",
    "cubatao": "Cubatão",
    "guaruja": "Guarujá",
    "itanhaem": "Itanhaém",
    "mongagua": "Mongaguá",
    "peruibe": "Peruíbe",
    "praia-grande": "Praia Grande",
    "santos": "Santos",
    "sao-vicente": "São Vicente",
}
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36",
    "Accept": "text/html",
    "Accept-Language": "pt-BR,pt;q=0.9",
}


def baixar(url):
    for t in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=40) as r:
                return r.read().decode("utf-8", "ignore")
        except Exception as e:  # noqa: BLE001
            print(f"  {url}: {e}", file=sys.stderr)
            time.sleep(4 * (t + 1))
    return ""


def texto(trecho):
    t = re.sub(r"<br\s*/?>", "\n", trecho)
    t = re.sub(r"</(p|div|h\d|li)>", "\n", t)
    t = html.unescape(re.sub(r"<[^>]+>", "", t)).replace("\xa0", " ")
    linhas = [" ".join(l.split()) for l in t.split("\n")]
    return [l for l in linhas if l]


def secoes(bloco):
    """Abas da paróquia: título -> linhas de texto."""
    out = {}
    for m in re.finditer(r'jwts_toggleControlTitle">\s*([^<]+?)\s*</span>.*?<div class="jwts_content">(.*?)</div>\s*</div>', bloco, re.S):
        out[m.group(1).strip().lower()] = texto(m.group(2))
    return out


def campo(linhas, rotulo):
    for l in linhas:
        m = re.match(rf"{rotulo}\s*:?\s*(.+)", l, re.I)
        if m:
            return m.group(1).strip()
    return None


def ler_paroquia(link, cidade):
    h = baixar(link)
    nome = re.search(r'<h(?:1|2)[^>]*itemprop="headline"[^>]*>\s*(?:<a[^>]*>)?\s*([^<]+?)\s*<', h) or re.search(r"<title>\s*([^<|]+)", h)
    corpo = h[h.find("t4-main-body") :] if "t4-main-body" in h else h
    imgs = [u for u in re.findall(r'<img[^>]+src="([^"#?]+)', corpo) if "/images/" in u and "/images/site/" not in u]
    foto = imgs[0] if imgs else None
    if foto and not foto.startswith("http"):
        foto = BASE + "/" + foto.lstrip("/")
    s = secoes(corpo)
    # O título da aba varia: "Atendimento", "Informações", "Informações e Atendimento"...
    at = " ".join(next((v for k, v in s.items() if re.search(r"atendimento|informa", k)), []))
    clero = [l for l in next((v for k, v in s.items() if "clero" in k), []) if not re.match(r"clero:?$", l, re.I)]
    missas = next((v for k, v in s.items() if "missa" in k), [])
    missas = [l for l in missas if not re.match(r"hor[aá]rios? d[aoe]s? missas?:?$", l, re.I)]
    # Rótulos com grafias diferentes ("Endereço", "Endereco", "Enderaço") e valor às vezes na linha seguinte.
    end = re.search(r"Ender[ae][cç]o\s*:?\s*(.+?)(?=\s*(?:\(\s*(?:VER\s*)?MAPA|Telefone|Fone|Whats|E-mail|SECRETARIA|Atendimento|$))", at, re.I)
    tel = re.search(r"(?:Telefone|Fone)[^:]*:\s*([\d()\s-]{8,}\d)", at, re.I) or re.search(r"Whats\s*App[^:]*:\s*([\d()\s-]{8,}\d)", at, re.I)
    return {
        "nome": html.unescape(nome.group(1)).strip() if nome else link.rsplit("/", 1)[-1],
        "cidade": cidade,
        "foto": foto,
        "telefone": " ".join(tel.group(1).split()) if tel else None,
        "endereco": end.group(1).strip(" ,|") if end else None,
        "clero": clero[:6],
        "missas": missas[:14],
        "link": link,
    }


paroquias = []
for slug, cidade in CIDADES.items():
    links = []
    for pagina in range(15):
        url = f"{BASE}/paroquias/{slug}" + (f"?start={pagina * 10}" if pagina else "")
        h = baixar(url)
        achados = [BASE + l for l in dict.fromkeys(re.findall(rf'href="(/paroquias/{slug}/[^"?#]+)"', h))]
        novos = [l for l in achados if l not in links]
        links += novos
        if not novos:
            break
        time.sleep(0.8)
    print(f"{cidade}: {len(links)} paróquias", file=sys.stderr)
    for link in links:
        paroquias.append(ler_paroquia(link, cidade))
        time.sleep(0.6)

json.dump(paroquias, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(f"total: {len(paroquias)}", file=sys.stderr)
