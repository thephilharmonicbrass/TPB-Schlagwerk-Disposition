// Browser-Prüfung der Schlagwerk-Disposition (Härtungsplan B2, Schutzkopf): alle Bedienelemente ohne
// Verstoß gegen den Schutzkopf, eingeschleuster Code läuft nicht, kein Abruf bei fremden Servern,
// 320–390 px ohne seitliches Scrollen (F-013), PDF wird erzeugt.
// Aufruf aus dem Hauptordner: node .github/pruefung/schlagwerk-test.js   (Playwright mit Chromium nötig)
"use strict";
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const http = require("http");

const ROOT = path.resolve(__dirname, "../..");
const PORT = 8781;
const BASE = "http://localhost:" + PORT + "/TPB-Schlagwerk-Disposition/";
const TYP = { ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".css": "text/css; charset=utf-8", ".woff2": "font/woff2" };

const results = [];
const check = (ok, text) => results.push((ok ? "ok     " : "FEHLER ") + text);

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!p.startsWith("/TPB-Schlagwerk-Disposition/")) { res.writeHead(404); return res.end(); }
  let f = path.join(ROOT, p.slice("/TPB-Schlagwerk-Disposition".length));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYP[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch();
  const verstoesse = [], fehler = [], extern = new Set();

  async function neueSeite(breite, vorher) {
    const ctx = await browser.newContext({ viewport: { width: breite, height: 800 }, acceptDownloads: true });
    ctx.on("request", (r) => { const u = new URL(r.url()); if (/^(https?|wss?):$/.test(u.protocol) && u.hostname !== "localhost") extern.add(u.hostname); });
    await ctx.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (e) => {
        (window.__csp = window.__csp || []).push(e.violatedDirective + " " + (e.blockedURI || "inline"));
        console.error("CSP-Verstoß: " + e.violatedDirective + " " + (e.blockedURI || "inline"));
      });
    });
    if (vorher) await ctx.addInitScript(vorher.fn, vorher.arg);
    const page = await ctx.newPage();
    page.on("pageerror", (e) => fehler.push("pageerror: " + e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) (/CSP-Verstoß|Content Security Policy/.test(m.text()) ? verstoesse : fehler).push(m.text()); });
    /* fehlende eigene Dateien zählen als Fehler (favicon.ico gibt es bewusst nicht, „x“ ist das Bild der Angriffsprobe) */
    page.on("response", (r) => { if (r.status() >= 400 && !/\/(favicon\.ico|x)$/.test(r.url())) fehler.push(r.status() + " " + r.url()); });
    page.on("dialog", (d) => d.accept());
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForTimeout(200);
    return { ctx, page };
  }
  const zustand = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("tpb_instrumente_v1") || "{}"));

  /* ---------- Bedienung: jeder Knopf, jedes Feld ---------- */
  const { ctx, page } = await neueSeite(1100);
  const csp = await page.evaluate(() => { const m = document.querySelector('meta[http-equiv="Content-Security-Policy"]'); return m ? m.content : ""; });
  check(/default-src 'none'/.test(csp) && /script-src 'self'/.test(csp) && /style-src 'self'/.test(csp), "Schutzkopf geladen: " + csp.split(";").length + " Regeln");
  const schrift = await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check("16px Inter") && document.fonts.check("16px 'Space Grotesk'"); });
  check(schrift, "Schriften Inter und Space Grotesk aus schrift/ geladen");
  const gestaltet = await page.evaluate(() => getComputedStyle(document.querySelector(".panel")).borderRadius !== "0px" || getComputedStyle(document.body).backgroundColor !== "rgba(0, 0, 0, 0)");
  check(gestaltet, "Gestaltung aus schlagwerk.css wirkt");

  const nStuecke = await page.locator("#libList .lib-item").count();
  check(nStuecke > 10, "Bibliothek zeigt " + nStuecke + " Stücke");
  await page.fill("#libSearch", "Borodin");
  const gefiltert = await page.locator("#libList .lib-item").count();
  check(gefiltert > 0 && gefiltert < nStuecke, "Suche filtert (Eingabe ohne oninput-Attribut): " + gefiltert);
  await page.locator("#libList .lib-item").nth(0).click();
  await page.locator("#libList .lib-item").nth(1).click();
  await page.fill("#libSearch", "");
  let z = await zustand(page);
  check(z.program && z.program.length === 2, "zwei Stücke ins Programm übernommen");
  check(await page.locator("#progBox .chip").count() === 2, "Programm zeigt zwei Stücke");
  const zeilen = await page.locator("#insList .ins-row").count();
  check(zeilen > 3, "Instrumentenliste erzeugt: " + zeilen + " Zeilen");
  const farbe = await page.evaluate(() => {
    const r = document.querySelector("#insList .ins-row"), d = document.querySelector("#insList .fam-dot");
    return { rand: getComputedStyle(r).borderLeftColor, punkt: getComputedStyle(d).backgroundColor, attr: document.querySelectorAll("[style]").length };
  });
  check(farbe.rand !== "rgba(0, 0, 0, 0)" && farbe.punkt !== "rgba(0, 0, 0, 0)", "Familienfarbe aus Klassen (Rand " + farbe.rand + ", Punkt " + farbe.punkt + ")");
  check(farbe.attr === 0, "kein style-Attribut im Dokument (" + farbe.attr + ")");

  const erste = page.locator("#insList .ins-row").first();
  const name = (await erste.locator(".ins-name").innerText()).split("\n")[0].trim();
  await erste.locator('[data-d="1"]').click();
  await page.locator("#insList .ins-row").first().locator('[data-d="1"]').click();
  z = await zustand(page);
  const ov = Object.entries(z.overrides || {})[0];
  check(ov && ov[1].qty === 3, "Menge erhöhen (+): " + (ov ? ov[0] + " ×" + ov[1].qty : "–"));
  await page.locator("#insList .ins-row").first().locator('[data-d="-1"]').click();
  await page.locator("#insList .ins-row").first().locator(".ins-toggle").click();
  z = await zustand(page);
  const ov2 = Object.values(z.overrides || {})[0];
  check(ov2 && ov2.qty === 2 && ov2.on === false, "Menge verringern (−) und abwählen");
  check(await page.locator("#insList .ins-row.off").count() === 1, "abgewählte Zeile ist ausgegraut");

  await page.fill("#addName", "Triangel klein");
  await page.press("#addName", "Enter");
  await page.fill("#addName", "Crotales");
  await page.click("#addBtn");
  z = await zustand(page);
  check(z.custom && z.custom.length === 2, "eigene Instrumente per Enter und Knopf hinzugefügt");
  const eigen = page.locator("#insList .ins-row", { hasText: "Crotales" });
  await eigen.locator('[data-d="1"]').click();
  await page.locator("#insList .ins-row", { hasText: "Crotales" }).locator(".ins-toggle").click();
  z = await zustand(page);
  const cr = (z.custom || []).find((c) => c.name === "Crotales");
  check(cr && cr.qty === 2 && cr.on === false, "eigenes Instrument: Menge und Abwählen");
  await page.locator("#insList .ins-row", { hasText: "Triangel klein" }).locator(".ins-del").click();
  z = await zustand(page);
  check(z.custom.length === 1 && z.custom[0].name === "Crotales", "eigenes Instrument gelöscht (das richtige)");

  await page.click("#pkAddBtn");
  const kessel = page.locator("#pkList input");
  check(await kessel.count() === 5, "Paukenkessel hinzugefügt");
  await kessel.nth(4).fill("20″ – e");
  z = await zustand(page);
  check(z.timpani[4] === "20″ – e", "Kessel-Eingabe gespeichert (ohne oninput-Attribut)");
  await page.locator("#pkList .ins-del").nth(0).click();
  z = await zustand(page);
  check(z.timpani.length === 4 && z.timpani[3] === "20″ – e", "Kessel 1 gelöscht");

  await page.locator("#basicList .basic-row").nth(0).locator('[data-d="1"]').click();
  await page.locator("#basicList .basic-row").nth(1).locator('[data-d="-1"]').click();
  z = await zustand(page);
  check(z.basics[0].qty === 8 && z.basics[1].qty === 2, "Basics: + und −");

  await page.fill("#pname", "Probe B2");
  await page.locator("#progBox .chip button").first().click();
  z = await zustand(page);
  check(z.program.length === 1 && z.programName === "Probe B2", "Stück aus dem Programm entfernt, Programmname gespeichert");

  const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 8000 }).catch(() => null), page.click("#pdfBtn")]);
  let pdfOk = false;
  if (dl) { const p = await dl.path(); pdfOk = !!p && fs.readFileSync(p).slice(0, 5).toString() === "%PDF-"; }
  check(pdfOk, "PDF erzeugt (jsPDF aus bibliothek/): " + (dl ? dl.suggestedFilename() : "kein Download"));

  await page.click("#resetBtn");
  z = await zustand(page);
  check(z.program.length === 0 && z.custom.length === 0 && z.programName === "", "Alles zurücksetzen (mit Rückfrage)");

  /* ---------- Schutzkopf wirkt ---------- */
  const vorher = verstoesse.length;
  const gesperrt = await page.evaluate(async () => {
    window.__inl = 0;
    const s = document.createElement("script"); s.textContent = "window.__inl=1"; document.body.appendChild(s);
    const d = document.createElement("div"); d.innerHTML = '<img src="x" onerror="window.__inl=2">'; document.body.appendChild(d);
    let netz = "gesperrt"; try { await fetch("https://example.org/x", { mode: "no-cors" }); netz = "offen"; } catch (_) {}
    await new Promise((r) => setTimeout(r, 300));
    return { inl: window.__inl, netz };
  });
  check(gesperrt.inl === 0, "eingeschleustes Inline-Skript und onerror-Attribut laufen nicht");
  check(gesperrt.netz === "gesperrt", "Verbindung zu fremden Servern wird abgewiesen");
  check(verstoesse.length > vorher, "Verstoß wird gemeldet (" + (verstoesse.length - vorher) + ")");
  verstoesse.splice(vorher);   // gewollte Verstöße nicht als Fehler zählen
  extern.delete("example.org");
  await ctx.close();

  /* ---------- A10: Inhalte aus dem Gerätespeicher nur als Text, Knöpfe bleiben richtig ---------- */
  const boese = "x'); window.__xss=1; ('\" <img src=x onerror=window.__xss=2>";
  const gespeichert = { programName: boese, program: ["Borodin – Polowetzer Tänze"], overrides: {}, custom: [{ name: boese, qty: 1, on: true }], timpani: [boese], basics: [{ name: boese, qty: 1, sub: boese }] };
  const s2 = await neueSeite(375, { fn: (v) => { if (!sessionStorage.getItem("gesetzt")) { localStorage.setItem("tpb_instrumente_v1", v); sessionStorage.setItem("gesetzt", "1"); } }, arg: JSON.stringify(gespeichert) });
  const a10 = await s2.page.evaluate(() => ({ xss: window.__xss || 0, img: document.querySelectorAll("#insList img, #basicList img, #pkList img").length, text: document.getElementById("insList").innerText }));
  check(a10.xss === 0 && a10.img === 0 && a10.text.includes("<img src=x"), "A10: eingeschleuster Name erscheint als Text, läuft nicht");
  await s2.page.locator("#insList .ins-row", { hasText: "onerror" }).locator('[data-d="1"]').click();
  await s2.page.locator("#insList .ins-row", { hasText: "onerror" }).locator(".ins-toggle").click();
  const z2 = await zustand(s2.page);
  check(z2.custom[0].qty === 2 && z2.custom[0].on === false && (await s2.page.evaluate(() => window.__xss || 0)) === 0, "A10: Knöpfe treffen auch bei solchen Namen die richtige Zeile");
  await s2.ctx.close();

  /* ---------- Handy-Breiten (F-013) ---------- */
  for (const b of [320, 360, 375, 390]) {
    const s = await neueSeite(b);
    await s.page.locator("#libList .lib-item").nth(1).click();
    await s.page.fill("#addName", "Sehr langes eigenes Instrument mit vielen Wörtern zur Probe");
    await s.page.click("#addBtn");
    const w = await s.page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
    check(w.s <= w.c, b + " px: kein seitliches Scrollen (" + w.s + "/" + w.c + ")");
    await s.ctx.close();
  }

  check(verstoesse.length === 0, "kein Verstoß gegen den Schutzkopf bei normaler Bedienung" + (verstoesse.length ? ": " + verstoesse.join(" | ") : ""));
  check(extern.size === 0, "nichts von fremden Servern geladen" + (extern.size ? ": " + [...extern].join(", ") : ""));
  check(fehler.length === 0, "keine Skriptfehler" + (fehler.length ? ": " + fehler.join(" | ") : ""));

  await browser.close(); server.close();
  results.forEach((r) => console.log(r));
  const bad = results.filter((r) => r.startsWith("FEHLER")).length;
  console.log("\n" + (results.length - bad) + "/" + results.length + " ok");
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
