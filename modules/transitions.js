/* Piano de scène : onglet « Transitions ».
   Transitions gospel d'un chant à l'autre : accord de passage ou modulation vers la tonalité du chant suivant.
   - La tonalité de chaque chant vient de sa grille (onglet Grilles), sinon de sa nappe de fond, sinon d'un choix fait ici.
   - En passant au chant suivant (flèches, pédale, mode scène, fin de grille), la transition peut s'afficher ou se jouer toute seule.
   - Bouton « 🔀 » sur l'écran du haut : jouer la transition puis passer au chant suivant.
   Ne touche qu'à ce fichier (pont window.PDS). Données : localStorage 'pds.transitions.*'. */
(function(){
'use strict';
const NS='pds.transitions.';
const st={get(k,d){try{const v=localStorage.getItem(NS+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mod=(n,m)=>((n%m)+m)%m;

/* ---------- noms des notes et des tonalités (k : 0..11 majeur, 12..23 mineur, comme l'onglet Grilles) ---------- */
const FR={mix:['Do','Do♯','Ré','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'],
          sharp:['Do','Do♯','Ré','Ré♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'],
          flat:['Do','Ré♭','Ré','Mi♭','Mi','Fa','Sol♭','Sol','La♭','La','Si♭','Si']};
function spellFor(k){const maj=k<12?k:mod(k-12+3,12);if(maj===0)return'mix';return[2,4,7,9,11].includes(maj)?'sharp':[6].includes(maj)?'sharp':'flat'}
const tonic=k=>k<12?k:k-12, minor=k=>k>=12;
function keyLabel(k){if(k==null||k<0)return'—';const t=tonic(k);return FR[spellFor(k)][t]+(minor(k)?' mineur':' majeur')}
function noteName(pc,k){return FR[k==null||k<0?'mix':spellFor(k)][mod(pc,12)]}
// accords empruntés : ♭2 ♭3 ♭6 ♭7 s'écrivent en bémols, ♯4 en dièse (Si♭ et non La♯ en Ré majeur)
function degName(pc,deg,k){const d=mod(deg,12);if([1,3,8,10].includes(d))return FR.flat[mod(pc,12)];if(d===6)return FR.sharp[mod(pc,12)];return noteName(pc,k)}

/* ---------- accords : notes de la main droite (au-dessus de la basse) et forme de la main gauche ---------- */
const TY={
 maj9:{s:'7M(9)',rh:[4,7,11,14],lh:[0,7]},
 '69':{s:'6/9',rh:[2,4,7,9],lh:[0,7]},
 add9:{s:'add9',rh:[2,4,7],lh:[0,7]},
 m9:{s:'m9',rh:[3,7,10,14],lh:[0,7]},
 m11:{s:'m11',rh:[3,5,10,14],lh:[0,7]},
 '13':{s:'13',rh:[2,4,9],lh:[0,10]},
 '13sus':{s:'13sus',rh:[2,5,9],lh:[0,10]},
 '13b9':{s:'13(♭9)',rh:[1,4,9],lh:[0,10]},
 '7b9':{s:'7(♭9)',rh:[1,4,8],lh:[0,10]},
 b9sus:{s:'7sus(♭9)',rh:[1,5,8],lh:[0,10]},
 '9':{s:'9',rh:[2,4,7],lh:[0,10]},
 dim7:{s:'°7',rh:[0,3,6,9],lh:[0]},
 m7b5:{s:'ø7',rh:[0,3,6,10],lh:[0]}
};
/* modèles de transition, écrits en degrés (demi-tons) de la NOUVELLE tonalité ('to') ou de l'ancienne ('from').
   m : variante pour une tonalité d'arrivée mineure. b : basse (accord renversé). */
const RECIPES=[
 {id:'gospel',n:'Le 2-5-1 gospel',x:'Le 2 de la nouvelle tonalité, puis son 5 suspendu qui « pleure » en ♭9, et l\'arrivée en 6/9. Le classique des églises.',
  st:[['to',2,'m11',2,{t:'m7b5'}],['to',7,'13sus',1,{t:'b9sus'}],['to',7,'13b9',1,{t:'7b9'}],['to',0,'69',4,{t:'m9'}]]},
 {id:'v',n:'Accord de passage simple',x:'Juste le 5 de la nouvelle tonalité, d\'abord suspendu puis résolu. Court, marche dans tous les cas.',
  st:[['to',7,'13sus',2,{t:'b9sus'}],['to',7,'13',2,{t:'7b9'}],['to',0,'69',4,{t:'m9'}]]},
 {id:'251',n:'2-5-1 vers le chant suivant',x:'Le 2-5-1 riche (9e et 13e) de la nouvelle tonalité. Doux et naturel.',
  st:[['to',2,'m9',2,{t:'m7b5'}],['to',7,'13',2,{t:'7b9'}],['to',0,'maj9',4,{t:'m9'}]]},
 {id:'lift',n:'La montée ♭6 – ♭7 – 1',x:'Le « lift » gospel : deux accords majeurs qui montent vers la nouvelle tonalité. Idéal pour monter d\'un demi-ton ou d\'un ton à la fin d\'un chant.',
  st:[['to',8,'maj9',2],['to',10,'add9',2],['to',0,'69',4,{t:'m9'}]]},
 {id:'trit',n:'Descente chromatique (substitution tritonique)',x:'Le 2, puis l\'accord situé un demi-ton au-dessus de l\'arrivée : la basse descend en glissant. Très chic.',
  st:[['to',2,'m9',2,{t:'m7b5'}],['to',1,'13',2,{t:'9'}],['to',0,'maj9',4,{t:'m9'}]]},
 {id:'dim',n:'Le diminué de passage (4 – ♯4° – 1/5)',x:'La basse monte 4, ♯4, 5 dans la nouvelle tonalité, puis le 5 et le 1. Plus long, idéal pour lancer un chant joyeux.',
  st:[['to',5,'maj9',2,{t:'m9'}],['to',6,'dim7',2],['to',0,'maj9',2,{t:'m9',b:7}],['to',7,'13',2,{t:'7b9'}],['to',0,'69',4,{t:'m9'}]]},
 {id:'pivot',n:'En douceur par le 4 du chant qui finit',x:'On reste un instant dans l\'ancienne tonalité (son accord de 4), puis le 5 de la nouvelle. Pour les tonalités éloignées.',
  st:[['from',5,'maj9',2,{t:'m9'}],['to',7,'13sus',2,{t:'b9sus'}],['to',7,'13',2,{t:'7b9'}],['to',0,'maj9',4,{t:'m9'}]]}
];
const RMAP=Object.fromEntries(RECIPES.map(r=>[r.id,r]));
// conseil selon la distance (en demi-tons, vers le haut)
const ADVICE={0:'v',1:'lift',2:'lift',3:'lift',4:'pivot',5:'v',6:'dim',7:'251',8:'trit',9:'pivot',10:'gospel',11:'trit'};
const ROM=['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'];

/* fabrique les accords d'une transition de la tonalité A à la tonalité B */
function build(recipe,from,to){const T=tonic(to),F=tonic(from<0?to:from);let prev=null;
  return recipe.st.map(s=>{const[anchor,deg,t0,beats,alt]=s;const isMinor=anchor==='to'?minor(to):minor(from<0?to:from);
    const useAlt=alt&&isMinor;const t=useAlt&&alt.t?alt.t:t0;const bassDeg=alt&&alt.b!=null?alt.b:null;
    const base=anchor==='to'?T:F;const root=mod(base+deg,12);const bass=bassDeg==null?root:mod(base+bassDeg,12);const ty=TY[t];
    let b=36+mod(bass-36,12);if(b>46)b-=12;// basse entre Do2 (36) et Si♭2 (46) : ni trop grave ni trop boueuse
    const lh=bass!==root?[b,b+12]:ty.lh.map(x=>b+x);
    const lhTop=Math.max(...lh);
    const rh=voice(ty.rh.map(x=>mod(root+x,12)),prev,lhTop);prev=rh;
    const ctxKey=anchor==='to'?to:from;
    const name=degName(root,deg,ctxKey)+ty.s+(bass!==root?'/'+degName(bass,bassDeg,ctxKey):'');
    const dl=anchor==='to'?ROM[deg]+(bassDeg!=null?'/'+ROM[bassDeg]:''):ROM[deg]+' (ancien)';
    return{name,deg:dl,beats,lh,rh,notes:lh.concat(rh)}})}
function voice(pcs,prev,floor){const s=[...new Set(pcs)].sort((a,b)=>a-b);const out=[];
  for(let r=0;r<s.length;r++){const rot=s.slice(r).concat(s.slice(0,r));let cur=rot[0]+48;const v=[cur];for(let i=1;i<rot.length;i++){let n=rot[i]+48;while(n<=cur)n+=12;v.push(n);cur=n}
    for(let sh=-12;sh<=24;sh+=12){const w=v.map(x=>x+sh);if(w[0]>Math.max(floor,52)&&w[w.length-1]<=79)out.push(w)}}
  if(!out.length)return s.map(p=>60+p);
  const ctr=a=>a.reduce((x,y)=>x+y,0)/a.length;const target=prev?ctr(prev):66;
  return out.sort((a,b)=>Math.abs(ctr(a)-target)-Math.abs(ctr(b)-target))[0]}

/* ---------- tonalité de chaque chant ---------- */
let P=null;
function grids(){try{const v=JSON.parse(localStorage.getItem('pds.grilles.v1'));return Array.isArray(v)?v:[]}catch(e){return[]}}
let OVR=st.get('keys',{});// {nom du chant: tonalité entendue}
function keyOfMem(i){const ms=P.mems;const m=ms[i];if(!m)return{k:-1,src:''};
  if(OVR[m.name]!=null&&OVR[m.name]>=0)return{k:OVR[m.name],src:'choisie ici'};
  const tr=m.s.tr||0;const g=grids().find(x=>x.mem===m.name)||grids().find(x=>!x.mem&&x.titre===m.name);
  if(g&&g.ton!=null&&g.ton>=0){const t=g.ton;return{k:(t<12?mod(t+tr,12):12+mod(t-12+tr,12)),src:'grille'}}
  if(m.s.dOn)return{k:mod((m.s.dKey||0)+tr,12),src:'nappe'};
  return{k:-1,src:''}}

/* ---------- réglages ---------- */
const O=Object.assign({auto:'show',fav:'gospel',onlyChange:true,beat:0},st.get('opts',{}));
function saveO(){st.set('opts',O)}
const bpmNow=()=>O.beat||P.bpm||72;

/* ---------- lecture ---------- */
let playing=[],timers=[],onStopped=null;
function stopPlay(){playing.forEach(x=>{try{x.stop()}catch(e){}});playing=[];timers.forEach(clearTimeout);timers=[];document.querySelectorAll('.trn-chip.cur').forEach(e=>e.classList.remove('cur'));
  const f=onStopped;onStopped=null;if(f)f()}
async function playChords(chs,onStep){stopPlay();await P.ensureAudio();const beat=60/bpmNow();let t=0;
  chs.forEach((c,i)=>{const d=c.beats*beat;playing.push(P.play(c.lh,{vel:84,dur:d*0.97,when:t,son:'courant'}));
    c.rh.forEach((n,j)=>playing.push(P.play([n],{vel:76,dur:d*0.97-j*0.02,when:t+0.02*(j+1),son:'courant'})));
    const at=t;timers.push(setTimeout(()=>onStep&&onStep(i),at*1000));t+=d});
  onStopped=()=>onStep&&onStep(-1);timers.push(setTimeout(()=>{onStopped=null;onStep&&onStep(-1)},t*1000));return t}

/* ---------- styles ---------- */
const CSS=`
.trn-wrap{display:grid;gap:16px}
.trn-pair{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:end}
.trn-pair .arrow{font-size:28px;color:var(--gold);padding-bottom:8px}
.trn-pair label{display:block;font-size:15px;color:var(--dim);margin-bottom:6px}
.trn-pair select+select{margin-top:6px}
.trn-src{font-size:13px;color:var(--dim);margin-top:4px;min-height:1.2em}
.trn-dist{margin:10px 0 0;color:var(--dim)}
.trn-list{display:grid;gap:12px}
.trn-r{background:#0c111c;border:1px solid var(--edge);border-radius:12px;padding:14px;display:grid;gap:10px}
.trn-r.rec{border-color:var(--gold)}
.trn-r h3{margin:0;font-size:18px;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
.trn-r h3 small{font-size:13px;font-weight:600;color:#0b1a33;background:var(--gold);border-radius:99px;padding:2px 10px}
.trn-r h3 small.fav{background:var(--felt2)}
.trn-r p{margin:0;color:var(--dim);font-size:15px}
.trn-chips{display:flex;gap:8px;flex-wrap:wrap}
.trn-chip{font:inherit;color:var(--ink);background:#192136;border:1px solid var(--edge);border-radius:10px;padding:6px 12px;cursor:pointer;text-align:left;min-height:46px}
.trn-chip b{display:block;font-size:18px}.trn-chip small{color:var(--dim);font-size:13px}
.trn-chip.cur{border-color:var(--gold);background:#1f2b45}
.trn-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.trn-notes{margin:0;font-size:14px;color:var(--gold);min-height:1.3em}
.trn-seg{display:inline-flex;border:1px solid var(--edge);border-radius:10px;overflow:hidden;flex-wrap:wrap}
.trn-seg button{font:inherit;font-size:15px;font-weight:600;background:#1c2436;color:var(--dim);border:0;min-height:46px;padding:0 14px;cursor:pointer}
.trn-seg button[aria-pressed="true"]{background:var(--felt);color:#fff}
.trn-songs{width:100%;border-collapse:collapse;font-size:15px}
.trn-songs td{padding:6px 8px;border-top:1px solid var(--edge);vertical-align:middle}
.trn-songs td:first-child{color:var(--dim);width:2em}
.trn-songs select{min-height:40px;padding:6px 8px;font-size:15px}
.trn-songs small{color:var(--dim)}
.trn-ban{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:60;background:#121a2c;border:2px solid var(--gold);border-radius:14px;padding:12px 16px;box-shadow:0 10px 40px #000a;max-width:calc(100% - 24px);display:grid;gap:8px}
.trn-ban .t{font-size:15px;color:var(--dim)}.trn-ban .t b{color:var(--ink)}
.trn-ban .c{display:flex;gap:6px;flex-wrap:wrap}
.trn-ban .c span{font-size:clamp(18px,2.4vw,28px);font-weight:700;padding:2px 10px;border-radius:8px;border:1px solid var(--edge);background:#192136}
.trn-ban .c span.cur{border-color:var(--gold);background:var(--felt);color:#fff}
@media(max-width:640px){.trn-pair{grid-template-columns:1fr}.trn-pair .arrow{display:none}}
`;

/* ---------- interface de l'onglet ---------- */
let root=null,from=st.get('from',0),to=st.get('to',2),fromMem=-2,toMem=-2,sel=null;
const keyOpts=k=>Array.from({length:24},(_,i)=>'<option value="'+i+'"'+(i===k?' selected':'')+'>'+esc(keyLabel(i))+'</option>').join('');
function memOpts(i){return'<option value="-1">Tonalité libre (aucun chant)</option>'+P.mems.map((m,j)=>'<option value="'+j+'"'+(j===i?' selected':'')+'>'+(j+1)+'. '+esc(m.name)+'</option>').join('')}
function syncFromMems(){const ms=P.mems;if(fromMem===-2){fromMem=P.mem>=0?P.mem:-1;toMem=P.mem>=0&&P.mem+1<ms.length?P.mem+1:-1}
  if(fromMem>=ms.length)fromMem=-1;if(toMem>=ms.length)toMem=-1;
  if(fromMem>=0){const k=keyOfMem(fromMem).k;if(k>=0)from=k}if(toMem>=0){const k=keyOfMem(toMem).k;if(k>=0)to=k}}
function render(){if(!root)return;stopPlay();syncFromMems();
  const dist=mod(tonic(to)-tonic(from),12);const rec=ADVICE[dist];
  const src=i=>{if(i<0)return'';const r=keyOfMem(i);return r.k<0?'Tonalité inconnue : choisissez-la ci-dessous (ou dans « Tonalité de mes chants »).':(r.src==='choisie ici'?'Tonalité choisie ici':'Tonalité prise de la '+r.src)};
  const distTxt=dist===0?'Même tonalité : une simple relance par le 5 suffit.':'Montée de '+['','un demi-ton','un ton','une tierce mineure','une tierce majeure','une quarte','un triton','une quinte','une sixte mineure','une sixte majeure','une septième mineure','une septième majeure'][dist]+(dist>6?' (ou descente de '+['','','','','','','','une quarte','une tierce majeure','une tierce mineure','un ton','un demi-ton'][dist]+')':'')+'.';
  root.innerHTML='<div class="trn-wrap">'+
   '<section class="card"><h2>Transitions gospel</h2><p class="note" style="margin:0 0 12px">Pour passer d\'un chant à l\'autre sans silence : un accord de passage ou une vraie modulation vers la tonalité du chant suivant. Touchez un accord pour l\'entendre et voir ses notes.</p>'+
   '<div class="trn-pair"><div><label for="trnFM">Chant qui finit</label><select id="trnFM">'+memOpts(fromMem)+'</select><select id="trnFK" aria-label="Tonalité de départ">'+keyOpts(from)+'</select><div class="trn-src">'+esc(src(fromMem))+'</div></div>'+
   '<div class="arrow" aria-hidden="true">→</div>'+
   '<div><label for="trnTM">Chant suivant</label><select id="trnTM">'+memOpts(toMem)+'</select><select id="trnTK" aria-label="Tonalité d\'arrivée">'+keyOpts(to)+'</select><div class="trn-src">'+esc(src(toMem))+'</div></div></div>'+
   '<p class="trn-dist">'+esc(keyLabel(from))+' → '+esc(keyLabel(to))+' : '+esc(distTxt)+'</p>'+
   '<div class="trn-row" style="margin-top:10px"><label for="trnBpm" style="color:var(--dim)">Tempo : <b id="trnBpmO">'+bpmNow()+'</b>'+(O.beat?'':' (celui du chant)')+'</label><input type="range" id="trnBpm" min="40" max="140" value="'+bpmNow()+'" style="width:220px;max-width:100%"><button class="btn" id="trnBpmR"'+(O.beat?'':' hidden')+'>Tempo du chant</button></div></section>'+
   '<section class="card"><h2>Les transitions possibles</h2><div class="trn-list">'+RECIPES.map(r=>{const chs=build(r,from,to);
     return'<div class="trn-r'+(r.id===rec?' rec':'')+'" data-r="'+r.id+'"><h3>'+esc(r.n)+(r.id===rec?'<small>Conseillée ici</small>':'')+(r.id===O.fav?'<small class="fav">★ Pour l\'automatique</small>':'')+'</h3><p>'+esc(r.x)+'</p>'+
      '<div class="trn-chips">'+chs.map((c,i)=>'<button class="trn-chip" data-i="'+i+'"><b>'+esc(c.name)+'</b><small>'+esc(c.deg)+' · '+c.beats+' temps</small></button>').join('')+'</div>'+
      '<p class="trn-notes" aria-live="polite"></p>'+
      '<div class="trn-row"><button class="btn" data-play>▶ Écouter</button>'+(r.id===O.fav?'':'<button class="btn" data-fav>★ Utiliser pour l\'automatique</button>')+'</div></div>'}).join('')+'</div></section>'+
   '<section class="card"><h2>Pendant le culte</h2><p class="note" style="margin:0 0 10px">Quand vous passez au chant suivant (flèches, pédale, mode scène ou fin de grille) :</p>'+
   '<div class="trn-seg" role="group" aria-label="Transition automatique">'+[['off','Ne rien faire'],['show','Afficher les accords à jouer'],['play','Jouer la transition toute seule']].map(([v,t])=>'<button data-auto="'+v+'" aria-pressed="'+(O.auto===v)+'">'+t+'</button>').join('')+'</div>'+
   '<p class="note" style="margin:10px 0 0">Transition utilisée : <b>'+esc(RMAP[O.fav].n)+'</b>. <label><input type="checkbox" id="trnOnly"'+(O.onlyChange?' checked':'')+'> Seulement si la tonalité change</label></p>'+
   '<p class="note" style="margin:6px 0 0">Sur l\'écran du haut, le bouton « 🔀 Transition » joue la transition puis passe au chant suivant.</p></section>'+
   '<section class="card"><h2>Tonalité de mes chants</h2><p class="note" style="margin:0 0 10px">Prise de la grille du chant (onglet Grilles), sinon de sa nappe de fond. Vous pouvez la choisir ici, c\'est la tonalité que l\'on entend (transposition comprise).</p>'+
   (P.mems.length?'<table class="trn-songs"><tbody>'+P.mems.map((m,i)=>{const r=keyOfMem(i);return'<tr><td>'+(i+1)+'</td><td>'+esc(m.name)+'<br><small>'+(r.k<0?'tonalité inconnue':esc(keyLabel(r.k))+' · '+esc(r.src))+'</small></td><td><select data-song="'+i+'" aria-label="Tonalité de '+esc(m.name)+'"><option value="-1">Automatique</option>'+Array.from({length:24},(_,k)=>'<option value="'+k+'"'+(OVR[m.name]===k?' selected':'')+'>'+esc(keyLabel(k))+'</option>').join('')+'</select></td></tr>'}).join('')+'</tbody></table>':'<p class="note">Aucun chant (mémoire) pour l\'instant : créez-les dans l\'onglet Jouer, sous-onglet « Chants ».</p>')+
   '</section></div>';
  const q=s=>root.querySelector(s);
  q('#trnFM').onchange=e=>{fromMem=+e.target.value;render()};q('#trnTM').onchange=e=>{toMem=+e.target.value;render()};
  q('#trnFK').onchange=e=>{from=+e.target.value;st.set('from',from);if(fromMem>=0)setOvr(fromMem,from);render()};
  q('#trnTK').onchange=e=>{to=+e.target.value;st.set('to',to);if(toMem>=0)setOvr(toMem,to);render()};
  q('#trnBpm').oninput=e=>{O.beat=+e.target.value;saveO();q('#trnBpmO').textContent=O.beat;q('#trnBpmR').hidden=false};
  q('#trnBpmR').onclick=()=>{O.beat=0;saveO();render()};
  root.querySelectorAll('.trn-r').forEach(card=>{const r=RMAP[card.dataset.r];const chs=build(r,from,to);const notes=card.querySelector('.trn-notes');
    const mark=i=>{card.querySelectorAll('.trn-chip').forEach((b,j)=>b.classList.toggle('cur',j===i));notes.textContent=i>=0?describe(chs[i],to):''};
    card.querySelectorAll('.trn-chip').forEach(b=>b.onclick=async()=>{const c=chs[+b.dataset.i];stopPlay();await P.ensureAudio();mark(+b.dataset.i);
      playing.push(P.play(c.notes,{vel:80,dur:2.2,son:'courant'}))});
    card.querySelector('[data-play]').onclick=()=>playChords(chs,mark);
    const f=card.querySelector('[data-fav]');if(f)f.onclick=()=>{O.fav=r.id;saveO();render();P.toast('« '+r.n+' » sera utilisée pour les transitions automatiques.')}});
  root.querySelectorAll('[data-auto]').forEach(b=>b.onclick=()=>{O.auto=b.dataset.auto;saveO();render()});
  q('#trnOnly').onchange=e=>{O.onlyChange=e.target.checked;saveO()};
  root.querySelectorAll('[data-song]').forEach(s=>s.onchange=()=>{const m=P.mems[+s.dataset.song];if(!m)return;setOvr(+s.dataset.song,+s.value);render()})}
function setOvr(i,k){const m=P.mems[i];if(!m)return;if(k<0)delete OVR[m.name];else OVR[m.name]=k;st.set('keys',OVR)}
function describe(c,k){return c.name+' — main gauche : '+c.lh.map(n=>noteName(n,k)).join(' ')+' · main droite : '+c.rh.map(n=>noteName(n,k)).join(' ')}

/* ---------- automatique : en changeant de chant ---------- */
let lastMem=null,lastKey=-1,ban=null,banT=0,forcePlay=false;
function onMem(){if(!P)return;const i=P.mem;const k=i>=0?keyOfMem(i).k:-1;
  if(lastMem===null){lastMem=i;lastKey=k;return}
  if(i===lastMem){lastKey=k;return}
  const prevKey=lastKey;lastMem=i;lastKey=k;
  if(root&&!root.closest('[hidden]')){fromMem=-2;render()}
  const forced=forcePlay;forcePlay=false;const mode=forced?'play':O.auto;
  if(mode==='off'||i<0||k<0)return;
  if(O.onlyChange&&prevKey===k&&!forced)return;
  const chs=build(RMAP[O.fav]||RECIPES[0],prevKey,k);
  showBanner(P.mems[i].name,k,chs,mode==='play')}
function showBanner(name,k,chs,autoplay){hideBanner();ban=document.createElement('div');ban.className='trn-ban';ban.setAttribute('role','status');
  ban.innerHTML='<div class="t">🔀 Transition vers <b>'+esc(name)+'</b> ('+esc(keyLabel(k))+')</div><div class="c">'+chs.map(c=>'<span>'+esc(c.name)+'</span>').join('')+'</div>'+
   '<div class="trn-row"><button class="btn" data-p>'+(autoplay?'■ Arrêter':'▶ Jouer')+'</button><button class="btn" data-x>Fermer</button></div>';
  document.body.appendChild(ban);
  const spans=ban.querySelectorAll('.c span');const b=ban.querySelector('[data-p]');let on=false;
  const go=async()=>{if(on){stopPlay();return}on=true;b.textContent='■ Arrêter';clearTimeout(banT);
    await playChords(chs,i=>{spans.forEach((s,j)=>s.classList.toggle('cur',j===i));if(i<0){on=false;b.textContent='▶ Rejouer';armHide(8)}})};
  b.onclick=go;ban.querySelector('[data-x]').onclick=()=>{stopPlay();hideBanner()};
  if(autoplay)go();else armHide(20)}
function armHide(s){clearTimeout(banT);banT=setTimeout(hideBanner,s*1000)}
function hideBanner(){clearTimeout(banT);if(ban){ban.remove();ban=null}}

/* bouton 🔀 sur l'écran du haut */
function addEcButton(){const stop=document.getElementById('ecStop');if(!stop||document.getElementById('trnEc'))return;
  const b=document.createElement('button');b.className='btn trn-ec';b.id='trnEc';b.type='button';b.textContent='🔀 Transition';b.title='Jouer la transition et passer au chant suivant';b.setAttribute('aria-label','Transition vers le chant suivant');
  b.onclick=async()=>{const ms=P.mems;if(!ms.length){P.toast('Aucun chant dans la liste.');return}const i=P.mem<0?0:P.mem+1;if(i>=ms.length){P.toast('C\'est le dernier chant de la liste.');return}
    await P.ensureAudio();forcePlay=true;P.applyMem(i);setTimeout(()=>{forcePlay=false},300)};
  stop.before(b)}

PDS.register({id:'transitions',titre:'Transitions',icone:'🔀',
  init(el,api){P=api;root=el;const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);
    document.addEventListener('pds:mem',onMem);onMem();addEcButton();render()},
  show(){fromMem=-2;render()},
  hide(){stopPlay()}});
window.PDSTransitions={RECIPES,build,keyOfMem:i=>keyOfMem(i),keyLabel};
})();
