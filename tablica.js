// © 2026 Domen Arnuš. Vse pravice pridržane.
// QR koda, vrezana v tablico na omari, in prenos čiste kode kot PNG.

const KODA = 616; // velikost kode na tablici (780 x 880)
let trenutna = null;

// Vrez: spodaj svetel rob, nato temna stena in malo svetlejše dno, odmaknjeno od svetlobe.
function vrezi(d, razred, id, enota) {
  const o = enota; // en slikovni delec tablice v enotah kode
  return `<g class="${razred}"><path d="${d}" fill="#fff" transform="translate(${1.6 * o} ${2 * o})"/><path d="${d}" fill="#03060d"/>
    <clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="#111a2e" transform="translate(${2.4 * o} ${3 * o})"/></g></g>`;
}

function napis(razred, y, velikost, barva, vsebina) {
  const sirina = vsebina.length * velikost * 0.62;
  const v = sirina > 660 ? Math.max(18, (velikost * 660) / sirina) : velikost;
  const s = v * vsebina.length * 0.62 > 670 ? `${vsebina.slice(0, 52)}…` : vsebina;
  return [["#fff", 1.4], [barva, 0]].map(([f, dy]) =>
    `<text class="${razred}" x="390" y="${y + dy}" font-size="${v}" fill="${f}">${varno(s)}</text>`).join("");
}

povezi((v) => {
  const t = $("tablica");
  $("prenesi").disabled = !v;
  t.classList.toggle("stara", !v);
  if (!v) return;
  const m = v.mreza;
  const prej = trenutna && trenutna.length === m.length ? trenutna : null;
  const enako = (x, y) => prej && prej[y][x];
  const n = m.length;
  t.setAttribute("aria-label", `QR koda: ${v.naslov}`);
  t.innerHTML = `<g transform="translate(${(780 - KODA) / 2} 78) scale(${KODA / n})">
      ${prej ? vrezi(pot(m, enako), "", "v1", n / KODA) : ""}
      ${vrezi(pot(m, (x, y) => !enako(x, y)), prej ? "novo" : "", "v2", n / KODA)}
    </g>
    ${napis("naslov", 768, 42, "#111a2e", v.naslov)}
    ${napis("", 813, 27, "#3a4358", v.opis)}`;
  trenutna = m;
});

$("prenesi").addEventListener("click", () => {
  const rob = 4;
  const n = trenutna.length + rob * 2;
  const k = Math.ceil(1200 / n);
  const c = document.createElement("canvas");
  c.width = c.height = n * k;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.setTransform(k, 0, 0, k, rob * k, rob * k);
  g.fillStyle = "#0b1020";
  g.fill(new Path2D(pot(trenutna)));
  c.toBlob((b) => prenesi(b, "elektro-novateh-qr.png"));
});
