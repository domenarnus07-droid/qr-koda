// © 2026 Domen Arnuš. Vse pravice pridržane.
// Izkaznica 85 x 54 mm je en sam SVG: iz njega nastanejo predogled, tisk, PNG in PDF.

const S = 85, V = 54, ROB = 3;
const TEME = {
  temna: { a: "#1b1214", b: "#0b0b0d", ime: "#fff", tekst: "#f1f1f3", tiho: "#a3a3aa", strela: "#fff", moc: 0.045 },
  svetla: { a: "#fff", b: "#f3f3f5", ime: "#151517", tekst: "#26262a", tiho: "#6b6b73", strela: "#c00", moc: 0.055 },
};
const IKONE = [
  ["M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5z", "Destrnik 49B, 2253 Destrnik"],
  ["M6.62 10.79a15.150 15.150 0 0 0 6.590 6.590l2.200-2.200a1 1 0 0 1 1.020-.240 11.400 11.400 0 0 0 3.570.570 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.200 2.450.570 3.570a1 1 0 0 1-.250 1.020z", TELEFON],
  ["M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z", EPOSTA],
  ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 17.930A8 8 0 0 1 4.210 10.210L9 15v1a2 2 0 0 0 2 2zm6.900-2.540A2 2 0 0 0 16 16h-1v-3a1 1 0 0 0-1-1H8v-2h2a1 1 0 0 0 1-1V7h2a2 2 0 0 0 2-2v-.410a8 8 0 0 1 2.900 12.800z", "www.elektro-novateh.si"],
];
const izbor = { tema: "temna", ime: "", tiskarna: false };
let mrezaKode = null;

function risba() {
  const t = TEME[izbor.tema];
  const n = mrezaKode.length;
  const zacetek = izbor.ime ? 32.1 : 26.6;
  const korak = izbor.ime ? 4.95 : 6.25;
  const vrstice = IKONE.map(([d, besedilo], i) => {
    const y = zacetek + i * korak;
    return `<path d="${d}" fill="${izbor.tema === "temna" ? "#f03030" : "#c00"}" transform="translate(7 ${y - 1.6}) scale(.1333)"/>
      <text x="12.2" y="${y + 0.92}" font-size="2.6" font-weight="500" fill="${t.tekst}">${besedilo}</text>`;
  }).join("");
  return `<defs><linearGradient id="oz" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${t.a}"/><stop offset="1" stop-color="${t.b}"/></linearGradient></defs>
    <g font-family="Inter, sans-serif">
    <rect x="${-ROB}" y="${-ROB}" width="${S + 2 * ROB}" height="${V + 2 * ROB}" fill="url(#oz)"/>
    <path d="M27 7 14 27h8l-4 15 17-20h-8z" fill="${t.strela}" opacity="${t.moc}" transform="translate(12 -17) scale(1.75)"/>
    <rect x="${-ROB}" y="${-ROB}" width="${ROB + 2.4}" height="${V + 2 * ROB}" fill="#c00"/>
    <g transform="translate(6.450 5.450) scale(.265)"><circle cx="24" cy="24" r="22" fill="#c00"/><path d="M24 2a22 22 0 0 1 0 44z" fill="#2b2b2b"/><path d="M27 7 14 27h8l-4 15 17-20h-8z" fill="#fff"/></g>
    <text x="21.2" y="10" font-family="Montserrat, sans-serif" font-size="3.300" font-weight="700" letter-spacing=".42" fill="${izbor.tema === "temna" ? "#f03030" : "#c00"}">ELEKTRO</text>
    <text x="21" y="15.900" font-family="Montserrat, sans-serif" font-size="6.400" font-weight="800" letter-spacing="-.08" fill="${t.ime}">Novateh<tspan font-family="Inter, sans-serif" font-size="2.500" font-weight="500" letter-spacing="0" dx="1.200" fill="${t.tiho}">d.o.o.</tspan></text>
    ${izbor.ime ? `<text x="7" y="26.900" font-size="3.500" font-weight="700" fill="${t.ime}">${varno(izbor.ime)}</text>` : ""}
    ${vrstice}
    <rect x="53" y="22.600" width="26" height="26" rx="1.300" fill="#fff"${izbor.tema === "svetla" ? ' stroke="#d9d9de" stroke-width=".150"' : ""}/>
    <path d="${pot(mrezaKode)}" fill="#0c0c0e" transform="translate(55 24.600) scale(${22 / n})"/></g>`;
}

const svg = (polje, notranjost, dodatno = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${polje}"${dodatno}>${notranjost}</svg>`;

// Položaji na listu A4 v mm (levi zgornji kot obrezane kartice).
function polozaji() {
  const [vrst, razmik] = izbor.tiskarna ? [4, 2 * ROB + 6] : [5, 3];
  const x0 = (210 - 2 * S - razmik) / 2, y0 = (297 - vrst * V - (vrst - 1) * razmik) / 2;
  return Array.from({ length: vrst * 2 }, (_, i) => [x0 + (i % 2) * (S + razmik), y0 + (i >> 1) * (V + razmik)]);
}

// Rezalne oznake: kratke črte zunaj porezave, ob vsakem vogalu dve.
function oznake([x, y]) {
  const d = 2.7, r = [];
  for (const [vx, sx] of [[x, -1], [x + S, 1]]) for (const [vy, sy] of [[y, -1], [y + V, 1]])
    r.push([vx + sx * ROB, vy, vx + sx * (ROB + d), vy], [vx, vy + sy * ROB, vx, vy + sy * (ROB + d)]);
  return r;
}

function osvezi() {
  for (const g of ["pdf", "natisni", "png"]) $(g).disabled = !mrezaKode;
  $("izkaznica").style.opacity = $("list").style.opacity = mrezaKode ? 1 : 0.35;
  if (!mrezaKode) return;
  const kartica = risba();
  $("izkaznica").innerHTML = svg(`0 0 ${S} ${V}`, kartica, ' role="img" aria-label="Izkaznica"');
  const r = izbor.tiskarna ? ROB : 0;
  const p = polozaji();
  $("list").innerHTML = svg("0 0 210 297", `<symbol id="k" viewBox="${-r} ${-r} ${S + 2 * r} ${V + 2 * r}">${kartica.replace('id="oz"', 'id="ozL"').replace("url(#oz)", "url(#ozL)")}</symbol>
    ${p.map(([x, y]) => `<use href="#k" x="${x - r}" y="${y - r}" width="${S + 2 * r}" height="${V + 2 * r}"/>${r ? "" : `<rect x="${x}" y="${y}" width="${S}" height="${V}" fill="none" stroke="#c9c9ce" stroke-width=".1"/>`}`).join("")}
    ${r ? `<path d="${p.flatMap(oznake).map(([a, b, c, d]) => `M${a} ${b}L${c} ${d}`).join("")}" stroke="#000" stroke-width=".1"/>` : ""}`,
    ` role="img" aria-label="List A4, ${p.length} izkaznic"`);
}

// Slika nima dostopa do pisav strani, zato gredo vanjo skupaj s SVG-jem.
let pisave;
const vgrajenePisave = () => pisave ??= (async () => {
  let css = await (await fetch("slog.css")).text();
  css = css.match(/@font-face\s*{[^}]+}/g).join("");
  for (const pot of new Set(css.match(/fonts\/[\w-]+\.woff2/g))) {
    const b = await (await fetch(pot)).blob();
    const podatki = await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); });
    css = css.replaceAll(pot, podatki);
  }
  return css;
})();

async function platno(rob) {
  const w = S + 2 * rob, h = V + 2 * rob, naMm = 600 / 25.4;
  const c = document.createElement("canvas");
  c.width = Math.round(w * naMm);
  c.height = Math.round(h * naMm);
  const vir = svg(`${-rob} ${-rob} ${w} ${h}`, `<style>${await vgrajenePisave()}</style>${risba()}`, ` width="${c.width}" height="${c.height}"`);
  const slika = new Image();
  slika.src = URL.createObjectURL(new Blob([vir], { type: "image/svg+xml" }));
  await slika.decode();
  const g = c.getContext("2d");
  g.drawImage(slika, 0, 0, c.width, c.height);
  await new Promise((ok) => setTimeout(ok, 150)); // Safari pisave v sliki naloži šele po prvem izrisu
  g.drawImage(slika, 0, 0, c.width, c.height);
  URL.revokeObjectURL(slika.src);
  return c;
}

const vBlob = (c, vrsta, kakovost) => new Promise((ok) => c.toBlob(ok, vrsta, kakovost));

// PDF z eno sliko, ki je na listu položena večkrat.
async function pdf() {
  const rob = izbor.tiskarna ? ROB : 0;
  const c = await platno(rob);
  const slika = new Uint8Array(await (await vBlob(c, "image/jpeg", 0.95)).arrayBuffer());
  const pt = (mm) => ((mm * 72) / 25.4).toFixed(3);
  const p = polozaji();
  let risanje = p.map(([x, y]) => `q ${pt(S + 2 * rob)} 0 0 ${pt(V + 2 * rob)} ${pt(x - rob)} ${pt(297 - y - V - rob)} cm /K Do Q`).join("\n");
  if (rob) risanje += `\n0.25 w 0 G\n${p.flatMap(oznake).map(([a, b, d, e]) => `${pt(a)} ${pt(297 - b)} m ${pt(d)} ${pt(297 - e)} l S`).join("\n")}`;
  else risanje += `\n0.25 w 0.79 G\n${p.map(([x, y]) => `${pt(x)} ${pt(297 - y - V)} ${pt(S)} ${pt(V)} re S`).join("\n")}`;
  const deli = [], mesta = [];
  let dolzina = 0;
  const dodaj = (d) => { const b = typeof d === "string" ? new TextEncoder().encode(d) : d; deli.push(b); dolzina += b.length; };
  const predmet = (glava, tok) => {
    mesta.push(dolzina);
    dodaj(`${mesta.length} 0 obj\n${glava}\n`);
    if (tok) { dodaj("stream\n"); dodaj(tok); dodaj("\nendstream\n"); }
    dodaj("endobj\n");
  };
  dodaj("%PDF-1.4\n");
  predmet("<</Type/Catalog/Pages 2 0 R>>");
  predmet("<</Type/Pages/Kids[3 0 R]/Count 1>>");
  predmet(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pt(210)} ${pt(297)}]/Contents 4 0 R/Resources<</XObject<</K 5 0 R>>>>>>`);
  predmet(`<</Length ${risanje.length}>>`, risanje);
  predmet(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${slika.length}>>`, slika);
  const xref = dolzina;
  dodaj(`xref\n0 ${mesta.length + 1}\n0000000000 65535 f \n${mesta.map((m) => `${String(m).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<</Size ${mesta.length + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(deli, { type: "application/pdf" });
}

function obKliku(id, delo) {
  $(id).addEventListener("click", async () => {
    $("napaka").hidden = true;
    $(id).disabled = true;
    try { await delo(); } catch {
      $("napaka").textContent = "Datoteke ni bilo mogoče pripraviti. Osveži stran in poskusi znova.";
      $("napaka").hidden = false;
    }
    $(id).disabled = !mrezaKode;
  });
}
obKliku("pdf", async () => prenesi(await pdf(), "elektro-novateh-izkaznice.pdf"));
obKliku("png", async () => prenesi(await vBlob(await platno(0), "image/png"),
  `elektro-novateh-izkaznica${izbor.ime ? `-${izbor.ime.replace(/\s+/g, "-")}` : ""}.png`));
$("natisni").addEventListener("click", () => window.print());

$("ime").addEventListener("input", (e) => { izbor.ime = e.target.value.trim(); osvezi(); });
$("tiskarna").addEventListener("change", (e) => { izbor.tiskarna = e.target.checked; osvezi(); });
for (const r of document.querySelectorAll("[name=tema]")) r.addEventListener("change", () => { izbor.tema = r.value; osvezi(); });

povezi((v) => { mrezaKode = v && v.mreza; osvezi(); });
