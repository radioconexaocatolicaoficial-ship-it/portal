"""Descobre o estado/província (divisão de 1º nível) da cidade-sede de cada diocese."""
import json
import sys
import time
import urllib.parse
import urllib.request

CONSULTA = """
SELECT ?d (SAMPLE(?pt) AS ?ePt) (SAMPLE(?en) AS ?eEn) (SAMPLE(?sigla) AS ?s) WHERE {
  VALUES ?d { %s }
  { ?d wdt:P159|wdt:P36 ?sede . ?sede wdt:P131* ?est . }
  UNION
  { ?d wdt:P131 ?est0 . ?est0 wdt:P131* ?est . }
  ?est wdt:P31/wdt:P279* wd:Q10864048 .
  OPTIONAL { ?est rdfs:label ?pt FILTER(LANG(?pt)="pt") }
  OPTIONAL { ?est rdfs:label ?en FILTER(LANG(?en)="en") }
  OPTIONAL { ?est wdt:P300 ?iso2 . BIND(REPLACE(?iso2, "^[A-Z]+-", "") AS ?sigla) }
}
GROUP BY ?d
"""

dados = json.load(open(sys.argv[1], encoding="utf-8"))
qids = [x["qid"] for x in dados if x["categoria"] in ("diocese", "arquidiocese")]
res = {}
for i in range(0, len(qids), 250):
    lote = " ".join(f"wd:{q}" for q in qids[i : i + 250])
    url = "https://query.wikidata.org/sparql?" + urllib.parse.urlencode({"query": CONSULTA % lote})
    req = urllib.request.Request(url, headers={"Accept": "application/sparql-results+json", "User-Agent": "portal-dioceses/1.0 (pesquisa)"})
    for t in range(4):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                linhas = json.load(r)["results"]["bindings"]
            break
        except Exception as e:  # noqa: BLE001
            print(f"lote {i}: tentativa {t + 1} falhou ({e})", file=sys.stderr)
            time.sleep(10 * (t + 1))
    else:
        raise SystemExit("falhou")
    for b in linhas:
        q = b["d"]["value"].rsplit("/", 1)[-1]
        res[q] = {k: b[k]["value"] for k in ("ePt", "eEn", "s") if k in b}
    print(f"lote {i}: {len(linhas)}", file=sys.stderr)
    time.sleep(2)

json.dump(res, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False)
print(f"com estado: {len(res)} de {len(qids)}", file=sys.stderr)
