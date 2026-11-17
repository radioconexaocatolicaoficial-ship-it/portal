"""Completa o estado das dioceses sem essa informação, pelas coordenadas da sede (Photon, reverso)."""
import json
import re
import sys
import time
import urllib.parse
import urllib.request

dados = json.load(open(sys.argv[1], encoding="utf-8"))
estados = json.load(open(sys.argv[2], encoding="utf-8"))
saida = {}


def ponto(x):
    m = re.match(r"Point\(([-\d.]+) ([-\d.]+)\)", x.get("coordSede") or x.get("coord") or "")
    return (float(m.group(2)), float(m.group(1))) if m else None


faltam = [x for x in dados if x["categoria"] in ("diocese", "arquidiocese") and x["qid"] not in estados and ponto(x)]
print(f"faltam: {len(faltam)}", file=sys.stderr)
for i, x in enumerate(faltam):
    lat, lon = ponto(x)
    url = "https://photon.komoot.io/reverse?" + urllib.parse.urlencode({"lat": lat, "lon": lon, "lang": "default"})
    req = urllib.request.Request(url, headers={"User-Agent": "portal-dioceses/1.0 (pesquisa)"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            f = json.load(r).get("features") or []
        p = f[0]["properties"] if f else {}
        est = p.get("state") or p.get("county")
        if est:
            saida[x["qid"]] = {"eEn": est, "cidade": p.get("city") or p.get("name")}
    except Exception as e:  # noqa: BLE001
        print(f"{x['qid']}: {e}", file=sys.stderr)
    if i % 50 == 0:
        print(f"{i}/{len(faltam)}", file=sys.stderr)
    time.sleep(1.1)

json.dump(saida, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
print(f"completadas: {len(saida)}", file=sys.stderr)
