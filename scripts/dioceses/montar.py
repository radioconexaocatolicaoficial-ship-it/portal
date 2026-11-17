"""Monta src/lib/dioceses-mundo.json (dioceses e arquidioceses romanas) a partir dos dados baixados."""
import json
import unicodedata
import re
import sys

bruto = json.load(open("dioceses-bruto.json", encoding="utf-8"))
estados = json.load(open("estados.json", encoding="utf-8"))
catedrais = json.load(open("catedrais.json", encoding="utf-8"))
try:
    extra = json.load(open("estados-extra.json", encoding="utf-8"))
except FileNotFoundError:
    extra = {}

# Nome em português de cada estado, a partir dos que o Wikidata já traz nas duas línguas.
EN_PT = {e["eEn"]: e["ePt"] for e in estados.values() if e.get("eEn") and e.get("ePt")}

# Países sem código no Wikidata, pelo nome em inglês.
PAIS_FIXO = {"Netherlands": ("NL", "Países Baixos")}
NL = re.compile(r"Breda|Groningen|Rotterdam|Roermond|Hertogenbosch|Haarlem|Utrecht")


def ponto(x):
    for v in ((catedrais.get(x["qid"]) or {}).get("c"), x.get("coordSede"), x.get("coord")):
        m = re.match(r"Point\(([-\d.]+) ([-\d.]+)\)", v or "")
        if m:
            return round(float(m.group(2)), 4), round(float(m.group(1)), 4)
    return None, None


def nome_pt(x):
    if x["categoria"] == "patriarcado":
        return x["nomePt"]
    pt = unicodedata.normalize("NFC", (x.get("nomePt") or "").strip())
    pt = re.sub(r"\s+Cat(?:o|ó)lica\s+Romana|\s+Metropolitana", "", pt, flags=re.I)
    if pt and re.match(r"^(arqui)?diocese", pt, re.I):
        return pt[0].upper() + pt[1:]
    en = (x.get("nomeEn") or "").strip()
    m = re.match(r"^(?:Roman )?(?:Catholic )?(?:Metropolitan )?(Archdiocese|Diocese|Archeparchy|Eparchy) of (?:the )?(.+)$", en, re.I)
    if m:
        tipo = "Arquidiocese" if m.group(1).lower().startswith("arch") else "Diocese"
        return f"{tipo} de {m.group(2)}"
    if pt:
        return pt[0].upper() + pt[1:]
    base = "Arquidiocese" if x["categoria"] == "arquidiocese" else "Diocese"
    return f"{base} de {en or x.get('nomeEs') or x.get('nomeIt') or x['qid']}"


def sede_de(x, nome):
    s = x.get("sedePt") or x.get("sedeEn")
    if s and not re.match(r"^Q\d+$", s):
        return s
    m = re.match(r"^(?:Arqui)?[Dd]iocese de (.+)$", nome)
    return m.group(1).split("-")[0].strip() if m else None


linhas = []
PATRIARCADOS_LATINOS = {"Q740783", "Q1110488", "Q530906", "Q27780046"}

for x in bruto:
    if x["categoria"] not in ("diocese", "arquidiocese") and x["qid"] not in PATRIARCADOS_LATINOS:
        continue
    iso, pais = x.get("iso"), x.get("paisPt") or x.get("paisEn")
    if not iso and NL.search(x.get("nomeEn") or ""):
        iso, pais = PAIS_FIXO["Netherlands"]
    if not iso:
        continue
    if re.search(r"Military|Militar|Ordinariat|Castrense", " ".join(filter(None, [x.get("nomeEn"), x.get("nomePt")])), re.I):
        continue
    nome = nome_pt(x)
    e = estados.get(x["qid"]) or {}
    ex = (extra.get(x["qid"]) or {}).get("eEn")
    estado = e.get("ePt") or e.get("eEn") or (EN_PT.get(ex, ex) if ex else None) or x.get("regiaoPt") or x.get("regiaoEn")
    sigla = e.get("s") if e.get("s") and len(e["s"]) <= 3 else None
    lat, lon = ponto(x)
    site = x.get("site")
    tipo = "p" if x["qid"] in PATRIARCADOS_LATINOS else "a" if x["categoria"] == "arquidiocese" or nome.startswith("Arquidiocese") else "d"
    catedral = (catedrais.get(x["qid"]) or {}).get("n")
    linhas.append([x["qid"], nome, tipo, iso, pais, estado, sigla, sede_de(x, nome), lat, lon, site, catedral])

# Um nome por país: o mais usado entre as dioceses daquele código (evita países históricos).
from collections import Counter
nomes = {}
for iso in {l[3] for l in linhas}:
    nomes[iso] = Counter(l[4] for l in linhas if l[3] == iso).most_common(1)[0][0]
NOMES_FIXOS = {"VA": "Vaticano", "GB": "Reino Unido", "IT": "Itália", "US": "Estados Unidos"}
for l in linhas:
    l[4] = NOMES_FIXOS.get(l[3], nomes[l[3]])

# Correções conferidas à mão (estado errado ou faltando na fonte).
CORRECOES = {
    "Q876165": {5: "São Paulo", 6: "SP"},
    "Q126910890": {5: "São Paulo", 6: "SP"},
    "Q137664905": {5: "Ceará", 6: "CE", 8: -4.3283, 9: -38.8847},
}
for l in linhas:
    for i, v in CORRECOES.get(l[0], {}).items():
        l[i] = v

linhas.sort(key=lambda l: (l[4], l[1]))
json.dump(linhas, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(f"{len(linhas)} dioceses; sem estado: {sum(1 for l in linhas if not l[5])}; sem coordenadas: {sum(1 for l in linhas if l[8] is None)}", file=sys.stderr)
