/* Piano de scène · module « Enregistreur » : enregistrer ce qu'on joue pour se réécouter.
   - Enregistre le son du piano tel qu'il sort (effets compris, sans le clic du métronome), et si on veut le micro.
   - Enregistre aussi les notes jouées (et la pédale forte) : on peut les rejouer avec un autre son ou les
     exporter en fichier MIDI (.mid) pour un logiciel de musique.
   - Les prises restent dans le navigateur (IndexedDB), même hors ligne ; export en WAV, en fichier compact
     (.m4a ou .webm selon le navigateur) et en MIDI. Les silences du début et de la fin sont coupés.
   Ne touche qu'à ce fichier (pont window.PDS). */
(function(){
'use strict';
const NS='pds.enregistreur.';
const store={get(k,d){try{const v=localStorage.getItem(NS+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v))}catch(e){}}};
const O=Object.assign({mic:'non',micVol:80,n:0},store.get('opts',{}));
const save=()=>store.set('opts',O);
let P=null,el=null;

/* ---------------- base de prises (IndexedDB) ---------------- */
let dbp=null;
function db(){return dbp||(dbp=new Promise((ok,ko)=>{const r=indexedDB.open('pds-enregistreur',1);r.onupgradeneeded=()=>r.result.createObjectStore('prises',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}))}
async function tx(mode,fn){const d=await db();return new Promise((ok,ko)=>{const t=d.transaction('prises',mode);const s=t.objectStore('prises');const r=fn(s);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error)})}
const dbAll=()=>tx('readonly',s=>s.getAll());const dbPut=v=>tx('readwrite',s=>s.put(v));const dbDel=id=>tx('readwrite',s=>s.delete(id));

/* ---------------- format d'enregistrement ---------------- */
function pickMime(){const c=[['audio/mp4;codecs=mp4a.40.2','m4a'],['audio/webm;codecs=opus','webm'],['audio/webm','webm']];
  for(const[m,e]of c)if(window.MediaRecorder&&MediaRecorder.isTypeSupported(m))return{m,e};return null}

/* ---------------- enregistrement ---------------- */
const STEP=0.05;// une valeur de crête toutes les 50 ms (forme d'onde)
let R=null;// prise en cours
async function startRec(){if(R)return;const fmt=pickMime();if(!fmt){P.toast('Ce navigateur ne sait pas enregistrer : utilisez Chrome ou Edge.');return}
  try{await P.ensureAudio()}catch(e){}
  const ctx=P.ctx,node=P.out;if(!ctx||!node){P.toast('Allumez d\'abord le piano.');return}
  const dest=ctx.createMediaStreamDestination();dest.channelCount=2;const an=ctx.createAnalyser();an.fftSize=2048;
  node.connect(dest);node.connect(an);
  let mic=null;
  if(O.mic!=='non'){try{const st=await navigator.mediaDevices.getUserMedia({audio:{deviceId:O.mic==='defaut'?undefined:{exact:O.mic},echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
      const src=ctx.createMediaStreamSource(st),g=ctx.createGain();g.gain.value=Math.pow(O.micVol/100,2)*1.6;src.connect(g);g.connect(dest);g.connect(an);mic={st,src,g}}
    catch(e){P.toast('Micro introuvable ou refusé : seul le piano est enregistré.')}}
  let rec;try{rec=new MediaRecorder(dest.stream,{mimeType:fmt.m,audioBitsPerSecond:256000})}catch(e){try{rec=new MediaRecorder(dest.stream)}catch(e2){P.toast('Impossible d\'enregistrer ici.');node.disconnect(dest);node.disconnect(an);return}}
  R={ctx,node,dest,an,mic,rec,fmt,chunks:[],t0:performance.now(),peaks:[],ev:[],clip:false,buf:new Float32Array(an.fftSize),bpm:P.bpm||0,sus:false};
  const me=R;rec.ondataavailable=e=>{if(e.data&&e.data.size)me.chunks.push(e.data)};
  rec.start(1000);
  R.timer=setInterval(meter,STEP*1000);
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  paint()}
function meter(){if(!R)return;
  if(P.out!==R.node||P.ctx!==R.ctx){stopRec('Le réglage du son a changé : prise arrêtée et gardée.');return}// changement de « Délai » = nouveau moteur audio
  R.an.getFloatTimeDomainData(R.buf);let pk=0;for(let i=0;i<R.buf.length;i++){const a=Math.abs(R.buf[i]);if(a>pk)pk=a}
  const i=Math.floor((performance.now()-R.t0)/1000/STEP);R.peaks[i]=Math.max(R.peaks[i]||0,pk);if(pk>0.985)R.clip=true;
  paintLive(pk)}
function onNote(t,n,v){if(!R)return;R.ev.push([Math.round(performance.now()-R.t0),t==='on'?1:0,n,v|0])}
function onPedal(on){if(!R)return;R.ev.push([Math.round(performance.now()-R.t0),2,64,on?127:0])}
function stopRec(why){if(!R)return;const r=R;R=null;clearInterval(r.timer);
  const dur=(performance.now()-r.t0)/1000;
  r.rec.onstop=async()=>{try{r.node.disconnect(r.dest)}catch(e){}try{r.node.disconnect(r.an)}catch(e){}
    if(r.mic){r.mic.st.getTracks().forEach(t=>t.stop());try{r.mic.g.disconnect()}catch(e){}}
    const blob=new Blob(r.chunks,{type:r.rec.mimeType||r.fmt.m});
    const pk=new Uint8Array(Math.ceil(dur/STEP));for(let i=0;i<pk.length;i++)pk[i]=Math.min(255,Math.round(Math.sqrt(r.peaks[i]||0)*255));
    const TH=Math.round(Math.sqrt(0.004)*255);let a=0,b=pk.length-1;while(a<pk.length&&pk[a]<=TH)a++;while(b>=0&&pk[b]<=TH)b--;
    const played=r.ev.some(e=>e[1]===1);
    if(a>b&&!played){P.toast('Aucun son enregistré : prise non gardée.');paint();return}
    const ts=a>b?0:Math.max(0,a*STEP-0.25),te=a>b?dur:Math.min(dur,(b+1)*STEP+1.2);
    O.n++;save();const d=new Date();
    const take={id:Date.now(),name:'Prise '+O.n,date:d.toISOString(),dur,ts,te,mime:blob.type,ext:r.fmt.e,blob,peaks:pk,ev:r.ev,bpm:r.bpm,mic:!!r.mic,clip:r.clip};
    try{await dbPut(take);P.toast((why?why+' ':'')+'« '+take.name+' » est gardée dans l\'onglet Enregistreur.')}
    catch(e){P.toast('Prise impossible à garder (mémoire pleine ?). Téléchargez-la tout de suite.');takes.unshift(take);paintList();download(take,'compact');paint();return}
    await refresh();paint()};
  try{r.rec.stop()}catch(e){r.rec.onstop()}
  paint()}
function toggleRec(){R?stopRec():startRec()}

/* ---------------- écoute ---------------- */
const audio=new Audio();audio.preload='auto';let playing=null,url=null,raf=0;
function play(t,from){if(playing===t&&!audio.paused){audio.pause();return}
  stopReplay();if(playing!==t){if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(t.blob);audio.src=url;playing=t}
  const start=from!=null?from:(audio.currentTime>=t.ts&&audio.currentTime<t.te-0.3?audio.currentTime:t.ts);
  const go=()=>{try{audio.currentTime=start}catch(e){}audio.play().catch(()=>P.toast('Lecture impossible.'))};
  if(audio.readyState>=1)go();else audio.addEventListener('loadedmetadata',go,{once:true});loop()}
audio.addEventListener('play',()=>{paintList();loop()});audio.addEventListener('pause',paintList);
audio.addEventListener('ended',()=>{paintList()});
function loop(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(playing){if(audio.currentTime>=playing.te&&!audio.paused){audio.pause();audio.currentTime=playing.ts}drawWave(playing)}if(!audio.paused)loop()})}

/* ---------------- rejouer les notes avec le son actuel ---------------- */
let rp=null;
function replay(t){if(rp&&rp.t===t){stopReplay();return}stopReplay();audio.pause();
  const ev=t.ev;if(!ev.length)return;P.ensureAudio().catch(()=>{});
  const first=ev.find(e=>e[1]===1);const t0=performance.now()-(first?Math.max(0,first[0]-300):0);
  rp={t,i:0,t0,held:new Set(),sus:false,pend:new Set(),timer:0};
  const run=()=>{if(!rp)return;const now=performance.now()-rp.t0;
    while(rp.i<ev.length&&ev[rp.i][0]<=now+8){const[ms,k,n,v]=ev[rp.i++];
      if(k===1){rp.pend.delete(n);rp.held.add(n);P.noteOn(n,v||80)}
      else if(k===0){rp.held.delete(n);if(rp.sus)rp.pend.add(n);else P.noteOff(n)}
      else{rp.sus=v>=64;if(!rp.sus){rp.pend.forEach(m=>P.noteOff(m));rp.pend.clear()}}}
    if(rp.i>=ev.length){setTimeout(stopReplay,400);return}
    rp.timer=setTimeout(run,Math.max(1,Math.min(30,ev[rp.i][0]-now-4)))};
  run();paintList()}
function stopReplay(){if(!rp)return;clearTimeout(rp.timer);const r=rp;rp=null;r.held.forEach(n=>P.noteOff(n));r.pend.forEach(n=>P.noteOff(n));paintList()}

/* ---------------- exports ---------------- */
function fname(t,ext){const d=new Date(t.date);const p=n=>String(n).padStart(2,'0');
  return (t.name.replace(/[\\/:*?"<>|]+/g,'-').trim()||'Prise')+' '+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+'h'+p(d.getMinutes())+'.'+ext}
function save2(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
async function download(t,kind){
  if(kind==='compact')return save2(t.blob,fname(t,t.ext||'webm'));
  if(kind==='midi')return save2(toMidi(t),fname(t,'mid'));
  P.toast('Préparation du fichier WAV…');
  try{const ctx=P.ctx||new AudioContext();const buf=await ctx.decodeAudioData(await t.blob.arrayBuffer());save2(toWav(buf,t.ts,t.te),fname(t,'wav'))}
  catch(e){P.toast('Conversion en WAV impossible (prise trop longue ?). Prenez le fichier compact.')}}
function toWav(buf,ts,te){const sr=buf.sampleRate,ch=Math.min(2,buf.numberOfChannels),a=Math.max(0,Math.floor(ts*sr)),b=Math.min(buf.length,Math.ceil(te*sr)),n=Math.max(0,b-a);
  const out=new DataView(new ArrayBuffer(44+n*ch*2));const w=(o,s)=>{for(let i=0;i<s.length;i++)out.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');out.setUint32(4,36+n*ch*2,true);w(8,'WAVE');w(12,'fmt ');out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,ch,true);
  out.setUint32(24,sr,true);out.setUint32(28,sr*ch*2,true);out.setUint16(32,ch*2,true);out.setUint16(34,16,true);w(36,'data');out.setUint32(40,n*ch*2,true);
  const d=[...Array(ch).keys()].map(c=>buf.getChannelData(c));const fade=Math.min(n,Math.round(sr*0.02));let o=44;
  for(let i=0;i<n;i++){const f=i>=n-fade?(n-i)/fade:1;for(let c=0;c<ch;c++){let x=d[c][a+i]*f+(Math.random()-Math.random())/65536;x=Math.max(-1,Math.min(1,x));out.setInt16(o,x<0?x*32768:x*32767,true);o+=2}}
  return new Blob([out],{type:'audio/wav'})}
function toMidi(t){const bpm=t.bpm>0?t.bpm:120,uspq=Math.round(60e6/bpm),ppq=480,tick=ms=>Math.round(ms*1000*ppq/uspq);
  const ev=t.ev.slice().sort((a,b)=>a[0]-b[0]||(a[1]===1)-(b[1]===1));const first=ev.find(e=>e[1]===1);const off=first?Math.max(0,first[0]-200):0;
  const bytes=[];const vlq=v=>{const s=[v&127];while(v>>=7)s.unshift((v&127)|128);bytes.push(...s)};
  vlq(0);bytes.push(0xFF,0x51,3,(uspq>>16)&255,(uspq>>8)&255,uspq&255);
  const name=unescape(encodeURIComponent(t.name)).slice(0,60);vlq(0);bytes.push(0xFF,0x03,name.length,...[...name].map(c=>c.charCodeAt(0)));
  let last=0;for(const[ms,k,n,v]of ev){const tk=tick(Math.max(0,ms-off));vlq(tk-last);last=tk;
    if(k===1)bytes.push(0x90,n&127,Math.max(1,Math.min(127,v)));else if(k===0)bytes.push(0x80,n&127,64);else bytes.push(0xB0,64,v)}
  vlq(0);bytes.push(0xFF,0x2F,0);
  const head=[0x4D,0x54,0x68,0x64,0,0,0,6,0,0,0,1,(ppq>>8)&255,ppq&255,0x4D,0x54,0x72,0x6B,(bytes.length>>>24)&255,(bytes.length>>16)&255,(bytes.length>>8)&255,bytes.length&255];
  return new Blob([new Uint8Array(head.concat(bytes))],{type:'audio/midi'})}

/* ---------------- interface ---------------- */
let takes=[],pill=null,chip=null,confirmDel=null;
const css=`
.enr-wrap{display:grid;gap:14px}
.enr-top{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:14px}
@media(max-width:760px){.enr-top{grid-template-columns:minmax(0,1fr)}}
.enr-rec{display:flex;flex-direction:column;gap:14px}
.enr-big{font:inherit;font-size:21px;font-weight:700;color:var(--ink);background:#26221f;border:2px solid var(--felt);border-radius:14px;min-height:76px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:14px}
.enr-big:hover{background:#322d29}.enr-big:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.enr-big i{width:22px;height:22px;border-radius:50%;background:var(--felt)}
.enr-big.on{background:var(--felt);border-color:var(--felt2)}.enr-big.on i{background:var(--ink);border-radius:4px}
.enr-time{font-size:clamp(40px,7vw,64px);font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-.02em;line-height:1;text-align:center}
.enr-meter{height:14px;border-radius:7px;background:#2a2622;overflow:hidden}.enr-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--ok) 70%,var(--gold) 88%,var(--felt2));transition:width .05s}
.enr-list{display:grid;gap:12px}
.enr-take{background:var(--panel);border:1px solid var(--edge);border-radius:12px;padding:14px 16px;display:grid;gap:10px}
.enr-take.cur{border-color:var(--gold)}
.enr-head{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}
.enr-head input{font:inherit;font-size:18px;font-weight:600;color:var(--ink);background:transparent;border:1px solid transparent;border-radius:8px;padding:4px 8px;margin-left:-8px;flex:1 1 200px}
.enr-head input:hover,.enr-head input:focus{border-color:var(--edge);background:#0f0e0d;outline:none}
.enr-meta{color:var(--dim);font-size:14px}
.enr-wave{width:100%;height:64px;display:block;cursor:pointer;border-radius:8px;background:#100f0e}
.enr-btns{display:flex;flex-wrap:wrap;gap:8px}.enr-btns .btn{font-size:15px}
.enr-btns .btn.play{background:var(--felt);border-color:var(--felt);min-width:120px}
.enr-btns .sp{flex:1}
.enr-btns .btn.del.sure{background:#123a7a;border-color:var(--felt2)}
.enr-empty{color:var(--dim);text-align:center;padding:26px 10px}
.enr-pill{cursor:pointer;font:inherit;color:var(--ink)}.enr-pill:hover{border-color:var(--gold)}
.enr-pill.on{border-color:var(--felt2)}
@keyframes enrBlink{50%{opacity:.25}}.enr-pill.on .dot,.enr-chip.on .dot{background:var(--felt2);animation:enrBlink 1s steps(1) infinite}
.enr-chip{display:flex;align-items:center;gap:10px;font-size:18px;color:var(--ink)}.enr-chip .btn{min-height:40px}
`;
function seg(id,items,val){return'<div class="seg" id="'+id+'">'+items.map(([v,t])=>'<button type="button" data-v="'+v+'" aria-pressed="'+(String(v)===String(val))+'">'+t+'</button>').join('')+'</div>'}
function init(root,PDS){P=PDS;el=root;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  root.innerHTML=`<div class="enr-wrap">
   <div class="enr-top">
    <div class="card enr-rec">
      <button class="enr-big" id="enrGo" type="button"><i></i><span>Enregistrer</span></button>
      <div class="enr-time" id="enrTime" aria-live="off">0:00</div>
      <div class="enr-meter" title="Niveau"><i id="enrLvl"></i></div>
      <p class="note" id="enrInfo">Enregistre le son du piano tel qu'il sort (effets compris), et les notes jouées. Le clic du métronome n'est pas enregistré. Les silences du début et de la fin sont coupés.</p>
    </div>
    <div class="card"><h2>Micro (facultatif)</h2>
      <div class="row"><label for="enrMic">Ajouter la voix ou un instrument</label><span></span><select id="enrMic" style="grid-column:1/-1"></select></div>
      <div class="row"><label for="enrMicVol">Volume du micro</label><output id="enrMicVolO"></output><input type="range" id="enrMicVol" min="0" max="100" step="1"></div>
      <p class="note">Par exemple un micro branché sur l'AudioBox. On ne s'entend pas dans le casque : le micro va seulement dans l'enregistrement.</p>
    </div>
   </div>
   <div><h2 style="font-size:18px;margin:6px 0 10px">Mes prises</h2><div class="enr-list" id="enrList"></div><p class="note" id="enrSpace"></p></div>
  </div>`;
  const $=s=>root.querySelector(s);
  $('#enrGo').onclick=toggleRec;
  const mv=$('#enrMicVol');mv.value=O.micVol;const pmv=()=>{$('#enrMicVolO').textContent=O.micVol+' %';mv.style.setProperty('--p',O.micVol+'%')};pmv();
  mv.oninput=e=>{O.micVol=+e.target.value;save();pmv();if(R&&R.mic)R.mic.g.gain.value=Math.pow(O.micVol/100,2)*1.6};
  $('#enrMic').onchange=async e=>{O.mic=e.target.value;save();if(O.mic!=='non'){try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop())}catch(err){P.toast('Le navigateur refuse le micro.');O.mic='non';save()}paintMics()}};
  if(navigator.mediaDevices&&navigator.mediaDevices.addEventListener)navigator.mediaDevices.addEventListener('devicechange',paintMics);
  P.onNote(onNote);if(P.onPedal)P.onPedal(onPedal);
  const status=document.querySelector('header .status');
  if(status){pill=document.createElement('button');pill.type='button';pill.className='pill enr-pill';pill.title='Démarrer / arrêter l\'enregistrement';pill.onclick=toggleRec;status.appendChild(pill)}
  const stTop=document.querySelector('#stage .top');
  if(stTop){chip=document.createElement('div');chip.className='enr-chip';chip.innerHTML='<span class="dot"></span><span class="enr-chipT"></span><button class="btn" type="button">● Enr.</button>';chip.querySelector('button').onclick=toggleRec;stTop.insertBefore(chip,stTop.lastElementChild)}
  window.addEventListener('beforeunload',e=>{if(R){e.preventDefault();e.returnValue=''}});
  paintMics();refresh();paint()}
async function refresh(){try{takes=(await dbAll()).sort((a,b)=>b.id-a.id)}catch(e){takes=[]}paintList()}
const fmtT=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
function paint(){const on=!!R;
  if(el){const b=el.querySelector('#enrGo');b.classList.toggle('on',on);b.querySelector('span').textContent=on?'Arrêter et garder':'Enregistrer';if(!on){el.querySelector('#enrTime').textContent='0:00';el.querySelector('#enrLvl').style.width='0'}}
  if(pill){pill.classList.toggle('on',on);pill.innerHTML='<span class="dot"></span><span>'+(on?'Enr. '+fmtT((performance.now()-R.t0)/1000):'Enregistrer')+'</span>'}
  if(chip){chip.classList.toggle('on',on);chip.querySelector('.enr-chipT').textContent=on?fmtT((performance.now()-R.t0)/1000):'';chip.querySelector('button').textContent=on?'■ Arrêter':'● Enr.'}}
let lastSec=-1;function paintLive(pk){const s=Math.floor((performance.now()-R.t0)/1000);
  if(el){el.querySelector('#enrLvl').style.width=Math.min(100,Math.sqrt(pk)*100)+'%'}
  if(s!==lastSec){lastSec=s;if(el)el.querySelector('#enrTime').textContent=fmtT(s);paint()}}
async function paintMics(){if(!el)return;const sel=el.querySelector('#enrMic');let ins=[];
  try{ins=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId!=='default'&&d.deviceId!=='communications')}catch(e){}
  sel.innerHTML='<option value="non">Non, seulement le piano</option><option value="defaut">Oui, micro par défaut</option>'+ins.filter(d=>d.label).map(d=>'<option value="'+esc(d.deviceId)+'">Oui : '+esc(d.label)+'</option>').join('');
  if(![...sel.options].some(o=>o.value===O.mic))O.mic=O.mic==='non'?'non':'defaut';sel.value=O.mic}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function paintList(){if(!el)return;const L=el.querySelector('#enrList');
  if(!takes.length){L.innerHTML='<div class="enr-take enr-empty">Pas encore de prise. Appuyez sur « Enregistrer », jouez, puis « Arrêter et garder ».</div>';el.querySelector('#enrSpace').textContent='';return}
  const keep=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.nm;
  L.innerHTML='';
  takes.forEach(t=>{const d=document.createElement('div');d.className='enr-take'+(playing===t?' cur':'');const notes=t.ev.filter(e=>e[1]===1).length;
    const dt=new Date(t.date);
    d.innerHTML='<div class="enr-head"><input data-nm="'+t.id+'" aria-label="Nom de la prise" value="'+esc(t.name)+'"><span class="enr-meta">'+dt.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'})+' à '+dt.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+' · '+fmtT(t.te-t.ts)+(notes?' · '+notes+' notes':'')+(t.mic?' · avec micro':'')+(t.clip?' · <b style="color:var(--gold)">saturé par moments</b>':'')+'</span></div>'+
      '<canvas class="enr-wave" aria-label="Forme d\'onde : touchez pour aller à ce moment"></canvas>'+
      '<div class="enr-btns"><button class="btn play" data-a="play">'+(playing===t&&!audio.paused?'⏸ Pause':'▶ Écouter')+'</button>'+
      (notes?'<button class="btn" data-a="replay" title="Rejoue les notes avec le son choisi dans l\'onglet Jouer">'+(rp&&rp.t===t?'■ Arrêter':'🎹 Rejouer avec le son actuel')+'</button>':'')+
      '<span class="sp"></span><button class="btn" data-a="wav">WAV</button><button class="btn" data-a="compact" title="Fichier léger">.'+(t.ext||'webm')+'</button>'+(notes?'<button class="btn" data-a="midi" title="Notes pour un logiciel de musique">MIDI</button>':'')+
      '<button class="btn del" data-a="del">Supprimer</button></div>';
    const inp=d.querySelector('input');inp.onchange=async()=>{t.name=inp.value.trim()||t.name;inp.value=t.name;try{await dbPut(t)}catch(e){}};
    inp.onkeydown=e=>{if(e.key==='Enter')inp.blur()};
    const cv=d.querySelector('canvas');t._cv=cv;cv.onclick=e=>{const r=cv.getBoundingClientRect();const x=(e.clientX-r.left)/r.width;play(t,t.ts+x*(t.te-t.ts))};
    d.querySelector('.enr-btns').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
      if(a==='play')play(t);else if(a==='replay')replay(t);else if(a==='del'){if(confirmDel!==t){confirmDel=t;b.textContent='Vraiment ?';b.classList.add('sure');setTimeout(()=>{if(confirmDel===t){confirmDel=null;b.textContent='Supprimer';b.classList.remove('sure')}},3500);return}
        confirmDel=null;if(playing===t){audio.pause();playing=null}stopReplay();try{await dbDel(t.id)}catch(err){}refresh()}
      else download(t,a)};
    L.appendChild(d)});
  requestAnimationFrame(()=>takes.forEach(drawWave));
  if(keep){const i=L.querySelector('[data-nm="'+keep+'"]');if(i)i.focus()}
  const tot=takes.reduce((s,t)=>s+(t.blob?t.blob.size:0),0);el.querySelector('#enrSpace').textContent=takes.length+' prise'+(takes.length>1?'s':'')+' · '+(tot/1048576).toFixed(1).replace('.',',')+' Mo dans ce navigateur. Téléchargez celles à garder pour toujours.'}
function drawWave(t){const cv=t._cv;if(!cv||!cv.isConnected)return;const dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(!w)return;
  if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
  const a=Math.floor(t.ts/STEP),b=Math.ceil(t.te/STEP),n=Math.max(1,b-a),pos=playing===t?(audio.currentTime-t.ts)/(t.te-t.ts):-1;
  for(let x=0;x<w;x++){const i0=a+Math.floor(x/w*n),i1=Math.max(i0+1,a+Math.floor((x+1)/w*n));let m=0;for(let i=i0;i<i1;i++)m=Math.max(m,t.peaks[i]||0);
    const y=Math.max(1,m/255*(h/2-3));g.fillStyle=pos>=0&&x/w<=pos?'#5ea0ff':'#7a7064';g.fillRect(x,h/2-y,1,y*2)}
  if(pos>=0){g.fillStyle='#f2ede3';g.fillRect(Math.round(pos*w),0,2,h)}}
PDS.register({id:'enregistreur',titre:'Enregistreur',icone:'⏺',init,show(){refresh();paintMics()},hide(){}});
window.PDSEnregistreur={start:startRec,stop:()=>stopRec(),toggle:toggleRec,get recording(){return!!R}};
})();
