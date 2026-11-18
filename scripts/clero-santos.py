"""Clero da Diocese de Santos (padres diocesanos, religiosos e diáconos), lido do site oficial,
cruzado com as paróquias de src/lib/paroquias-santos.json para saber onde cada um atua.

Uso: python -I scripts/clero-santos.py src/lib/paroquias-santos.json src/lib/clero-santos.json
"""
import difflib
import html
import json
import re
import sys
import time
import unicodedata
import urllib.request

BASE = "https://www.diocesedesantos.org.br"
LISTAS = {"clero/sacerdotes/secular": "Diocesano", "clero/sacerdotes/religioso": "Religioso", "clero/diaconos": "Diácono"}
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


def norm(s):
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"\b(padre|pe|frei|diacono|dom|monsenhor|mons|cônego|conego)\b\.?", " ", s)
    s = re.sub(r",?\s*\b(ocd|ofm|mss|cm|cmf|sdb|cs|css|scj|mps|ofmcap|svd|ssp|osb|sj|dc|sss|cssr)\b\.?", " ", s)
    return " ".join(re.sub(r"[^a-z ]", " ", s).split())


def titulo(nome):
    pequenas = {"de", "da", "do", "dos", "das", "e"}
    partes = nome.lower().split()
    out = []
    for i, p in enumerate(partes):
        if re.fullmatch(r"(ocd|ofm|mss|cm|cmf|sdb|cs|css|scj|mps|ofmcap|svd|ssp|osb|sj|dc|sss|cssr)\.?", p.strip(",")):
            out.append(p.upper())
        elif i and p in pequenas:
            out.append(p)
        else:
            out.append(p[:1].upper() + p[1:])
    return " ".join(out)


clero = {}
for caminho, tipo in LISTAS.items():
    for pagina in range(10):
        h = baixar(f"{BASE}/{caminho}" + (f"?start={pagina * 20}" if pagina else ""))
        itens = re.split(r'itemtype="https://schema.org/BlogPosting"', h)[1:]
        novos = 0
        for it in itens:
            t = re.search(r'<h2 itemprop="headline">\s*<a href="([^"]+)"[^>]*>\s*([^<]+?)\s*</a>', it)
            if not t:
                continue
            link = BASE + t.group(1)
            if link in clero:
                continue
            img = re.search(r'<img src="([^"#?]+)', it)
            intro = html.unescape(re.sub(r"<[^>]+>", " ", (re.search(r'<div class="item-intro">(.*?)</div>', it, re.S) or [None, ""])[1]))
            nasc = re.search(r"Nascimento:\s*([\d/]+)", intro)
            ord_ = re.search(r"Ordena[cç][aã]o[^:]*:\s*([\d/]+)", intro)
            nome = titulo(html.unescape(t.group(2)).strip())
            # A lista de padres diocesanos inclui diáconos transitórios.
            tipo_real = "Diácono" if nome.lower().startswith("diácono") or nome.lower().startswith("diacono") else tipo
            clero[link] = {
                "nome": nome,
                "tipo": tipo_real,
                "foto": (BASE + "/" + img.group(1).lstrip("/")) if img and not img.group(1).startswith("http") else (img.group(1) if img else None),
                "nascimento": nasc.group(1) if nasc else None,
                "ordenacao": ord_.group(1) if ord_ else None,
                "link": link,
                "paroquias": [],
            }
            novos += 1
        print(f"{caminho} p{pagina + 1}: {novos}", file=sys.stderr)
        if not novos:
            break
        time.sleep(0.8)

# Onde cada um atua: as listas de clero de cada paróquia ("Padre Fulano - Pároco").
por_nome = {norm(c["nome"]): c for c in clero.values()}
def parecido(n):
    """Mesma pessoa com grafia diferente: mesmo primeiro e último nome, ou nomes quase iguais."""
    a = n.split()
    for k, v in por_nome.items():
        b = k.split()
        if not a or not b:
            continue
        if a[0] == b[0] and (a[-1] == b[-1] or difflib.SequenceMatcher(None, n, k).ratio() > 0.85):
            return v
    return None


paroquias = json.load(open(sys.argv[1], encoding="utf-8"))
sem_cadastro = 0
for p in paroquias:
    for linha in p["clero"]:
        partes = re.split(r"\s+[-–]\s+", linha, maxsplit=1)
        nome, funcao = partes[0], (partes[1] if len(partes) > 1 else "")
        n = norm(nome)
        # Só padres e diáconos (as listas de algumas paróquias trazem consagradas e irmãs).
        if len(n) < 6 or nome.strip().endswith(":") or not re.match(r"\s*(padre|pe\b|frei|di[aá]cono|mons|monsenhor|c[oô]nego|dom)", nome, re.I):
            continue
        c = por_nome.get(n) or next((v for k, v in por_nome.items() if n in k or k in n), None) or parecido(n)
        if not c:
            # Clero citado na paróquia mas sem página própria no site: entra mesmo assim.
            sem_cadastro += 1
            tipo = "Diácono" if re.match(r"di[aá]cono", nome, re.I) else "Religioso" if re.search(r"\bfrei\b|,\s*[A-Z]{2,}", nome) else "Padre"
            c = {"nome": nome.strip(), "tipo": tipo, "foto": None, "nascimento": None, "ordenacao": None, "link": None, "paroquias": []}
            por_nome[n] = c
            clero[f"sem:{n}"] = c
        c["paroquias"].append({"nome": p["nome"], "cidade": p["cidade"], "funcao": funcao.strip(" .")})

lista = sorted(clero.values(), key=lambda c: (c["tipo"] == "Diácono", norm(c["nome"])))
json.dump(lista, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(f"total: {len(lista)}; com paróquia: {sum(1 for c in lista if c['paroquias'])}; só citados nas paróquias: {sem_cadastro}", file=sys.stderr)
