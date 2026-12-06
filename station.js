/* 737 STATION — QRH quick entry, manual library, FCTM "Extend" reader, data-pack import.
   No manual text ships with the app: each pilot imports their own data pack once,
   it is stored on the device (IndexedDB) and works offline. */
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const PACK={data:null,meta:null};

/* ---------- IndexedDB ---------- */
function db(){return new Promise((res,rej)=>{const r=indexedDB.open("station737",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbGet(k){const d=await db();return new Promise((res,rej)=>{const t=d.transaction("kv").objectStore("kv").get(k);t.onsuccess=()=>res(t.result);t.onerror=()=>rej(t.error)})}
async function idbSet(k,v){const d=await db();return new Promise((res,rej)=>{const t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
async function idbDel(k){const d=await db();return new Promise((res)=>{const t=d.transaction("kv","readwrite");t.objectStore("kv").delete(k);t.oncomplete=()=>res()})}

async function loadPack(){
  try{const p=await idbGet("pack");if(p&&p.lib&&p.qrh){PACK.data=p;PACK.meta=p.meta||{}}}catch(e){}
  // Private desktop build: manuals embedded in pack.js next to index.html
  if(!PACK.data&&window.STATION_EMBED&&window.STATION_EMBED.lib){PACK.data=window.STATION_EMBED;PACK.meta=PACK.data.meta||{};PACK.embedded=true}
  window.dispatchEvent(new Event("packchange"));
}
async function importFile(file){
  let buf=new Uint8Array(await file.arrayBuffer());
  if(buf[0]===0x1f&&buf[1]===0x8b){
    if(!("DecompressionStream" in window))throw new Error("This iOS version cannot unzip the pack. Update iOS (16.4+) or use the uncompressed .json pack.");
    const ds=new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
    buf=new Uint8Array(await new Response(ds).arrayBuffer());
  }
  const data=JSON.parse(new TextDecoder().decode(buf));
  if(!data.lib||!data.qrh)throw new Error("This file is not a 737 STATION data pack.");
  data.meta=Object.assign({},data.meta||{},{imported:new Date().toISOString()});
  await idbSet("pack",data);PACK.data=data;PACK.meta=data.meta;
  window.dispatchEvent(new Event("packchange"));
  return data;
}
async function unlockPack(pw){
  if(!(window.crypto&&crypto.subtle))throw new Error("Open the app over https (GitHub Pages) to unlock.");
  const res=await fetch("pack.enc",{cache:"no-cache"}).catch(()=>null)||await caches.match("pack.enc");
  if(!res||!res.ok)throw new Error("Could not load the encrypted manuals. Connect to the internet once and retry.");
  const b=new Uint8Array(await res.arrayBuffer());
  if(String.fromCharCode(...b.slice(0,4))!=="S737")throw new Error("Encrypted pack is damaged.");
  const salt=b.slice(4,20),iv=b.slice(20,32),ct=b.slice(32);
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw.trim().toUpperCase()),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
  let plain;try{plain=await crypto.subtle.decrypt({name:"AES-GCM",iv},key,ct)}catch(e){throw new Error("Wrong password.")}
  const file=new File([plain],"pack.json.gz");
  const r=await importFile(file);
  unlockSlides(pw).catch(()=>{});
  return r;
}
const PUB={mmel:null,cards:null};
fetch("mmel.json").then(r=>r.ok?r.json():null).then(d=>{if(d){PUB.mmel=d.lib;PUB.cards=d.cards;window.dispatchEvent(new Event("packchange"))}}).catch(()=>{});
/* ---- performance slides (encrypted) ---- */
let SLIDES=null;
async function loadSlides(){if(SLIDES)return SLIDES;try{const d=await idbGet("perf");if(d&&d.pages)SLIDES=d.pages}catch(e){}if(!SLIDES&&window.STATION_EMBED&&window.STATION_EMBED.perf)SLIDES=window.STATION_EMBED.perf;return SLIDES}
async function decryptFile(url,pw){
  const res=await fetch(url,{cache:"no-cache"}).catch(()=>null)||await caches.match(url);
  if(!res||!res.ok)throw new Error("Could not download "+url+". Connect to the internet once and retry.");
  const b=new Uint8Array(await res.arrayBuffer());
  const salt=b.slice(4,20),iv=b.slice(20,32),ct=b.slice(32);
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw.trim().toUpperCase()),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
  let plain;try{plain=await crypto.subtle.decrypt({name:"AES-GCM",iv},key,ct)}catch(e){throw new Error("Wrong password.")}
  const ds=new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"));
  return JSON.parse(await new Response(ds).text());
}
async function unlockSlides(pw){const d=await decryptFile("perf.enc",pw);await idbSet("perf",{pages:d.pages});SLIDES=d.pages;return d}
window.STATION_unlockSlides=unlockSlides;
function manual(id){const m=PACK.data&&PACK.data.lib.find(m=>m.id===id);if(m)return m;if(id==="mmel")return PUB.mmel;return null}

/* ---------- checklist state ---------- */
let CK={};try{CK=JSON.parse(localStorage.getItem("st737ck")||"{}")}catch(e){}
function saveCK(){try{localStorage.setItem("st737ck",JSON.stringify(CK))}catch(e){}}

/* ---------- shared UI ---------- */
function needPack(where){
  return `<div class="emptyPack">
   <div class="bigIcon">⇣</div>
   <h3>Unlock the manuals</h3>
   <p>${where} uses the training copy of the Boeing manuals. Enter the <b>crew password</b> once — the manuals are unlocked, saved on this device and work offline in flight.</p>
   <form id="unlockF" class="unlock"><input id="pw" type="password" autocomplete="current-password" autocapitalize="characters" placeholder="Crew password" class="search"><button class="btn" type="submit">Unlock manuals</button></form>
   <details style="margin-top:14px;text-align:left"><summary style="cursor:pointer;color:var(--muted);font-size:13px">Or import a data pack file</summary>
   <label class="btn ghost" style="display:inline-block;margin-top:8px">Choose data pack file<input type="file" id="packFile" accept=".gz,.json,.pack,application/gzip,application/json,application/octet-stream" hidden></label></details>
   <div id="packMsg" class="packMsg"></div></div>`;
}
function wireImport(){
  const u=$("#unlockF");
  if(u)u.onsubmit=async e=>{e.preventDefault();const m=$("#packMsg");m.textContent="Unlocking… (a few seconds)";
    try{const d=await unlockPack($("#pw").value);m.innerHTML=`<span style="color:var(--green)">✓ Unlocked: ${d.qrh.nnc.length} non-normal checklists and all manuals are now on this device.</span>`;setTimeout(()=>window.dispatchEvent(new HashChangeEvent("hashchange")),800)}
    catch(err){m.innerHTML=`<span style="color:var(--red)">${esc(err.message)}</span>`}};
  const f=$("#packFile");if(!f)return;
  f.onchange=async()=>{const m=$("#packMsg");m.textContent="Importing…";
    try{const d=await importFile(f.files[0]);m.innerHTML=`<span style="color:var(--green)">✓ Imported: ${d.qrh.nnc.length} non-normal checklists, ${d.lib.reduce((a,x)=>a+x.chapters.reduce((b,c)=>b+c.pages.length,0),0)} manual pages.</span>`;setTimeout(()=>window.dispatchEvent(new HashChangeEvent("hashchange")),700)}
    catch(e){m.innerHTML=`<span style="color:var(--red)">${esc(e.message)}</span>`}};
}
function crumbs(parts){return `<div class="crumbs">${parts.map(p=>p[1]?`<a href="#${p[1]}">${esc(p[0])}</a>`:`<span>${esc(p[0])}</span>`).join('<i>›</i>')}</div>`}

/* ---------- text rendering ---------- */
function reflow(lines){
  const out=[];let para=[];
  const flush=()=>{if(para.length){out.push(`<p>${esc(para.join(" "))}</p>`);para=[]}};
  for(let i=0;i<lines.length;i++){
    const raw=lines[i],s=raw.trim();
    if(!s){flush();continue}
    const cols=/\S {3,}\S/.test(s);
    const bullet=/^([•\-►▪]|\d{1,2}[.)]?\s|[a-z][.)]\s|Note:|Caution:|Warning:|WARNING:|CAUTION:)/.test(s);
    const next=(lines[i+1]||"").trim();
    const heading=s.length<64&&!/[.,;:]$/.test(s)&&/^[A-Z]/.test(s)&&next&&!cols&&(next.length>s.length+10)&&para.length===0&&!bullet;
    if(cols){flush();out.push(`<div class="colrow">${s.split(/ {3,}/).map(c=>`<span>${esc(c)}</span>`).join("")}</div>`);continue}
    if(heading){flush();out.push(`<h4 class="ph">${esc(s)}</h4>`);continue}
    if(bullet){flush();para.push(s);continue}
    para.push(s);
  }
  flush();return out.join("");
}
function layoutView(lines){return `<pre class="layout">${esc(lines.join("\n"))}</pre>`}
function isTabular(lines){const n=lines.filter(l=>l.trim()).length||1;return lines.filter(l=>/\S {3,}\S/.test(l.trim())).length/n>0.35}
let viewMode=null;try{viewMode=localStorage.getItem("st737view")}catch(e){}

/* ---------- LIBRARY ---------- */
const LIBNOTE={fctm:"Training techniques",fcom:"Systems, procedures, limitations, performance",afm:"Certified limitations & procedures",mmel:"Dispatch with inoperative items",wb:"Loading, CG, fuel, cargo"};
function renderLibHome(){
  if(!PACK.data){$("#main").innerHTML=crumbs([["Library"]])+`<h2 class="chTitle">Manual library</h2>`+needPack("The library");wireImport();return}
  $("#main").innerHTML=crumbs([["Library"]])+`<div class="eyebrow">Your manuals · offline</div><h2 class="chTitle">Manual library</h2>
  <div class="libSearch"><input class="search" id="libQ" placeholder="Search all manuals (e.g. APU bleed, MEL 21-51, crosswind)…"><div id="libRes"></div></div>
  <div class="home-grid">${PACK.data.lib.map(m=>`<a class="card" href="#lib-${m.id}"><div class="eyebrow">${esc(m.name)}</div><h4>${esc(m.full)}</h4><p>${LIBNOTE[m.id]||""}</p><div class="st">${m.chapters.length} chapters · ${m.chapters.reduce((a,c)=>a+c.pages.length,0)} pages</div></a>`).join("")}</div>`;
  wireSearch($("#libQ"),$("#libRes"),null);
}
function renderManual(mid){
  const m=manual(mid);if(!m)return renderLibHome();
  $("#main").innerHTML=crumbs([["Library","lib"],[m.name]])+`<div class="eyebrow">${esc(m.name)}</div><h2 class="chTitle">${esc(m.full)}</h2>
  <div class="libSearch"><input class="search" id="libQ" placeholder="Search ${esc(m.name)}…"><div id="libRes"></div></div>
  <div class="chapList">${m.chapters.map((c,ci)=>`<details class="sec"><summary>${esc(c.name)} <small class="cnt">${c.pages.length} p</small></summary><div class="secBody pagelist">${dedupeTitles(c.pages).map(([t,pi])=>`<a href="#lib-${mid}-${ci}-${pi}"><span class="pl">${esc(c.pages[pi].l)}</span>${esc(t)}</a>`).join("")}</div></details>`).join("")}</div>`;
  wireSearch($("#libQ"),$("#libRes"),mid);
}
function dedupeTitles(pages){const out=[];let last="";pages.forEach((p,i)=>{const t=p.t||("Page "+p.l);if(t!==last){out.push([t,i]);last=t}});return out}
function renderPage(mid,ci,pi,hl){
  const m=manual(mid);if(!m)return renderLibHome();
  const c=m.chapters[ci];if(!c)return renderManual(mid);
  pi=Math.max(0,Math.min(c.pages.length-1,pi));const p=c.pages[pi];
  const mode=viewMode||(isTabular(p.x)?"layout":"text");
  const prev=pi>0?`#lib-${mid}-${ci}-${pi-1}`:(ci>0?`#lib-${mid}-${ci-1}-${m.chapters[ci-1].pages.length-1}`:null);
  const next=pi<c.pages.length-1?`#lib-${mid}-${ci}-${pi+1}`:(ci<m.chapters.length-1?`#lib-${mid}-${ci+1}-0`:null);
  $("#main").innerHTML=crumbs([["Library","lib"],[m.name,"lib-"+mid],[c.name]])+`
  <div class="readerBar"><span class="pl big">${esc(m.name)} ${esc(p.l)}</span>
   <div class="seg"><button data-m="text" class="${mode==="text"?"on":""}">Text</button><button data-m="layout" class="${mode==="layout"?"on":""}">Original layout</button></div></div>
  <article class="reader">${mode==="text"?reflow(p.x):layoutView(p.x)}</article>
  <div class="pager">${prev?`<a class="btn ghost" href="${prev}">← Previous page</a>`:"<span></span>"}${next?`<a class="btn" href="${next}">Next page →</a>`:"<span></span>"}</div>`;
  $("#main").querySelectorAll(".seg button").forEach(b=>b.onclick=()=>{viewMode=b.dataset.m;try{localStorage.setItem("st737view",viewMode)}catch(e){}renderPage(mid,ci,pi,hl)});
  if(hl)markText($(".reader"),hl);
}
function markText(root,term){
  if(!root||!term)return;const re=new RegExp("("+term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi");
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);
  let first=null;ns.forEach(n=>{if(re.test(n.nodeValue)){const s=document.createElement("span");s.innerHTML=esc(n.nodeValue).replace(re,'<mark class="hl">$1</mark>');n.replaceWith(s);first=first||s}re.lastIndex=0});
  if(first)setTimeout(()=>first.scrollIntoView({block:"center"}),50);
}
let pendingHL=null;
function wireSearch(inp,out,mid){
  let t;inp.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{
    const q=inp.value.trim().toLowerCase();if(q.length<3){out.innerHTML="";return}
    const res=[];const mans=mid?[manual(mid)]:PACK.data.lib;
    for(const m of mans){m.chapters.forEach((c,ci)=>c.pages.forEach((p,pi)=>{if(res.length>=60)return;const txt=p.x.join(" ");const k=txt.toLowerCase().indexOf(q);if(k>=0)res.push({m,ci,pi,p,snip:txt.slice(Math.max(0,k-60),k+90).replace(/\s+/g," ")})}))}
    out.innerHTML=res.length?`<div class="results">${res.map(r=>`<a href="#lib-${r.m.id}-${r.ci}-${r.pi}" data-q="${esc(inp.value.trim())}"><span class="pl">${esc(r.m.name)} ${esc(r.p.l)}</span><b>${esc(r.p.t||"")}</b><small>…${esc(r.snip)}…</small></a>`).join("")}${res.length>=60?'<div class="more">First 60 results — refine your search.</div>':""}</div>`:`<div class="more">No match.</div>`;
    out.querySelectorAll("a").forEach(a=>a.onclick=()=>{pendingHL=a.dataset.q});
  },250)};
}

/* ---------- FCTM extend ---------- */
const FCTM_CH_IDX=n=>{const m=manual("fctm");if(!m)return -1;return m.chapters.findIndex(c=>c.id===String(n))};
function findFctmPage(chNum,phrase){
  const m=manual("fctm");if(!m)return null;const ci=FCTM_CH_IDX(chNum);if(ci<0)return null;
  const pages=m.chapters[ci].pages;const ph=phrase.toLowerCase();
  let pi=pages.findIndex(p=>p.x.some(l=>l.trim().toLowerCase().startsWith(ph)&&l.trim().length<ph.length+30)&&!p.x.some(l=>/\. \. \. \./.test(l)));
  if(pi<0)pi=pages.findIndex(p=>p.x.join(" ").toLowerCase().includes(ph)&&!p.x.some(l=>/\. \. \. \./.test(l)));
  return {ci,pi:Math.max(0,pi)};
}
window.STATION_extend=function(chNum,phrase){
  if(!PACK.data){location.hash="data";return}
  const r=findFctmPage(chNum,phrase);if(!r)return;pendingHL=phrase;location.hash=`lib-fctm-${r.ci}-${r.pi}`;
};
window.STATION_hasPack=()=>!!PACK.data;

/* ---------- QRH ---------- */
const QUICK=["Emergency Descent","CABIN ALTITUDE WARNING","ENGINE FIRE or Engine Severe Damage","Loss Of Thrust On Both Engines","Airspeed Unreliable","Engine Limit or Surge or Stall","Runaway Stabilizer","Smoke, Fire or Fumes","APU FIRE","Engine Tailpipe Fire","Aborted Engine Start","ENGINE OVERHEAT","Engine Fire on the Ground","Evacuation"];
function qrhTabs(active){return `<div class="qtabs"><a href="#qrh" class="${active==="nnc"?"on":""}">Non-Normal</a><a href="#qrh-normal" class="${active==="nc"?"on":""}">Normal</a><a href="#qrh-man" class="${active==="man"?"on":""}">Maneuvers</a></div>`}
function ckProgress(id,total){const s=CK[id]||{};const d=Object.keys(s).filter(k=>s[k]).length;return {d,total}}
function renderQRH(){
  if(!PACK.data){$("#main").innerHTML=crumbs([["QRH"]])+`<h2 class="chTitle">Quick Reference Handbook</h2>`+needPack("The QRH");wireImport();return}
  const q=PACK.data.qrh;const secs=[];q.nnc.forEach(c=>{let s=secs.find(x=>x.sec===c.sec);if(!s){s={sec:c.sec,name:c.secName,items:[]};secs.push(s)}s.items.push(c)});
  const quick=QUICK.map(t=>q.nnc.find(c=>c.title.toLowerCase().startsWith(t.toLowerCase()))).filter(Boolean);
  $("#main").innerHTML=crumbs([["QRH"]])+qrhTabs("nnc")+`
  <input class="search" id="qrhQ" placeholder="Find a checklist (e.g. PACK, BLEED, hydraulic)…" style="margin-top:12px">
  <div id="qrhRes"></div>
  <h3 class="qh">⚡ Quick action</h3><div class="qgrid">${quick.map(c=>ckCard(c,true)).join("")}</div>
  <h3 class="qh">All non-normal checklists</h3>
  ${secs.map(s=>`<details class="sec"><summary>${s.sec==="BC"?"Back cover":s.sec+" · "+esc(s.name)} <small class="cnt">${s.items.length}</small></summary><div class="secBody qlist">${s.items.map(c=>ckCard(c)).join("")}</div></details>`).join("")}
  <button class="btn ghost" id="resetAll" style="margin-top:16px">Reset all ticked checklists</button>`;
  const inp=$("#qrhQ");inp.oninput=()=>{const v=inp.value.trim().toLowerCase();$("#qrhRes").innerHTML=v.length<2?"":`<div class="qlist">${q.nnc.filter(c=>c.title.toLowerCase().includes(v)).slice(0,30).map(c=>ckCard(c)).join("")||'<div class="more">No checklist found.</div>'}</div>`};
  $("#resetAll").onclick=()=>{CK={};saveCK();renderQRH()};
}
function ckCard(c,quick){const n=c.steps.filter(s=>s.n>0).length;const p=ckProgress(c.id,n);const st=n===0?'<span class="ckpart">info</span>':p.d===0?"":p.d>=n?'<span class="ckdone">✓ done</span>':`<span class="ckpart">${p.d}/${n}</span>`;
  return `<a class="ck ${quick?"quick":""}" href="#qrh-${c.id}"><span class="pg">${esc(c.page)}</span><span class="tt">${esc(c.title)}</span>${st}</a>`}
function stepHTML(b){return b.map(x=>x.sp?'<div class="sp"></div>':`<div class="ln i${x.i||0}">${x.k!==undefined?`<span class="lk">${esc(x.k)}</span><span class="dots"></span><span class="lv">${esc(x.v)}</span>`:`<span>${esc(x.t)}</span>`}${x.r?`<em class="role">${esc(x.r)}</em>`:""}</div>`).join("")}
function renderChecklist(id){
  if(!PACK.data)return renderQRH();
  const c=PACK.data.qrh.nnc.find(x=>x.id===id);if(!c)return renderQRH();
  const s=CK[c.id]||{};const tick=c.steps.filter(x=>x.n>0);
  $("#main").innerHTML=crumbs([["QRH","qrh"],[c.page]])+`
  <div class="ckHead"><div><div class="eyebrow">NNC ${esc(c.page)} · ${esc(c.sec==="BC"?"Back cover":c.secName)}</div><h2 class="chTitle">${esc(c.title)}</h2></div></div>
  <div class="ckbar"><div class="bar wide"><i id="ckBar"></i></div><span id="ckTxt"></span><button class="btn ghost sm" id="ckReset">Reset</button></div>
  <div class="steps">${c.steps.map((x,k)=>x.n===0?`<div class="info">${stepHTML(x.b)}</div>`:`<button class="step ${s[k]?"done":""}" data-k="${k}"><span class="num">${s[k]?"✓":x.n}</span><div class="body">${stepHTML(x.b)}</div></button>`).join("")}</div>
  ${tick.length?"":'<div class="tip"><b>Condition only.</b> This checklist has no action steps — see the condition and notes above.</div>'}
  <div class="result" id="ckDone">✓ Checklist complete</div>
  <div class="pager"><a class="btn ghost" href="#qrh">← QRH index</a>${tick.length?'<button class="btn" id="ckAll">Mark all done</button>':""}</div>
  <p class="src">Source: your imported QRH. Always confirm against the current approved QRH on board.</p>`;
  const upd=()=>{const st=CK[c.id]||{};const d=tick.filter((x)=>st[c.steps.indexOf(x)]).length;$("#ckBar").style.width=(d/(tick.length||1)*100)+"%";$("#ckTxt").textContent=`${d} / ${tick.length}`;$("#ckDone").className="result"+(d===tick.length&&tick.length?" show pass":"")};
  $("#main").querySelectorAll(".step").forEach(b=>b.onclick=()=>{const k=b.dataset.k;CK[c.id]=CK[c.id]||{};CK[c.id][k]=!CK[c.id][k];saveCK();b.classList.toggle("done",CK[c.id][k]);b.querySelector(".num").textContent=CK[c.id][k]?"✓":c.steps[k].n;if(navigator.vibrate)navigator.vibrate(15);upd()});
  $("#ckReset").onclick=()=>{delete CK[c.id];saveCK();renderChecklist(id)};
  if($("#ckAll"))$("#ckAll").onclick=()=>{CK[c.id]={};c.steps.forEach((x,k)=>{if(x.n>0)CK[c.id][k]=true});saveCK();renderChecklist(id)};
  upd();
}
function renderNormal(open){
  if(!PACK.data)return renderQRH();
  const nc=PACK.data.qrh.normal;
  $("#main").innerHTML=crumbs([["QRH","qrh"],["Normal checklists"]])+qrhTabs("nc")+`
  <div class="nchips">${nc.map((c,i)=>{const p=ckProgress("nc-"+i,c.items.length);return `<a href="#qrh-nc-${i}" class="chip ${open===i?"on":""} ${p.d&&p.d>=c.items.length?"okc":""}">${esc(c.title)}</a>`}).join("")}</div>
  ${open==null?`<p class="lead" style="margin-top:14px">Choose a checklist. Tap each line when done — it turns green.</p><button class="btn ghost" id="ncReset">Reset all normal checklists</button>`:ncView(open)}`;
  if(open!=null)wireNC(open);
  const r=$("#ncReset");if(r)r.onclick=()=>{nc.forEach((c,i)=>delete CK["nc-"+i]);saveCK();renderNormal(null)};
}
function ncView(i){const c=PACK.data.qrh.normal[i];const s=CK["nc-"+i]||{};
  return `<div class="ncCard"><h2 class="ncTitle">${esc(c.title.toUpperCase())}</h2>
  ${c.items.map((it,k)=>`<button class="ncItem ${s[k]?"done":""}" data-k="${k}"><span class="box">${s[k]?"✓":""}</span><span class="lk">${esc(it.k)}</span><span class="dots"></span><span class="lv">${esc(it.v)}</span></button>`).join("")}
  <div class="result" id="ncDone">✓ ${esc(c.title)} checklist complete</div>
  <div class="pager"><button class="btn ghost" id="ncR">Reset</button>${i<PACK.data.qrh.normal.length-1?`<a class="btn" href="#qrh-nc-${i+1}">${esc(PACK.data.qrh.normal[i+1].title)} →</a>`:""}</div></div>`}
function wireNC(i){const c=PACK.data.qrh.normal[i];const key="nc-"+i;
  const upd=()=>{const s=CK[key]||{};const d=c.items.filter((x,k)=>s[k]).length;$("#ncDone").className="result"+(d===c.items.length?" show pass":"")};
  $("#main").querySelectorAll(".ncItem").forEach(b=>b.onclick=()=>{const k=b.dataset.k;CK[key]=CK[key]||{};CK[key][k]=!CK[key][k];saveCK();b.classList.toggle("done",CK[key][k]);b.querySelector(".box").textContent=CK[key][k]?"✓":"";if(navigator.vibrate)navigator.vibrate(15);upd()});
  $("#ncR").onclick=()=>{delete CK[key];saveCK();renderNormal(i)};upd();
}
function renderMan(){
  if(!PACK.data)return renderQRH();
  const man=PACK.data.qrh.maneuvers;
  $("#main").innerHTML=crumbs([["QRH","qrh"],["Maneuvers"]])+qrhTabs("man")+man.map(p=>`<details class="sec"><summary>${esc(p.page)} · ${esc((p.lines.find(l=>l.trim().length>3)||"").trim().slice(0,60))}</summary><div class="secBody"><pre class="layout">${esc(p.lines.join("\n"))}</pre></div></details>`).join("");
}

/* ---------- Data page ---------- */
async function renderData(){
  const d=PACK.data;let est="";
  try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();est=`${(e.usage/1e6).toFixed(1)} MB used on this device`}}catch(e){}
  $("#main").innerHTML=crumbs([["Data pack"]])+`<h2 class="chTitle">Manuals data pack</h2>
  ${d?`<div class="tip"><b>Installed.</b> ${d.qrh.nnc.length} NNCs · ${d.qrh.normal.length} normal checklists · ${d.lib.map(m=>m.name+" "+m.chapters.reduce((a,c)=>a+c.pages.length,0)+"p").join(" · ")}<br><small>${esc((d.meta&&d.meta.source)||"")} · imported ${d.meta&&d.meta.imported?new Date(d.meta.imported).toLocaleString():""} · ${est}</small></div>
  <p>To update to a newer revision, import the new pack — it replaces this one.</p>`:""}
  ${PACK.embedded?'<div class="tip"><b>Desktop copy:</b> manuals are built into this folder — nothing to import.</div>':needPack("The QRH, library and FCTM Extend buttons")}
  ${d?'<button class="btn ghost" id="packDel" style="margin-top:14px">Remove data pack from this device</button>':""}`;
  wireImport();const x=$("#packDel");if(x)x.onclick=async()=>{await idbDel("pack");PACK.data=null;renderData();window.dispatchEvent(new Event("packchange"))};
}


/* ---------- FCOM & MMEL guides ---------- */
const G=()=>window.GUIDES||{fcom:[],mmel:{general:[],ata:{},ataNames:{}}};
function keyBox(keys){return keys&&keys.length?`<div class="keybox"><div class="kbh">🔑 Key to keep</div><ul>${keys.map(k=>`<li>${k}</li>`).join("")}</ul></div>`:""}
function lockNote(mm){return PACK.data||(mm&&PUB.cards)?"":`<div class="tip"><b>Index locked.</b> Unlock the manuals to jump straight to each page. <a href="#data">Unlock →</a></div>`}
function renderFcomHome(){
  const f=manual("fcom");
  $("#main").innerHTML=crumbs([["FCOM guide"]])+`<div class="eyebrow">Flight Crew Operations Manual</div><h2 class="chTitle">FCOM guide</h2>
  <p class="lead">Each chapter: the key points to keep, then the full index — tap any item to open that exact page.</p>${lockNote()}
  <div class="home-grid">${G().fcom.map(c=>{const ch=f&&f.chapters.find(x=>x.id===c.k);return `<a class="card" href="#fcom-${c.k.toLowerCase()}"><div class="eyebrow">${/^\d+$/.test(c.k)?"Chapter "+c.k:c.k}</div><h4>${esc(c.t)}</h4><p>${esc(c.lead)}</p><div class="st">${c.keys.length} key points${ch?" · "+(ch.toc||[]).length+" index items":""}</div></a>`}).join("")}</div>`;
}
function secPage(ch,secId){ // first page whose label starts with secId.
  if(!ch)return -1;return ch.pages.findIndex(p=>p.l&&p.l.startsWith(secId+"."));
}
function origBtn(href,label){return href?`<a class="origBtn" href="${href}">📄 ${esc(label)}</a>`:`<a class="origBtn" href="#data">🔒 ${esc(label)} — unlock to read</a>`}
function diagBlock(key,title){const D=window.ATLAS&&ATLAS.diagrams[key];return D?`<div class="diagWrap"><h3>🧭 ${esc(title)} — at a glance</h3>${D}<small>Simplified training diagram. Use the FCOM for exact architecture.</small></div>`:""}
function renderFcomCh(k){
  const g=G().fcom.find(x=>x.k.toLowerCase()===k);if(!g)return renderFcomHome();
  const f=manual("fcom");const ci=f?f.chapters.findIndex(x=>x.id===g.k):-1;const ch=ci>=0?f.chapters[ci]:null;
  const A=(window.ATLAS&&ATLAS.fcom[g.k])||{topics:[]};
  const i=G().fcom.indexOf(g),prev=G().fcom[i-1],next=G().fcom[i+1];
  const topics=A.topics.map((t,n)=>{const pi=secPage(ch,t.s);return `<details class="sec" id="s-t${n}" ${n===0?"open":""}><summary>${esc(t.t)}</summary><div class="secBody"><ul>${t.p.map(x=>`<li>${x}</li>`).join("")}</ul>${origBtn(ch&&pi>=0?`#lib-fcom-${ci}-${pi}`:null,"Original text — FCOM "+t.s)}</div></details>`}).join("");
  let idx="";
  if(ch&&ch.toc&&ch.toc.length){
    const groups=[];ch.toc.forEach(e=>{let gp=groups.find(x=>x.s===e.s);if(!gp){gp={s:e.s,items:[]};groups.push(gp)}gp.items.push(e)});
    idx=`<details class="sec origIdx"><summary>📄 Original text — full chapter index <small class="cnt">${ch.toc.length}</small></summary><div class="secBody">`+groups.map(gp=>`<div class="idxH">${esc((ch.secs&&ch.secs[gp.s])||("Section "+gp.s))}</div><div class="pagelist">${gp.items.map(e=>`<a href="#lib-fcom-${ci}-${e.pi}" data-hl="${esc(e.t)}"><span class="pl">${esc(e.l)}</span>${esc(e.t)}</a>`).join("")}</div>`).join("")+`</div></details>`;
  }
  $("#main").innerHTML=`<div class="eyebrow">FCOM · ${/^\d+$/.test(g.k)?"Chapter "+g.k:g.k}</div><h2 class="chTitle">${esc(g.t)}</h2><p class="lead">${esc(g.lead)}</p>
  ${A.topics.length?`<div class="chips">${A.topics.map((t,n)=>`<button class="chip" data-j="t${n}">${esc(t.t)}</button>`).join("")}<button class="chip" data-j="keys" style="border-color:var(--green);color:var(--green)">🔑 Key to keep</button></div>`:""}
  ${A.diagram?diagBlock(A.diagram,g.t):""}
  ${topics}
  <div id="s-keys">${keyBox(g.keys)}</div>${lockNote()}${idx}
  <div class="pager">${prev?`<a class="btn ghost" href="#fcom-${prev.k.toLowerCase()}">← ${esc(prev.t)}</a>`:'<a class="btn ghost" href="#home">← Home</a>'}${next?`<a class="btn" href="#fcom-${next.k.toLowerCase()}">${esc(next.t)} →</a>`:""}</div>`;
  $("#main").querySelectorAll("[data-hl]").forEach(a=>a.onclick=()=>{pendingHL=a.dataset.hl});
  $("#main").querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{const el=document.getElementById("s-"+b.dataset.j);if(el){if(el.tagName==="DETAILS")el.open=true;el.scrollIntoView({behavior:"smooth",block:"start"})}});
}
function libChaptersMatching(mid,re){const m=manual(mid);if(!m)return [];return m.chapters.map((c,ci)=>[c,ci]).filter(([c])=>re.test(c.name))}
function renderBookCh(kind,i){
  const L=window.ATLAS&&ATLAS[kind];const g=L&&L[i];if(!g)return location.hash="home";
  const label=kind==="afm"?"AFM":"W&B";const mid=kind;
  const chs=libChaptersMatching(mid,g.m);
  const pages=chs.map(([c,ci])=>`<div class="idxH">${esc(c.name)}</div><div class="pagelist">${dedupeTitles(c.pages).map(([t,pi])=>`<a href="#lib-${mid}-${ci}-${pi}"><span class="pl">${esc(c.pages[pi].l)}</span>${esc(t)}</a>`).join("")}</div>`).join("");
  const prev=L[i-1],next=L[i+1];
  const ch0=chs.length?chs[0]:null;
  const findPg=pg=>{if(!ch0)return -1;return ch0[0].pages.findIndex(p=>p.l&&p.l.replace(/\s+/g," ").endsWith(" "+pg))};
  const topics=(g.topics||[]).map((t,n)=>{const pi=findPg(t.pg);return `<details class="sec" id="s-t${n}" ${n===0?"open":""}><summary>${esc(t.t)}</summary><div class="secBody"><ul>${t.p.map(x=>`<li>${x}</li>`).join("")}</ul>${origBtn(pi>=0?`#lib-${mid}-${ch0[1]}-${pi}`:null,"Original text — "+label+" "+(t.pg||""))}</div></details>`}).join("");
  $("#main").innerHTML=`<div class="eyebrow">${label} · ${i+1} of ${L.length}</div><h2 class="chTitle">${esc(g.t)}</h2>
  ${g.lead?`<p class="lead">${esc(g.lead)}</p>`:""}
  ${g.topics?`<div class="chips">${g.topics.map((t,n)=>`<button class="chip" data-j="t${n}">${esc(t.t)}</button>`).join("")}<button class="chip" data-j="keys" style="border-color:var(--green);color:var(--green)">🔑 Key to keep</button></div>`:""}
  ${g.topics?`<div id="s-keys">${keyBox(g.keys)}</div>`+topics:keyBox(g.keys)}${lockNote()}
  ${chs.length?`<div class="pager" style="justify-content:flex-start;margin:0 0 12px">${origBtn(`#lib-${mid}-${chs[0][1]}-0`,"Open original — start of section")}</div><details class="sec origIdx"><summary>📄 Original text — pages <small class="cnt">${chs.reduce((a,[c])=>a+c.pages.length,0)}</small></summary><div class="secBody">${pages}</div></details>`:""}
  <div class="pager">${prev?`<a class="btn ghost" href="#${kind}-${i-1}">← ${esc(prev.t)}</a>`:'<a class="btn ghost" href="#home">← Home</a>'}${next?`<a class="btn" href="#${kind}-${i+1}">${esc(next.t)} →</a>`:""}</div>`;
  $("#main").querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{const el=document.getElementById("s-"+b.dataset.j);if(el){if(el.tagName==="DETAILS")el.open=true;el.scrollIntoView({behavior:"smooth",block:"start"})}});
}
window.STATION_qrhSections=function(){
  if(!PACK.data)return [];const out=[];PACK.data.qrh.nnc.forEach(c=>{if(!out.find(x=>x.sec===c.sec))out.push({sec:c.sec,name:c.sec==="BC"?"Back cover (fire on ground, evacuation)":c.secName})});return out;
};
function renderQrhSec(sec){
  if(!PACK.data)return renderQRH();
  const list=PACK.data.qrh.nnc.filter(c=>c.sec===sec);if(!list.length)return renderQRH();
  $("#main").innerHTML=crumbs([["QRH","qrh"],[sec==="BC"?"Back cover":"Section "+sec]])+qrhTabs("nnc")+`<div class="eyebrow" style="margin-top:14px">QRH · Non-normal · ${sec==="BC"?"Back cover":"Section "+sec}</div><h2 class="chTitle">${esc(sec==="BC"?"Back cover":list[0].secName)}</h2><div class="qlist">${list.map(c=>ckCard(c)).join("")}</div>`;
}
const CATD={A:"As stated in remarks",B:"3 calendar days",C:"10 calendar days",D:"120 calendar days"};
function mmelCards(){return (PACK.data&&PACK.data.mmel)||PUB.cards||[]}
function renderMmelHome(){
  const A=G().mmel;const cards=mmelCards();const atas=Object.keys(A.ataNames);
  $("#main").innerHTML=crumbs([["MMEL guide"]])+`<div class="eyebrow">Master Minimum Equipment List · 737-800 / -900</div><h2 class="chTitle">MMEL guide</h2>
  <p class="lead">1 · Pick the ATA chapter &nbsp; 2 · Pick the item &nbsp; 3 · Read category, (M)/(O) and tick the dispatch conditions.</p>
  ${lockNote(1)}
  <input class="search" id="mmQ" placeholder="Search an item (pack, APU, antiskid, 28-02…)"><div id="mmRes"></div>
  <h3 class="qh">Choose ATA chapter</h3>
  <div class="ataGrid">${atas.map(a=>{const n=cards.filter(c=>c.a===a).length;return `<a class="ataBtn" href="#mmel-${a}"><b>${a}</b><span>${esc(A.ataNames[a])}</span>${cards.length?`<small>${n} items</small>`:""}</a>`}).join("")}</div>
  ${keyBox(A.general)}`;
  const q=$("#mmQ");q.oninput=()=>{const v=q.value.trim().toLowerCase();if(v.length<2||!cards.length){$("#mmRes").innerHTML="";return}
    const res=cards.map((c,i)=>[c,i]).filter(([c])=>(c.a+"-"+c.s).toLowerCase().includes(v)||(c.n+" "+c.v).toLowerCase().includes(v)).slice(0,40);
    $("#mmRes").innerHTML=`<div class="results">${res.map(([c,i])=>itemRow(c,i)).join("")||'<div class="more">No item found.</div>'}</div>`};
}
function badges(c){return `<span class="cat c${c.c}">Cat ${c.c}</span>${c.f.includes("M")?'<span class="bdg m">(M)</span>':""}${c.f.includes("O")?'<span class="bdg o">(O)</span>':""}${c.er?'<span class="bdg er">No ETOPS</span>':""}`}
function itemRow(c,i){return `<a class="mItem" href="#mmel-${c.a}-${i}"><span class="pl">${esc(c.a+"-"+c.s)}</span><span class="mt"><b>${esc(c.n)}</b>${c.v?`<small>${esc(c.v)}</small>`:""}</span><span class="bd">${badges(c)}</span></a>`}
function renderMmelAta(a){
  const A=G().mmel;if(!A.ataNames[a])return renderMmelHome();
  const cards=mmelCards();const list=cards.map((c,i)=>[c,i]).filter(([c])=>c.a===a);
  const atas=Object.keys(A.ataNames),k=atas.indexOf(a),prev=atas[k-1],next=atas[k+1];
  const groups=[];list.forEach(([c,i])=>{let g=groups.find(x=>x.n===c.n);if(!g){g={n:c.n,items:[]};groups.push(g)}g.items.push([c,i])});
  $("#main").innerHTML=crumbs([["MMEL guide","mmel"],["ATA "+a]])+`<div class="eyebrow">MMEL · ATA ${a} · 737-800 / -900</div><h2 class="chTitle">${esc(A.ataNames[a])}</h2>
  ${keyBox(A.ata[a]||[])}${lockNote(1)}
  <details class="sec" id="qtab"><summary>📋 Quick table — all ATA ${a} items at a glance <small class="cnt">${list.length}</small></summary><div class="secBody" style="overflow-x:auto"><table class="qt"><tr><th>Item</th><th>Cat</th><th>Inst</th><th>Req</th><th>Proc.</th></tr>${list.map(([c,i])=>`<tr onclick="location.hash='mmel-${a}-${i}'"><td><span class="pl">${esc(c.s)}</span> ${esc(c.n)}${c.v?`<br><small>${esc(c.v.slice(0,70))}</small>`:""}</td><td><span class="cat c${c.c}">${c.c}</span></td><td class="v">${esc(c.i)}</td><td class="v">${esc(c.q)}</td><td>${c.f.map(x=>`<span class="bdg ${x==="M"?"m":"o"}">(${x})</span>`).join(" ")}${c.er?' <span class="bdg er">ER</span>':""}</td></tr>`).join("")}</table></div></details>
  <input class="search" id="ataQ" placeholder="Filter ATA ${a} items…">
  <div class="legend">${badges({c:"C",f:["M","O"],er:true})} <small>Cat = repair interval · (M) maintenance action · (O) crew procedure</small></div>
  <div id="ataList">${groups.map(g=>`<details class="sec" ${groups.length<6?"open":""}><summary>${esc(g.n)} <small class="cnt">${g.items.length}</small></summary><div class="secBody">${g.items.map(([c,i])=>itemRow(c,i)).join("")}</div></details>`).join("")||'<p class="more">No 737-800/-900 items in this chapter.</p>'}</div>
  <div class="pager">${prev?`<a class="btn ghost" href="#mmel-${prev}">← ATA ${prev}</a>`:'<a class="btn ghost" href="#mmel">← MMEL guide</a>'}${next?`<a class="btn" href="#mmel-${next}">ATA ${next} →</a>`:""}</div>`;
  const f=$("#ataQ");f.oninput=()=>{const v=f.value.toLowerCase();$("#ataList").querySelectorAll("details").forEach(d=>{const hit=d.textContent.toLowerCase().includes(v);d.style.display=hit?"":"none";if(v)d.open=hit})};
}
function renderMmelItem(a,i){
  const cards=mmelCards();const c=cards[i];if(!c||c.a!==a)return renderMmelAta(a);
  const A=G().mmel;const key="mm-"+c.a+"-"+c.s;const st=CK[key]||{};
  const sib=cards.map((x,j)=>[x,j]).filter(([x])=>x.a===a);const pos=sib.findIndex(([x,j])=>j===i);
  const prev=sib[pos-1],next=sib[pos+1];
  const mi=manual("mmel");const ci=mi?mi.chapters.findIndex(x=>x.id==="ata-"+a):-1;
  const chPage=ci>=0?mi.chapters[ci].pages.findIndex(p=>p.l===c.pg):-1;
  const steps=c.p.length?c.p:[];
  $("#main").innerHTML=crumbs([["MMEL guide","mmel"],["ATA "+a,"mmel-"+a],[c.s]])+`
  <div class="eyebrow">MMEL ${esc(a+"-"+c.s)} · ${esc(A.ataNames[a]||"")}</div>
  <h2 class="chTitle">${esc(c.n)}</h2>${c.v?`<p class="variant">${esc(c.v)}</p>`:""}
  <div class="mGrid">
    <div class="mBox cat c${c.c}"><small>Repair category</small><b>${c.c}</b><span>${CATD[c.c]||""}</span></div>
    <div class="mBox"><small>Installed</small><b>${esc(c.i)}</b></div>
    <div class="mBox"><small>Required for dispatch</small><b>${esc(c.q)}</b></div>
  </div>
  <div class="mFlags">
    <div class="flag ${c.f.includes("M")?"on m":""}"><b>(M)</b> ${c.f.includes("M")?"Maintenance action required before dispatch (deactivate / placard / verify per DDG)":"No maintenance procedure"}</div>
    <div class="flag ${c.f.includes("O")?"on o":""}"><b>(O)</b> ${c.f.includes("O")?"Crew operational procedure required — brief and apply it":"No crew operational procedure"}</div>
    ${c.er?'<div class="flag on er"><b>ER</b> Relief does not apply to ETOPS (ER) operations</div>':""}
  </div>
  ${c.t?`<div class="steps"><div class="info">${esc(c.t)}</div></div>`:(!c.p.length?`<div class="steps"><div class="info">No remarks: the item may be inoperative with no extra conditions, as long as the number required (${esc(c.q)}) is met.</div></div>`:"")}
  ${steps.length?`<h3 class="qh">✔ Dispatch conditions — tick each one</h3><div class="steps">${steps.map((p,k)=>`<button class="step ${st[k]?"done":""}" data-k="${k}"><span class="num">${st[k]?"✓":String.fromCharCode(97+k)}</span><div class="body">${esc(p)}</div></button>`).join("")}</div>
  <div class="result" id="mmDone">✓ All conditions met — dispatch relief applies (confirm with your MEL)</div>`:""}
  ${c.no.length?c.no.map(n=>`<div class="tip"><b>Note</b> ${esc(n.replace(/^NOTE\s*\d?:\s*/,""))}</div>`).join(""):""}
  <div class="pager">${prev?`<a class="btn ghost" href="#mmel-${a}-${prev[1]}">← ${esc(prev[0].s)}</a>`:`<a class="btn ghost" href="#mmel-${a}">← ATA ${a}</a>`}
   ${chPage>=0?`<a class="btn ghost" href="#lib-mmel-${ci}-${chPage}" id="openPg">📄 MMEL page ${esc(c.pg)}</a>`:""}
   ${next?`<a class="btn" href="#mmel-${a}-${next[1]}">${esc(next[0].s)} →</a>`:""}</div>
  <p class="src">Source: FAA MMEL B-737 Rev 61. Your airline's approved MEL governs dispatch.</p>`;
  const upd=()=>{const s2=CK[key]||{};const d=steps.filter((x,k)=>s2[k]).length;const r=$("#mmDone");if(r)r.className="result"+(d===steps.length?" show pass":"")};
  $("#main").querySelectorAll(".step").forEach(b=>b.onclick=()=>{const k=b.dataset.k;CK[key]=CK[key]||{};CK[key][k]=!CK[key][k];saveCK();b.classList.toggle("done",CK[key][k]);b.querySelector(".num").textContent=CK[key][k]?"✓":String.fromCharCode(97+ +k);upd()});
  const op=$("#openPg");if(op)op.onclick=()=>{pendingHL=c.s};
  upd();
}

/* ---------- Supplementary Procedures (rapid access) ---------- */
function renderSP(open){
  const L=(window.ATLAS&&ATLAS.sp)||[];const f=manual("fcom");const ci=f?f.chapters.findIndex(x=>x.id==="SP"):-1;const ch=ci>=0?f.chapters[ci]:null;
  const link=pg=>{if(!ch)return null;const pi=ch.pages.findIndex(p=>p.l===pg);return pi>=0?`#lib-fcom-${ci}-${pi}`:null};
  $("#main").innerHTML=`<div class="eyebrow">FCOM · Chapter SP · rapid access</div><h2 class="chTitle">Supplementary Procedures</h2>
  <p class="lead">Procedures used only when the situation calls for them. Tap a situation — numbers and actions first, original FCOM text one tap away.</p>
  <input class="search" id="spQ" placeholder="Find a situation (ice, turbulence, start, N1, RNP…)">
  <div class="spGrid">${L.map((x,i)=>`<button class="spBtn ${open===i?"on":""}" data-i="${i}"><span class="ic">${x.ic}</span><span>${esc(x.t)}</span><small>${esc(x.s)}</small></button>`).join("")}</div>
  <div id="spCards">${L.map((x,i)=>`<details class="sec spCard" id="s-sp${i}" ${open===i?"open":""}><summary><span>${x.ic} ${esc(x.t)}</span><small class="cnt">${esc(x.pg)}</small></summary><div class="secBody"><ul>${x.p.map(y=>`<li>${y}</li>`).join("")}</ul>${origBtn(link(x.pg),"Original text — FCOM "+x.pg)}</div></details>`).join("")}</div>
  ${lockNote()}
  <div class="pager"><a class="btn ghost" href="#fcom-sp">FCOM SP chapter index →</a><a class="btn" href="#fcom-l">Limitations →</a></div>`;
  const go=i=>{const d=document.getElementById("s-sp"+i);document.querySelectorAll(".spCard").forEach(x=>{if(x!==d)x.open=false});d.open=true;document.querySelectorAll(".spBtn").forEach(b=>b.classList.toggle("on",+b.dataset.i===i));d.scrollIntoView({behavior:"smooth",block:"start"})};
  $("#main").querySelectorAll(".spBtn").forEach(b=>b.onclick=()=>go(+b.dataset.i));
  const q=$("#spQ");q.oninput=()=>{const v=q.value.toLowerCase();L.forEach((x,i)=>{const hit=!v||(x.t+" "+x.p.join(" ")).toLowerCase().includes(v);document.querySelector(`.spBtn[data-i="${i}"]`).style.display=hit?"":"none";document.getElementById("s-sp"+i).style.display=hit?"":"none"})};
  if(open!=null)setTimeout(()=>go(open),50);
}


/* ---------- PERFORMANCE chapter ---------- */
function perfThumbs(sl){return `<div class="thumbs">${sl.map(n=>SLIDES&&SLIDES[n]?`<button class="thumb" data-n="${n}"><img loading="lazy" alt="Slide ${n}" src="data:image/jpeg;base64,${SLIDES[n]}"><span>${n}</span></button>`:`<span class="thumb lock">🔒 ${n}</span>`).join("")}</div>`}
function slideUnlockBox(){return SLIDES?"":`<div class="emptyPack" style="margin:10px 0 18px"><div class="bigIcon">🖼️</div><h3>Unlock the course slides</h3><p>The 94 diagram slides are encrypted. Enter the crew password once — they're saved on this device for offline use.</p><form id="slF" class="unlock"><input id="slPw" type="password" placeholder="Crew password" class="search" autocapitalize="characters"><button class="btn" type="submit">Unlock slides</button></form><div id="slMsg" class="packMsg"></div></div>`}
function wireSlideUnlock(again){const f=$("#slF");if(!f)return;f.onsubmit=async e=>{e.preventDefault();$("#slMsg").textContent="Unlocking slides… (a few seconds)";try{await unlockSlides($("#slPw").value);again()}catch(err){$("#slMsg").innerHTML=`<span style="color:var(--red)">${esc(err.message)}</span>`}}}
let ZOOM={list:[],i:0};
function openZoom(list,i){ZOOM={list,i};let z=$("#zoomer");if(!z){z=document.createElement("div");z.id="zoomer";z.innerHTML=`<img id="zImg" alt=""><div class="zBar"><button id="zPrev" aria-label="Previous">‹</button><span id="zCap"></span><button id="zNext" aria-label="Next">›</button></div><div class="zHint">Tap to return</div>`;document.body.appendChild(z);
  z.onclick=e=>{if(e.target.closest(".zBar"))return;closeZoom()};
  $("#zPrev").onclick=e=>{e.stopPropagation();stepZoom(-1)};$("#zNext").onclick=e=>{e.stopPropagation();stepZoom(1)};
  let x0=null;z.addEventListener("touchstart",e=>{if(e.touches.length===1)x0=e.touches[0].clientX},{passive:true});
  z.addEventListener("touchend",e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>60){e.preventDefault();stepZoom(dx<0?1:-1)}x0=null});
  document.addEventListener("keydown",e=>{if(!$("#zoomer")||!$("#zoomer").classList.contains("show"))return;if(e.key==="Escape")closeZoom();if(e.key==="ArrowRight")stepZoom(1);if(e.key==="ArrowLeft")stepZoom(-1)});}
  showZoom();z.classList.add("show");document.body.style.overflow="hidden";try{if(z.requestFullscreen&&!document.fullscreenElement)z.requestFullscreen().catch(()=>{})}catch(e){}}
function showZoom(){const n=ZOOM.list[ZOOM.i];$("#zImg").src="data:image/jpeg;base64,"+SLIDES[n];$("#zCap").textContent=`Slide ${n} · ${ZOOM.i+1}/${ZOOM.list.length}`}
function stepZoom(d){ZOOM.i=(ZOOM.i+d+ZOOM.list.length)%ZOOM.list.length;showZoom()}
function closeZoom(){const z=$("#zoomer");if(z)z.classList.remove("show");document.body.style.overflow="";try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}}
function wireThumbs(){$("#main").querySelectorAll(".thumbs").forEach(t=>{const list=[...t.querySelectorAll(".thumb[data-n]")].map(b=>+b.dataset.n);t.querySelectorAll(".thumb[data-n]").forEach((b,k)=>b.onclick=()=>openZoom(list,k))})}
async function renderPerfHome(){
  await loadSlides();const P=window.PERF;if(!P)return;
  $("#main").innerHTML=`<div class="eyebrow">Boeing 737-800 NG · Performance</div><h2 class="chTitle">Performance</h2>
  <p class="lead">Why your takeoff and landing weights are what they are — speeds, runway, climb, thrust, en-route and landing rules, with the course diagrams. Tap any diagram to see it full screen; tap again to come back.</p>
  ${slideUnlockBox()}
  <div class="perfGrid">${P.parts.map((x,i)=>`<a class="perfCard" href="#perf-${i}"><span class="ic">${x.ic}</span><b>${esc(x.t)}</b><small>${esc(x.lead)}</small><em>${x.topics.length} topics · ${x.topics.reduce((a,t)=>a+t.sl.length,0)} diagrams</em></a>`).join("")}</div>
  <a class="btn" href="#perf-quiz" style="margin-top:16px;display:inline-block">✎ Performance check — ${P.quiz.length} questions</a>
  <p class="src">Source: ${esc(P.src)}. The course contents also list "Performance data 738NG" and "Runway reports" chapters, which are not in this file.</p>`;
  wireSlideUnlock(renderPerfHome);
}
async function renderPerfPart(i){
  await loadSlides();const P=window.PERF;const x=P.parts[i];if(!x)return renderPerfHome();
  const prev=P.parts[i-1],next=P.parts[i+1];
  $("#main").innerHTML=`<div class="eyebrow">Performance · ${i+1} of ${P.parts.length}</div><h2 class="chTitle">${x.ic} ${esc(x.t)}</h2><p class="lead">${esc(x.lead)}</p>
  <div class="chips">${x.topics.map((t,n)=>`<button class="chip" data-j="t${n}">${esc(t.t)}</button>`).join("")}</div>
  ${slideUnlockBox()}
  ${x.topics.map((t,n)=>`<details class="sec" id="s-t${n}" ${n===0?"open":""}><summary>${esc(t.t)} <small class="cnt">${t.sl.length} 🖼️</small></summary><div class="secBody"><ul>${t.p.map(y=>`<li>${y}</li>`).join("")}</ul>${perfThumbs(t.sl)}</div></details>`).join("")}
  <div class="pager">${prev?`<a class="btn ghost" href="#perf-${i-1}">← ${esc(prev.t)}</a>`:'<a class="btn ghost" href="#perf">← Performance</a>'}${next?`<a class="btn" href="#perf-${i+1}">${esc(next.t)} →</a>`:'<a class="btn" href="#perf-quiz">✎ Performance check →</a>'}</div>`;
  wireThumbs();wireSlideUnlock(()=>renderPerfPart(i));
  $("#main").querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{const el=document.getElementById("s-"+b.dataset.j);if(el){el.open=true;el.scrollIntoView({behavior:"smooth",block:"start"})}});
}
function renderPerfQuiz(){
  const P=window.PERF;let ans=0,ok=0;
  $("#main").innerHTML=`<div class="eyebrow">Performance</div><h2 class="chTitle">✎ Performance check</h2><div class="quiz" id="s-quiz"><div class="qhead"><h3>${P.quiz.length} questions</h3><span class="score" id="score">0 / ${P.quiz.length}</span></div><div id="qs">${P.quiz.map((q,qi)=>`<div class="q" data-q="${qi}"><div class="qtext"><span class="n">Q${qi+1}</span>${q.q}</div>${q.o.map((o,k)=>`<button class="opt" data-k="${k}">${o}</button>`).join("")}<div class="expl"></div></div>`).join("")}</div><div class="result" id="result"></div></div>
  <div class="pager"><a class="btn ghost" href="#perf">← Performance</a><button class="btn" onclick="location.hash='perf-quiz';window.dispatchEvent(new HashChangeEvent('hashchange'))">Retry</button></div>`;
  $("#qs").querySelectorAll(".q").forEach(div=>{const q=P.quiz[+div.dataset.q];div.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{const k=+b.dataset.k,good=k===q.a;div.querySelectorAll(".opt").forEach(x=>{x.disabled=true;if(+x.dataset.k===q.a)x.classList.add("correct")});if(!good)b.classList.add("wrong");const ex=div.querySelector(".expl");ex.innerHTML=(good?"<b style='color:var(--green)'>Correct.</b> ":"<b style='color:var(--red)'>Not quite.</b> ")+q.e;ex.classList.add("show");ans++;if(good)ok++;$("#score").textContent=`${ok} / ${P.quiz.length}`;if(ans===P.quiz.length){const pct=ok/P.quiz.length;const r=$("#result");r.className="result show "+(pct>=.75?"pass":"fail");r.textContent=`${Math.round(pct*100)}% — ${pct>=.75?"well done.":"review the parts you missed and retry."}`}})});
}

/* ---------- router hook ---------- */
window.STATION_route=function(id){
  if(id==="qrh")return renderQRH(),true;
  if(id==="qrh-normal")return renderNormal(null),true;
  if(id==="qrh-man")return renderMan(),true;
  let m;m=id.match(/^qrh-nc-(\d+)$/);if(m)return renderNormal(+m[1]),true;
  if(id.startsWith("qrh-nnc-"))return renderChecklist(id.slice(4)),true;
  if(id==="lib")return renderLibHome(),true;
  if(id==="fcom")return renderFcomHome(),true;
  if(id==="sp")return renderSP(null),true;
  if(id==="perf")return renderPerfHome(),true;
  if(id==="perf-quiz")return renderPerfQuiz(),true;
  m=id.match(/^perf-(\d+)$/);if(m)return renderPerfPart(+m[1]),true;
  m=id.match(/^sp-(\d+)$/);if(m)return renderSP(+m[1]),true;
  if(id==="mmel")return renderMmelHome(),true;
  m=id.match(/^fcom-([a-z0-9]+)$/);if(m)return renderFcomCh(m[1]),true;
  m=id.match(/^mmel-(\d{2})$/);if(m)return renderMmelAta(m[1]),true;
  m=id.match(/^mmel-(\d{2})-(\d+)$/);if(m)return renderMmelItem(m[1],+m[2]),true;
  if(id==="data")return renderData(),true;
  m=id.match(/^qrh-sec-(\w+)$/);if(m)return renderQrhSec(m[1]),true;
  m=id.match(/^(afm|wb)-(\d+)$/);if(m)return renderBookCh(m[1],+m[2]),true;
  m=id.match(/^lib-([a-z]+)-(\d+)-(\d+)$/);if(m){const h=pendingHL;pendingHL=null;return renderPage(m[1],+m[2],+m[3],h),true}
  m=id.match(/^lib-([a-z]+)$/);if(m)return renderManual(m[1]),true;
  return false;
};
window.STATION_ready=loadPack();
})();
