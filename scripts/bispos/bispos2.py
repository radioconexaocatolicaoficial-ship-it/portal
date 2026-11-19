"""Segunda passada: só os bispos sem foto, pelo site atual da diocese (mídia do WordPress e páginas do bispo)."""
import json, os, re, sys, time, urllib.parse
sys.argv = sys.argv[:5]
# Reaproveita as funções do bispos.py (tudo antes do laço principal dele)
exec(open(__file__.replace("bispos2.py", "bispos.py"), encoding="utf-8").read().split("\nlev = json.load(open(lev_path")[0])

dados = json.load(open(saida, encoding="utf-8"))
PROCESSADOS = "bispos2-feitos.txt"
feitos = set(open(PROCESSADOS).read().split()) if os.path.exists(PROCESSADOS) else set()


def midia_wp(site, nome):
    tk = tokens(nome)
    if not tk:
        return []
    achadas = []
    for busca in (" ".join(tk[-2:]), tk[-1], "dom " + tk[0]):
        u = urllib.parse.urljoin(site, "/wp-json/wp/v2/media?" + urllib.parse.urlencode({"search": busca, "per_page": "20", "_fields": "source_url,title,media_type"}))
        d = get(u, headers=NAV)
        for m in d if isinstance(d, list) else []:
            if not isinstance(m, dict) or m.get("media_type") != "image" or not m.get("source_url"):
                continue
            titulo = m.get("title")
            texto = sem_acento((titulo.get("rendered", "") if isinstance(titulo, dict) else str(titulo or "")) + " " + str(m["source_url"]))
            acertos = sum(t in texto for t in tk)
            if acertos >= min(2, len(tk)) and not re.search(r"bras|logo|aniversari|visita|missa|celebra|ordenac|posse|card|arte|banner|convite|cartaz", texto):
                achadas.append((acertos, m["source_url"]))
        if achadas:
            break
    return [u for _, u in sorted(achadas, key=lambda a: -a[0])][:6]


def salvar():
    json.dump(dados, open(saida, "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)


ok = 0
for qid, v in dados.items():
    # foto já validada numa rodada anterior (o arquivo só é gravado quando há rosto)
    if not v.get("foto") and v.get("nome") and os.path.exists(f"{pasta}/{qid}.webp"):
        v["foto"] = f"/bispos/{qid}.webp"
        ok += 1
    if v.get("foto") or not v.get("nome") or qid in feitos:
        continue
    try:
        sites = [s for s in (ATUAIS.get(qid), SITES.get(qid)) if s]
        nome = re.sub(r"(?i)^dom\s+", "", v["nome"])
        candidatos = []
        for site in dict.fromkeys(sites):
            candidatos += [("midia", u) for u in midia_wp(site, nome)] + [("site", u) for u in do_site(site, nome)]
        for fonte, u in candidatos[:10]:
            img = get(u, binario=True, headers=NAV)
            if img and recorta(img, f"{pasta}/{qid}.webp"):
                v["foto"] = f"/bispos/{qid}.webp"
                ok += 1
                print("ok", qid, fonte, v["nome"], u[:120], file=sys.stderr, flush=True)
                break
    except Exception as e:
        print("falha", qid, repr(e)[:120], file=sys.stderr, flush=True)
    with open(PROCESSADOS, "a") as f:
        f.write(qid + "\n")
    salvar()
    time.sleep(0.2)

salvar()
print("novas fotos:", ok, "| total com foto:", sum(1 for v in dados.values() if v.get("foto")), "de", sum(1 for v in dados.values() if v.get("nome")))
