// © 2026 Domen Arnuš. Vse pravice pridržane.
// Skupno za obe strani: vsebina QR kode, vnosna polja in risanje kode.

const TELEFON = "041 394 879";
const EPOSTA = "elektro.novateh@gmail.com";
const PRIVZETO = "https://elektronovateh.onrender.com";
const SHRAMBA = "novateh-qr";

qrcode.stringToBytes = (s) => [...new TextEncoder().encode(s)];

const $ = (id) => document.getElementById(id);
const varno = (s) => s.replace(/[&<>"]/g, (z) => `&#${z.charCodeAt(0)};`);

const stanje = { nacin: "web", url: PRIVZETO };
try {
  const shranjeno = JSON.parse(localStorage.getItem(SHRAMBA)) || {};
  if (["web", "call", "email"].includes(shranjeno.nacin)) stanje.nacin = shranjeno.nacin;
  if (typeof shranjeno.url === "string" && shranjeno.url) stanje.url = shranjeno.url;
} catch { /* brez shrambe stran dela naprej s privzetim naslovom */ }

function celNaslov(vnos) {
  const s = vnos.trim();
  if (!s) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    return /\s/.test(s) || !(u.hostname.includes(".") || u.hostname === "localhost") ? null : u.href.replace(/^(https?:\/\/[^/]+)\/$/, "$1");
  } catch { return null; }
}

function vsebina() {
  if (stanje.nacin === "call") return { koda: "tel:+38641394879", naslov: TELEFON, opis: "Skeniraj in pokliči" };
  if (stanje.nacin === "email") return { koda: `mailto:${EPOSTA}`, naslov: EPOSTA, opis: "Skeniraj in piši" };
  const url = celNaslov(stanje.url);
  return url && { koda: url, naslov: url.replace(/^https?:\/\//, ""), opis: "Skeniraj za ogled spletne strani" };
}

function mreza(besedilo) {
  const q = qrcode(0, "H");
  q.addData(besedilo);
  q.make();
  const n = q.getModuleCount();
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => q.isDark(y, x)));
}

// Sosednja temna polja v vrsti so en pravokotnik, zato v izrisu ni belih las.
function pot(m, velja = () => true) {
  let d = "";
  m.forEach((vrsta, y) => {
    for (let x = 0; x < vrsta.length; x++) {
      if (!vrsta[x] || !velja(x, y)) continue;
      const od = x;
      while (x + 1 < vrsta.length && vrsta[x + 1] && velja(x + 1, y)) x++;
      d += `M${od} ${y}h${x - od + 1}v1h${od - x - 1}z`;
    }
  });
  return d;
}

const zasebni = (h) => /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(h);

function namig(url) {
  if (!url) return "Vpiši naslov, na primer elektro-novateh.si.";
  const h = new URL(url).hostname;
  if (h === "localhost" || h.startsWith("127.")) return "Ta naslov se odpre samo na tem računalniku, na telefonu ne.";
  if (zasebni(h)) return "Ta naslov dela samo v istem omrežju.";
  if (h.includes("ngrok")) return "Naslov ngrok je začasen. Ko se ustavi, koda ne dela več.";
  return "";
}

// Poišče naslov tega računalnika v domačem omrežju (za preizkus strani na telefonu).
async function omrezniNaslov() {
  const najdeni = new Set();
  const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
  pc.createDataChannel("");
  await new Promise((konec) => {
    pc.onicecandidate = (e) => {
      if (!e.candidate) return konec();
      for (const [ip] of e.candidate.candidate.matchAll(/\d{1,3}(\.\d{1,3}){3}/g)) if (zasebni(ip)) najdeni.add(ip);
    };
    pc.createOffer().then((o) => pc.setLocalDescription(o)).catch(konec);
    setTimeout(konec, 4000);
  });
  pc.close();
  return [...najdeni][0];
}

function prenesi(blob, ime) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = ime;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

// Poveže izbiro in polje za naslov, ob vsaki spremembi pokliče narisi(vsebina ali null).
function povezi(narisi) {
  const polje = $("url");
  const osvezi = () => {
    try { localStorage.setItem(SHRAMBA, JSON.stringify(stanje)); } catch { /* zasebno okno */ }
    const web = stanje.nacin === "web";
    const url = celNaslov(stanje.url);
    $("naslov").hidden = !web;
    $("namig").textContent = web ? namig(url) : "";
    $("namig").hidden = !$("namig").textContent;
    $("najdi").hidden = !(web && url && /^https?:\/\/(localhost|127\.)/.test(url));
    polje.setAttribute("aria-invalid", String(!url));
    let v = vsebina();
    try { if (v) v.mreza = mreza(v.koda); } catch {
      v = null;
      $("namig").textContent = "Naslov je predolg za QR kodo.";
      $("namig").hidden = false;
    }
    narisi(v);
  };
  polje.value = stanje.url;
  polje.addEventListener("input", () => { stanje.url = polje.value; osvezi(); });
  for (const r of document.querySelectorAll("[name=nacin]")) {
    r.checked = r.value === stanje.nacin;
    r.addEventListener("change", () => { stanje.nacin = r.value; osvezi(); });
  }
  $("najdi").addEventListener("click", async (e) => {
    e.target.disabled = true;
    const ip = await omrezniNaslov().catch(() => null);
    e.target.disabled = false;
    if (ip) {
      polje.value = stanje.url = `http://${ip}:${new URL(celNaslov(stanje.url)).port || 4000}`;
      osvezi();
    } else $("namig").textContent = "Brskalnik naslova ne pokaže. V ukazni vrstici zaženi ipconfig in prepiši IPv4.";
  });
  osvezi();
}
