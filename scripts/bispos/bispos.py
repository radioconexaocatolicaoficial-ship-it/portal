"""Bispo atual de cada diocese do Brasil + foto de perfil recortada no rosto.
Uso: python bispos.py levantamento.json <pasta public/bispos> <saida bispos-br.json>
"""
import io, json, re, sys, time, unicodedata, urllib.parse, urllib.request
import cv2, numpy as np
from PIL import Image

lev_path, pasta, saida, base_dioceses = sys.argv[1:5]
ATUAIS = json.load(open("sites-atuais.json", encoding="utf-8")) if __import__("os").path.exists("sites-atuais.json") else {}
SITES = {l[0]: l[10] for l in json.load(open(base_dioceses, encoding="utf-8")) if l[3] == "BR"}
SITES.update({"Q1364130": "https://arquidiocesebh.org.br/", "Q1149429": "https://arquidioceseolindarecife.org/"})
NAV = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36"}
UA = {"User-Agent": "conexaocatolica-portal/1.0 (+https://conexaocatolica.com; fotos de bispos)"}
CASCATA = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")


def sem_acento(s):
    return "".join(c for c in unicodedata.normalize("NFD", s or "") if unicodedata.category(c) != "Mn").lower()


def tokens(nome):
    return [t for t in re.split(r"[^a-z]+", sem_acento(nome)) if len(t) > 2 and t not in {"dom", "dos", "das", "del", "ofm", "ocd", "osb", "sdb", "scj", "cssr", "svd"}]


def get(url, binario=False, headers=None):
    for _ in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers or UA), timeout=30) as r:
                d = r.read()
                return d if binario else json.loads(d)
        except Exception:
            time.sleep(2)
    return None


def nome_gc(desc):
    """'The bishop is Bishop João da Silva, O.F.M., appointed in 2019.' -> ('João da Silva', False)"""
    if not desc:
        return None, None
    if re.search(r"\bvacant\b", desc, re.I):
        adm = re.search(r"Apostolic Administrator (?:is )?(?:Archbishop |Bishop |Cardinal |Father |Fr\. )?([^,.]+)", desc)
        return None, (adm.group(1).strip() if adm else "")
    m = re.search(r"(?:archbishop|bishop|ordinary) is (?:Cardinal |Archbishop |Bishop )*([^,.(]+)", desc, re.I)
    return (m.group(1).strip() if m else None), None


def busca_wikipedia(nome):
    for lingua in ("pt", "en"):
        q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": f"{nome} bispo" if lingua == "pt" else f"{nome} bishop", "gsrlimit": "3", "prop": "pageimages", "piprop": "original"})
        d = get(f"https://{lingua}.wikipedia.org/w/api.php?{q}")
        alvo = set(tokens(nome))
        for p in sorted((d or {}).get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 9)):
            if p.get("original") and len(alvo & set(tokens(p["title"]))) >= min(3, len(alvo)):
                return p["original"]["source"]
    return None


def busca_commons(nome):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": nome, "gsrnamespace": "6", "gsrlimit": "10", "prop": "imageinfo", "iiprop": "url|mime"})
    d = get(f"https://commons.wikimedia.org/w/api.php?{q}")
    alvo = set(tokens(nome))
    for p in sorted((d or {}).get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 9)):
        info = (p.get("imageinfo") or [{}])[0]
        t = sem_acento(p["title"])
        if "jpeg" in info.get("mime", "") or "png" in info.get("mime", ""):
            if len(alvo & set(tokens(t))) >= min(3, len(alvo)) and not re.search(r"bras|coat|arms|assinatura|signature|tumulo|grave", t):
                return info["url"]
    return None


def recorta(dados, destino):
    img = Image.open(io.BytesIO(dados)).convert("RGB")
    if max(img.size) > 1600:
        img.thumbnail((1600, 1600))
    w, h = img.size
    cinza = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2GRAY)
    rostos = CASCATA.detectMultiScale(cinza, scaleFactor=1.1, minNeighbors=6, minSize=(max(24, w // 25), max(24, w // 25)))
    if not len(rostos):
        return False  # sem rosto: não arrisca mostrar a foto errada
    fx, fy, fw, fh = max(rostos, key=lambda r: r[2] * r[3])
    if fw < w * 0.06:
        return False  # rosto pequeno demais (foto de grupo, de longe)
    # quadrado de 2,9 rostos, com espaço acima da cabeça para o solidéu ou a mitra
    lado = min(int(fw * 2.9), w, h)
    cx, cy = fx + fw / 2, fy + fh / 2 + fh * 0.05
    x = int(min(max(cx - lado / 2, 0), w - lado))
    y = int(min(max(cy - lado / 2, 0), h - lado))
    img.crop((x, y, x + lado, y + lado)).resize((240, 240), Image.LANCZOS).save(destino, "WEBP", quality=82)
    return True


def do_site(site, nome):
    """Foto do bispo no site da diocese: imagens cujo arquivo ou legenda tem o sobrenome dele, na home e nas páginas do bispo."""
    if not site:
        return []
    sobrenomes = [t for t in tokens(nome)[1:] if len(t) > 3] or tokens(nome)[-1:]
    html = get(site, binario=True, headers=NAV)
    if not html:
        return []
    paginas = [(site, html.decode("utf-8", "ignore"))]
    for m in re.finditer(r'<a[^>]+href="([^"#]+)"[^>]*>(.{0,120}?)</a>', paginas[0][1], re.I | re.S):
        alvo = sem_acento(m.group(1) + " " + re.sub("<[^>]+>", " ", m.group(2)))
        if re.search(r"(bispo|arcebispo|nosso-bispo|nosso bispo|pastor diocesano)", alvo) or any(s in alvo for s in sobrenomes):
            u = urllib.parse.urljoin(site, m.group(1))
            if urllib.parse.urlparse(u).netloc == urllib.parse.urlparse(site).netloc and all(u != p[0] for p in paginas):
                h = get(u, binario=True, headers=NAV)
                if h:
                    paginas.append((u, h.decode("utf-8", "ignore")))
            if len(paginas) >= 5:
                break
    cands = []
    for u, h in paginas:
        pagina_do_bispo = bool(re.search(r"bispo", sem_acento(u))) and u != site
        og = re.search(r'<meta[^>]+property="og:image"[^>]+content="([^"]+)"', h)
        if og and pagina_do_bispo:
            cands.append((2, urllib.parse.urljoin(u, og.group(1))))
        for m in re.finditer(r"<img[^>]+>", h, re.I):
            tag = m.group(0)
            src = re.search(r'(?:data-src|src)="([^"]+)"', tag)
            if not src or src.group(1).startswith("data:"):
                continue
            texto = sem_acento(tag)
            if re.search(r"logo|brasao|bras%c3%a3o|icon|banner|whats|insta|face", texto):
                continue
            pontos = 3 * sum(s in texto for s in sobrenomes) + (1 if pagina_do_bispo and re.search(r"bispo|dom", texto) else 0)
            if pontos:
                cands.append((pontos, urllib.parse.urljoin(u, src.group(1))))
    vistos, saida = set(), []
    for p, u in sorted(cands, key=lambda c: -c[0]):
        if u not in vistos:
            vistos.add(u)
            saida.append(u)
    return saida[:6]


lev = json.load(open(lev_path, encoding="utf-8"))
saida_json, stats = {}, {"foto": 0, "sem_foto": 0, "vacante": 0, "nome_gc": 0}
for qid, r in lev.items():
    b = r.get("bispo") or {}
    wd_nome = (b.get("nome") or "").strip()
    gc_nome, admin = nome_gc(r.get("gcDesc"))
    if admin is not None:
        saida_json[qid] = {"nome": None, "foto": None, "vacante": True, **({"administrador": admin} if admin else {})}
        stats["vacante"] += 1
        continue
    mesmo = gc_nome and wd_nome and len(set(tokens(gc_nome)) & set(tokens(wd_nome))) >= 2
    nome = wd_nome if (mesmo or not gc_nome) else gc_nome
    if gc_nome and not mesmo:
        stats["nome_gc"] += 1
    if not nome:
        continue
    url = None
    if mesmo or not gc_nome:
        if b.get("p18"):
            url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(b["p18"]) + "?width=1000"
        elif b.get("wiki"):
            url = b["wiki"]
    candidatos = [("wikidata", url)] if url else []
    if not url:
        for fonte, f in (("wikipedia", busca_wikipedia), ("commons", busca_commons)):
            u = f(nome)
            if u:
                candidatos.append((fonte, u))
    foto = None
    for fonte, u in candidatos + [("site", u) for u in do_site(SITES.get(qid), nome)]:
        dados = get(u, binario=True, headers=NAV if fonte == "site" else UA)
        if not dados:
            continue
        try:
            if recorta(dados, f"{pasta}/{qid}.webp"):
                foto = f"/bispos/{qid}.webp"
                stats[fonte] = stats.get(fonte, 0) + 1
                print("ok", qid, fonte, nome, u[:120], file=sys.stderr)
                break
        except Exception as e:
            print("falha", qid, fonte, e, file=sys.stderr)
    stats["foto" if foto else "sem_foto"] += 1
    saida_json[qid] = {"nome": nome if re.match(r"(?i)^dom\b", nome) else f"Dom {nome}", "foto": foto}
    time.sleep(0.3)

json.dump(saida_json, open(saida, "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)
print(len(saida_json), stats)
