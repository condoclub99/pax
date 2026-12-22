/* Pax front end. Editions come from the live feed in the Pax GitHub repo,
   which the scheduled writer updates three times a day. */
(async()=>{
const REPO="https://raw.githubusercontent.com/condoclub99/pax/main/";
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>/^https:\/\//.test(u||"")?u:"#";
const RN=["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV"];
const TYPES={Morning:{key:"morning",at:"8:00 AM ET",h:8},Afternoon:{key:"afternoon",at:"1:00 PM ET",h:13},Evening:{key:"evening",at:"5:00 PM ET",h:17}};
const KEY2TYPE={morning:"Morning",afternoon:"Afternoon",evening:"Evening"};

/* Older stories named their art by key; these files ship with the site. */
const LOCAL={sanromano:["sanromano.jpg","The Battle of San Romano","Paolo Uccello, c. 1438","50% 50%"],knight:["knight.jpg","Knight, Death and the Devil","Albrecht Dürer, 1513","50% 40%"],ambassadors:["ambassadors.jpg","The Ambassadors","Hans Holbein the Younger, 1533","50% 28%"],athens:["athens.jpg","The School of Athens","Raphael, 1511","50% 40%"],vitruvian:["vitruvian.jpg","Vitruvian Man","Leonardo da Vinci, c. 1490","50% 40%"],moneylender:["moneylender.jpg","The Moneylender and His Wife","Quentin Matsys, 1514","50% 45%"],vesalius:["vesalius.jpg","De humani corporis fabrica","Andreas Vesalius, 1543","50% 62%"],mantegna:["mantegna.jpg","Lamentation of Christ","Andrea Mantegna, c. 1480","50% 30%"],babel:["babel.jpg","The Tower of Babel","Pieter Bruegel the Elder, 1563","50% 40%"],adam:["adam.jpg","The Creation of Adam","Michelangelo, c. 1512","42% 50%"],melencolia:["melencolia.jpg","Melencolia I","Albrecht Dürer, 1514","50% 34%"],pieta:["pieta.jpg","Pietà","Michelangelo, 1498–99","50% 30%"],primavera:["primavera.jpg","Primavera","Sandro Botticelli, c. 1480","50% 40%"],jerome:["jerome.jpg","Saint Jerome in His Study","Albrecht Dürer, 1514","50% 45%"]};
const artOf=x=>{ // -> {src,title,by,pos}
  const a=x&&x.art;
  if(a&&a.src){const src=/^https:\/\//.test(a.src)?a.src:(/^art\//.test(a.src)?a.src:"art/melencolia.jpg");return{src,title:a.title||"",by:[a.artist,a.year].filter(Boolean).join(", "),pos:a.pos||"50% 40%"}}
  const L=LOCAL[(x&&x.a)||"melencolia"]||LOCAL.melencolia;return{src:"art/"+L[0],title:L[1],by:L[2],pos:L[3]}};

/* ---- data ---- */
const bust=()=>"?t="+Math.floor(Date.now()/120000);
async function getJSON(paths){for(const p of paths){try{const r=await fetch(p,{cache:"no-cache"});if(r.ok)return await r.json()}catch(e){}}return null}
let feed=await getJSON([REPO+"data/feed.json"+bust(),"data/feed.json"]);
if(!feed||!Array.isArray(feed.editions)||!feed.editions.length){const old=await getJSON(["editions.json"]);feed={editions:(old&&old.editions)||[]}}
const ALL=new Map();
const add=list=>(list||[]).forEach(e=>{if(e&&e.id&&Array.isArray(e.stories))ALL.set(e.id,e)});
add(feed.editions);
const edKey=id=>String(id).replace(/-am$/,"-1").replace(/-pm$/,"-2").replace(/-ev$/,"-3");let EDS=[];const resort=()=>{EDS=[...ALL.values()].sort((a,b)=>edKey(b.id).localeCompare(edKey(a.id)))};resort();
let allLoaded=false;
async function loadAll(){if(allLoaded)return;allLoaded=true;const months=await getJSON([REPO+"data/months.json"+bust()]);
  if(Array.isArray(months))await Promise.all(months.map(m=>getJSON([REPO+"data/archive/"+encodeURIComponent(m)+".json"+bust()]).then(d=>add(d&&d.editions))));resort()}
if(!EDS.length){$("list").innerHTML="<li class='note'>The edition could not load. Refresh to try again.</li>"}

const latest=EDS[0];
const day=latest?latest.date:"";
const todays=t=>EDS.find(e=>e.date===day&&e.edition===t);
const byId=id=>ALL.get(id);
const etHour=()=>+new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",hour:"numeric",hourCycle:"h23"}).format(new Date());

let kept=[];try{kept=JSON.parse(localStorage.getItem("pax-kept")||"[]")}catch(e){}
const saveKept=()=>{try{localStorage.setItem("pax-kept",JSON.stringify(kept))}catch(e){};$("keptN").textContent=kept.length?kept.length+" saved":"Saved"};

const row=(ed,i)=>{const s=ed.stories[i],a=artOf(s);return `<li><a class="row" href="#s-${esc(ed.id)}-${i+1}"><span class="rn">${RN[i]||i+1}</span><span><span class="kick">${esc(s.k)}${s.m?" · "+esc(s.m)+" min":""}</span><h3>${esc(s.h)}</h3><p>${esc(s.d)}</p></span><img src="${esc(a.src)}" alt="" data-t="${esc(a.title)}" data-by="${esc(a.by)}" style="object-position:${esc(a.pos)}" loading="lazy" referrerpolicy="no-referrer"></a></li>`};
const CC="https://condoclub.pages.dev/";
const WING=`<img class="logo" src="${CC}images/ANGEL_LOGO_WING.jpg" alt="" width="30" height="30">`;
const SPON=`<li style="border:0"><a class="ad" href="${CC}#p-overcomer-tracksuit" target="_blank" rel="noopener sponsored"><img src="${CC}images/IMG_1451.jpg" alt="Model wearing the Overcomer tracksuit by a window" loading="lazy"><span><span class="lbl">Presented by</span><span class="wm">${WING}CONDO CLUB</span><em>Come on up.</em><p>The Overcomer set: heavyweight brushed fleece, cut, washed and finished by hand in limited runs. $295.</p><span class="cta">Shop the collection →</span></span></a></li>`;
const SPON_S=`<a class="ad small" href="${CC}" target="_blank" rel="noopener sponsored"><img src="${CC}images/IMG_1452.jpg" alt="Model in the Overcomer hoodie" loading="lazy"><span><span class="lbl">Pax is presented by</span><span class="wm">${WING}CONDO CLUB</span><p>Luxury streetwear made by hand in small runs. <span class="cta">Shop now →</span></p></span></a>`;

/* ---- front page: one edition ---- */
let shown=latest;
function front(ed,note){shown=ed;if(!ed)return;const en=$("edNote");en.textContent=note||"";en.hidden=!note;
  const p=artOf({art:ed.plate,a:ed.plate&&ed.plate.a||"melencolia"});
  $("plateImg").src=p.src;$("plateImg").alt=p.title;$("plateImg").style.objectPosition=p.pos;$("plateImg").referrerPolicy="no-referrer";
  $("plateCap").innerHTML=`<i>${esc(p.title)}</i><span>${esc(p.by)}</span>`;
  $("date").textContent=ed.label||"";
  $("ledeH").textContent=`The ${ed.edition} Edition`;
  const mins=ed.stories.reduce((t,s)=>t+(+s.m||1),0);
  $("ledeN").textContent=ed.stories.length+" stories · "+mins+" min";
  const rows=ed.stories.map((s,i)=>row(ed,i));rows.splice(Math.min(5,rows.length),0,SPON);$("list").innerHTML=rows.join("");
  const otd=$("otd");if(ed.otd){otd.innerHTML="<b>On this day</b>"+esc(ed.otd);otd.hidden=false}else otd.hidden=true;
  const names=[...new Set(ed.stories.flatMap(s=>(s.src||[]).map(x=>x.n)).filter(Boolean))].slice(0,6);
  $("srcNote").textContent=names.length?`Written by Pax from reporting by ${names.join(", ")} and other outlets. Every story lists its sources.`:"";
}

const views=["front","story","later","patron"].map(id=>$(id));
const show=id=>{views.forEach(v=>v.hidden=v.id!==id);zoomButtons()};
const tabs=[...document.querySelectorAll(".tabs button")];
const press=k=>tabs.forEach(b=>b.setAttribute("aria-pressed",b.dataset.ed===k));
const isToday=ed=>ed&&ed.date===day;
const backOf=ed=>isToday(ed)?{h:TYPES[ed.edition]?TYPES[ed.edition].key:"front",t:`The ${ed.edition} Edition`}:{h:"archive",t:"The archive"};


/* ---------- Email sign-ups (Klaviyo). Pax list ID: Klaviyo > Lists & segments > Pax > Settings ---------- */
const MAIL={key:"YAcQ2V",paxList:"",condoList:"R8X9EF"};
async function kSub(email,list,src){if(!list)return false;const r=await fetch("https://a.klaviyo.com/client/subscriptions/?company_id="+MAIL.key,{method:"POST",headers:{"Content-Type":"application/vnd.api+json",revision:"2024-10-15"},body:JSON.stringify({data:{type:"subscription",attributes:{custom_source:src,profile:{data:{type:"profile",attributes:{email,subscriptions:{email:{marketing:{consent:"SUBSCRIBED"}}}}}}},relationships:{list:{data:{type:"list",id:list}}}}})});return r.ok}
async function joinPax(email,condo,src){if(!MAIL.paxList)throw 0;const ok=await kSub(email,MAIL.paxList,src);if(ok&&condo)await kSub(email,MAIL.condoList,"Pax → Condo Club").catch(()=>0);if(ok)lsSet("pax-email",true);return ok}
const signupForm=(id,title,btn)=>`<form class="box psign" id="${id}" novalidate><h3>${title}</h3><div class="prow"><input type="email" name="email" placeholder="you@email.com" autocomplete="email" required aria-label="Email"><button type="submit">${btn}</button></div><label class="pchk"><input type="checkbox" name="condo"> Also get first access to Condo Club drops</label><p class="lsmsg" role="status"></p></form>`;
function wireSignup(id,src,done){const f=$(id);if(!f)return;f.onsubmit=async e=>{e.preventDefault();const em=f.email.value.trim(),m=f.querySelector(".lsmsg");if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){m.textContent="Enter a valid email.";return}m.textContent="Signing you up…";try{if(!await joinPax(em,f.condo.checked,src))throw 0;m.textContent="You're in. Pax arrives every morning.";if(done)done()}catch(_){m.textContent="Couldn't sign you up. Try again in a moment."}}}

/* ---------- Pax Listen: stories read aloud (OpenAI voices via the pax-voice worker) ---------- */
const LISTEN={api:"https://pax-voice.99thcondo.workers.dev",free:2,price:"$3.99 a month",link:""};
const VOICE_NAMES={marin:"Woman",cedar:"Man"};
let lsAudio=null,lsUrl=null,lsBusy=false,lsTok=0;
let lsReady=null; // true once the OpenAI voice is switched on; until then Listen uses the phone's own voice, free
const lsGet=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
if(/[?&]listen=all\b/.test(location.search))lsSet("pax-listen-pro",true);
const synth=window.speechSynthesis;if(synth)try{synth.getVoices()}catch(e){}
let dev=null; // device reading: {parts,i,on}
fetch(LISTEN.api+"/health").then(r=>r.json()).then(h=>lsReady=!!(h.key&&h.store)).catch(()=>lsReady=false);
function lsText(id,n){const ed=byId(id),x=ed&&(+n===0?ed.reflection:ed.stories[n-1]);if(!x)return[];
 const t=[x.h,x.d,...(x.b||[]).map(p=>String(p).replace(/^## /,""))];if(+n===0){if(x.q)t.push("To sit with. "+x.q)}else{if(x.w)t.push("Why it matters. "+x.w);if(x.x)t.push("What to watch. "+x.x)}
 return t.filter(Boolean).flatMap(p=>{const out=[];let c="";for(const q of String(p).match(/[^.!?]+(?:[.!?]+["”’)]*\s*|$)/g)||[p]){if(c&&(c+q).length>220){out.push(c);c=q}else c+=q}if(c.trim())out.push(c);return out})}
function devVoice(){const vs=synth.getVoices().filter(v=>/^en/i.test(v.lang)),man=lsGet("pax-voice","marin")==="cedar";
 const re=man?/\b(male|aaron|daniel|alex|evan|nathan|tom|guy|david|mark|arthur|oliver|fred|reed)\b/i:/\b(female|samantha|ava|allison|zoe|susan|karen|serena|moira|jenny|aria|zira|google us english)\b/i;
 const hit=vs.filter(v=>re.test(v.name)),best=l=>l.find(v=>/premium|enhanced|natural/i.test(v.name))||l.find(v=>/US/.test(v.lang))||l[0];return best(hit)||vs.find(v=>v.default)||vs[0]||null}
function devPlay(done){const run=dev;run.on=true;const tok=++lsTok;const next=()=>{if(dev!==run||!run.on||tok!==lsTok)return;if(run.i>=run.parts.length){dev=null;done();return}
  const u=new SpeechSynthesisUtterance(run.parts[run.i]);run.u=u;const v=devVoice();if(v)u.voice=v;u.lang=v?v.lang:"en-US";u.rate=.97;u.onend=()=>{if(tok===lsTok){run.i++;next()}};u.onerror=()=>{if(tok===lsTok&&run.on){dev=null;done(true)}};synth.speak(u)};synth.cancel();next()}
function devPause(){if(dev)dev.on=false;lsTok++;synth.cancel()}
function lsStop(){lsTok++;if(dev){dev=null;synth.cancel()}if(lsAudio){lsAudio.pause();lsAudio=null}if(lsUrl){URL.revokeObjectURL(lsUrl);lsUrl=null}}
function listenBar(id,n){const v=lsGet("pax-voice","marin");
 return `<div class="listen" id="listen" data-ed="${esc(id)}" data-n="${n}"><button class="lsplay" id="lsPlay" aria-label="Listen to this story"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path id="lsIcon" d="M8 5v14l11-7z" fill="currentColor"/></svg><span id="lsTxt">Listen</span></button><span class="lsv" role="group" aria-label="Voice">${Object.entries(VOICE_NAMES).map(([k,t])=>`<button data-v="${k}" aria-pressed="${k===v}">${t}</button>`).join("")}</span><span class="lsmsg" id="lsMsg"></span></div>`}
function lsPaywall(){const box=$("listen");if(!box)return;box.insertAdjacentHTML("afterend",`<div class="box lspay"><h3>Keep listening with Pax Listen</h3><p>You've heard your ${LISTEN.free} free stories. Pax Listen reads every story and every Reflection aloud, in a woman's or a man's voice, for ${esc(LISTEN.price)}.</p>${LISTEN.link?`<p><a class="cta" href="${esc(LISTEN.link)}" target="_blank" rel="noopener">Subscribe to Pax Listen →</a></p>`:`<p><i>Memberships open soon.</i></p>`}</div>`)}
function wireListen(){const box=$("listen");if(!box)return;const id=box.dataset.ed,n=box.dataset.n;
 const icon=on=>$("lsIcon").setAttribute("d",on?"M7 5h4v14H7zM13 5h4v14h-4z":"M8 5v14l11-7z");
 box.querySelectorAll(".lsv button").forEach(b=>b.onclick=()=>{lsSet("pax-voice",b.dataset.v);box.querySelectorAll(".lsv button").forEach(x=>x.setAttribute("aria-pressed",x===b));if(lsAudio||dev){lsStop();icon(false);$("lsTxt").textContent="Listen"}});
 const phone=()=>{const parts=synth?lsText(id,n):[];if(!parts.length){$("lsTxt").textContent="Listen";$("lsMsg").textContent="Audio isn't available right now. Try again in a moment.";return}
  dev={parts,i:0};go();$("lsMsg").textContent="Read by your device's voice."};
 const go=()=>{icon(true);$("lsTxt").textContent="Pause";devPlay(bad=>{if(!box.isConnected)return;icon(false);$("lsTxt").textContent=bad?"Listen":"Listen again";if(bad)$("lsMsg").textContent="Your device couldn't read this aloud. Try again."})};
 $("lsPlay").onclick=async()=>{
  if(dev){if(dev.on){devPause();icon(false);$("lsTxt").textContent="Resume"}else go();return}
  if(lsAudio&&!lsAudio.paused){lsAudio.pause();icon(false);$("lsTxt").textContent="Resume";return}
  if(lsAudio){lsAudio.play();icon(true);$("lsTxt").textContent="Pause";return}
  if(lsBusy)return;if(!lsReady){phone();return}const key=id+"-"+n,heard=lsGet("pax-heard",[]),pro=lsGet("pax-listen-pro",false);
  if(!pro&&!heard.includes(key)&&heard.length>=LISTEN.free){if(!document.querySelector(".lspay"))lsPaywall();return}
  if(MAIL.paxList&&!pro&&!lsGet("pax-email",false)){if(!$("lsSign")){box.insertAdjacentHTML("afterend",signupForm("lsSign","Enter your email to listen free","Listen"));wireSignup("lsSign","Pax Listen",()=>{$("lsSign").remove();$("lsPlay").click()})}return}
  const v=lsGet("pax-voice","marin");lsBusy=true;const tok=++lsTok;$("lsTxt").textContent="Preparing…";$("lsMsg").textContent="The first listen can take up to 30 seconds.";
  try{const r=await fetch(`${LISTEN.api}/tts?ed=${encodeURIComponent(id)}&n=${n}&v=${v}`);if(!r.ok)throw new Error(r.status);
   const blob=await r.blob();if(tok!==lsTok||!box.isConnected){lsBusy=false;return}lsStop();lsUrl=URL.createObjectURL(blob);lsAudio=new Audio(lsUrl);
   lsAudio.onended=()=>{icon(false);$("lsTxt").textContent="Listen again";lsAudio=null};
   await lsAudio.play();icon(true);$("lsTxt").textContent="Pause";$("lsMsg").textContent="";
   if(!heard.includes(key)){heard.push(key);lsSet("pax-heard",heard)}
  }catch(e){lsReady=false;lsStop();if(box.isConnected)phone()}
  lsBusy=false};
}
function story(ed,i){const s=ed.stories[i],a=artOf(s),key=ed.id+"-"+(i+1),on=kept.includes(key),n=ed.stories.length,b=backOf(ed);
 $("story").innerHTML=`<button class="back" data-go="${b.h}">← ${esc(b.t)}</button>
 <figure><img src="${esc(a.src)}" alt="${esc(a.title)}" style="object-position:${esc(a.pos)}" referrerpolicy="no-referrer"><figcaption class="cap"><i>${esc(a.title)}</i><span>${esc(a.by)}</span></figcaption></figure>
 <span class="kick">${RN[i]||i+1} · ${esc(s.k)}</span><h2>${esc(s.h)}</h2><p class="dek">${esc(s.d)}</p>
 <div class="meta"><span>${esc(ed.edition)} Edition · ${esc(ed.label)}${s.m?" · "+esc(s.m)+" min read":""}</span><button id="keep" aria-pressed="${on}">${on?"Kept":"Keep"}</button></div>
 ${listenBar(ed.id,i+1)}
 <div class="body">${(s.b||[]).map((p,j)=>(String(p).startsWith("## ")?`<h3>${esc(String(p).slice(3))}</h3>`:`<p>${esc(p)}</p>`)+(j===1&&MAIL.paxList&&!lsGet("pax-email",false)?signupForm("inSign","Get Pax every morning, free","Sign up"):"")).join("")}</div>
 ${s.w||s.x?`<div class="box">${s.w?`<h3>Why it matters</h3><p>${esc(s.w)}</p>`:""}${s.x?`<h3>What to watch</h3><p>${esc(s.x)}</p>`:""}</div>`:""}
 <p class="srcs"><b>Sources</b><br>${(s.src&&s.src.length?s.src:[{n:"Source",u:s.u}]).map(x=>`<a href="${esc(safeUrl(x.u))}" target="_blank" rel="noopener">${esc(x.n)}</a>`).join(" · ")}</p>
 ${SPON_S}
 <div class="pager">${i>0?`<button data-go="s-${esc(ed.id)}-${i}"><span>Previous</span><b>${esc(ed.stories[i-1].h)}</b></button>`:"<span></span>"}${i<n-1?`<button data-go="s-${esc(ed.id)}-${i+2}"><span>Next</span><b>${esc(ed.stories[i+1].h)}</b></button>`:`<button data-go="${b.h}"><span>Finished</span><b>Back to ${esc(b.t)}</b></button>`}</div>`;
 wireListen();wireSignup("inSign","Pax story");
 $("keep").onclick=e=>{const k=kept.indexOf(key);k<0?kept.push(key):kept.splice(k,1);saveKept();const now=kept.includes(key);e.target.textContent=now?"Kept":"Keep";e.target.setAttribute("aria-pressed",now)};
}


/* ---------- Zoom: tap any artwork to see the whole picture, then pinch, double-tap, scroll or use + and − ---------- */
const BIG=".plate img,.art figure img,.gate .fr img,.sub .band img";
const zv=$("zoom"),zi=$("zImg"),zs=$("zStage"),MAXZ=8;
let Z={s:1,x:0,y:0},zBig="",zTok=0,zFrom=null;
function zoomButtons(){document.querySelectorAll(BIG).forEach(i=>{const p=i.parentElement;if(p.querySelector(".zbtn"))return;p.style.position="relative";
 p.insertAdjacentHTML("beforeend",`<button class="zbtn" aria-label="Zoom in on this picture"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.8v5.4M7.8 10.5h5.4"/></svg></button>`)})}
const bigSrc=u=>/^https:\/\/api\.nga\.gov\/iiif\//.test(u)?u.replace(/\/full\/![\d,]+\//,"/full/!3840,3840/"):/wikimedia\.org\/.*\/thumb\//.test(u)?u.replace(/([\/-])\d+px-/,"$13840px-"):"";
function zPaint(){const w=zi.offsetWidth*Z.s,h=zi.offsetHeight*Z.s,mx=Math.max(0,(w-zs.clientWidth)/2),my=Math.max(0,(h-zs.clientHeight)/2);
 Z.x=Math.min(mx,Math.max(-mx,Z.x));Z.y=Math.min(my,Math.max(-my,Z.y));zi.style.transform=`translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;$("zPct").textContent=Math.round(Z.s*100)+"%";
 $("zOut").disabled=Z.s<=1;$("zIn").disabled=Z.s>=MAXZ;
 if(Z.s>1.2&&zBig){const u=zBig,t=zTok;zBig="";const n=new Image();n.referrerPolicy="no-referrer";n.onload=()=>{if(t===zTok)zi.src=u};n.src=u}} // sharper scan, fetched only once someone zooms
function zTo(k,cx,cy){const r=zs.getBoundingClientRect(),px=(cx??r.left+r.width/2)-r.left-r.width/2,py=(cy??r.top+r.height/2)-r.top-r.height/2,n=Math.min(MAXZ,Math.max(1,k)),f=n/Z.s;Z.x=px-(px-Z.x)*f;Z.y=py-(py-Z.y)*f;Z.s=n;zPaint()}
function zOpen(img){const cap=img.closest("figure,.gate,.sub"),c=cap&&cap.querySelector(".cap"),link=img.closest("a.row");
 const t=img.dataset.t||(c&&c.querySelector("i")?c.querySelector("i").textContent:img.alt),by=img.dataset.by||(c&&c.querySelector("span")?c.querySelector("span").textContent:"");
 zTok++;zFrom=document.activeElement;Z={s:1,x:0,y:0};const src=img.getAttribute("src");zBig=bigSrc(src);zi.referrerPolicy="no-referrer";zi.alt=t;zi.src=src;
 $("zCap").innerHTML=`<i>${esc(t)}</i>${by?`<span>${esc(by)}</span>`:""}`;const g=$("zGo");g.hidden=!link;g.dataset.to=link?link.getAttribute("href"):"";
 zv.hidden=false;document.documentElement.style.overflow="hidden";zPaint();history.pushState({zoom:1},"");$("zX").focus()}
function zHide(){if(zv.hidden)return;zv.hidden=true;zTok++;zPts.clear();document.documentElement.style.overflow="";if(zFrom&&zFrom.isConnected)zFrom.focus({preventScroll:true})}
const zClose=()=>{if(history.state&&history.state.zoom)history.back();else zHide()};
const zPts=new Map();let zGap=0,zTap=0,zTX=0,zTY=0,zMoved=false;
window.addEventListener("popstate",zHide);
$("zX").onclick=zClose;$("zIn").onclick=()=>zTo(Z.s*1.6);$("zOut").onclick=()=>zTo(Z.s/1.6);$("zPct").onclick=()=>zTo(1);
$("zGo").onclick=()=>{const to=$("zGo").dataset.to;zHide();location.replace(to)};
zi.onload=()=>zPaint();window.addEventListener("resize",()=>{if(!zv.hidden)zPaint()});
zs.addEventListener("wheel",e=>{e.preventDefault();zTo(Z.s*Math.exp(-e.deltaY*(e.ctrlKey?.01:.002)),e.clientX,e.clientY)},{passive:false});
zs.addEventListener("pointerdown",e=>{zs.setPointerCapture(e.pointerId);zPts.set(e.pointerId,[e.clientX,e.clientY]);if(zPts.size===1){zMoved=false;zTX=e.clientX;zTY=e.clientY}else{zMoved=true;zGap=0}});
zs.addEventListener("pointermove",e=>{const o=zPts.get(e.pointerId);if(!o)return;const was=[...zPts.values()];zPts.set(e.pointerId,[e.clientX,e.clientY]);
 if(zPts.size===1){if(Math.hypot(e.clientX-zTX,e.clientY-zTY)>8)zMoved=true;if(Z.s>1){Z.x+=e.clientX-o[0];Z.y+=e.clientY-o[1];zPaint()}return}
 const [a,b]=[...zPts.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;Z.x+=mx-(was[0][0]+was[1][0])/2;Z.y+=my-(was[0][1]+was[1][1])/2;zTo(zGap?Z.s*g/zGap:Z.s,mx,my);zGap=g});
const zUp=e=>{if(!zPts.delete(e.pointerId))return;zGap=0;if(e.type==="pointercancel"||zMoved||zPts.size)return;const now=Date.now();if(now-zTap<320){zTap=0;zTo(Z.s>1.05?1:3,e.clientX,e.clientY)}else zTap=now};
zs.addEventListener("pointerup",zUp);zs.addEventListener("pointercancel",zUp);
document.addEventListener("click",e=>{const b=e.target.closest(".zbtn"),i=b?b.parentElement.querySelector("img"):e.target.closest(BIG+",.row img");if(!i)return;e.preventDefault();zOpen(i)});
document.addEventListener("keydown",e=>{if(zv.hidden)return;const k=e.key;if(k==="Tab"){const f=[...zv.querySelectorAll("button")].filter(b=>!b.hidden&&!b.disabled),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
 else if(k==="Escape")zClose();else if(k==="+"||k==="=")zTo(Z.s*1.6);else if(k==="-")zTo(Z.s/1.6);else if(k==="0")zTo(1);
 else if(k.startsWith("Arrow")){e.preventDefault();Z.x+=k==="ArrowLeft"?80:k==="ArrowRight"?-80:0;Z.y+=k==="ArrowUp"?80:k==="ArrowDown"?-80:0;zPaint()}
 e.stopImmediatePropagation()},true);

const LATER={Morning:["melencolia.jpg","Melencolia I","The Morning Edition","The day's biggest stories in full: war and diplomacy, markets, medicine, engineering and culture."],
 Afternoon:["primavera.jpg","Primavera","The Afternoon Edition","What changed since morning: breaking news, updates to the day's stories and how the markets are moving."],
 Evening:["jerome.jpg","Saint Jerome in His Study","The Evening Edition","How the day ended, the stories still developing overnight, and the day's Reflection."]};
function later(t){const L=LATER[t],T=TYPES[t],h=etHour(),soon=h>=T.h-1&&h<T.h+3,prev=EDS.find(e=>e.edition===t&&e.date!==day);
 $("later").innerHTML=`<div class="fr"><img src="art/${L[0]}" alt="${L[1]}"></div><p class="cap"><i>${L[1]}</i></p><h2>${L[2]}</h2><p class="when">${soon?"Publishing shortly":"Arrives at "+T.at}</p><p>${L[3]}</p><p>Free, like every Pax edition.</p>${prev?`<a class="btn" href="#e-${esc(prev.id)}">Read the last ${esc(t)} Edition · ${esc(prev.label)}</a><br>`:""}${latest?`<a class="btn ghost" href="#front">Read the latest edition</a><br>`:""}<a class="btn ghost" href="#patron">Support Pax</a>`}
function adView(){$("later").innerHTML=`<div class="fr"><img src="art/ambassadors.jpg" alt="The Ambassadors" style="object-position:50% 28%"></div><p class="cap"><i>The Ambassadors</i></p><h2>Advertise with Pax</h2><p>Pax reaches readers who follow world affairs, markets, medicine and engineering, three times a day.</p><div class="tiers" style="text-align:left;margin-top:16px"><div class="tier"><h3>The Morning slot <span>8 AM</span></h3><ul><li>The largest edition</li><li>One sponsor, placed in the middle of the edition</li></ul></div><div class="tier"><h3>Afternoon and Evening slots <span>1 PM · 5 PM</span></h3><ul><li>Shorter editions, one sponsor each</li><li>Sold by the day or the week</li></ul></div></div><p class="note">Rates are priced per 1,000 readers and open once Pax reaches its first 2,500 readers.</p>`}

let q="",sec="All";
async function archiveView(){
 const paint=()=>{const SECTIONS=["All",...new Set(EDS.flatMap(e=>e.stories.map(s=>String(s.k||"").split(" · ")[0])).filter(Boolean))];
 $("later").innerHTML=`<h2>The Archive</h2><p>Every story Pax has published, by edition. Search by word, or choose a section.</p>
 <input id="aq" class="search" type="search" placeholder="Search the archive" value="${esc(q)}" aria-label="Search the archive">
 <div class="chips">${SECTIONS.map(x=>`<button data-sec="${esc(x)}" aria-pressed="${x===sec}">${esc(x)}</button>`).join("")}</div>
 <div id="ares" style="text-align:left"></div>`;
 const draw=()=>{const t=q.toLowerCase();let total=0;
  const html=EDS.map(ed=>{const idx=ed.stories.map((s,i)=>i).filter(i=>{const s=ed.stories[i];return (sec==="All"||String(s.k||"").startsWith(sec))&&(!t||[s.h,s.d,s.k,...(s.b||[])].join(" ").toLowerCase().includes(t))});total+=idx.length;
   return idx.length?`<h3 class="adate">${esc(ed.label)} · ${esc(ed.edition)}</h3><ol class="list">${idx.map(i=>row(ed,i)).join("")}</ol>`:""}).join("");
  $("ares").innerHTML=`<p class="note" style="text-align:center">${total} ${total===1?"story":"stories"} in ${EDS.length} ${EDS.length===1?"edition":"editions"}</p>`+(html||`<p style="text-align:center">No stories match.</p>`)};
 $("aq").oninput=e=>{q=e.target.value;draw()};
 document.querySelectorAll(".chips button").forEach(b=>b.onclick=()=>{sec=b.dataset.sec;document.querySelectorAll(".chips button").forEach(x=>x.setAttribute("aria-pressed",x===b));draw()});
 draw()};
 paint();if(!allLoaded){await loadAll();if(location.hash==="#archive")paint()}}
async function keptView(){const paint=()=>{const items=kept.map(k=>{const m=k.match(/^(.+)-(\d+)$/),ed=m&&byId(m[1]);return ed&&ed.stories[m[2]-1]?row(ed,m[2]-1):""}).join("");
 $("later").innerHTML=`<h2>Kept</h2>${items?`<ol class="list" style="text-align:left">${items}</ol>`:`<p>Tap Keep on any story to save it here.</p>`}<p class="note">Saved on this device only.</p>`};
 paint();if(!allLoaded&&kept.length){await loadAll();if(location.hash==="#kept")paint()}}

/* ---- Reflections: one essay a day, carried by the Evening edition ---- */
const refl=()=>EDS.filter(e=>e.reflection&&e.reflection.h);
function essay(ed){const r=ed.reflection,a=artOf(r),list=refl().filter(e=>e.id!==ed.id).slice(0,12);
 const mins=r.m||Math.max(1,Math.round((r.b||[]).join(" ").split(/\s+/).length/230));
 $("story").innerHTML=`<button class="back" data-go="reflections">← Reflections</button>
 <figure><img src="${esc(a.src)}" alt="${esc(a.title)}" style="object-position:${esc(a.pos)}" referrerpolicy="no-referrer"><figcaption class="cap"><i>${esc(a.title)}</i><span>${esc(a.by)}</span></figcaption></figure>
 <span class="kick">${esc(r.k||"Reflection")}</span><h2>${esc(r.h)}</h2><p class="dek">${esc(r.d)}</p>
 <div class="meta"><span>The Reflection · ${esc(ed.label)} · ${mins} min read</span></div>
 ${listenBar(ed.id,0)}
 <div class="body">${(r.b||[]).map(p=>String(p).startsWith("## ")?`<h3>${esc(String(p).slice(3))}</h3>`:`<p>${esc(p)}</p>`).join("")}</div>
 ${r.q?`<div class="box"><h3>To sit with</h3><p>${esc(r.q)}</p></div>`:""}
 ${r.src&&r.src.length?`<p class="srcs"><b>Sources</b><br>${r.src.map(x=>`<a href="${esc(safeUrl(x.u))}" target="_blank" rel="noopener">${esc(x.n)}</a>`).join(" · ")}</p>`:""}
 ${SPON_S}
 ${list.length?`<div class="lede"><h2>Earlier Reflections</h2><span>${list.length}</span></div><ol class="list">${list.map(e=>{const x=e.reflection,b=artOf(x);return `<li><a class="row" href="#r-${esc(e.id)}"><span class="rn">✦</span><span><span class="kick">${esc(e.label)}</span><h3>${esc(x.h)}</h3><p>${esc(x.d)}</p></span><img src="${esc(b.src)}" alt="" data-t="${esc(b.title)}" data-by="${esc(b.by)}" style="object-position:${esc(b.pos)}" loading="lazy" referrerpolicy="no-referrer"></a></li>`}).join("")}</ol>`:""}`;wireListen()}
async function reflectionsView(){if(!allLoaded)await loadAll();const r=refl();
 if(r.length){essay(r[0]);show("story");return true}
 $("later").innerHTML=`<div class="fr"><img src="art/jerome.jpg" alt="Saint Jerome in His Study"></div><p class="cap"><i>Saint Jerome in His Study</i></p><h2>Reflections</h2><p class="when">The first Reflection arrives at 5:00 PM ET</p><p>Each evening, one longer essay steps back from the headlines: a single theme from the day's news, set beside a work of art and the thinkers who wrestled with the same question.</p>`;show("later");return false}

async function route(){lsStop();const h=location.hash.slice(1)||"front";let m;
 if((m=h.match(/^s-(.+)-(\d+)$/))){if(!byId(m[1]))await loadAll();const ed=byId(m[1]);if(ed&&ed.stories[m[2]-1]){story(ed,+m[2]-1);show("story");press(isToday(ed)?TYPES[ed.edition].key:"archive");scrollTo(0,0);return}}
 if((m=h.match(/^e-(.+)$/))){if(!byId(m[1]))await loadAll();const ed=byId(m[1]);if(ed){front(ed);show("front");press(TYPES[ed.edition]?TYPES[ed.edition].key:"archive");scrollTo(0,0);return}}
 if((m=h.match(/^r-(.+)$/))){if(!byId(m[1]))await loadAll();const ed=byId(m[1]);if(ed&&ed.reflection){essay(ed);show("story");press("reflections");scrollTo(0,0);return}}
 if((m=h.match(/^story-(\d+)$/))&&latest&&latest.stories[m[1]-1]){story(latest,+m[1]-1);show("story");press(TYPES[latest.edition].key);scrollTo(0,0);return}
 if(KEY2TYPE[h]){const t=KEY2TYPE[h],ed=todays(t),prev=EDS.find(e=>e.edition===t&&e.date!==day);
  if(ed){front(ed);show("front")}
  else if(prev){front(prev,`Today's ${t} Edition arrives at ${TYPES[t].at}. Here is the most recent one, from ${prev.label}.`);show("front")}
  else{later(t);show("later")}press(h)}
 else if(h==="reflections"){await reflectionsView();press("reflections")}
 else if(h==="kept"){keptView();show("later");press("kept")}
 else if(h==="archive"){archiveView();show("later");press("archive")}
 else if(h==="advertise"){adView();show("later");press("")}
 else if(h==="patron"){show("patron");press("")}
 else{front(latest);show("front");press(latest&&TYPES[latest.edition]?TYPES[latest.edition].key:"morning")}
 scrollTo(0,0)}
tabs.forEach(b=>b.onclick=()=>location.hash=b.dataset.ed);
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g)location.hash=g.dataset.go});
document.addEventListener("keydown",e=>{const m=location.hash.match(/^#s-(.+)-(\d+)$/);if(!m||e.target.tagName==="INPUT")return;const ed=byId(m[1]),i=+m[2];if(!ed)return;if(e.key==="ArrowRight"&&i<ed.stories.length)location.hash=`s-${ed.id}-${i+1}`;if(e.key==="ArrowLeft"&&i>1)location.hash=`s-${ed.id}-${i-1}`});
/* mark each tab published or not */
for(const [t,T] of Object.entries(TYPES)){const b=tabs.find(x=>x.dataset.ed===T.key);if(b&&!todays(t))b.querySelector("span").textContent=t+(etHour()<T.h?" · soon":"")}

const per=[...document.querySelectorAll(".tog button")];
per.forEach(b=>b.onclick=()=>{per.forEach(x=>x.setAttribute("aria-pressed",x===b));$("pPrice").textContent=b.dataset.per==="yr"?"$60 a year":"$6 a month"});
document.querySelectorAll(".tier .btn").forEach(b=>b.onclick=()=>{$("msg").textContent=b.dataset.t==="Reader"?"You already have every edition, free.":b.dataset.t+" opens at public launch."});
const themeBtn=$("themeBtn"),tc=document.querySelector('meta[name="theme-color"]');
const paintTheme=()=>{const dk=document.documentElement.dataset.theme==="dark";themeBtn.setAttribute("aria-label",dk?"Switch to light mode":"Switch to dark mode");tc.content=dk?"#10151f":"#ffffff"};
themeBtn.onclick=()=>{const dk=document.documentElement.dataset.theme!=="dark";if(dk)document.documentElement.dataset.theme="dark";else delete document.documentElement.dataset.theme;try{localStorage.setItem("pax-theme",dk?"dark":"light")}catch(e){};paintTheme()};paintTheme();
const sheet=$("sheet");
let deferred=null;const addBtn=$("addBtn");
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;addBtn.textContent="Install Pax"});
addBtn.onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null}else sheet.hidden=false};
if(matchMedia("(display-mode: standalone)").matches||navigator.standalone)document.querySelector(".install").hidden=true;
window.addEventListener("appinstalled",()=>{document.querySelector(".install").hidden=true});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
$("sheetX").onclick=()=>sheet.hidden=true;
/* pick up a new edition if the page stays open */
setInterval(async()=>{if(document.hidden||lsAudio||dev||!zv.hidden)return;const f=await getJSON([REPO+"data/feed.json"+bust()]);if(f&&f.editions&&f.editions[0]&&latest&&f.editions[0].id!==latest.id)location.reload()},10*60*1000);
window.addEventListener("hashchange",route);saveKept();route();
})();
