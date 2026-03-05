import { useState, useMemo, useEffect } from "react";

const OK = {
  navy: "#0C2340", navyLight: "#1B3A5C", cyan: "#00BCD4", cyanLight: "#4DD0E1",
  cyanPale: "#E0F7FA", cyanMid: "#B2EBF2", white: "#FFFFFF", text: "#1E293B",
  textLight: "#64748B", gray: "#F1F5F9", grayBorder: "#E2E8F0", accent: "#00E5FF",
};

function fmt(n) { return new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n); }
function fmtDec(n) { return new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n); }
function getRedevanceParMenage(p) { if (p < 30) return 0; if (p < 50) return 3; if (p < 100) return 5; return 10; }

// Scrollable table wrapper for mobile with fade hint
function TW({ children }) {
  return (
    <div style={{ position: "relative" }}>
      <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch", marginLeft: -4, marginRight: -4, paddingLeft: 4, paddingRight: 4, scrollbarWidth: "thin" }}>{children}</div>
      <div className="scroll-fade" style={{ position: "absolute", top: 0, right: -4, width: 24, height: "100%", background: "linear-gradient(to right, transparent, rgba(241,245,249,0.9))", pointerEvents: "none", borderRadius: "0 10px 10px 0" }} />
    </div>
  );
}

function NI({ label, value, onChange, suffix = "", min = 0, max = 99999, step = 1, small = false }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
      <label style={{ fontSize: small ? 10 : 11, fontFamily: "'DM Sans',sans-serif", color: OK.textLight, fontWeight: 500 }}>{label}</label>
      <div className="val-box" style={{ display: "flex", alignItems: "center", gap: 5, background: OK.white, border: `1.5px solid ${OK.grayBorder}`, borderRadius: 7, padding: "6px 8px" }}>
        <input type="number" value={value} onChange={e => onChange(Math.max(min, Math.min(max, Number(e.target.value))))} min={min} max={max} step={step}
          style={{ border: "none", background: "transparent", width: "100%", minWidth: 40, maxWidth: 70, fontSize: 16, fontWeight: 600, fontFamily: "'Space Mono',monospace", color: OK.navy, outline: "none" }} />
        {suffix && <span style={{ fontSize: 11, color: OK.textLight, fontFamily: "'DM Sans',sans-serif", whiteSpace: "nowrap" }}>{suffix}</span>}
      </div>
    </div>
  );
}

function RO({ label, value }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
      <span style={{ fontSize: 11, fontFamily: "'DM Sans',sans-serif", color: OK.textLight, fontWeight: 500 }}>{label}</span>
      <div className="val-box" style={{ background: OK.cyanPale, border: `1.5px solid ${OK.cyanMid}`, borderRadius: 7, padding: "6px 8px", fontSize: 16, fontWeight: 600, fontFamily: "'Space Mono',monospace", color: OK.navy, overflow: "hidden", textOverflow: "ellipsis" }}>{value}</div>
    </div>
  );
}

function SC({ label, value, suffix = "€", accent = false, sub = null }) {
  return (
    <div style={{ background: accent ? `linear-gradient(135deg,${OK.navy},${OK.navyLight})` : OK.white, borderRadius: 10, padding: "12px 14px", border: accent ? "none" : `1px solid ${OK.grayBorder}`, flex: "1 1 140px", minWidth: 0, boxShadow: accent ? "0 4px 12px rgba(12,35,64,0.2)" : "none" }}>
      <div style={{ fontSize: 10, color: accent ? OK.cyanLight : OK.textLight, fontFamily: "'DM Sans',sans-serif", fontWeight: 500, marginBottom: 3, letterSpacing: "0.03em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: accent ? 18 : 15, fontWeight: 700, color: accent ? OK.white : OK.navy, fontFamily: "'Space Mono',monospace" }}>{value}<span style={{ fontSize: 10, fontWeight: 500, marginLeft: 2, opacity: 0.7 }}>{suffix}</span></div>
      {sub && <div style={{ fontSize: 10, color: accent ? OK.cyanLight : OK.textLight, fontFamily: "'DM Sans',sans-serif", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

const thW = { padding: "8px 8px", fontSize: 10, fontWeight: 700, color: "#FFF", textAlign: "left", letterSpacing: "0.03em", textTransform: "uppercase", fontFamily: "'DM Sans',sans-serif", whiteSpace: "nowrap" };
const thWR = { ...thW, textAlign: "right" };
const td = { padding: "7px 8px", fontSize: 12, fontFamily: "'DM Sans',sans-serif" };
const tdR = { ...td, textAlign: "right", whiteSpace: "nowrap" };

// =================== TAB 1: AVIS DE VALEUR ===================
function TabAvis() {
  const [pack, setPack] = useState(25);
  const [saisons, setSaisons] = useState([
    { nom: "BASSE SAISON", nuits: 252, prixBas: 50, prixHaut: 60, occuPess: 20, occuOpti: 30 },
    { nom: "MOYENNE SAISON", nuits: 56, prixBas: 80, prixHaut: 90, occuPess: 40, occuOpti: 60 },
    { nom: "HAUTE SAISON", nuits: 56, prixBas: 110, prixHaut: 120, occuPess: 70, occuOpti: 90 },
  ]);
  const upS = (i, k, v) => setSaisons(s => s.map((x, j) => j === i ? { ...x, [k]: v } : x));

  const rows = saisons.map(s => {
    const prixMoy = (s.prixBas + s.prixHaut) / 2;
    const netPess = s.nuits * prixMoy * (s.occuPess / 100);
    const netOpti = s.nuits * prixMoy * (s.occuOpti / 100);
    const honPess = netPess * (pack / 100);
    const honOpti = netOpti * (pack / 100);
    return { ...s, prixMoy, netPess, honPess, propPess: netPess - honPess, netOpti, honOpti, propOpti: netOpti - honOpti };
  });
  const totals = rows.reduce((a, r) => ({
    netPess: a.netPess + r.netPess, honPess: a.honPess + r.honPess, propPess: a.propPess + r.propPess,
    netOpti: a.netOpti + r.netOpti, honOpti: a.honOpti + r.honOpti, propOpti: a.propOpti + r.propOpti,
  }), { netPess: 0, honPess: 0, propPess: 0, netOpti: 0, honOpti: 0, propOpti: 0 });

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: OK.navy, marginBottom: 12 }}>Tableau pour avis de valeur propriétaire</div>
      <div style={{ padding: "8px 12px", background: "#EFF6FF", borderRadius: 8, border: "1px solid #BFDBFE", marginBottom: 12, display: "flex", alignItems: "flex-start", gap: 8 }}>
        <span style={{ fontSize: 14, lineHeight: 1 }}>ℹ️</span>
        <span style={{ fontSize: 11, color: "#1E40AF", lineHeight: 1.5 }}>Les prix nuitées renseignés sont les <strong>prix convenus avec le(s) propriétaire(s), hors frais de plateformes</strong> (Airbnb, Booking, etc.).</span>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
        <NI label="% Pack de gestion" value={pack} onChange={setPack} suffix="%" min={20} max={30} />
      </div>
      {saisons.map((s, i) => (
        <div key={i} className="card" style={{ background: OK.white, borderRadius: 10, padding: 12, border: `1px solid ${OK.grayBorder}`, marginBottom: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: OK.navy, marginBottom: 8 }}>{s.nom}</div>
          <div className="ig" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))", gap: 8 }}>
            <NI label={<><span className="lbl-desk">Nombre de nuitées</span><span className="lbl-mob">Nbre nuitées</span></>} value={s.nuits} onChange={v => upS(i, "nuits", v)} small />
            <NI label="Prix bas" value={s.prixBas} onChange={v => upS(i, "prixBas", v)} suffix="€" small />
            <NI label="Prix haut" value={s.prixHaut} onChange={v => upS(i, "prixHaut", v)} suffix="€" small />
            <RO label="Prix moyen" value={`${rows[i].prixMoy} €`} />
            <NI label="Occu. pess." value={s.occuPess} onChange={v => upS(i, "occuPess", v)} suffix="%" max={100} small />
            <NI label="Occu. opti." value={s.occuOpti} onChange={v => upS(i, "occuOpti", v)} suffix="%" max={100} small />
          </div>
        </div>
      ))}
      <TW>
        <div style={{ borderRadius: 10, overflow: "hidden", border: `2px solid ${OK.navy}`, marginBottom: 12, minWidth: 520 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: "'DM Sans',sans-serif" }}>
            <thead>
              <tr style={{ background: OK.navy }}>
                <th style={{ ...thW, borderRight: "2px solid rgba(255,255,255,0.2)" }} rowSpan={2}>Saison</th>
                <th style={{ ...thWR, textAlign: "center", background: "#1B3A5C", borderRight: "2px solid rgba(255,255,255,0.3)" }} colSpan={3}>Scénario Pessimiste</th>
                <th style={{ ...thWR, textAlign: "center", background: "#0f766e" }} colSpan={3}>Scénario Optimiste</th>
              </tr>
              <tr style={{ background: OK.navyLight }}>
                <th style={thWR}>Net Platef.</th><th style={thWR}>Honoraires</th><th style={{ ...thWR, borderRight: "2px solid rgba(255,255,255,0.3)" }}>Net Proprio</th>
                <th style={{ ...thWR, background: "#115e59" }}>Net Platef.</th><th style={{ ...thWR, background: "#115e59" }}>Honoraires</th><th style={{ ...thWR, background: "#115e59" }}>Net Proprio</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${OK.cyanMid}` }}>
                  <td style={{ ...td, fontWeight: 600, color: OK.navy, background: i % 2 === 0 ? OK.cyanPale : OK.white, borderRight: `2px solid ${OK.grayBorder}`, fontSize: 11 }}>{r.nom}</td>
                  <td style={{ ...tdR, background: i % 2 === 0 ? "#FFF8F0" : OK.white }}>{fmt(r.netPess)} €</td>
                  <td style={{ ...tdR, background: i % 2 === 0 ? "#FFF8F0" : OK.white }}>{fmt(r.honPess)} €</td>
                  <td style={{ ...tdR, fontWeight: 600, background: i % 2 === 0 ? "#FFF8F0" : OK.white, borderRight: `2px solid ${OK.grayBorder}` }}>{fmt(r.propPess)} €</td>
                  <td style={{ ...tdR, background: i % 2 === 0 ? "#F0FDFA" : OK.white }}>{fmt(r.netOpti)} €</td>
                  <td style={{ ...tdR, background: i % 2 === 0 ? "#F0FDFA" : OK.white }}>{fmt(r.honOpti)} €</td>
                  <td style={{ ...tdR, fontWeight: 600, background: i % 2 === 0 ? "#F0FDFA" : OK.white }}>{fmt(r.propOpti)} €</td>
                </tr>
              ))}
              <tr>
                <td style={{ ...td, fontWeight: 700, color: OK.white, background: OK.navy, borderRight: "2px solid rgba(255,255,255,0.3)" }}>TOTAL</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white, background: "#475569" }}>{fmt(totals.netPess)} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white, background: "#475569" }}>{fmt(totals.honPess)} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white, background: "#475569", fontSize: 13, borderRight: "2px solid rgba(255,255,255,0.3)" }}>{fmt(totals.propPess)} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white, background: OK.cyan }}>{fmt(totals.netOpti)} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white, background: OK.cyan }}>{fmt(totals.honOpti)} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white, background: OK.cyan, fontSize: 13 }}>{fmt(totals.propOpti)} €</td>
              </tr>
            </tbody>
          </table>
        </div>
      </TW>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <SC label="Revenus proprio pessimiste" value={fmt(totals.propPess)} suffix="€/an" />
        <SC label="Revenus proprio optimiste" value={fmt(totals.propOpti)} suffix="€/an" accent />
      </div>
      <div style={{ padding: "8px 12px", background: "#EFF6FF", borderRadius: 8, border: "1px solid #BFDBFE", marginTop: 10, display: "flex", alignItems: "flex-start", gap: 8 }}>
        <span style={{ fontSize: 14, lineHeight: 1 }}>ℹ️</span>
        <span style={{ fontSize: 11, color: "#1E40AF", lineHeight: 1.5 }}>Les revenus propriétaire affichés sont <strong>nets de frais de plateformes et de frais de gestion Ouikey ({pack}%)</strong>.</span>
      </div>
    </div>
  );
}

// =================== TAB 2: PRIX PLATEFORMES ===================
function TabPrix() {
  const [lignes, setLignes] = useState([
    { plateforme: "AIRBNB", frais: 15.5, prix: 100, tarifHT: 30 },
    { plateforme: "BOOKING", frais: 17, prix: 150, tarifHT: 30 },
    { plateforme: "OUIKEY", frais: 10, prix: 100, tarifHT: 30 },
  ]);
  const upL = (i, k, v) => setLignes(l => l.map((x, j) => j === i ? { ...x, [k]: v } : x));

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: OK.navy, marginBottom: 6 }}>Quel prix afficher sur les plateformes ?</div>
      <p style={{ fontSize: 12, color: OK.textLight, marginBottom: 14 }}>
        Calculez le prix TTC à entrer sur chaque plateforme pour que le propriétaire reçoive le prix convenu après déduction des frais.
      </p>
      {lignes.map((l, i) => {
        const menageTTC = Math.round(l.tarifHT * 1.2 * 100) / 100;
        const redevance = getRedevanceParMenage(menageTTC);
        const baseMenage = menageTTC + redevance;
        const prixMenagePlatef = l.plateforme === "OUIKEY"
          ? Math.round(baseMenage * (1 + l.frais / 100) * 100) / 100
          : Math.round((baseMenage / (1 - l.frais / 100)) * 100) / 100;
        return (
        <div key={i} className="card" style={{ background: OK.white, borderRadius: 10, padding: 14, border: `1px solid ${OK.grayBorder}`, marginBottom: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: OK.navy, marginBottom: 10 }}>{l.plateforme}</div>
          <div className="platef-layout" style={{ display: "grid", gridTemplateColumns: "1fr 3fr", gap: 10 }}>
            {/* Colonne gauche : % Frais, couvre toute la hauteur */}
            <div style={{ display: "flex" }}>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                <span style={{ fontSize: 11, fontFamily: "'DM Sans',sans-serif", color: OK.textLight, fontWeight: 500 }}>% Frais plateforme</span>
                <div style={{ background: OK.cyanPale, border: `1.5px solid ${OK.cyanMid}`, borderRadius: 7, padding: "6px 8px", fontSize: 16, fontWeight: 600, fontFamily: "'Space Mono',monospace", color: OK.navy, flex: 1, display: "flex", alignItems: "center" }}>{l.frais} %</div>
              </div>
            </div>
            {/* Colonne droite : nuitée + ménage empilés */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {/* Ligne nuitée */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <NI label={<><span className="lbl-desk">Prix nuitée convenu (hors frais)</span><span className="lbl-mob">Prix nuitée convenu</span></>} value={l.prix} onChange={v => upL(i, "prix", v)} suffix="€" />
                <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                  <span style={{ fontSize: 11, fontFamily: "'DM Sans',sans-serif", color: OK.textLight, fontWeight: 500 }}><span className="lbl-desk">Prix à entrer sur la plateforme</span><span className="lbl-mob">Px plateforme</span></span>
                  <div style={{ background: OK.cyan, borderRadius: 7, padding: "7px 10px", fontSize: 16, fontWeight: 700, fontFamily: "'Space Mono',monospace", color: OK.white }}>
                    {(() => { const r = Math.round((l.plateforme === "OUIKEY" ? l.prix * (1 + l.frais / 100) : l.prix / (1 - l.frais / 100)) * 100) / 100; return fmt(r % 1 === 0 ? r : Math.ceil(r)); })()} €
                  </div>
                </div>
              </div>
              {/* Ligne ménage */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10 }}>
                <NI label={<><span className="lbl-desk">Tarif ménage HT</span><span className="lbl-mob">Ménage HT</span></>} value={l.tarifHT} onChange={v => upL(i, "tarifHT", v)} suffix="€" />
                <RO label="Ménage TTC" value={`${fmtDec(menageTTC)}€`} />
                <RO label={<><span className="lbl-desk">Redevance Ouikey</span><span className="lbl-mob">Redevance</span></>} value={`${redevance}€`} />
                <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                  <span style={{ fontSize: 11, fontFamily: "'DM Sans',sans-serif", color: OK.textLight, fontWeight: 500 }}><span className="lbl-desk">Prix à entrer sur la plateforme</span><span className="lbl-mob">Px plateforme</span></span>
                  <div style={{ background: OK.cyan, borderRadius: 7, padding: "7px 10px", fontSize: 16, fontWeight: 700, fontFamily: "'Space Mono',monospace", color: OK.white }}>
                    {fmt(prixMenagePlatef % 1 === 0 ? prixMenagePlatef : Math.ceil(prixMenagePlatef))} €
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 8, fontSize: 11, color: OK.textLight }}>
            {l.plateforme === "OUIKEY"
              ? <span>Nuitée : {l.prix} € × (1 + {l.frais}%) = {fmtDec(l.prix * (1 + l.frais / 100))} € {Math.round(l.prix * (1 + l.frais / 100) * 100) / 100 % 1 !== 0 && <>→ arrondi à <strong>{fmt(Math.ceil(Math.round(l.prix * (1 + l.frais / 100) * 100) / 100))} €</strong></>}<br /><span style={{ color: OK.navy, fontWeight: 600 }}>Ouikey : les frais sont ajoutés au prix convenu</span></span>
              : <span>Nuitée : {l.prix} € / (1 - {l.frais}%) = {fmtDec(l.prix / (1 - l.frais / 100))} € {Math.round(l.prix / (1 - l.frais / 100) * 100) / 100 % 1 !== 0 && <>→ arrondi à <strong>{fmt(Math.ceil(Math.round(l.prix / (1 - l.frais / 100) * 100) / 100))} €</strong></>}</span>
            }
            <br />Ménage : ({fmtDec(menageTTC)} + {redevance}) {l.plateforme === "OUIKEY" ? `× (1 + ${l.frais}%)` : `/ (1 - ${l.frais}%)`} = {fmtDec(prixMenagePlatef)} € {prixMenagePlatef % 1 !== 0 && <>→ arrondi à <strong>{fmt(Math.ceil(prixMenagePlatef))} €</strong></>}
          </div>
        </div>
      );})}
    </div>
  );
}

// =================== TAB 3: SIMULATEUR ===================
function TabSimu() {
  const EMPTY = { plateforme: "Airbnb", prixNuitee: 0, nbNuitees: 0, menage: 0, linge: 0, taxes: 0 };
  const [lignes, setLignes] = useState([
    { plateforme: "Airbnb", prixNuitee: 100, nbNuitees: 3, menage: 50, linge: 20, taxes: 5 },
    { ...EMPTY }, { ...EMPTY },
  ]);
  const [pctGestion, setPctGestion] = useState(25);
  const [pctCIM] = useState(65);
  const FRAIS = { Airbnb: 15.5, Booking: 17, Ouikey: 10 };

  const upL = (i, k, v) => setLignes(l => l.map((x, j) => j === i ? { ...x, [k]: v } : x));
  const addLine = () => setLignes(l => [...l, { ...EMPTY }]);

  const rows = lignes.map(l => {
    const totalTTC = l.prixNuitee * l.nbNuitees;
    const totalVoyageur = totalTTC + l.menage + l.linge + l.taxes;
    const fraisPct = (FRAIS[l.plateforme] || 15.5) / 100;
    const frais = l.plateforme === "Ouikey" ? totalTTC * fraisPct : (totalTTC + l.menage) * fraisPct;
    const versOuikey = totalVoyageur - frais - l.taxes;
    const honorairesOuikey = (totalTTC - frais) * (pctGestion / 100);
    const totalProprio = totalVoyageur - l.taxes - l.linge - l.menage - frais - honorairesOuikey;
    const honorairesCIMTTC = honorairesOuikey * (pctCIM / 100);
    const honorairesCIMHT = honorairesCIMTTC / 1.2;
    return { ...l, totalTTC, totalVoyageur, frais, versOuikey, honorairesOuikey, totalProprio, honorairesCIMTTC, honorairesCIMHT };
  });

  const sum = (k) => rows.reduce((s, r) => s + r[k], 0);

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: OK.navy, marginBottom: 6 }}>Simulateur Ouikey — Détail par réservation</div>
      <p style={{ fontSize: 12, color: OK.textLight, marginBottom: 12 }}>Saisissez vos réservations ligne par ligne pour visualiser vos revenus nets.</p>

      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <NI label="Pack gestion" value={pctGestion} onChange={setPctGestion} suffix="%" max={100} />
        <RO label="Commission CIM" value={`${pctCIM} %`} />
      </div>

      {lignes.map((l, i) => (
        <div key={i} className="card" style={{ background: OK.white, borderRadius: 10, padding: 12, border: `1px solid ${OK.grayBorder}`, marginBottom: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: OK.navy }}>Réservation {i + 1}</div>
            <select value={l.plateforme} onChange={e => upL(i, "plateforme", e.target.value)}
              style={{ fontSize: 16, fontWeight: 600, padding: "4px 8px", borderRadius: 6, border: `1px solid ${OK.cyanMid}`, background: OK.cyanPale, color: OK.navy, fontFamily: "'DM Sans',sans-serif" }}>
              <option>Airbnb</option><option>Booking</option><option>Ouikey</option>
            </select>
          </div>
          <div className="ig-simu" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(85px, 1fr))", gap: 8 }}>
            <NI label="Prix nuitée" value={l.prixNuitee} onChange={v => upL(i, "prixNuitee", v)} suffix="€" small />
            <NI label={<><span className="lbl-desk">Nombre de nuitées</span><span className="lbl-mob">Nbre nuitées</span></>} value={l.nbNuitees} onChange={v => upL(i, "nbNuitees", v)} small />
            <NI label="Ménage" value={l.menage} onChange={v => upL(i, "menage", v)} suffix="€" small />
            <NI label="Linge" value={l.linge} onChange={v => upL(i, "linge", v)} suffix="€" small />
            <NI label="Taxe séj." value={l.taxes} onChange={v => upL(i, "taxes", v)} suffix="€" small />
          </div>
        </div>
      ))}
      <button onClick={addLine} style={{ width: "100%", padding: 10, borderRadius: 8, border: `2px dashed ${OK.cyanMid}`, background: OK.cyanPale, color: OK.navy, fontWeight: 600, fontSize: 13, cursor: "pointer", marginBottom: 14, fontFamily: "'DM Sans',sans-serif" }}>+ Ajouter une réservation</button>

      <TW>
        <div style={{ borderRadius: 10, overflow: "hidden", border: `2px solid ${OK.navy}`, marginBottom: 14, minWidth: 480 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: "'DM Sans',sans-serif" }}>
            <thead>
              <tr style={{ background: OK.navy }}>
                <th style={thW}>Ligne</th><th style={thWR}>Total voy.</th><th style={thWR}>Frais platef.</th>
                <th style={thWR}>Honor. Ouikey</th><th style={thWR}>Propriétaire</th><th style={thWR}>CIM HT</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => r.totalTTC > 0 && (
                <tr key={i} style={{ background: i % 2 === 0 ? OK.cyanPale : OK.white, borderBottom: `1px solid ${OK.cyanMid}` }}>
                  <td style={{ ...td, fontWeight: 600, color: OK.navy, fontSize: 11 }}>#{i + 1} {r.plateforme}</td>
                  <td style={tdR}>{fmtDec(r.totalVoyageur)} €</td>
                  <td style={tdR}>{fmtDec(r.frais)} €</td>
                  <td style={tdR}>{fmtDec(r.honorairesOuikey)} €</td>
                  <td style={tdR}>{fmtDec(r.totalProprio)} €</td>
                  <td style={tdR}>{fmtDec(r.honorairesCIMHT)} €</td>
                </tr>
              ))}
              <tr style={{ background: OK.cyan }}>
                <td style={{ ...td, fontWeight: 700, color: OK.white }}>TOTAL</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white }}>{fmtDec(sum("totalVoyageur"))} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white }}>{fmtDec(sum("frais"))} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white }}>{fmtDec(sum("honorairesOuikey"))} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white }}>{fmtDec(sum("totalProprio"))} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white, fontSize: 13 }}>{fmtDec(sum("honorairesCIMHT"))} €</td>
              </tr>
            </tbody>
          </table>
        </div>
      </TW>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <SC label="Total propriétaire" value={fmtDec(sum("totalProprio"))} suffix="€ TTC" />
        <SC label="Honoraires CIM HT" value={fmtDec(sum("honorairesCIMHT"))} suffix="€" accent />
      </div>
    </div>
  );
}

// =================== TAB 4: PERSONNELLE ===================
function TabPerso({ params, update, calculs }) {
  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: OK.navy, marginBottom: 12 }}>Moyenne Location France</div>
      <div className="card" style={{ background: OK.white, borderRadius: 10, padding: 12, border: `1px solid ${OK.grayBorder}`, marginBottom: 8 }}>
        <div className="ig" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 10 }}>
          <NI label="Prix nuitée TTC" value={params.prixNuitee} onChange={v => update("prixNuitee", v)} suffix="€" />
          <NI label="Nuitées / an" value={params.nuiteesAn} onChange={v => update("nuiteesAn", v)} suffix="nuits" />
          <RO label="Pack de gestion" value={`${params.packGestion} %`} />
        </div>
      </div>
      <div style={{ marginBottom: 16, padding: "8px 12px", background: OK.cyanPale, borderRadius: 7, fontSize: 12, color: OK.navy, border: `1px solid ${OK.cyanMid}` }}>
        Honoraires TTC / logement : <strong>{fmt(calculs.honorairesTTCParLogement)} €</strong>
      </div>

      <div style={{ fontSize: 13, fontWeight: 700, color: OK.navy, marginBottom: 12 }}>Moyenne Ménage France</div>
      <div className="card" style={{ background: OK.white, borderRadius: 10, padding: 12, border: `1px solid ${OK.grayBorder}`, marginBottom: 8 }}>
        <div className="ig" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 10 }}>
          <NI label="Prix ménage TTC" value={params.prixMenage} onChange={v => update("prixMenage", v)} suffix="€" />
          <NI label="Ménages / an" value={params.menagesParAn} onChange={v => update("menagesParAn", v)} suffix="×" />
          <RO label="Redevance Ouikey" value={`${calculs.redevanceParMenage}€/ménage`} />
        </div>
      </div>
      <div style={{ marginBottom: 16, padding: "8px 12px", background: OK.cyanPale, borderRadius: 7, fontSize: 12, color: OK.navy, border: `1px solid ${OK.cyanMid}` }}>
        Honoraires TTC ménage : <strong>{fmt(calculs.honorairesCIMMenageTTC)} €</strong>
      </div>

      <div style={{ fontSize: 13, fontWeight: 700, color: OK.navy, marginBottom: 12 }}>Ma rémunération</div>
      <div className="card" style={{ background: OK.white, borderRadius: 10, padding: 12, border: `1px solid ${OK.grayBorder}`, marginBottom: 14 }}>
        <div className="ig" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 10 }}>
          <NI label="Mes logements" value={params.mesLogements} onChange={v => update("mesLogements", v)} suffix="biens" />
          <RO label="% rémun. gestion" value={`${params.maCommission} %`} />
        </div>
      </div>

      <TW>
        <div style={{ borderRadius: 10, overflow: "hidden", border: `2px solid ${OK.navy}`, marginBottom: 14, minWidth: 440 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: "'DM Sans',sans-serif" }}>
            <thead><tr style={{ background: OK.navy }}>
              <th style={thW}>Niveau</th><th style={thWR}>Log.</th><th style={thWR}>CA HT gestion</th><th style={thWR}>CA HT ménage</th><th style={thWR}>% rém.</th><th style={thWR}>Commission HT</th>
            </tr></thead>
            <tbody><tr style={{ background: OK.cyanPale }}>
              <td style={{ ...td, fontWeight: 700, color: OK.navy }}>Moi</td>
              <td style={tdR}>{params.mesLogements}</td>
              <td style={tdR}>{fmt(calculs.monCAHTGestionTotal)} €</td>
              <td style={tdR}>{fmt(calculs.monCAHTMenageTotal)} €</td>
              <td style={tdR}>{params.maCommission} %</td>
              <td style={{ ...tdR, fontWeight: 700, color: OK.navy, fontFamily: "'Space Mono',monospace", fontSize: 13 }}>{fmt(calculs.totalDirectHT)} €</td>
            </tr></tbody>
          </table>
        </div>
      </TW>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <SC label="Gestion (×65%)" value={fmt(calculs.maCommissionGestion)} suffix="€ HT" />
        <SC label="Ménage net" value={fmt(calculs.monCAHTMenageTotal)} suffix="€ HT" />
        <SC label="Total / an" value={fmt(calculs.totalDirectHT)} suffix="€ HT" accent sub={`${fmt(calculs.totalDirectHT / 12)} € / mois`} />
      </div>
    </div>
  );
}

// =================== TAB 5: ÉQUIPE ===================
function TabEquipe({ params, update, calculs }) {
  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: OK.navy, marginBottom: 12 }}>Commissions réseau MLM</div>
      <div className="card" style={{ background: OK.white, borderRadius: 10, padding: 12, border: `1px solid ${OK.grayBorder}`, marginBottom: 12 }}>
        <div className="ig" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 10, marginBottom: 10 }}>
          <NI label="CIM parraine" value={params.parrainageParCIM} onChange={v => update("parrainageParCIM", v)} suffix="CIM" />
          <NI label="Biens / CIM" value={params.biensParCIM} onChange={v => update("biensParCIM", v)} suffix="biens" />
          <NI label="Filleuls directs" value={params.filleulsDirects} onChange={v => update("filleulsDirects", v)} suffix="CIM" />
        </div>
        <div className="ig" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 10 }}>
          <RO label="Prix nuitée" value={`${params.prixNuitee} €`} />
          <RO label="Nuitées / an" value={`${params.nuiteesAn}`} />
          <RO label="Pack gestion" value={`${params.packGestion} %`} />
        </div>
      </div>

      <div className="card" style={{ background: OK.white, borderRadius: 10, padding: 12, border: `1px solid ${OK.grayBorder}`, marginBottom: 14 }}>
        <div className="ig" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12 }}>
          <NI label="PONDÉRATION — Combien font le job" value={params.ponderation} onChange={v => update("ponderation", v)} suffix="%" max={100} />
          <div style={{ minWidth: 0 }}>
            <span style={{ fontSize: 11, color: OK.textLight, fontWeight: 500, fontFamily: "'DM Sans',sans-serif" }}>Taux de commission</span>
            <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
              {[1, 2, 3, 4].map(n => (
                <div key={n} style={{ background: OK.cyanPale, border: `1.5px solid ${OK.cyanMid}`, borderRadius: 6, padding: "4px 8px", fontSize: 11, fontWeight: 600, fontFamily: "'Space Mono',monospace", color: OK.navy }}>
                  N{n}:{params[`commNiveau${n}`]}%
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <TW>
        <div style={{ borderRadius: 10, overflow: "hidden", border: `2px solid ${OK.navy}`, marginBottom: 14, minWidth: 400 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: "'DM Sans',sans-serif" }}>
            <thead><tr style={{ background: OK.navy }}>
              <th style={thW}>Niveau</th><th style={thWR}>Nbre CIM</th><th style={thWR}>CA HT Total</th><th style={thWR}>% rém.</th><th style={thWR}>Rémunération HT</th>
            </tr></thead>
            <tbody>
              {calculs.niveaux.map((n, i) => (
                <tr key={n.niveau} style={{ background: i % 2 === 0 ? OK.cyanPale : OK.white, borderBottom: `1px solid ${OK.cyanMid}` }}>
                  <td style={{ ...td, fontWeight: 600, color: OK.navy }}>{n.niveau === 1 ? "1er" : `${n.niveau}e`} NIV</td>
                  <td style={tdR}>{n.nbCIM}</td><td style={tdR}>{fmt(n.caTotal)} €</td><td style={tdR}>{n.commRate} %</td>
                  <td style={{ ...tdR, fontWeight: 600, color: OK.navy, fontFamily: "'Space Mono',monospace" }}>{fmtDec(n.commission)} €</td>
                </tr>
              ))}
              <tr style={{ background: OK.cyan }}>
                <td style={{ ...td, fontWeight: 700, color: OK.white }}>TOTAL</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white }}>{calculs.totalCIM}</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white }}>{fmt(calculs.totalCAReseau)} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white }}>{fmtDec(calculs.sumCommRates)} %</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white, fontSize: 13, fontFamily: "'Space Mono',monospace" }}>{fmtDec(calculs.totalReseauHT)} €</td>
              </tr>
            </tbody>
          </table>
        </div>
      </TW>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <SC label="CIM réseau" value={calculs.totalCIM} suffix="CIM" />
        <SC label="Commission / an" value={fmt(calculs.totalReseauHT)} suffix="€ HT" accent sub={`${fmt(calculs.totalReseauHT / 12)} € / mois`} />
      </div>
    </div>
  );
}

// =================== TAB 6: SYNTHÈSE ===================
function TabSynthese({ calculs, params }) {
  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: OK.navy, marginBottom: 12 }}>Synthèse de vos revenus</div>
      <TW>
        <div style={{ borderRadius: 10, overflow: "hidden", border: `2px solid ${OK.navy}`, marginBottom: 16, minWidth: 360 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: "'DM Sans',sans-serif" }}>
            <thead><tr style={{ background: OK.navy }}>
              <th style={thW}>Source</th><th style={thWR}>Annuel HT</th><th style={thWR}>Mensuel HT</th>
            </tr></thead>
            <tbody>
              <tr style={{ background: OK.cyanPale, borderBottom: `1px solid ${OK.cyanMid}` }}>
                <td style={td}><div style={{ fontWeight: 600, color: OK.navy, fontSize: 11 }}>Gestion directe</div><div style={{ fontSize: 10, color: OK.textLight }}>{params.mesLogements} log.</div></td>
                <td style={tdR}>{fmt(calculs.totalDirectHT)} €</td><td style={tdR}>{fmt(calculs.totalDirectHT / 12)} €</td>
              </tr>
              {calculs.niveaux.map((n, i) => (
                <tr key={n.niveau} style={{ borderBottom: `1px solid ${OK.grayBorder}`, background: i % 2 === 0 ? OK.white : OK.gray }}>
                  <td style={td}><span style={{ fontWeight: 500, color: OK.navy, fontSize: 11 }}>{n.niveau === 1 ? "1er" : `${n.niveau}e`} Niv.</span> <span style={{ fontSize: 10, color: OK.textLight }}>({n.nbCIM}×{n.commRate}%)</span></td>
                  <td style={tdR}>{fmtDec(n.commission)} €</td><td style={tdR}>{fmtDec(n.commission / 12)} €</td>
                </tr>
              ))}
              <tr style={{ background: OK.cyan }}>
                <td style={{ ...td, fontWeight: 700, color: OK.white, fontSize: 12 }}>TOTAL</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white, fontSize: 14, fontFamily: "'Space Mono',monospace" }}>{fmt(calculs.totalAnnuelHT)} €</td>
                <td style={{ ...tdR, fontWeight: 700, color: OK.white, fontSize: 14, fontFamily: "'Space Mono',monospace" }}>{fmt(calculs.totalMensuelHT)} €</td>
              </tr>
            </tbody>
          </table>
        </div>
      </TW>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <SC label="Revenu annuel HT" value={fmt(calculs.totalAnnuelHT)} suffix="€" accent sub={`${fmt(calculs.totalMensuelHT)} € / mois`} />
        <SC label="Gestion" value={fmt(calculs.totalDirectHT)} suffix="€" sub={`${((calculs.totalDirectHT / (calculs.totalAnnuelHT || 1)) * 100).toFixed(0)}%`} />
        <SC label="Réseau" value={fmt(calculs.totalReseauHT)} suffix="€" sub={`${((calculs.totalReseauHT / (calculs.totalAnnuelHT || 1)) * 100).toFixed(0)}%`} />
      </div>
      <div className="card" style={{ background: OK.white, borderRadius: 10, padding: 14, border: `1px solid ${OK.grayBorder}` }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: OK.navy, marginBottom: 8 }}>Répartition</div>
        <div style={{ display: "flex", height: 32, borderRadius: 7, overflow: "hidden", background: OK.grayBorder }}>
          {calculs.totalAnnuelHT > 0 && (<>
            <div style={{ width: `${(calculs.totalDirectHT / calculs.totalAnnuelHT) * 100}%`, background: OK.navy, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: OK.white, transition: "width 0.3s", minWidth: 35 }}>{((calculs.totalDirectHT / calculs.totalAnnuelHT) * 100).toFixed(0)}%</div>
            <div style={{ width: `${(calculs.totalReseauHT / calculs.totalAnnuelHT) * 100}%`, background: OK.cyan, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: OK.white, transition: "width 0.3s", minWidth: 35 }}>{((calculs.totalReseauHT / calculs.totalAnnuelHT) * 100).toFixed(0)}%</div>
          </>)}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 10, color: OK.textLight }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}><div style={{ width: 10, height: 10, borderRadius: 3, background: OK.navy }} />Gestion</div>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}><div style={{ width: 10, height: 10, borderRadius: 3, background: OK.cyan }} />Réseau</div>
        </div>
      </div>
    </div>
  );
}

// =================== MAIN ===================
export default function OuikeyMatrice() {
  const [params, setParams] = useState({
    prixNuitee: 81, nuiteesAn: 160, packGestion: 25, biensParCIM: 5,
    mesLogements: 1, maCommission: 65,
    filleulsDirects: 5, parrainageParCIM: 2, ponderation: 50,
    prixMenage: 35, menagesParAn: 25,
    commNiveau1: 7, commNiveau2: 3, commNiveau3: 3, commNiveau4: 4,
  });
  const [activeTab, setActiveTab] = useState("perso");

  useEffect(() => {
    const iconB64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAIAAACyr5FlAAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAAGYktHRAD/AP8A/6C9p5MAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAAHdElNRQfqAhsOAjiWeeasAAADr3pUWHRSYXcgcHJvZmlsZSB0eXBlIHhtcAAAWIXVWVuSm0AM/NcpcoRBmpHgOJjHX6rymeOnNRgzrLHXNkkF7LLXMBqpW2oJ1qbfP3/RDzxEQyTpZLTaglYqetFkkYOyJjVtdJCebRgvl8vIhvONRj+TTFLsJcTeQhTY1tpQrK01bExibRxSVPyFQxFsYpNRhtBKZ7W0Vis2au/BtOLgx9rpYOJr5BGAJuroOKSdFm7mQHJ1xbBRaRPHGPWLG6wRFt1VbRHPIC22jpYfPBiseNARhsajVNL4E5+CMN4Z7/0UgHsyMeTCo1vNvUfAekYRWg4LEsBAakCctbEA+wYcBiC7rhNoMWKCiCNj8+1r4LHKaOFA+R59Dj1oRYuRO7vGGVDBUXuYIXswBC0eJMwZ81DSrQK0FLPpvFySSSisVctKuQa0zULLxUNggw0pGpijaq4SztlwugxkaUExu1tjiZ63hByBUILQBmQZ1ZDEkBqq1efjjsetbcuuOQRtxkjQeoxNdt+4W2EvCj41qCxcSMyhIF+tcmgIMsGswnLlZlB0gF4qMbygAxzfYyrCLJRpAw/0dUWTnCpeivcGrmMO0eCo/kqb1lufJRV9iAKATH0rjef16o6eG5al57EsfikYX6EtzWzkpVBb6XJpHCo75/0OWxqMHnUYDGVjLoQs026ZCW6Hdwiyg7AwfXwC3LqqWndVdto6Hry6MncLdu+1zuLTjso481Glg5rjzCPHta3QeHIP5JFjB+YGsMIheuWaPL3hhHs4Tt9VzFcoV6TA5EvbVLarNReB9lZrLhZ9rRaEGLfm+DwJ58vEMvymHXStk6zrdHXnY9bnZu3FRi6L/GWihRUtZt/n4Vka6J083KUhXzKnNNCLeaihl7B9EZjc0Wp4gpbPADw7ZERcgKZ+eebaJznk6DR8pjNDZTkgGgnX3oogmQab0VvxohiZ0a/qnhsYS4+rQgULvyOAMFNMklq3wMWLs85BO7LbUJ67ludP56c45LHutwvdNOKlzyWY8vEQP71eq9JqupW4ncW9Cq1vVtbD9p0nfbbt3zr6lMwRqZVcjoFoh6PHhTkhtVdVdgpqn7XMQan9jf4/CrXVffYhEO1w9Kgwp6T2mspOQu2Tljkstf39fxxqq//7D4Foh6PtwpyU2isqOw2191vmwNT29v+RqE1cjoRoh6OtwpyW2vcqOxG1d1vm0NT29f+xqDmXYyHa4ei+MP8b0Q5H/m3axo+Mafrmj43Mph8I6Q9TEdV765RzNwAAKs1JREFUeNrtfXmcZVV19dr7nHvfe1XVNXT1CDRzAyogDSoYcQBRREQ0iuKIP42aX2LUT436ab4MGjUOMSYxTnFIDJo4xDmKouCAgpooqKDI0DRzj1XVNbzhnrPX98e599UrGhAN0l3J3b+iu6h+9erVu+vuYe211xGSqK22OzOt34LaanDUVoOjttpqcNRWg6O2Ghy11eCorQZHbTU4aqvBUVsNjtpqcNRWg6O2Ghy11eCorQZHbTU4aqvBUVtttdXgqK0GR201OGqrwVFbDY7aanDUVoOjthoctdXgqK0GR2211VaDo7YaHLXV4KitBkdtNThqq8FRWw2O2mpw1FaDo7baanDUVoOjthoctdXgqK0GR201OGqrwVFbDY7aanDUVoOjttpqcNRWg6O2Ghy11eCorQZHbTU4aqvBUVsNjtpqcNRWg6O22mpw1FaDo7YaHLXV4KitBkdtNThqq8FRWw2O2mpw1FaDo7ZlZP8f+cst4bCWRi4AAAC0ZVhJZklJKgAIAAAABgASAQMAAQAAAAEAAAAaAQUAAQAAAFYAAAAbAQUAAQAAAF4AAAAoAQMAAQAAAAIAAAATAgMAAQAAAAEAAABphwQAAQAAAGYAAAAAAAAAYAAAAAEAAABgAAAAAQAAAAYAAJAHAAQAAAAwMjEwAZEHAAQAAAABAgMAAKAHAAQAAAAwMTAwAaADAAEAAAD//wAAAqADAAEAAAAqBAAAA6ADAAEAAAAqBAAAAAAAAGX91OkAAAAVdEVYdGV4aWY6Q29sb3JTcGFjZQA2NTUzNXt7AG4AAAAgdEVYdGV4aWY6Q29tcG9uZW50c0NvbmZpZ3VyYXRpb24ALi4uavKhZAAAABN0RVh0ZXhpZjpFeGlmT2Zmc2V0ADEwMnNCKacAAAAVdEVYdGV4aWY6RXhpZlZlcnNpb24AMDIxMLh2VngAAAAZdEVYdGV4aWY6Rmxhc2hQaXhWZXJzaW9uADAxMDAS1CisAAAAGXRFWHRleGlmOlBpeGVsWERpbWVuc2lvbgAxMDY2eKfyNwAAABl0RVh0ZXhpZjpQaXhlbFlEaW1lbnNpb24AMTA2NsFcKd8AAAAXdEVYdGV4aWY6WUNiQ3JQb3NpdGlvbmluZwAxrA+AYwAAABF0RVh0cGRmOkF1dGhvcgBPdWlrZXmh3VzLAAAAXXRFWHR4bXA6Q3JlYXRvclRvb2wAQ2FudmEgKFJlbmRlcmVyKSBkb2M9REFGOVRqZEttOEEgdXNlcj1VQUY0Y3A1VFNaQSBicmFuZD1CQUY0Y2d5cGxCQSB0ZW1wbGF0ZT0uxdNDAAAAAElFTkSuQmCC";
    // Apple touch icon
    let link = document.querySelector("link[rel='apple-touch-icon']");
    if (!link) { link = document.createElement("link"); link.rel = "apple-touch-icon"; document.head.appendChild(link); }
    link.href = iconB64;
    // Standard favicon
    let fav = document.querySelector("link[rel='icon']");
    if (!fav) { fav = document.createElement("link"); fav.rel = "icon"; document.head.appendChild(fav); }
    fav.href = iconB64; fav.type = "image/png";
    // PWA meta
    let meta = document.querySelector("meta[name='apple-mobile-web-app-capable']");
    if (!meta) { meta = document.createElement("meta"); meta.name = "apple-mobile-web-app-capable"; meta.content = "yes"; document.head.appendChild(meta); }
    let title = document.querySelector("title");
    if (!title) { title = document.createElement("title"); document.head.appendChild(title); }
    title.textContent = "Matrice Ouikey";
  }, []);
  const update = (k, v) => setParams(p => ({ ...p, [k]: v }));

  const calculs = useMemo(() => {
    const p = params;
    const honorairesTTCParLogement = p.prixNuitee * p.nuiteesAn * (p.packGestion / 100);
    const redevanceParMenage = getRedevanceParMenage(p.prixMenage);
    const honorairesCIMMenageTTC = (p.prixMenage * p.menagesParAn) - (redevanceParMenage * p.menagesParAn);
    const caHTMenageParLogement = honorairesCIMMenageTTC / 1.2;
    const monCAHTGestionTotal = p.mesLogements * (honorairesTTCParLogement / 1.2);
    const monCAHTMenageTotal = p.mesLogements * caHTMenageParLogement;
    const maCommissionGestion = monCAHTGestionTotal * (p.maCommission / 100);
    const totalDirectHT = maCommissionGestion + monCAHTMenageTotal;
    const commRates = [p.commNiveau1, p.commNiveau2, p.commNiveau3, p.commNiveau4];
    const niveaux = []; let nbCIM = p.filleulsDirects;
    for (let i = 0; i < 4; i++) {
      const nbActifs = nbCIM * (p.ponderation / 100);
      const caTotal = nbActifs * p.biensParCIM * honorairesTTCParLogement;
      niveaux.push({ niveau: i + 1, nbCIM, nbActifs, caTotal, commRate: commRates[i], commission: caTotal * (commRates[i] / 100) });
      nbCIM *= p.parrainageParCIM;
    }
    return {
      honorairesTTCParLogement, redevanceParMenage, honorairesCIMMenageTTC, monCAHTGestionTotal, monCAHTMenageTotal, maCommissionGestion, totalDirectHT, niveaux,
      totalCAReseau: niveaux.reduce((s, n) => s + n.caTotal, 0),
      totalReseauHT: niveaux.reduce((s, n) => s + n.commission, 0),
      totalCIM: niveaux.reduce((s, n) => s + n.nbCIM, 0),
      sumCommRates: commRates.reduce((s, r) => s + r, 0),
      totalAnnuelHT: totalDirectHT + niveaux.reduce((s, n) => s + n.commission, 0),
      totalMensuelHT: (totalDirectHT + niveaux.reduce((s, n) => s + n.commission, 0)) / 12,
    };
  }, [params]);

  const tabs = [
    { id: "avis", label: "Avis de valeur", group: "terrain" },
    { id: "prix", label: "Prix plateformes", group: "terrain" },
    { id: "simu", label: "Simulateur", group: "terrain" },
    { id: "perso", label: "Rémunération perso", group: "vision" },
    { id: "equipe", label: "Rémunération équipe", group: "vision" },
    { id: "synthese", label: "Synthèse globale", group: "vision" },
  ];

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: OK.gray, minHeight: "100vh", color: OK.text, maxWidth: "100vw", overflowX: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
      <style>{`
        input[type="number"] { -moz-appearance: textfield; }
        input[type="number"]::-webkit-outer-spin-button,
        input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        * { box-sizing: border-box; }
        select { -webkit-appearance: none; appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%230C2340' d='M6 8L1 3h10z'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 8px center; padding-right: 24px !important; }
        .tab-scroll::-webkit-scrollbar { display: none; }
        .scroll-fade { display: none; }
        .grid-3col { grid-template-columns: 1fr 1fr 1fr; align-items: end; }
        .grid-menage { grid-template-columns: 1fr 1fr 1fr 1fr; align-items: end; }
        .lbl-mob { display: none; }
        .lbl-desk { white-space: nowrap; }
        .ig-simu { display: grid; grid-template-columns: repeat(auto-fill, minmax(85px, 1fr)); gap: 8px; }
        @media (min-width: 561px) {
          .content-area { padding: 20px 28px 32px !important; }
          .ig { gap: 20px !important; }
          .card { padding: 16px 18px !important; }
          .ig-simu { grid-template-columns: 1fr 1.4fr 1fr 1fr 1fr !important; gap: 20px !important; }
        }
        @media (max-width: 560px) {
          .scroll-fade { display: block !important; }
          .tab-scroll button { padding: 10px 10px !important; font-size: 10px !important; }
          .grid-3col { grid-template-columns: 1fr !important; }
          .grid-menage { grid-template-columns: 1fr 1fr !important; }
          .platef-layout { grid-template-columns: 1fr !important; }
          .lbl-desk { display: none; }
          .lbl-mob { display: inline; }
          .val-box { min-height: 38px !important; display: flex !important; align-items: center !important; }
        }
      `}</style>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg,${OK.navy},${OK.navyLight})`, padding: "20px 16px 14px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: `${OK.cyan}12` }} />
        <div style={{ position: "relative" }}>
          <div style={{ fontSize: 10, color: OK.cyan, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4 }}>OUIKEY — OUTILS CIM</div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: OK.white, lineHeight: 1.2 }}>MATRICE OUIKEY</h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-scroll" style={{ display: "flex", gap: 0, background: OK.navy, borderBottom: `3px solid ${OK.cyan}`, overflowX: "auto", WebkitOverflowScrolling: "touch", msOverflowStyle: "none", scrollbarWidth: "none" }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{
              flex: "0 0 auto", padding: "10px 14px", fontSize: 11,
              fontWeight: activeTab === tab.id ? 700 : 500,
              color: activeTab === tab.id
                ? (tab.group === "terrain" ? OK.cyan : "#A78BFA")
                : "rgba(255,255,255,0.45)",
              background: activeTab === tab.id
                ? (tab.group === "terrain" ? `${OK.cyan}15` : "rgba(167,139,250,0.12)")
                : "transparent",
              border: "none",
              borderBottom: activeTab === tab.id
                ? `3px solid ${tab.group === "terrain" ? OK.cyan : "#A78BFA"}`
                : "3px solid transparent",
              cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
              marginBottom: -3, whiteSpace: "nowrap",
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="content-area" style={{ padding: "16px 12px 28px" }}>
        {activeTab === "avis" && <TabAvis />}
        {activeTab === "prix" && <TabPrix />}
        {activeTab === "simu" && <TabSimu />}
        {activeTab === "perso" && <TabPerso params={params} update={update} calculs={calculs} />}
        {activeTab === "equipe" && <TabEquipe params={params} update={update} calculs={calculs} />}
        {activeTab === "synthese" && <TabSynthese params={params} calculs={calculs} />}

        <div style={{ marginTop: 20, padding: "10px 12px", background: OK.white, borderRadius: 8, border: `1px solid ${OK.grayBorder}`, fontSize: 10, color: OK.textLight, textAlign: "center", lineHeight: 1.5, fontStyle: "italic" }}>
          Les chiffres ne sont que des projections et peuvent ne pas refléter la réalité en fonction de plusieurs facteurs (zone géographique, période, type de logement, conjoncture...)
          <br /><span style={{ fontWeight: 700, color: OK.navy, fontStyle: "normal", fontSize: 11 }}>OUIKEY © 2026</span>
        </div>
      </div>
    </div>
  );
}
