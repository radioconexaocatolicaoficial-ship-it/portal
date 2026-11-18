"use client";

import { ICONE_TRANSPORTE, transporteDaCidade } from "@/lib/transporte-cidades";

export type Origem = { lat: number; lon: number; nome: string; gps: boolean };
export type Destino = { nome: string; lat: number | null; lon: number | null; cidade: string | null; endereco: string | null };

const Z = 17;
const T = 256;

/** Prévia do mapa (OpenStreetMap) centrada na igreja, para quando não há foto dela. */
export function MapaPrevia({ lat, lon, className = "" }: { lat: number; lon: number; className?: string }) {
  const n = 2 ** Z;
  const r = (lat * Math.PI) / 180;
  const px = ((lon + 180) / 360) * n * T;
  const py = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n * T;
  const tiles: { x: number; y: number }[] = [];
  for (let x = Math.floor((px - 220) / T); x <= Math.floor((px + 220) / T); x++)
    for (let y = Math.floor((py - 140) / T); y <= Math.floor((py + 140) / T); y++) tiles.push({ x, y });
  return (
    <div className={`mp-mapa ${className}`} aria-hidden="true">
      {tiles.map(({ x, y }) => (
        <img
          key={`${x}-${y}`}
          src={`https://tile.openstreetmap.org/${Z}/${x}/${y}.png`}
          alt=""
          loading="lazy"
          style={{ left: `calc(50% + ${Math.round(x * T - px)}px)`, top: `calc(50% + ${Math.round(y * T - py)}px)` }}
        />
      ))}
      <svg viewBox="0 0 24 24" className="mp-mapa-pino">
        <path d="M12 2a7 7 0 0 1 7 7c0 4.9-7 13-7 13S5 13.9 5 9a7 7 0 0 1 7-7Z" fill="var(--manto)" stroke="#fff" strokeWidth="1.5" />
        <path d="M12 5.5v6M9.5 8h5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="mp-mapa-credito">© OpenStreetMap</span>
    </div>
  );
}

function kmEntre(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

const minutos = (m: number) => (m < 60 ? `${Math.max(1, Math.round(m))} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`);

/** Distância pelas ruas estimada pela linha reta (×1,3); de carro, 25 km/h nos primeiros 10 km (cidade) e 70 km/h no resto (estrada). */
function estimativas(origem: Origem | null, destino: Destino) {
  if (!origem?.gps || destino.lat === null || destino.lon === null) return null;
  const ruas = kmEntre(origem, { lat: destino.lat, lon: destino.lon }) * 1.3;
  const carro = (Math.min(ruas, 10) / 25) * 60 + (Math.max(ruas - 10, 0) / 70) * 60 + 2;
  return { km: ruas, pe: ruas <= 3 ? minutos((ruas / 4.8) * 60) : null, carro: minutos(carro) };
}

const ehApple = () => typeof navigator !== "undefined" && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);

function links(origem: Origem | null, destino: Destino) {
  const dest = destino.lat !== null && destino.lon !== null ? `${destino.lat},${destino.lon}` : encodeURIComponent(`${destino.nome}, ${destino.endereco ?? destino.cidade ?? ""}`);
  // Sem GPS, o app de mapas parte da localização atual do aparelho; com GPS, do ponto exato.
  const de = origem?.gps ? `&origin=${origem.lat},${origem.lon}` : "";
  const google = (modo: string) => `https://www.google.com/maps/dir/?api=1${de}&destination=${dest}&travelmode=${modo}`;
  const apple = (flag: string) => `https://maps.apple.com/?${origem?.gps ? `saddr=${origem.lat},${origem.lon}&` : ""}daddr=${dest}&dirflg=${flag}`;
  const temPonto = destino.lat !== null && destino.lon !== null;
  return {
    carro: `${google("driving")}&dir_action=navigate`,
    pe: google("walking"),
    transito: google("transit"),
    appleCarro: apple("d"),
    appleTransito: apple("r"),
    waze: temPonto ? `https://waze.com/ul?ll=${destino.lat},${destino.lon}&navigate=yes` : null,
    uber: temPonto
      ? `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[latitude]=${destino.lat}&dropoff[longitude]=${destino.lon}&dropoff[nickname]=${encodeURIComponent(destino.nome)}`
      : null,
  };
}

const ICONES = {
  carro: "M5 17h14M6.5 17v2M17.5 17v2M4 13l2-6h12l2 6v4H4v-4ZM4 13h16M7.5 15h.01M16.5 15h.01",
  pe: "M13 4a1.5 1.5 0 1 0 0-.01M10 21l2-6 3 3v3M9 10l3-2 3 3 3 1M12 8l-1 5",
  mapa: "M12 2a7 7 0 0 1 7 7c0 4.9-7 13-7 13S5 13.9 5 9a7 7 0 0 1 7-7ZM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  waze: "M5 14a7 7 0 1 1 13.5 2.5L20 19h-4.5A7 7 0 0 1 5 14ZM10 12h.01M15 12h.01M10 15.5c1 .8 3 .8 4 0",
  onibus: ICONE_TRANSPORTE.onibus,
  trem: ICONE_TRANSPORTE.trem,
};

function Opcao({ href, icone, titulo, desc }: { href: string; icone: keyof typeof ICONES | string; titulo: string; desc: string }) {
  return (
    <li>
      <a href={href} target="_blank" rel="noopener" className="mp-sub-btn">
        <svg viewBox="0 0 24 24" className="mp-sub-ico" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={icone in ICONES ? ICONES[icone as keyof typeof ICONES] : icone} />
        </svg>
        <span className="mp-sub-nome">{titulo}</span>
        <span className="mp-sub-desc">{desc}</span>
      </a>
    </li>
  );
}

function DeOnde({ origem, destino }: { origem: Origem | null; destino: Destino }) {
  const est = estimativas(origem, destino);
  return (
    <div className="mp-sub-trajeto">
      <p>
        <span className="mp-sub-rot">De</span> {origem?.gps ? `onde você está${origem.nome && origem.nome !== "você" ? ` (${origem.nome})` : ""}` : "a sua localização atual"}
      </p>
      <p>
        <span className="mp-sub-rot">Até</span> {destino.nome}
        {destino.cidade ? `, ${destino.cidade}` : ""}
      </p>
      {est && (
        <p className="mp-sub-est">
          ≈ {est.km.toFixed(1).replace(".", ",")} km pelas ruas · {est.carro} de carro{est.pe ? ` · ${est.pe} a pé` : ""}
        </p>
      )}
    </div>
  );
}

export function ConteudoRotas({ origem, destino }: { origem: Origem | null; destino: Destino }) {
  const l = links(origem, destino);
  const est = estimativas(origem, destino);
  return (
    <>
      <DeOnde origem={origem} destino={destino} />
      <ul className="mp-sub-lista">
        <Opcao href={l.carro} icone="carro" titulo="Google Maps" desc="Carro ou moto, com o caminho de onde você está" />
        {l.waze && <Opcao href={l.waze} icone="waze" titulo="Waze" desc="Rota com o trânsito em tempo real" />}
        {ehApple() && <Opcao href={l.appleCarro} icone="mapa" titulo="Mapas da Apple" desc="Rota de carro no iPhone e no Mac" />}
        {(!est || est.pe) && <Opcao href={l.pe} icone="pe" titulo="A pé" desc={est?.pe ? `Cerca de ${est.pe} caminhando` : "Caminho a pé pelo Google Maps"} />}
        {l.uber && <Opcao href={l.uber} icone="carro" titulo="Uber" desc="Chama um carro com a igreja como destino" />}
      </ul>
    </>
  );
}

export function ConteudoTransporte({ origem, destino }: { origem: Origem | null; destino: Destino }) {
  const l = links(origem, destino);
  const { info, operadoras, cidade } = transporteDaCidade(destino.cidade);
  return (
    <>
      <DeOnde origem={origem} destino={destino} />
      <ul className="mp-sub-lista">
        <Opcao href={l.transito} icone="onibus" titulo="Google Maps" desc="Ônibus, metrô e trem com horários, de onde você está" />
        {ehApple() && <Opcao href={l.appleTransito} icone="trem" titulo="Mapas da Apple" desc="Transporte público no iPhone e no Mac" />}
      </ul>

      {info && (
        <div className="mp-sub-tarifas">
          <p className="mp-sub-secao">Tarifas em {cidade}</p>
          <ul>
            {info.opcoes.map((o) => (
              <li key={o.nome}>
                <svg viewBox="0 0 24 24" className="mp-sub-ico" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={ICONE_TRANSPORTE[o.icone]} />
                </svg>
                <span>
                  {o.nome}
                  {o.detalhe && <small> · {o.detalhe}</small>}
                </span>
                <strong>{o.tarifa}</strong>
              </li>
            ))}
          </ul>
          <p className="mp-sub-nota">
            Pagamento: {info.pagamento}. Tarifas de {info.atualizado}, sujeitas a mudança.
          </p>
          {info.nota && <p className="mp-sub-nota">{info.nota}</p>}
        </div>
      )}

      {operadoras.length > 0 && (
        <>
          <p className="mp-sub-secao">Linhas e itinerários{destino.cidade ? ` em ${cidade}` : ""}</p>
          <ul className="mp-sub-lista">
            {operadoras.map((o) => (
              <li key={o.nome}>
                <a href={o.site} target="_blank" rel="noopener" className="mp-sub-btn">
                  <span className="mp-sub-icone-txt">{o.sigla}</span>
                  <span className="mp-sub-nome">{o.nome}</span>
                  <span className="mp-sub-desc">{o.desc}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      {!info && !operadoras.length && (
        <p className="mp-sub-nota">
          O Google Maps mostra as linhas de ônibus{destino.cidade ? ` de ${destino.cidade}` : ""} com os horários de passagem. Para a tarifa, confira com a prefeitura.
        </p>
      )}
    </>
  );
}
