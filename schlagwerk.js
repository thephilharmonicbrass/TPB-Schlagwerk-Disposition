/* ============================ DATEN ============================ */
const LIBRARY = [
  {t:"Borodin – Fürst Igor: Ouvertüre", i:["Becken a2","Glockenspiel","Große Trommel","Hängebecken","Kleine Trommel","Pauken","Tamtam","Triangel"]},
  {t:"Borodin – Polowetzer Tänze", i:["Becken (Paar & Hängebecken)","Glockenspiel","Große Trommel","Kleine Trommel","Marimba","Pauken","Tambourin","Triangel","Vibraphon","Xylophon"]},
  {t:"Dvořák – Slawischer Tanz Nr. 1", i:["Becken","Glockenspiel","Große Trommel","Marimba","Pauken","Triangel"]},
  {t:"Gershwin – Kubanische Ouvertüre", i:["Becken a2","Bongos","Claves","Glockenspiel","Große Trommel","Güiro","Hängebecken","Holzblock","Kleine Trommel","Maracas","Xylophon"]},
  {t:"Karneval (Suk)", i:["Becken","Tambourin","Triangel"]},
  {t:"Martucci – Notturno op. 70 Nr. 1", i:["Glockenspiel","Marimba","Vibraphon"]},
  {t:"Mussorgski – Bilder einer Ausstellung (Höfs 2026)", i:["Bass Drum (Große Trommel)","Becken (Crash)","Glockenspiel","Hängebecken (Suspended Cymbal)","Marimba","Peitsche (Whip)","Ratsche","Snare Drum (Kleine Trommel)","Tamtam","Triangel","Vibraphon","Woodblocks","Xylophon","Pauken"]},
  {t:"Prokofiev – Romeo und Julia", i:["Becken","Glockenspiel","Große Trommel","Kleine Trommel","Pauken","Tamtam","Triangel","Xylophon"]},
  {t:"Puccini – Intermezzo „Manon Lescaut“", i:["Glockenspiel","Große Trommel","Marimba","Vibraphon"]},
  {t:"Respighi – Circenses", i:["Glockenspiel","Große Trommel","Marimba","Tamtam"]},
  {t:"Respighi – I Pini della Via Appia", i:["Becken a2","Große Trommel","Hängebecken","Tamtam","Triangel"]},
  {t:"Rossini – L'italiana in Algeri", i:["Becken","Große Trommel","Kleine Trommel","Triangel"]},
  {t:"Rossini – Wilhelm Tell", i:["Becken","Große Trommel","Triangel"]},
  {t:"Saint-Saëns", i:["Becken","Glockenspiel","Große Trommel","Xylophon"]},
  {t:"Schostakowitsch – Festliche Ouvertüre", i:["Becken a2","Glockenspiel","Große Trommel","Hängebecken","Kleine Trommel","Triangel","Xylophon"]},
  {t:"Strawinsky – Feuervogel (Danse infernale)", i:["Becken","Glockenspiel","Große Trommel","Kleine Trommel","Pauken","Tamtam","Xylophon"]},
  {t:"Strauss", i:["Becken","Große Trommel","Kleine Trommel","Triangel"]},
  {t:"Verdi – Ballabile aus „Aida“", i:["Becken","Glockenspiel","Große Trommel","Hängebecken","Kleine Trommel","Triangel","Xylophon"]},
  {t:"Verdi – La Forza del Destino", i:["Becken","Große Trommel","Kleine Trommel","Triangel"]},
  {t:"Verdi – Nabucco", i:["Becken","Große Trommel","Kleine Trommel","Triangel"]},
  {t:"Williams – Cantina Band", i:["Drum Set","Hängebecken","Marimbaphone","Tambourin","Vibraphon","Woodblocks"]},
  {t:"Williams – E.T.", i:["Glockenspiel","Hängebecken","Kleine Trommel","Marimba","Vibraphon"]},
  {t:"Williams – Hymn to the Fallen", i:["Glockenspiel","Hängebecken","Kleine Trommel","Marimba","Vibraphon"]},
  {t:"Williams – Indiana Jones (Raiders March)", i:["Becken a2","Glockenspiel","Große Trommel","Hängebecken","Kleine Trommel","Triangel","Vibraphon"]},
  {t:"Williams – Jurassic Park", i:["Becken a2","Hängebecken","Röhrenglocken (Chimes)","Triangel"]},
  {t:"Williams – Star Wars Maintitel + Suite", i:["Becken a2","Glockenspiel","Große Trommel","Hängebecken","Kleine Trommel","Triangel","Xylophon"]},
];

const FAM_ORDER = ["felle","metall","stab","effekt","sonstige"];
const FAM_LABEL = {felle:"Trommeln & Felle", metall:"Becken & Metall", stab:"Stabspiele", effekt:"Effekte & Kleinperkussion", sonstige:"Sonstiges"};
/* Farben je Familie: Klassen .fam-… in schlagwerk.css (Schutzkopf B2); im PDF FAMc in exportPDF() */

function family(name){
  const n = name.toLowerCase();
  if(/glocken|xylo|marimba|vibra|röhren|chimes|crotal/.test(n)) return "stab";
  if(/becken|cymbal|tamtam|tam-tam|triangel|gong/.test(n)) return "metall";
  if(/trommel|snare|bass drum|drum set|drumset|bongo/.test(n)) return "felle";
  if(/peitsche|whip|ratsche|woodblock|holzblock|wood block|claves|güiro|guiro|maracas|tambourin|schelle|kastagnet/.test(n)) return "effekt";
  return "sonstige";
}

/* ============================ STATE ============================ */
const DEFAULT_BASICS = [
  {name:"Schlägelablagen", qty:7, sub:"Standard-Aufbau"},
  {name:"Schlagzeugstuhl", qty:3, sub:"drei Schlagzeug-Plätze"},
  {name:"Paukenhocker", qty:1, sub:"für den Pauker"},
];
let state = {
  programName:"",
  program:[],            // array of titles
  overrides:{},          // name -> {qty, on}
  custom:[],             // [{name, qty, on}]
  timpani:["32″ – ", "29″ – ", "26″ – ", "23″ – "],
  basics: JSON.parse(JSON.stringify(DEFAULT_BASICS)),
};

/* ---- persistence (graceful) ---- */
const KEY="tpb_instrumente_v1";
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){} }
function load(){ try{ const s=localStorage.getItem(KEY); if(s){ Object.assign(state, JSON.parse(s)); } }catch(e){} }

/* ============================ LOGIC ============================ */
function requiredInstruments(){
  // union of instruments from selected pieces, excluding "Pauken"
  const map = {}; // name -> Set(pieces)
  state.program.forEach(title=>{
    const p = LIBRARY.find(x=>x.t===title); if(!p) return;
    p.i.forEach(ins=>{
      if(ins==="Pauken") return;
      if(!map[ins]) map[ins]=new Set();
      map[ins].add(title);
    });
  });
  return map;
}
function timpaniNeededCount(){
  return state.program.filter(t=>{const p=LIBRARY.find(x=>x.t===t); return p&&p.i.includes("Pauken");}).length;
}
function entryState(name){
  const o = state.overrides[name];
  return { qty:(o&&o.qty!=null)?o.qty:1, on:(o&&o.on!=null)?o.on:true };
}

/* ============================ RENDER ============================ */
function renderLibrary(){
  const q=(document.getElementById('libSearch').value||"").toLowerCase();
  const list=document.getElementById('libList'); list.innerHTML="";
  let shown=0;
  LIBRARY.forEach(p=>{
    if(q && !p.t.toLowerCase().includes(q)) return;
    shown++;
    const on=state.program.includes(p.t);
    const div=document.createElement('div');
    div.className="lib-item"+(on?" on":"");
    div.onclick=()=>toggleProgram(p.t);
    div.innerHTML=`<div class="lib-check"><svg viewBox="0 0 24 24" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 6"/></svg></div>
      <div class="lib-meta"><div class="t">${h(p.t)}</div><div class="s">${p.i.filter(x=>x!=="Pauken").length} Instrumente${p.i.includes("Pauken")?" · Pauken":""}</div></div>`;
    list.appendChild(div);
  });
  document.getElementById('libCnt').textContent = `${LIBRARY.length} Stücke`;
}

function renderProgram(){
  const box=document.getElementById('progBox');
  document.getElementById('progCnt').textContent = `${state.program.length} ${state.program.length===1?"Stück":"Stücke"}`;
  if(state.program.length===0){ box.innerHTML=`<div class="prog-empty">Wähle links Stücke aus, um die Instrumentenliste zu erzeugen.</div>`; return; }
  const chips=state.program.map(t=>`<span class="chip">${h(t)}<button title="Entfernen" data-a="prog" data-k="${h(t)}">×</button></span>`).join("");
  box.innerHTML=`<div class="chips">${chips}</div>`;
}

function renderInstruments(){
  const req=requiredInstruments();
  const list=document.getElementById('insList'); list.innerHTML="";

  // group by family
  const byFam={};
  Object.keys(req).forEach(name=>{ const f=family(name); (byFam[f]=byFam[f]||[]).push({name, sources:[...req[name]], custom:false}); });
  state.custom.forEach((c,idx)=>{ const f=family(c.name); (byFam[f]=byFam[f]||[]).push({name:c.name, sources:[], custom:true, idx}); });

  let total=0, active=0;
  FAM_ORDER.forEach(f=>{
    if(!byFam[f]||!byFam[f].length) return;
    byFam[f].sort((a,b)=>a.name.localeCompare(b.name,'de'));
    const grp=document.createElement('div'); grp.className="fam-group";
    grp.innerHTML=`<div class="fam-h"><span class="fam-dot fam-${f}"></span><span class="nm">${FAM_LABEL[f]}</span><span class="n">${byFam[f].length}</span></div>`;
    byFam[f].forEach(item=>{
      total++;
      let qty,on;
      if(item.custom){ const c=state.custom[item.idx]; qty=c.qty; on=c.on!==false; }
      else { const es=entryState(item.name); qty=es.qty; on=es.on; }
      if(on) active++;
      const row=document.createElement('div');
      row.className="ins-row fam-"+f+(on?"":" off");
      const k = h(item.custom ? "c"+item.idx : item.name);
      const srcTxt = item.custom ? "" : `<span class="src">${item.sources.length} Stück${item.sources.length>1?"e":""}: ${h(item.sources.map(shortTitle).join(", "))}</span>`;
      const tag = item.custom ? `<span class="ins-custom-tag">eigen</span>` : "";
      row.innerHTML=`
        <div class="ins-toggle" data-a="ins" data-k="${k}">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 6"/></svg></div>
        <div class="ins-name">${h(item.name)}${tag}${srcTxt}</div>
        <div class="qty">
          <button data-a="bump" data-k="${k}" data-d="-1">−</button>
          <span class="v">×${anz(qty)}</span>
          <button data-a="bump" data-k="${k}" data-d="1">+</button>
        </div>
        ${item.custom?`<button class="ins-del" title="Löschen" data-a="delc" data-i="${item.idx}">×</button>`:`<span class="ins-platz"></span>`}`;
      grp.appendChild(row);
    });
    list.appendChild(grp);
  });

  if(total===0){ list.innerHTML=`<div class="prog-empty">Noch keine Instrumente – wähle Stücke oder füge eigene hinzu.</div>`; }
  document.getElementById('insCnt').textContent = `${active} aktiv / ${total}`;
}

function renderTimpani(){
  const need=timpaniNeededCount();
  const nd=document.getElementById('pkNeeded');
  if(need>0){ nd.className="pk-needed"; nd.innerHTML=`<b>${need}</b>&nbsp;Stück${need>1?"e":""} im Programm benötigen Pauken — Kessel unten definieren.`; }
  else { nd.className="pk-needed none"; nd.textContent="Kein Stück im Programm verlangt Pauken (Kessel optional)."; }
  const list=document.getElementById('pkList'); list.innerHTML="";
  state.timpani.forEach((line,idx)=>{
    const div=document.createElement('div'); div.className="pk-line";
    div.innerHTML=`<span class="grip">${idx+1}</span>
      <input type="text" value="${h(line)}" placeholder="z. B. 29″ – F" data-pk="${idx}">
      <button class="ins-del" title="Löschen" data-a="delpk" data-i="${idx}">×</button>`;
    list.appendChild(div);
  });
  document.getElementById('pkCnt').textContent = `${state.timpani.length} Kessel`;
}

function renderBasics(){
  const list=document.getElementById('basicList'); list.innerHTML="";
  state.basics.forEach((b,idx)=>{
    const row=document.createElement('div'); row.className="basic-row";
    row.innerHTML=`<div class="nm">${h(b.name)}${b.sub?`<small>${h(b.sub)}</small>`:""}</div>
      <div class="qty">
        <button data-a="basic" data-i="${idx}" data-d="-1">−</button>
        <span class="v">×${anz(b.qty)}</span>
        <button data-a="basic" data-i="${idx}" data-d="1">+</button>
      </div>`;
    list.appendChild(row);
  });
}

function shortTitle(t){ return t.split(" – ")[0].split(" (")[0]; }
/* A10 (Härtungsplan): Alles aus dem Gerätespeicher wird nur als Text angezeigt.
   h() maskiert für die Anzeige und für Attribute (data-k). Seit B2 (Schutzkopf) gibt es keine onclick-Attribute
   mehr: Knöpfe tragen data-a (Aktion) und data-k/data-i (Schlüssel), ein Zuhörer je Liste wertet sie aus. */
function h(s){ return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function anz(v){ v=Math.round(+v); return isFinite(v)?Math.max(0,Math.min(999,v)):0; }

function renderAll(){ renderLibrary(); renderProgram(); renderInstruments(); renderTimpani(); renderBasics(); }

/* ============================ ACTIONS ============================ */
function toggleProgram(t){
  const i=state.program.indexOf(t);
  if(i>=0) state.program.splice(i,1); else state.program.push(t);
  save(); renderAll();
}
function toggleIns(key){
  if(typeof key==='string' && key[0]==='c'){ const idx=+key.slice(1); state.custom[idx].on = state.custom[idx].on===false?true:false; }
  else { const es=entryState(key); state.overrides[key]={qty:es.qty, on:!es.on}; }
  save(); renderInstruments();
}
function bump(key,d){
  if(typeof key==='string' && key[0]==='c'){ const c=state.custom[+key.slice(1)]; c.qty=Math.max(1,(c.qty||1)+d); }
  else { const es=entryState(key); state.overrides[key]={qty:Math.max(1,es.qty+d), on:es.on}; }
  save(); renderInstruments();
}
function addCustom(){
  const inp=document.getElementById('addName'); const name=(inp.value||"").trim();
  if(!name) return;
  state.custom.push({name, qty:1, on:true}); inp.value="";
  save(); renderInstruments();
}
function delCustom(idx){ state.custom.splice(idx,1); save(); renderInstruments(); }
function bumpBasic(idx,d){ state.basics[idx].qty=Math.max(0,state.basics[idx].qty+d); save(); renderBasics(); }
function addTimpani(){ state.timpani.push(""); save(); renderTimpani(); }
function delTimpani(idx){ state.timpani.splice(idx,1); save(); renderTimpani(); }
function resetAll(){
  if(!confirm("Programm, Instrumente und Pauken zurücksetzen? (Basics bleiben Standard)")) return;
  state={programName:"", program:[], overrides:{}, custom:[], timpani:["32″ – ","29″ – ","26″ – ","23″ – "], basics:JSON.parse(JSON.stringify(DEFAULT_BASICS))};
  document.getElementById('pname').value=""; save(); renderAll();
}

document.getElementById('pname').addEventListener('input', e=>{ state.programName=e.target.value; save(); });

/* ============================ BEDIENUNG (B2: ohne Inline-Handler) ============================ */
const $=id=>document.getElementById(id);
$('pdfBtn').addEventListener('click', ()=>exportPDF());
$('libSearch').addEventListener('input', ()=>renderLibrary());
$('addName').addEventListener('keydown', e=>{ if(e.key==='Enter') addCustom(); });
$('addBtn').addEventListener('click', ()=>addCustom());
$('pkAddBtn').addEventListener('click', ()=>addTimpani());
$('resetBtn').addEventListener('click', ()=>resetAll());
function aktion(e){
  const el=e.target.closest('[data-a]'); if(!el || !e.currentTarget.contains(el)) return;
  const k=el.dataset.k, i=+el.dataset.i, d=+el.dataset.d;
  switch(el.dataset.a){
    case 'prog':  toggleProgram(k); break;
    case 'ins':   toggleIns(k); break;
    case 'bump':  bump(k,d); break;
    case 'delc':  delCustom(i); break;
    case 'delpk': delTimpani(i); break;
    case 'basic': bumpBasic(i,d); break;
  }
}
['progBox','insList','pkList','basicList'].forEach(id=>$(id).addEventListener('click', aktion));
$('pkList').addEventListener('input', e=>{
  const idx=e.target.dataset ? e.target.dataset.pk : undefined;
  if(idx==null) return; state.timpani[+idx]=e.target.value; save();
});

/* ============================ PDF ============================ */
function asc(s){ return (s||"").replace(/[″“”„]/g,'"').replace(/[’]/g,"'").replace(/[–—]/g,"-").replace(/[€]/g,"EUR"); }

function exportPDF(){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({unit:"mm", format:"a4"});
  const W=210, M=16; let y=18;
  const ink=[28,27,24], gold=[176,132,47], soft=[110,106,98], line=[207,201,187];
  const FAMc={felle:[189,106,71], metall:[74,108,136], stab:[176,132,47], effekt:[124,82,120], sonstige:[122,122,122]};

  // Header
  doc.setFillColor(...ink); doc.rect(0,0,W,3,'F');
  doc.setFont("helvetica","bold"); doc.setFontSize(8); doc.setTextColor(...gold);
  doc.text("THE PHILHARMONIC BRASS", M, y);
  y+=7; doc.setFontSize(19); doc.setTextColor(...ink);
  doc.text("Schlagwerk-Instrumentenliste", M, y);
  y+=6.5; doc.setFont("helvetica","normal"); doc.setFontSize(11); doc.setTextColor(...soft);
  const pn = state.programName? asc(state.programName) : "Konzertprogramm";
  doc.text(pn + "  ·  " + new Date().toLocaleDateString('de-DE'), M, y);
  y+=4; doc.setDrawColor(...gold); doc.setLineWidth(0.6); doc.line(M,y,W-M,y); y+=7;

  function pageBreak(h){ if(y+h>284){ doc.addPage(); y=18; } }
  function sectionTitle(txt){
    pageBreak(12); doc.setFont("helvetica","bold"); doc.setFontSize(8.5); doc.setTextColor(...soft);
    doc.text(txt.toUpperCase(), M, y); y+=2; doc.setDrawColor(...line); doc.setLineWidth(0.3);
    doc.line(M,y,W-M,y); y+=5.5;
  }
  function checkRow(label, qty, col){
    pageBreak(8);
    doc.setDrawColor(...(col||[150,150,150])); doc.setLineWidth(0.45);
    doc.rect(M, y-3.4, 3.6, 3.6); // checkbox
    doc.setFont("helvetica","normal"); doc.setFontSize(10.5); doc.setTextColor(...ink);
    doc.text(asc(label), M+6.5, y);
    if(qty){ doc.setFont("helvetica","bold"); doc.setTextColor(...soft);
      doc.text("x"+qty, W-M, y, {align:"right"}); }
    y+=6.4;
  }

  // Programm
  if(state.program.length){
    sectionTitle("Programm ("+state.program.length+" Stücke)");
    doc.setFont("helvetica","normal"); doc.setFontSize(10); doc.setTextColor(...ink);
    state.program.forEach(t=>{ pageBreak(6); doc.setTextColor(...gold); doc.text("•",M,y);
      doc.setTextColor(...ink); doc.text(asc(t), M+4, y); y+=5.4; });
    y+=3;
  }

  // Instrumente by family
  const req=requiredInstruments();
  const byFam={};
  Object.keys(req).forEach(n=>{ const f=family(n); const es=entryState(n); if(es.on)(byFam[f]=byFam[f]||[]).push({n, q:es.qty}); });
  state.custom.forEach(c=>{ if(c.on!==false){ const f=family(c.name); (byFam[f]=byFam[f]||[]).push({n:c.name+"  (eigen)", q:c.qty}); }});

  const anyIns = FAM_ORDER.some(f=>byFam[f]&&byFam[f].length);
  if(anyIns){
    FAM_ORDER.forEach(f=>{
      if(!byFam[f]||!byFam[f].length) return;
      byFam[f].sort((a,b)=>a.n.localeCompare(b.n,'de'));
      sectionTitle(FAM_LABEL[f]);
      byFam[f].forEach(it=> checkRow(it.n, it.q, FAMc[f]));
      y+=2;
    });
  }

  // Pauken
  const tlines = state.timpani.map(s=>asc(s).trim()).filter(s=>s && s!=='-' && !/^\d+"?\s*-\s*$/.test(s));
  const need=timpaniNeededCount();
  if(tlines.length || need){
    sectionTitle("Pauken"+(need?"  ("+need+" Stücke benötigen Pauken)":""));
    if(tlines.length){ tlines.forEach(l=> checkRow(l, null, [74,108,136])); }
    else { doc.setFont("helvetica","italic"); doc.setFontSize(9.5); doc.setTextColor(...soft);
      doc.text("Kessel noch nicht definiert.", M+6.5, y); y+=6; }
    y+=2;
  }

  // Basics
  sectionTitle("Aufbau & Basics");
  state.basics.forEach(b=>{ if(b.qty>0) checkRow(b.name, b.qty, [122,122,122]); });

  // Footer
  doc.setFont("helvetica","italic"); doc.setFontSize(7.5); doc.setTextColor(...soft);
  doc.text("Erstellt mit der Schlagwerk-Disposition · The Philharmonic Brass · "+new Date().toLocaleDateString('de-DE'), M, 290);

  const fname = (state.programName? state.programName.replace(/[^\wäöüÄÖÜ -]/g,'').trim().replace(/\s+/g,'_') : "Instrumentenliste");
  doc.save(fname + ".pdf");
}

/* ============================ INIT ============================ */
load();
document.getElementById('pname').value = state.programName||"";
renderAll();
