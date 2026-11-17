"""Coordenadas da catedral de cada diocese (Wikidata), mais precisas que o centro da cidade-sede."""
import json
import sys
import time
import urllib.parse
import urllib.request

CONSULTA = """
SELECT ?d (SAMPLE(?coord) AS ?c) (SAMPLE(?nomePt) AS ?n) WHERE {
  VALUES ?d { %s }
  { ?cat wdt:P708 ?d . } UNION { ?d wdt:P1830|wdt:P8933 ?cat . }
  ?cat wdt:P31/wdt:P279* wd:Q2977 ; wdt:P625 ?coord .
  OPTIONAL { ?cat rdfs:label ?nomePt FILTER(LANG(?nomePt)="pt") }
}
GROUP BY ?d
"""

dados = json.load(open(sys.argv[1], encoding="utf-8"))
qids = [x["qid"] for x in dados if x["categoria"] in ("diocese", "arquidiocese")]
res = {}
for i in range(0, len(qids), 300):
    lote = " ".join(f"wd:{q}" for q in qids[i : i + 300])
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
        res[b["d"]["value"].rsplit("/", 1)[-1]] = {"c": b["c"]["value"], "n": b.get("n", {}).get("value")}
    print(f"lote {i}: {len(linhas)}", file=sys.stderr)
    time.sleep(2)

json.dump(res, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False)
print(f"com catedral: {len(res)} de {len(qids)}", file=sys.stderr)
