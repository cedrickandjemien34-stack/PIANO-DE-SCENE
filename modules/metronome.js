/* Piano de scène · module « Métronome » : clic discret au tempo du chant.
   - Même tempo que le bouton « Taper le tempo » et les mémoires (PDS.bpm / PDS.onTempo).
   - Sons de clic enregistrés (bloc de bois, claves, cercle de caisse claire, cloche, charleston :
     percussions VCSL, CC0, tirées de sons/batterie.js), aucun son de synthèse.
   - Sortie au choix : la même que le piano, ou une autre carte son / prise casque (Chrome, Edge).
   - Le clic ne passe pas par l'enregistreur. Ne touche qu'à ce fichier (pont window.PDS). */
(function(){
'use strict';
const NS='pds.metronome.';
const store={get(k,d){try{const v=localStorage.getItem(NS+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v))}catch(e){}}};
const O=Object.assign({bpm:100,beats:4,sub:1,accent:true,son:'bois',vol:70,out:'meme',outName:''},store.get('opts',{}));
const save=()=>store.set('opts',O);

/* ---------------- sons de clic (VCSL CC0, dans sons/batterie.js) ---------------- */
// [note GM, couche] pour : temps fort, temps, subdivision. Couches de batterie.js : 0 doux, 1 moyen, 2 fort.
const SONS={
  bois:{n:'Bois',a:[76,2],b:[77,2],s:[77,0]},
  claves:{n:'Claves',a:[75,2],b:[75,1],s:[75,0]},
  cercle:{n:'Cercle',a:[37,2],b:[37,1],s:[37,0]},
  cloche:{n:'Cloche',a:[56,2],b:[56,1],s:[56,1]},
  charley:{n:'Charley',a:[42,2],b:[42,1],s:[42,0]}};
const SUBS=[[1,'Noires'],[2,'Croches'],[3,'Triolets'],[4,'Doubles']];
let P=null,bufs={},loading=null;
function b64ToBuf(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer}
function loadScript(src){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>ko(new Error(src));document.head.appendChild(s)})}
function onset(b){const d=b.getChannelData(0);let mx=0;for(let i=0;i<d.length;i++)mx=Math.max(mx,Math.abs(d[i]));const th=mx*0.05;for(let i=0;i<d.length;i++)if(Math.abs(d[i])>th)return Math.max(0,i/b.sampleRate-0.0015);return 0}
// charge les échantillons utiles (une seule fois) ; les tampons servent dans n'importe quel contexte audio
function loadSamples(ctx){if(loading)return loading;
  loading=(async()=>{if(!window.INST_DATA||!window.INST_DATA.batterie)await loadScript('sons/batterie.js');
    const D=window.INST_DATA.batterie,want=new Set();Object.values(SONS).forEach(s=>['a','b','s'].forEach(k=>want.add(s[k][0])));
    const dec={};await Promise.all(D.zones.map(async(z,i)=>{if(!want.has(z.m))return;const src=z.r!=null?z.r:i;
      dec[src]=dec[src]||ctx.decodeAudioData(b64ToBuf(D.zones[src].d));const b=await dec[src];(bufs[z.m]=bufs[z.m]||{})[z.l]={buf:b,off:onset(b)}}))})();
  loading.catch(()=>{loading=null});return loading}
function sample(m,l){const L=bufs[m];if(!L)return null;if(L[l])return L[l];let best=null,bd=9;for(const k in L){const d=Math.abs(k-l);if(d<bd){bd=d;best=L[k]}}return best}

/* ---------------- sortie audio ---------------- */
let myCtx=null,myGain=null,ctxGain=null,gainCtx=null;
const canSink=!!(window.AudioContext&&AudioContext.prototype.setSinkId);
async function outCtx(){
  if(O.out!=='meme'&&canSink){
    if(!myCtx){myCtx=new AudioContext({latencyHint:'interactive'});myGain=myCtx.createGain();myGain.connect(myCtx.destination);
      try{await myCtx.setSinkId(O.out)}catch(e){P.toast('Sortie du clic introuvable : il passe par la sortie du piano.');try{myCtx.close()}catch(_){}myCtx=null;O.out='meme';save();paintOut();return outCtx()}}
    try{await myCtx.resume()}catch(e){}return{ctx:myCtx,dest:myGain}}
  const ctx=P.ctx;if(gainCtx!==ctx){gainCtx=ctx;ctxGain=ctx.createGain();ctxGain.connect(ctx.destination)}// directement vers la sortie : pas d'effets, pas d'enregistrement
  return{ctx,dest:ctxGain}}
function closeMine(){if(myCtx){try{myCtx.close()}catch(e){}myCtx=null}}

/* ---------------- horloge (planification à l'avance, minuterie dans un Worker) ---------------- */
let run=false,countIn=0,cur=null,nextT=0,beatN=0,subN=0,timer=null,worker=null,queue=[],raf=0;
const tempo=()=>P&&P.bpm>0?P.bpm:O.bpm;
function startTimer(){try{if(!worker){const u=URL.createObjectURL(new Blob(['let t=0;onmessage=e=>{clearInterval(t);if(e.data)t=setInterval(()=>postMessage(0),e.data)}'],{type:'text/javascript'}));worker=new Worker(u);worker.onmessage=tick}worker.postMessage(25)}
  catch(e){worker=null;clearInterval(timer);timer=setInterval(tick,25)}}
function stopTimer(){if(worker)worker.postMessage(0);clearInterval(timer);timer=null}
function tick(){if(!run||!cur)return;const ctx=cur.ctx;const ahead=document.hidden?1.2:0.12;
  if(ctx.state==='closed'){stop();return}
  while(nextT<ctx.currentTime+ahead){
    const per=O.sub;if(subN>=per){subN=0;beatN++}const beat=beatN%O.beats,sub=subN,bar=Math.floor(beatN/O.beats);
    if(countIn&&bar>=1){countDone();return}
    const kind=sub?'s':(beat===0&&O.accent&&O.beats>1)?'a':'b';
    if(nextT>=ctx.currentTime-0.01)click(ctx,cur.dest,kind,nextT);
    queue.push({t:nextT,beat,sub});
    nextT+=60/tempo()/per;subN++;if(subN>=per){subN=0;beatN++}}}
function click(ctx,dest,kind,t){const s=SONS[O.son]||SONS.bois,[m,l]=s[kind],z=sample(m,l);if(!z)return;
  const g=ctx.createGain();const v=Math.pow(O.vol/100,2)*(kind==='a'?1:kind==='b'?0.72:0.42);g.gain.value=v;
  const src=ctx.createBufferSource();src.buffer=z.buf;src.connect(g);g.connect(dest);src.start(t,z.off,Math.min(0.6,z.buf.duration-z.off));
  src.onended=()=>{try{g.disconnect()}catch(e){}}}
async function start(isCount){if(run){if(!isCount)return;stop()}
  try{await P.ensureAudio()}catch(e){}
  try{cur=await outCtx();await loadSamples(cur.ctx)}catch(e){P.toast('Les sons du métronome sont introuvables (dossier « sons »).');cur=null;return}
  run=true;countIn=isCount?1:0;beatN=0;subN=0;queue=[];nextT=cur.ctx.currentTime+0.06;startTimer();tick();paint();loop()}
function stop(){run=false;countIn=0;stopTimer();queue=[];cancelAnimationFrame(raf);lightBeat(-1,0);paint()}
function countDone(){stopTimer();const ms=Math.max(0,(nextT-cur.ctx.currentTime)*1000);setTimeout(()=>{if(run&&countIn){stop();P.toast('À vous !')}},ms)}
function toggle(){run?stop():start(false)}
// affichage du temps au moment où on l'entend
function loop(){cancelAnimationFrame(raf);if(!run)return;raf=requestAnimationFrame(loop);const ctx=cur.ctx;const now=ctx.currentTime-(ctx.outputLatency||ctx.baseLatency||0);
  let last=null;while(queue.length&&queue[0].t<=now)last=queue.shift();if(last)lightBeat(last.beat,last.sub)}

/* ---------------- interface ---------------- */
let el=null,pill=null,chip=null;
const css=`
.met-wrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.met-hero{grid-column:1/-1;text-align:center;padding:22px 18px}
.met-beats{display:flex;justify-content:center;gap:clamp(10px,2.4vw,22px);margin:6px 0 18px;flex-wrap:wrap}
.met-beats i{width:clamp(34px,6vw,58px);height:clamp(34px,6vw,58px);border-radius:50%;background:#212a40;border:2px solid var(--edge);transition:background .05s,transform .05s}
.met-beats i.acc{border-color:var(--felt)}
.met-beats i.on{background:var(--gold);transform:scale(1.08)}.met-beats i.acc.on{background:var(--felt2)}
.met-beats i.sub{background:#2c3f5e}
.met-bpm{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap}
.met-num{font-size:clamp(64px,11vw,120px);font-weight:700;line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums;min-width:3ch}
.met-num small{display:block;font-size:15px;font-weight:400;letter-spacing:0;color:var(--dim);margin-top:4px}
.met-bpm .btn{min-width:58px;font-size:20px}
.met-go{display:grid;grid-template-columns:2fr 1fr 1fr;gap:10px;margin-top:18px}
.met-go .btn{min-height:60px;font-size:19px}
.met-go .btn.run{background:var(--felt);border-color:var(--felt)}
@media(max-width:620px){.met-num{order:-1;flex-basis:100%}.met-go{grid-template-columns:1fr 1fr}.met-go .btn:first-child{grid-column:1/-1}}
.met-pill{cursor:pointer;font:inherit;color:var(--ink)}.met-pill:hover{border-color:var(--gold)}
.met-chip{display:flex;align-items:center;gap:10px;font-size:18px;color:var(--ink)}
.met-chip .btn{min-height:40px}
`;
function seg(id,items,val){return'<div class="seg" id="'+id+'">'+items.map(([v,t])=>'<button type="button" data-v="'+v+'" aria-pressed="'+(String(v)===String(val))+'">'+t+'</button>').join('')+'</div>'}
function bindSeg(id,fn){el.querySelector('#'+id).onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('#'+id+' button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(b.dataset.v)}}
function init(root,PDS){P=PDS;el=root;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  root.innerHTML=`<div class="met-wrap">
   <div class="card met-hero">
     <div class="met-beats" id="metBeats" aria-hidden="true"></div>
     <div class="met-bpm">
       <button class="btn" id="metM5" aria-label="Moins 5">−5</button><button class="btn" id="metM1" aria-label="Moins 1">−1</button>
       <div class="met-num" id="metNum" aria-live="polite">100<small>battements par minute</small></div>
       <button class="btn" id="metP1" aria-label="Plus 1">+1</button><button class="btn" id="metP5" aria-label="Plus 5">+5</button>
     </div>
     <input type="range" id="metRange" min="40" max="240" step="1" aria-label="Tempo">
     <div class="met-go"><button class="btn" id="metGo">▶ Démarrer le clic</button><button class="btn" id="metTap">Taper</button><button class="btn" id="metCount">Décompte</button></div>
     <p class="note">Même tempo que « Taper le tempo » et que vos mémoires de chant. « Décompte » joue une mesure puis s'arrête : vous entrez au bon tempo.</p>
   </div>
   <div class="card"><h2>Mesure</h2>
     <div class="row"><label>Temps par mesure</label><span></span>${seg('metBeats2',[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']],O.beats)}</div>
     <div class="row"><label>Subdivision</label><span></span>${seg('metSub',SUBS,O.sub)}</div>
     <div class="row"><label>Premier temps plus fort</label><span></span>${seg('metAcc',[['1','Oui'],['0','Non']],O.accent?'1':'0')}</div>
     <p class="note">Pour un 6/8 lent, choisissez 2 temps et «&nbsp;Triolets&nbsp;».</p>
   </div>
   <div class="card"><h2>Son du clic</h2>
     <div class="row"><label>Son (percussions enregistrées)</label><span></span>${seg('metSon',Object.entries(SONS).map(([k,s])=>[k,s.n]),O.son)}</div>
     <div class="row"><label for="metVol">Volume du clic</label><output id="metVolO"></output><input type="range" id="metVol" min="0" max="100" step="1"></div>
     <div class="row"><label for="metOut">Sortie du clic</label><span></span><select id="metOut" style="grid-column:1/-1"></select></div>
     <button class="btn" id="metNames" hidden>Afficher le nom des sorties</button>
     <p class="note" id="metOutNote"></p>
   </div></div>`;
  const $=s=>root.querySelector(s);
  // tempo
  const setBpm=v=>{v=Math.max(40,Math.min(240,Math.round(v)));O.bpm=v;save();P.bpm=v;paintBpm()};
  $('#metM5').onclick=()=>setBpm(tempo()-5);$('#metM1').onclick=()=>setBpm(tempo()-1);$('#metP1').onclick=()=>setBpm(tempo()+1);$('#metP5').onclick=()=>setBpm(tempo()+5);
  $('#metRange').oninput=e=>setBpm(+e.target.value);
  let taps=[];$('#metTap').onclick=()=>{const now=performance.now();if(taps.length&&now-taps[taps.length-1]>2000)taps=[];taps.push(now);if(taps.length>6)taps.shift();
    if(taps.length>=2){const iv=(taps[taps.length-1]-taps[0])/(taps.length-1);const b=60000/iv;if(b>=40&&b<=240)setBpm(b)}};
  $('#metGo').onclick=toggle;$('#metCount').onclick=()=>start(true);
  bindSeg('metBeats2',v=>{O.beats=+v;save();paintBeats()});
  bindSeg('metSub',v=>{O.sub=+v;save()});
  bindSeg('metAcc',v=>{O.accent=v==='1';save();paintBeats()});
  bindSeg('metSon',v=>{O.son=v;save();if(!run)preview()});
  const vol=$('#metVol');vol.value=O.vol;const pv=()=>{$('#metVolO').textContent=O.vol?O.vol+' %':'visuel seulement';vol.style.setProperty('--p',O.vol+'%')};pv();
  vol.oninput=e=>{O.vol=+e.target.value;save();pv()};vol.onchange=()=>{if(!run)preview()};
  $('#metOut').onchange=async e=>{const wasRun=run;if(run)stop();closeMine();O.out=e.target.value;O.outName=e.target.selectedOptions[0].textContent;save();if(wasRun)start(false);else preview()};
  $('#metNames').onclick=async()=>{try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop())}catch(e){}paintOut()};
  if(navigator.mediaDevices&&navigator.mediaDevices.addEventListener)navigator.mediaDevices.addEventListener('devicechange',paintOut);
  P.onTempo(()=>paintBpm());
  // pastille dans l'en-tête (visible dans tous les onglets) + puce en mode scène
  const status=document.querySelector('header .status');
  if(status){pill=document.createElement('button');pill.type='button';pill.className='pill met-pill';pill.title='Démarrer / arrêter le clic';pill.onclick=toggle;status.appendChild(pill)}
  const stTop=document.querySelector('#stage .top');
  if(stTop){chip=document.createElement('div');chip.className='met-chip';chip.innerHTML='<span class="dot"></span><span class="met-chipT"></span><button class="btn" type="button">Clic</button>';chip.querySelector('button').onclick=toggle;stTop.insertBefore(chip,stTop.lastElementChild)}
  paintBeats();paintBpm();paintOut();paint()}
async function preview(){try{const c=await outCtx();await loadSamples(c.ctx);const t=c.ctx.currentTime+0.03;click(c.ctx,c.dest,'a',t);click(c.ctx,c.dest,'b',t+0.4)}catch(e){}}
function paintBeats(){if(!el)return;const b=el.querySelector('#metBeats');b.innerHTML='';for(let i=0;i<O.beats;i++){const d=document.createElement('i');if(i===0&&O.accent&&O.beats>1)d.className='acc';b.appendChild(d)}}
let lit=-1;function lightBeat(beat,sub){if(!el)return;const ds=el.querySelectorAll('#metBeats i');
  ds.forEach((d,i)=>{d.classList.toggle('on',i===beat&&!sub);d.classList.toggle('sub',i===beat&&!!sub)});
  const on=beat>=0&&!sub;[pill,chip].forEach(x=>{const d=x&&x.querySelector('.dot');if(d)d.className='dot'+(on?(beat===0&&O.accent&&O.beats>1?' flash':' on'):'')});lit=beat}
function paintBpm(){if(!el)return;const v=tempo();el.querySelector('#metNum').firstChild.nodeValue=v;const r=el.querySelector('#metRange');r.value=v;r.style.setProperty('--p',((v-40)/200*100)+'%');paint()}
function paint(){const v=tempo();if(el){const g=el.querySelector('#metGo');g.textContent=run?(countIn?'■ Décompte…':'■ Arrêter le clic'):'▶ Démarrer le clic';g.classList.toggle('run',run)}
  if(pill)pill.innerHTML='<span class="dot"></span><span>Clic : '+(run?v+' ▶':'arrêté')+'</span>';
  if(chip){chip.querySelector('.met-chipT').textContent=run?'Clic '+v:'';chip.querySelector('button').textContent=run?'■ Clic':'▶ Clic'}}
async function paintOut(){if(!el)return;const sel=el.querySelector('#metOut'),note=el.querySelector('#metOutNote'),names=el.querySelector('#metNames');
  if(!canSink){sel.innerHTML='<option value="meme">Même sortie que le piano</option>';sel.disabled=true;note.textContent='Ce navigateur ne sait pas envoyer le clic vers une autre sortie : utilisez Chrome ou Edge.';return}
  let outs=[];try{outs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audiooutput'&&d.deviceId!=='default'&&d.deviceId!=='communications')}catch(e){}
  const unnamed=outs.some(d=>!d.label);names.hidden=!unnamed||!outs.length;
  sel.innerHTML='<option value="meme">Même sortie que le piano</option>'+outs.map((d,i)=>'<option value="'+d.deviceId+'">'+esc(d.label||('Sortie '+(i+1)))+'</option>').join('');
  if(O.out!=='meme'&&!outs.some(d=>d.deviceId===O.out)){const o=document.createElement('option');o.value=O.out;o.textContent=(O.outName||'Sortie choisie')+' (débranchée ?)';sel.appendChild(o)}
  sel.value=O.out;
  note.textContent=O.out==='meme'?'Le clic sort avec le piano, sans réverbe. Pour ne l\'avoir que dans le casque, choisissez une autre sortie (par exemple la prise casque du PC si le piano sort par l\'AudioBox).':'Le clic sort seulement par « '+(sel.selectedOptions[0]?sel.selectedOptions[0].textContent:'')+' ». Le public ne l\'entend pas.'}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
PDS.register({id:'metronome',titre:'Métronome',icone:'🥁',init,show(){paintOut()},hide(){}});
window.PDSMetronome={start:()=>start(false),stop,toggle,count:()=>start(true),get running(){return run}};
})();
