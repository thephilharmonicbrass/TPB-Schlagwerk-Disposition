// Schutzkopf-Prüfung (Härtungsplan B2, wie release-pruefung.js der TPB-App), ohne Abhängigkeiten.
// Aufruf: node .github/pruefung/schutzkopf.js index.html eigene.js …   (aus dem Hauptordner des Repositorys)
// Prüft: Content Security Policy als <meta http-equiv> vor allen Links und Skripten, keine unsafe-…/* -Quellen,
// nur erlaubte Quellen; kein Inline-Skript, keine Inline-Gestaltung, keine style-/on…-Attribute im HTML und in
// HTML-Bausteinen der eigenen Skripte; Skripte und Gestaltung nur als eigene Dateien; kein eval/new Function.
"use strict";
const fs = require("fs");
const [html, ...skripte] = process.argv.slice(2);
if (!html) { console.error("Aufruf: node schutzkopf.js index.html [eigene.js …]"); process.exit(2); }

const ERLAUBT = ["'self'", "'none'", "data:", "https://vibrpjzjwpzifpljjukp.supabase.co", "wss://vibrpjzjwpzifpljjukp.supabase.co"];
let fehler = 0;
const ok = (t) => console.log("ok     " + t);
const fail = (t) => { fehler++; console.log("FEHLER " + t); };

const roh = fs.readFileSync(html, "utf8");
const seite = roh.replace(/<!--[\s\S]*?-->/g, "");   // Kommentare zählen nicht

const metas = [...seite.matchAll(/<meta\s+http-equiv=["']Content-Security-Policy["']\s+content=(["'])((?:(?!\1).)+)\1\s*\/?>/gi)];
if (metas.length !== 1) fail(html + ": genau ein Schutzkopf erwartet, gefunden " + metas.length);
else {
  const pol = metas[0][2];
  const erstes = seite.search(/<link\b|<script\b/i);
  if (erstes >= 0 && metas[0].index > erstes) fail(html + ": Schutzkopf steht nicht vor Links und Skripten");
  const dir = {};
  pol.split(";").map((s) => s.trim()).filter(Boolean).forEach((s) => { const [k, ...v] = s.split(/\s+/); dir[k] = v; });
  if (/unsafe-|\*/.test(pol)) fail(html + ": unsafe-… oder * im Schutzkopf");
  const soll = { "default-src": "'none'", "script-src": "'self'", "style-src": "'self'", "object-src": "'none'", "base-uri": "'self'", "form-action": "'none'" };
  Object.entries(soll).forEach(([k, v]) => { if ((dir[k] || []).join(" ") !== v) fail(html + ": " + k + " soll genau " + v + " sein, ist " + (dir[k] || ["(fehlt)"]).join(" ")); });
  Object.values(dir).flat().forEach((q) => { if (!ERLAUBT.includes(q)) fail(html + ": fremde oder zu weite Quelle im Schutzkopf: " + q); });
  if (!fehler) ok(html + ": Schutzkopf mit " + Object.keys(dir).length + " Regeln vor allen Links und Skripten, nur eigene Quellen");
}

const vorher = fehler;
[...seite.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].forEach((m) => {
  if (!/\bsrc=/.test(m[1]) || m[2].trim()) fail(html + ": Inline-Skript");
});
if (/<style\b/i.test(seite)) fail(html + ": Inline-Gestaltung (<style>)");
[...seite.matchAll(/<[a-z][^>]*?\s(style|on[a-z]+)\s*=/gi)].forEach((m) => fail(html + ": Attribut " + m[1] + "= im HTML"));
[...seite.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)].forEach((m) => {
  if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(m[1])) fail(html + ": Adresse außerhalb des eigenen Ordners: " + m[1]);
});
if (fehler === vorher) ok(html + ": kein Inline-Skript, keine Inline-Gestaltung, keine style-/on…-Attribute, alles aus dem eigenen Ordner");

skripte.forEach((f) => {
  const js = fs.readFileSync(f, "utf8");
  const v = fehler;
  [...js.matchAll(/<[a-z][^<>]*?\s(style|on[a-z]+)\s*=/gi)].forEach((m) => fail(f + ": HTML-Baustein mit " + m[1] + "= (" + m[0].slice(0, 60) + ")"));
  if (/setAttribute\(\s*["'](style|on[a-z]+)["']/i.test(js)) fail(f + ": setAttribute mit style/on…");
  if (/\beval\s*\(|\bnew\s+Function\s*\(|set(Timeout|Interval)\s*\(\s*["'`]/.test(js)) fail(f + ": eval, new Function oder Zeichenkette als Code");
  if (fehler === v) ok(f + ": HTML-Bausteine ohne style-/on…-Attribute, kein eval");
});

console.log(fehler ? "\n" + fehler + " Fehler im Schutzkopf" : "\nSchutzkopf in Ordnung");
process.exit(fehler ? 1 : 0);
