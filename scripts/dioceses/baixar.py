"""Baixa do Wikidata todas as jurisdições católicas em vigor e salva em dioceses-bruto.json."""
import json
import sys
import time
import urllib.parse
import urllib.request

TIPOS = {
    "Q3146899": "diocese",
    "Q105390172": "arquidiocese",
    "Q105419665": "arquidiocese",
    "Q105406193": "arquidiocese",
    "Q105072138": "arquidiocese",
    "Q105072162": "arquidiocese",
    "Q104964763": "arquidiocese",
    "Q20725872": "eparquia",
    "Q105389481": "eparquia",
    "Q141603674": "eparquia",
    "Q136892437": "eparquia",
    "Q108822950": "arqueparquia",
    "Q108822885": "arqueparquia",
    "Q620225": "vicariato",
    "Q384003": "prefeitura",
    "Q2633744": "prelazia",
    "Q1531518": "ordinariato",
    "Q91450105": "ordinariato",
    "Q7100806": "ordinariato",
    "Q15150553": "ordinariato",
    "Q3732788": "exarcado",
    "Q3732793": "exarcado",
    "Q3732792": "exarcado",
    "Q1431554": "administracao",
    "Q1778235": "abadia",
    "Q644930": "missao",
    "Q1184788": "diocese",
    "Q12593969": "patriarcado",
    "Q124434520": "patriarcado",
    "Q2665272": "diocese",
}

CONSULTA = """
SELECT ?d
  (SAMPLE(?pt) AS ?nomePt) (SAMPLE(?en) AS ?nomeEn) (SAMPLE(?es) AS ?nomeEs) (SAMPLE(?it) AS ?nomeIt)
  (SAMPLE(?coord) AS ?c) (SAMPLE(?coordSede) AS ?cs)
  (SAMPLE(?pais) AS ?p) (SAMPLE(?paisPt) AS ?pPt) (SAMPLE(?paisEn) AS ?pEn) (SAMPLE(?iso) AS ?isoP)
  (SAMPLE(?sedePt) AS ?sPt) (SAMPLE(?sedeEn) AS ?sEn)
  (SAMPLE(?regPt) AS ?rPt) (SAMPLE(?regEn) AS ?rEn)
  (SAMPLE(?site) AS ?w) (SAMPLE(?metro) AS ?m)
WHERE {
  ?d wdt:P31 wd:%s .
  FILTER NOT EXISTS { ?d wdt:P576 ?fim }
  FILTER NOT EXISTS { ?d wdt:P31 wd:Q27780831 }
  OPTIONAL { ?d rdfs:label ?pt FILTER(LANG(?pt)="pt") }
  OPTIONAL { ?d rdfs:label ?en FILTER(LANG(?en)="en") }
  OPTIONAL { ?d rdfs:label ?es FILTER(LANG(?es)="es") }
  OPTIONAL { ?d rdfs:label ?it FILTER(LANG(?it)="it") }
  OPTIONAL { ?d wdt:P625 ?coord }
  OPTIONAL { ?d wdt:P17 ?pais .
    OPTIONAL { ?pais rdfs:label ?paisPt FILTER(LANG(?paisPt)="pt") }
    OPTIONAL { ?pais rdfs:label ?paisEn FILTER(LANG(?paisEn)="en") }
    OPTIONAL { ?pais wdt:P297 ?iso } }
  OPTIONAL { ?d wdt:P159|wdt:P36 ?sede .
    OPTIONAL { ?sede wdt:P625 ?coordSede }
    OPTIONAL { ?sede rdfs:label ?sedePt FILTER(LANG(?sedePt)="pt") }
    OPTIONAL { ?sede rdfs:label ?sedeEn FILTER(LANG(?sedeEn)="en") } }
  OPTIONAL { ?d wdt:P131 ?reg .
    OPTIONAL { ?reg rdfs:label ?regPt FILTER(LANG(?regPt)="pt") }
    OPTIONAL { ?reg rdfs:label ?regEn FILTER(LANG(?regEn)="en") } }
  OPTIONAL { ?d wdt:P856 ?site }
  OPTIONAL { ?d wdt:P749|wdt:P361 ?metro }
}
GROUP BY ?d
"""


def consultar(tipo: str):
    url = "https://query.wikidata.org/sparql?" + urllib.parse.urlencode({"query": CONSULTA % tipo})
    req = urllib.request.Request(url, headers={"Accept": "application/sparql-results+json", "User-Agent": "portal-dioceses/1.0 (pesquisa)"})
    for tentativa in range(4):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.load(r)["results"]["bindings"]
        except Exception as e:  # noqa: BLE001
            print(f"  {tipo}: tentativa {tentativa + 1} falhou ({e})", file=sys.stderr)
            time.sleep(8 * (tentativa + 1))
    raise SystemExit(f"falhou: {tipo}")


def val(b, k):
    return b[k]["value"] if k in b else None


saida = {}
for tipo, categoria in TIPOS.items():
    linhas = consultar(tipo)
    print(f"{tipo} {categoria}: {len(linhas)}", file=sys.stderr)
    for b in linhas:
        qid = b["d"]["value"].rsplit("/", 1)[-1]
        if qid in saida:
            # Uma arquidiocese também marcada como diocese: fica a categoria mais específica.
            if saida[qid]["categoria"] == "diocese" and categoria != "diocese":
                saida[qid]["categoria"] = categoria
            continue
        saida[qid] = {
            "qid": qid,
            "categoria": categoria,
            "nomePt": val(b, "nomePt"),
            "nomeEn": val(b, "nomeEn"),
            "nomeEs": val(b, "nomeEs"),
            "nomeIt": val(b, "nomeIt"),
            "coord": val(b, "c"),
            "coordSede": val(b, "cs"),
            "pais": (val(b, "p") or "").rsplit("/", 1)[-1] or None,
            "paisPt": val(b, "pPt"),
            "paisEn": val(b, "pEn"),
            "iso": val(b, "isoP"),
            "sedePt": val(b, "sPt"),
            "sedeEn": val(b, "sEn"),
            "regiaoPt": val(b, "rPt"),
            "regiaoEn": val(b, "rEn"),
            "site": val(b, "w"),
            "metro": (val(b, "m") or "").rsplit("/", 1)[-1] or None,
        }
    time.sleep(2)

with open(sys.argv[1], "w", encoding="utf-8") as f:
    json.dump(list(saida.values()), f, ensure_ascii=False)
print(f"total: {len(saida)}", file=sys.stderr)
