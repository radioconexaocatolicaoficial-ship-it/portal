"""Município -> diocese no Brasil: cruza os artigos das dioceses na Wikipédia com a lista do IBGE.

Uso: python municipios.py dioceses-mundo.json saida.json
"""
import json
import math
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request

UA = {"User-Agent": "portal-dioceses/1.0 (pesquisa)"}


def get(url, tentativas=4):
    for t in range(tentativas):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                return json.load(r)
        except Exception as e:  # noqa: BLE001
            print(f"  falhou ({e}), tentando de novo", file=sys.stderr)
            time.sleep(5 * (t + 1))
    raise SystemExit(f"falhou: {url[:120]}")


def norm(s):
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    return " ".join(re.sub(r"[^a-z0-9 ]", " ", s).split())


dioceses = [d for d in json.load(open(sys.argv[1], encoding="utf-8")) if d[3] == "BR"]
print(f"dioceses do Brasil: {len(dioceses)}", file=sys.stderr)

# 1. Municípios do IBGE
ibge = get("https://servicodados.ibge.gov.br/api/v1/localidades/municipios")
municipios = {}
for m in ibge:
    uf = (m.get("microrregiao") or {}).get("mesorregiao", {}).get("UF", {}).get("sigla") or ((m.get("regiao-imediata") or {}).get("regiao-intermediaria", {}).get("UF", {}).get("sigla"))
    municipios.setdefault(uf, {})[norm(m["nome"])] = m["nome"]
print(f"municípios IBGE: {sum(len(v) for v in municipios.values())}", file=sys.stderr)

# 2. Título do artigo na Wikipédia em português
qids = [d[0] for d in dioceses]
titulos = {}
for i in range(0, len(qids), 150):
    valores = " ".join(f"wd:{q}" for q in qids[i : i + 150])
    q = f"""SELECT ?d ?t WHERE {{ VALUES ?d {{ {valores} }} ?a schema:about ?d ; schema:isPartOf <https://pt.wikipedia.org/> ; schema:name ?t . }}"""
    r = get("https://query.wikidata.org/sparql?" + urllib.parse.urlencode({"query": q, "format": "json"}))
    for b in r["results"]["bindings"]:
        titulos[b["d"]["value"].rsplit("/", 1)[-1]] = b["t"]["value"]
print(f"com artigo: {len(titulos)}", file=sys.stderr)

# 3. Texto dos artigos (lotes de 40)
textos = {}
itens = list(titulos.items())
for i in range(0, len(itens), 40):
    lote = itens[i : i + 40]
    params = {"action": "query", "prop": "revisions", "rvprop": "content", "rvslots": "main", "format": "json", "formatversion": "2", "redirects": "1", "titles": "|".join(t for _, t in lote)}
    r = get("https://pt.wikipedia.org/w/api.php?" + urllib.parse.urlencode(params))
    redir = {x["from"]: x["to"] for x in r["query"].get("redirects", [])}
    por_titulo = {p["title"]: p["revisions"][0]["slots"]["main"]["content"] for p in r["query"]["pages"] if p.get("revisions")}
    for q, t in lote:
        texto = por_titulo.get(redir.get(t, t))
        if texto:
            textos[q] = texto
    time.sleep(1)
print(f"artigos lidos: {len(textos)}", file=sys.stderr)

# 4. Municípios citados em cada artigo (só os do mesmo estado da diocese)
CORTE = re.compile(r"^==+\s*(Dioceses? lim[ií]trofes|Lim[ií]trofes|Ver tamb[eé]m|Refer[eê]ncias|Liga[cç][oõ]es externas|Bispos|Hist[oó]ria|Brasão)", re.I | re.M)
LINK = re.compile(r"\[\[([^\]|#]+)(?:\|([^\]]+))?\]\]")


def municipios_do_texto(texto, uf):
    # Remove seções que citam cidades de outras dioceses (limítrofes, história, bispos).
    partes = re.split(r"(?m)^(==+[^=\n]+==+)\s*$", texto)
    util = [partes[0]]
    for j in range(1, len(partes) - 1, 2):
        if not CORTE.match(partes[j]):
            util.append(partes[j + 1])
    texto = "\n".join(util)
    texto = re.sub(r"\{\{Info/Diocese.*?\n\}\}", "", texto, flags=re.S)
    achados = set()
    base = municipios.get(uf, {})
    for alvo, rotulo in LINK.findall(texto):
        for cand in (alvo, rotulo or ""):
            n = norm(re.sub(r"\s*\((munic[ií]pio|[^)]*)\)\s*$", "", cand))
            if n in base:
                achados.add(n)
    return achados


reivindicados = {}
for d in dioceses:
    q, nome, uf = d[0], d[1], d[6]
    if q not in textos or not uf:
        continue
    for m in municipios_do_texto(textos[q], uf):
        reivindicados.setdefault((uf, m), []).append(d)


def km(a, b):
    r = math.pi / 180
    return 6371 * math.acos(min(1, math.sin(a[0] * r) * math.sin(b[0] * r) + math.cos(a[0] * r) * math.cos(b[0] * r) * math.cos((a[1] - b[1]) * r)))


# Coordenadas dos municípios (IBGE não traz); usa a cidade-sede das dioceses para desempate simples.
saida = {}
conflitos = 0
for (uf, m), lista in reivindicados.items():
    nome_m = municipios[uf][m]
    if len(lista) == 1:
        escolhida = lista[0]
    else:
        conflitos += 1
        sede_igual = [d for d in lista if d[7] and norm(d[7]) == m]
        escolhida = sede_igual[0] if len(sede_igual) == 1 else None
        if escolhida is None:
            # Vários artigos citam o município: fica a diocese cuja catedral está mais perto da sede de outra que o cite
            # (sem coordenadas do município, desempata pela que menos municípios cita, que costuma listar só os seus).
            contagem = {d[0]: sum(1 for v in reivindicados.values() if d in v) for d in lista}
            escolhida = sorted(lista, key=lambda d: contagem[d[0]])[0]
    saida.setdefault(uf, {})[m] = escolhida[0]

# A cidade-sede de cada diocese é sempre dela (cidades divididas entre várias são resolvidas no portal).
for d in dioceses:
    uf, sede = d[6], d[7]
    if uf and sede and norm(sede) in municipios.get(uf, {}):
        saida.setdefault(uf, {}).setdefault(norm(sede), d[0])

json.dump(saida, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
total = sum(len(v) for v in saida.values())
print(f"municípios com diocese: {total} de {sum(len(v) for v in municipios.values())}; conflitos: {conflitos}", file=sys.stderr)
for uf in sorted(municipios):
    print(f"  {uf}: {len(saida.get(uf, {}))}/{len(municipios[uf])}", file=sys.stderr)
