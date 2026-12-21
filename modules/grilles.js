/* Piano de scène : onglet « Grilles ».
   1) Nom de l'accord joué, en grand (notation Do Ré Mi, renversements « Do/Mi »), sur l'onglet Jouer,
      dans cet onglet et en mode scène.
   2) Tourneur de grilles d'accords : une grille par chant, liée à une mémoire de scène ;
      la pédale (ou les flèches, ou les boutons du mode scène) fait passer à la partie suivante,
      puis au chant suivant à la fin de la grille.
   Données : localStorage 'pds.grilles.v1' (grilles) et 'pds.grilles.opts' (réglages). */
(function(){
'use strict';
const KEY='pds.grilles.v1',OKEY='pds.grilles.opts';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const mod=(n,m)=>((n%m)+m)%m;

/* ---------- noms de notes ---------- */
const FR={mix:['Do','Do♯','Ré','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'],
          sharp:['Do','Do♯','Ré','Ré♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'],
          flat:['Do','Ré♭','Ré','Mi♭','Mi','Fa','Sol♭','Sol','La♭','La','Si♭','Si']};
const EN={mix:['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],
          sharp:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],
          flat:['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']};
/* tonalités : 0..11 majeures, 12..23 mineures (tonique = k-12) */
const FLATMAJ=new Set([1,3,5,6,8,10]),SHARPMAJ=new Set([2,4,7,9,11]);
function spellFor(key){if(key==null||key<0)return'mix';const maj=key<12?key:mod(key-12+3,12);
  if(maj===0)return'mix';return FLATMAJ.has(maj)?'flat':SHARPMAJ.has(maj)?'sharp':'mix'}
function noteName(pc,key,en){return (en?EN:FR)[spellFor(key)][mod(pc,12)]}
function keyLabel(k){if(k==null||k<0)return'';return k<12?FR[spellFor(k)][k]+' majeur':FR[spellFor(k)][k-12]+' mineur'}

/* ---------- reconnaissance d'accord ---------- */
/* [intervalles, suffixe, rang] : rang bas = nom préféré quand plusieurs lectures sont possibles */
const T=[[[0,4,7],'',0],[[0,3,7],'m',1],[[0,4,7,10],'7',2],[[0,3,7,10],'m7',3],[[0,4,7,11],'7M',4],
 [[0,5,7],'sus4',5],[[0,2,7],'sus2',6],[[0,3,7,9],'m6',8],[[0,4,7,9],'6',9],[[0,3,6],'dim',9],
 [[0,3,6,9],'dim7',9],[[0,3,6,10],'m7♭5',9],[[0,4,8],'aug',10],[[0,5,7,10],'7sus4',10],
 [[0,2,4,7],'add9',11],[[0,2,3,7],'m(add9)',11],[[0,2,4,7,10],'9',11],[[0,2,3,7,10],'m9',11],
 [[0,2,4,7,11],'7M(9)',12],[[0,2,4,7,9],'6(9)',12],[[0,2,3,7,9],'m6(9)',13],[[0,2,5,7,10],'9sus4',13],
 [[0,2,5,7],'sus4(9)',14],[[0,3,7,11],'m7M',14],[[0,2,4,5,7,10],'11',16],[[0,2,3,5,7,10],'m11',15],
 [[0,3,5,7,10],'m7(11)',15],[[0,2,4,7,9,10],'13',15],[[0,4,7,9,10],'7(13)',15],[[0,1,4,7,10],'7(♭9)',15],
 [[0,3,4,7,10],'7(♯9)',15],[[0,4,6,7,10],'7(♯11)',16],[[0,4,7,8,10],'7(♭13)',16],[[0,4,8,10],'7(♯5)',14],
 [[0,4,6,10],'7(♭5)',16],[[0,4,6,7,11],'7M(♯11)',17],[[0,2,4,6,7,11],'7M(9,♯11)',18],[[0,1,3,7,10],'m7(♭9)',18],
 [[0,4,8,11],'7M(♯5)',17],[[0,2,4,7,9,11],'7M(13)',18],[[0,2,3,6,10],'m9♭5',18]];
const TPL=new Map();
T.forEach(([iv,suf,r])=>{const k=iv.join(',');if(!TPL.has(k))TPL.set(k,{suf,r,o5:false});
  if(iv.includes(7)&&iv.length>=4){const iv2=iv.filter(x=>x!==7),k2=iv2.join(',');if(!TPL.has(k2))TPL.set(k2,{suf,r:r+3,o5:true})}});
const MINOR=s=>/^m(?!aj)/.test(s)||/^dim/.test(s);
function bestFor(pcs,bass){let best=null;
  pcs.forEach(root=>{const iv=[...new Set(pcs.map(p=>mod(p-root,12)))].sort((a,b)=>a-b);const t=TPL.get(iv.join(','));if(!t)return;
    const sc=(root===bass?100:0)-t.r;if(!best||sc>best.sc)best={root,suf:t.suf,o5:t.o5,r:t.r,sc}});return best}
/* notes MIDI -> {root,suf,bass,notes} ou null */
function identify(notes){if(!notes.length)return null;const s=[...notes].sort((a,b)=>a-b),bass=mod(s[0],12);
  const pcs=[...new Set(s.map(n=>mod(n,12)))];
  if(pcs.length===1)return{root:bass,suf:'',bass:null,single:true,notes:s};
  if(pcs.length===2){const iv=mod(pcs[1]-pcs[0],12),lo=pcs[0],hi=pcs[1];
    const pick=(root,suf)=>({root,suf,bass:root===bass?null:bass,notes:s});
    if(iv===7)return pick(lo,'5');if(iv===5)return pick(hi,'5');
    if(iv===4)return pick(lo,'');if(iv===8)return pick(hi,'');
    if(iv===3)return pick(lo,'m');if(iv===9)return pick(hi,'m');return null}
  let b=bestFor(pcs,bass);
  /* basse étrangère : Fa/Sol, Ré/Do… quand la lecture complète manque de quinte */
  const up=[...new Set(s.slice(1).filter(n=>mod(n,12)!==bass).map(n=>mod(n,12)))];
  if(up.length>=3){const u=bestFor(up,-1);if(u&&u.r<=4&&(!b||b.o5||(b.root!==bass&&u.r<b.r)))return{root:u.root,suf:u.suf,bass,notes:s}}
  if(!b){/* mélodie au-dessus : on retire les notes du haut une à une */
    for(let k=1;k<=2&&!b;k++){const sub=s.slice(0,s.length-k);const p2=[...new Set(sub.map(n=>mod(n,12)))];if(p2.length>=3)b=bestFor(p2,bass)}}
  if(!b)return null;return{root:b.root,suf:b.suf,bass:b.root===bass?null:bass,notes:s}}
function chordText(c,key,en){if(!c)return'';let t=noteName(c.root,key,en)+c.suf;if(c.bass!=null)t+='/'+noteName(c.bass,key,en);return t}
const ROM=['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'];
function degree(c,key){if(!c||key==null||key<0||c.single)return'';const tonic=key<12?key:key-12;let r=ROM[mod(c.root-tonic,12)];
  if(MINOR(c.suf))r=r.toLowerCase();if(/^dim/.test(c.suf))r+='°';else if(/^m7♭5/.test(c.suf))r+='ø';
  return r}

/* ---------- lecture des accords écrits dans une grille ---------- */
const FRROOT=[['Do',0],['Ré',2],['Re',2],['Mi',4],['Fa',5],['Sol',7],['La',9],['Si',11]],ENROOT={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function readRoot(s){let m;for(const[n,pc]of FRROOT){if(s.slice(0,n.length).toLowerCase()===n.toLowerCase()){let i=n.length,p=pc;const a=s[i];
      if(a==='#'||a==='♯'){p++;i++}else if(a==='b'||a==='♭'){p--;i++}
      return{pc:mod(p,12),len:i,fr:true,acc:s.slice(n.length,i)}}}
  if((m=/^([A-G])([#♯b♭]?)/.exec(s))){let p=ENROOT[m[1]];if(m[2]==='#'||m[2]==='♯')p++;else if(m[2])p--;return{pc:mod(p,12),len:m[0].length,fr:false,acc:m[2]}}
  return null}
const SUFOK=/^(m(?!aj)|min|maj|M|dim|°|ø|aug|\+|sus|add|[0-9]|\(|\)|♭|♯|#|b|,|-|o|5|6|7|9|11|13|M7)*$/;
/* "Lam7/Do" -> {root:9,suf:'m7',bass:0,fr:true} ; null si ce n'est pas un accord */
function parseChord(tok){const t=String(tok).trim();if(!t)return null;const r=readRoot(t);if(!r)return null;let rest=t.slice(r.len),bass=null,bassTok=null;
  const sl=rest.lastIndexOf('/');if(sl>=0){const br=readRoot(rest.slice(sl+1));if(br&&br.len===rest.length-sl-1){bass=br.pc;bassTok=br;rest=rest.slice(0,sl)}}
  if(!SUFOK.test(rest))return null;return{root:r.pc,suf:rest,bass,fr:r.fr}}
const isMinorSuf=s=>/^(m(?!aj)|min|-)/.test(s)||/^(dim|°|ø)/.test(s);
/* a = accord écrit, b = accord joué ; un renversement joué (Fa/La) compte pour « Fa », pas une basse étrangère (Fa/Sol) */
function sameChord(a,b){if(!a||!b)return false;if(a.root!==b.root||isMinorSuf(a.suf||'')!==isMinorSuf(b.suf||''))return false;
  if(a.bass!=null)return b.bass===a.bass||(b.bass==null&&a.bass===a.root);if(b.bass==null)return true;return [0,3,4,7].includes(mod(b.bass-b.root,12))}
function transposeTok(tok,d,key){const c=parseChord(tok);if(!c)return tok;const en=!c.fr;
  return noteName(c.root+d,key,en)+c.suf+(c.bass!=null?'/'+noteName(c.bass+d,key,en):'')}

/* texte de grille -> parties [{titre,lignes:[{note}|{mesures:[[accord…]]}]}] */
function parse(txt){const parts=[];let cur=null;const ensure=t=>{cur={titre:t,lignes:[]};parts.push(cur)};
  String(txt||'').split(/\r?\n/).forEach(raw=>{const line=raw.trim();if(!line)return;
    const h=/^\[(.+)\]$/.exec(line);if(h){ensure(h[1].trim());return}
    if(!cur)ensure('');
    const isChords=line.includes('|')||line.split(/\s+/).every(w=>parseChord(w)||/^(%|x\d+|\(x\d+\)|-|\.)$/i.test(w));
    if(!isChords){cur.lignes.push({note:line});return}
    const bars=line.replace(/^\|+|\|+$/g,'').split('|').map(b=>b.trim().split(/\s+/).filter(Boolean));
    let prev=null;const out=bars.map(b=>{if(b.length===1&&b[0]==='%'&&prev)return prev.slice();prev=b;return b});
    cur.lignes.push({mesures:out})});
  if(!parts.length)parts.push({titre:'',lignes:[]});return parts}

/* ---------- données ---------- */
const EX=[{titre:'Exemple : Louange en Do',ton:0,mem:'Louange : piano + nappe',texte:
`[Intro]
| Do | Fa/Do | Do | Fa/Sol |
[Couplet]
| Do | Do/Mi | Fa | Sol |
| Lam7 | Fa | Rém7 | Sol4 Sol |
[Refrain]
| Fa | Sol | Mim7 | Lam7 |
| Fa | Sol | Do | % |
> Refrain 2 fois, la 2e fois plus fort
[Fin]
| Fa | Fa/Sol | Do |`}];
let G=[],O={show:true,pedal:true,en:false,stage:true};
function load(){try{const v=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(v))G=v}catch(e){}
  if(!localStorage.getItem(KEY))G=EX.map(g=>Object.assign({id:uid()},g));
  try{Object.assign(O,JSON.parse(localStorage.getItem(OKEY))||{})}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}}
function saveO(){try{localStorage.setItem(OKEY,JSON.stringify(O))}catch(e){}}

/* ---------- état ---------- */
let P=null,root=null,visible=false,editing=false,cur=null,page=0,lastMem=null,fromBack=false;
const held=new Map();let chord=null,chordAt=0,tm=0;
function memName(){const ms=P.mems,i=P.mem;return i>=0&&ms[i]?ms[i].name:null}
function gridForMem(){const n=memName();if(n==null)return null;return G.find(g=>g.mem===n)||G.find(g=>!g.mem&&g.titre===n)||null}
function curGrid(){return G.find(g=>g.id===cur)||null}
function keyNow(){const g=curGrid()||gridForMem();if(g&&g.ton!=null&&g.ton>=0)return g.ton;return -1}
function pages(){const g=curGrid();return g?parse(g.texte):[]}

/* ---------- styles ---------- */
const CSS=`
.grl-fb{flex:1;text-align:center;display:flex;justify-content:center;align-items:baseline;gap:10px;min-height:1.1em}
.grl-fbc{font-size:clamp(26px,3.6vw,46px);line-height:1;font-weight:700;color:var(--ink);letter-spacing:-.01em;transition:opacity .4s}
.grl-fbd{font-size:15px;color:var(--gold)}
.grl-off .grl-fbc,.grl-off .grl-bigc{opacity:.45}
.grl-top{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center;margin-bottom:14px}
.grl-readout{display:flex;align-items:baseline;gap:18px;flex-wrap:wrap;min-height:88px}
.grl-bigc{font-size:clamp(52px,9vw,110px);line-height:1;font-weight:700;letter-spacing:-.02em;transition:opacity .4s}
.grl-sub{color:var(--dim);font-size:16px}.grl-sub b{color:var(--gold);font-weight:600}
.grl-opts{display:flex;flex-direction:column;gap:6px;font-size:15px}
.grl-opts label{display:flex;gap:8px;align-items:center;cursor:pointer}
.grl-opts input{width:20px;height:20px;accent-color:var(--felt)}
.grl-main{display:grid;grid-template-columns:260px minmax(0,1fr);gap:14px}
@media(max-width:820px){.grl-main{grid-template-columns:1fr}.grl-top{grid-template-columns:1fr}}
.grl-list{display:flex;flex-direction:column;gap:6px}
.grl-list button.it{font:inherit;text-align:left;color:var(--ink);background:#0c111c;border:1px solid var(--edge);border-radius:10px;padding:10px 12px;cursor:pointer}
.grl-list button.it[aria-pressed=true]{border-color:var(--felt);background:#142440}
.grl-list button.it small{display:block;color:var(--dim);font-size:13px}
.grl-list .btn{width:100%}
.grl-head{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;margin-bottom:10px}
.grl-head h2{margin:0;font-size:clamp(22px,2.6vw,30px)}
.grl-head .meta{color:var(--dim);font-size:15px}
.grl-tools{display:flex;flex-wrap:wrap;gap:8px}
.grl-part{border:1px solid var(--edge);border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#0c111c;cursor:pointer}
.grl-part.on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset;background:#0f1828}
.grl-ptitle{font-size:14px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--gold);margin-bottom:6px}
.grl-row{display:grid;gap:6px;margin-bottom:6px}
.grl-bar{border-left:2px solid #3b4763;padding:6px 8px;display:flex;gap:10px;flex-wrap:wrap;align-items:baseline;font-size:clamp(20px,2.4vw,30px);font-weight:700;min-height:1.6em}
.grl-bar span.hit{color:#fff;background:var(--felt);border-radius:6px;padding:0 6px;margin:0 -6px}
.grl-bar span.x{color:var(--dim);font-weight:400}
.grl-note{color:var(--dim);font-style:italic;font-size:16px;margin:2px 0 6px}
.grl-ed textarea{width:100%;min-height:340px;font:16px/1.5 ui-monospace,Consolas,monospace;color:var(--ink);background:#0b0a09;border:1px solid var(--edge);border-radius:10px;padding:10px}
.grl-ed .f{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:10px}
.grl-ed input[type=text],.grl-ed select{font:inherit;color:var(--ink);background:#0c111c;border:1px solid var(--edge);border-radius:10px;min-height:46px;padding:0 10px}
.grl-ed input[type=text]{flex:1;min-width:200px}
.grl-help{color:var(--dim);font-size:14px;margin:8px 0 0}
.grl-help code{color:var(--ink);background:#0c111c;padding:1px 5px;border-radius:5px}
.grl-pos{color:var(--dim);font-size:15px}
#stage .grl-st{display:flex;flex-direction:column;align-items:center;gap:1.2vh;width:100%;min-height:0}
#stage .grl-stc{font-size:clamp(56px,13vw,170px);line-height:1;font-weight:700;letter-spacing:-.02em;color:var(--ink);transition:opacity .4s}
#stage .grl-std{font-size:clamp(16px,2vw,24px);color:var(--gold);min-height:1.2em}
#stage.grl-has .name{font-size:clamp(26px,4vw,52px)}
#stage.grl-has .snd2{display:none}
#stage.grl-has .grl-stc{font-size:clamp(34px,6vw,80px)}
#stage .grl-stp{width:min(1100px,100%);text-align:left}
#stage .grl-stp .grl-ptitle{font-size:clamp(16px,2vw,24px);text-align:center}
#stage .grl-stp .grl-bar{font-size:clamp(26px,4.4vw,60px);padding:4px 12px}
#stage .grl-stp .grl-row{gap:10px;margin-bottom:10px}
@media(max-width:620px){.grl-bar{font-size:18px;padding:4px 5px;gap:6px;overflow-wrap:anywhere}#stage .grl-stp .grl-bar{font-size:21px;padding:4px 5px}#stage .grl-stp .grl-row{gap:4px}}
.grl-tools{align-items:center}
#stage .grl-stn{font-size:clamp(15px,1.8vw,22px);color:var(--dim);text-align:center}
`;

/* ---------- affichage de l'accord ---------- */
let fb=null,fbC=null,fbD=null,big=null,bigSub=null,st=null;
function paintChord(){const k=keyNow(),txt=chord?chordText(chord,k,O.en):'',deg=chord?degree(chord,k):'';
  const on=held.size>0;const tr=P.tr||0;
  let sub='';if(chord){sub=chord.notes.map(n=>noteName(n,k,O.en)).filter((x,i,a)=>a.indexOf(x)===i).join(' · ');
    if(tr){const c2=Object.assign({},chord,{root:chord.root+tr,bass:chord.bass==null?null:chord.bass+tr});sub+='  —  son transposé : '+chordText(c2,-1,O.en)}}
  if(fb){fb.hidden=!O.show;fb.classList.toggle('grl-off',!on);fbC.textContent=txt;fbD.textContent=deg}
  if(big){big.textContent=txt;big.parentNode.classList.toggle('grl-off',!on);bigSub.innerHTML=(deg?'<b>'+esc(deg)+'</b>  ':'')+esc(sub||'Jouez un accord sur le clavier.')}
  if(st){const c=st.querySelector('.grl-stc'),d=st.querySelector('.grl-std');c.hidden=d.hidden=!O.show;c.textContent=txt||' ';d.textContent=deg;st.classList.toggle('grl-off',!on)}
  hilite()}
function recompute(){const notes=[...held.keys()];if(notes.length){const c=identify(notes);if(c){chord=c;chordAt=Date.now()}}paintChord()}
function onNote(t,n,v){if(t==='on')held.set(n,1);else held.delete(n);clearTimeout(tm);tm=setTimeout(recompute,t==='on'?35:0)}
function hilite(){const want=chord&&!chord.single?chord:null;
  document.querySelectorAll('.grl-part.on .grl-bar span[data-c], #stage .grl-stp .grl-bar span[data-c]').forEach(sp=>{const c=parseChord(sp.dataset.c);sp.classList.toggle('hit',!!want&&held.size>0&&sameChord(c,want))})}

/* ---------- rendu d'une grille ---------- */
function partHTML(p,i,on){let h='<div class="grl-part'+(on?' on':'')+'" data-p="'+i+'">'+(p.titre?'<div class="grl-ptitle">'+esc(p.titre)+'</div>':'');
  p.lignes.forEach(l=>{if(l.note){h+='<div class="grl-note">'+esc(l.note.replace(/^>\s*/,''))+'</div>';return}
    h+='<div class="grl-row" style="grid-template-columns:repeat('+Math.max(1,l.mesures.length)+',minmax(0,1fr))">'+l.mesures.map(b=>'<div class="grl-bar">'+b.map(c=>parseChord(c)?'<span data-c="'+esc(c)+'">'+esc(c)+'</span>':'<span class="x">'+esc(c)+'</span>').join('')+'</div>').join('')+'</div>'});
  return h+'</div>'}
function paintStage(){const S=document.getElementById('stage');if(!S)return;
  if(!st){st=document.createElement('div');st.className='grl-st';st.innerHTML='<div class="grl-stc"></div><div class="grl-std"></div><div class="grl-stp"></div><div class="grl-stn"></div>';
    const name=document.getElementById('stName');name.parentNode.insertBefore(st,document.getElementById('stSnd'))}
  const g=O.stage?curGrid():null;const ps=g?parse(g.texte):[];const has=!!g&&ps.some(p=>p.lignes.length);S.classList.toggle('grl-has',has);
  const pp=st.querySelector('.grl-stp'),nx=st.querySelector('.grl-stn');
  if(has){const p=ps[Math.min(page,ps.length-1)];pp.innerHTML=partHTML(p,page,false);
    const n=ps[page+1];nx.textContent=(ps.length>1?'Partie '+(page+1)+' sur '+ps.length:'')+(n?' · ensuite : '+(n.titre||'partie '+(page+2)):(ps.length>1?' · dernière partie':''));
    document.getElementById('stPrev').textContent=page>0?'◀ Partie précédente':'◀ Chant précédent';
    document.getElementById('stNextB').textContent=n?'Partie suivante ▶':'Chant suivant ▶';
    document.getElementById('stPrev').disabled=page<=0&&P.mem<=0;document.getElementById('stNextB').disabled=!n&&P.mem>=P.mems.length-1}
  else{pp.innerHTML='';nx.textContent='';document.getElementById('stPrev').textContent='◀ Précédent';document.getElementById('stNextB').textContent='Suivant ▶'}
  paintChord()}
function stageOpen(){const S=document.getElementById('stage');return S&&!S.hidden}

let el=null;
function paint(){if(!el)return;const g=curGrid();
  const L=el.querySelector('.grl-list');L.innerHTML='';
  G.forEach(x=>{const b=document.createElement('button');b.className='it';b.type='button';b.setAttribute('aria-pressed',String(x.id===cur));
    b.innerHTML=esc(x.titre||'Sans titre')+'<small>'+esc([keyLabel(x.ton),x.mem?'mémoire : '+x.mem:'sans mémoire'].filter(Boolean).join(' · '))+'</small>';
    b.onclick=()=>{cur=x.id;page=0;editing=false;paint();paintStage()};L.appendChild(b)});
  const add=document.createElement('button');add.className='btn';add.type='button';add.textContent='+ Nouvelle grille';add.onclick=newGrid;L.appendChild(add);
  const io=document.createElement('div');io.className='grl-tools';io.style.marginTop='6px';
  io.innerHTML='<button class="btn" type="button" data-a="exp">Partager (fichier)</button><button class="btn" type="button" data-a="imp">Charger un fichier</button><input type="file" accept=".json,application/json" hidden>';
  L.appendChild(io);io.querySelector('[data-a=exp]').onclick=exportAll;const fi=io.querySelector('input');io.querySelector('[data-a=imp]').onclick=()=>fi.click();fi.onchange=e=>importFile(e.target.files[0]).finally(()=>fi.value='');
  const V=el.querySelector('.grl-view');
  if(!g){V.innerHTML='<div class="card"><p>Aucune grille choisie. Cliquez « + Nouvelle grille » pour écrire celle d\u2019un chant.</p></div>';return}
  if(editing){paintEditor(V,g);return}
  const ps=parse(g.texte);page=Math.min(page,ps.length-1);
  const linked=g.mem&&P.mems.some(m=>m.name===g.mem);
  V.innerHTML='<div class="card"><div class="grl-head"><div><h2>'+esc(g.titre||'Sans titre')+'</h2><div class="meta">'+esc([keyLabel(g.ton),g.mem?(linked?'liée à la mémoire « '+g.mem+' »':'mémoire « '+g.mem+' » introuvable : choisissez-la dans Modifier'):'liée à aucune mémoire'].filter(Boolean).join(' · '))+'</div></div>'+
    '<div class="grl-tools"><button class="btn" data-a="prev" aria-label="Partie précédente">◀</button><span class="grl-pos"></span><button class="btn" data-a="next" aria-label="Partie suivante">▶</button>'+
    (linked?'<button class="btn" data-a="mem">Charger ses sons</button>':'')+'<button class="btn" data-a="tdn" aria-label="Transposer d\u2019un demi-ton plus bas">♭ ½ ton</button><button class="btn" data-a="tup" aria-label="Transposer d\u2019un demi-ton plus haut">♯ ½ ton</button><button class="btn" data-a="edit">Modifier</button></div></div>'+
    ps.map((p,i)=>partHTML(p,i,i===page)).join('')+'</div>';
  V.querySelector('.grl-pos').textContent=ps.length>1?'Partie '+(page+1)+' / '+ps.length:'';
  V.querySelectorAll('.grl-part').forEach(d=>d.onclick=()=>{page=+d.dataset.p;paint();paintStage()});
  V.querySelector('[data-a=prev]').onclick=()=>{if(page>0){page--;paint();paintStage()}};
  V.querySelector('[data-a=next]').onclick=()=>{if(page<ps.length-1){page++;paint();paintStage()}};
  V.querySelector('[data-a=edit]').onclick=()=>{editing=true;paint()};
  V.querySelector('[data-a=tup]').onclick=()=>transpose(g,1);V.querySelector('[data-a=tdn]').onclick=()=>transpose(g,-1);
  const mb=V.querySelector('[data-a=mem]');if(mb)mb.onclick=()=>{const i=P.mems.findIndex(m=>m.name===g.mem);if(i>=0){P.applyMem(i);P.toast('Sons de « '+g.mem+' » chargés.')}};
  hilite()}
function scrollToPage(){if(!el||!visible)return;const d=el.querySelector('.grl-part.on');if(d&&d.scrollIntoView)d.scrollIntoView({block:'nearest',behavior:'smooth'})}
function paintEditor(V,g){const ms=P.mems;
  V.innerHTML='<div class="card grl-ed"><div class="f"><input type="text" maxlength="80" data-k="titre" aria-label="Titre du chant" placeholder="Titre du chant">'+
    '<select data-k="ton" aria-label="Tonalité"><option value="-1">Tonalité : non précisée</option>'+Array.from({length:24},(_,k)=>'<option value="'+k+'">'+esc(keyLabel(k))+'</option>').join('')+'</select></div>'+
    '<div class="f"><label for="grlMem">Liée à la mémoire</label><select id="grlMem" data-k="mem"><option value="">Aucune</option>'+ms.map((m,i)=>'<option value="'+esc(m.name)+'">'+(i+1)+'. '+esc(m.name)+'</option>').join('')+
    (g.mem&&!ms.some(m=>m.name===g.mem)?'<option value="'+esc(g.mem)+'">'+esc(g.mem)+' (introuvable)</option>':'')+'</select></div>'+
    '<textarea data-k="texte" spellcheck="false" aria-label="Grille d\u2019accords"></textarea>'+
    '<p class="grl-help">Une partie commence par son nom entre crochets : <code>[Couplet]</code>, <code>[Refrain]</code>. Les mesures sont séparées par <code>|</code>, deux accords dans une mesure par un espace : <code>| Do | Lam7 | Fa Sol | Do/Mi |</code>. <code>%</code> répète la mesure d\u2019avant. Une ligne qui commence par <code>&gt;</code> est une remarque. Do Ré Mi ou C D E, les deux marchent : <code>Sib7M</code>, <code>Fa#m7</code>, <code>Sol/Si</code>, <code>Bb</code>, <code>Am7</code>.</p>'+
    '<div class="grl-tools" style="margin-top:10px"><button class="btn big" style="width:auto" data-a="ok">Enregistrer</button><button class="btn" data-a="cancel">Annuler</button><button class="btn danger" data-a="del">Supprimer cette grille</button></div></div>';
  const q=k=>V.querySelector('[data-k='+k+']');q('titre').value=g.titre||'';q('ton').value=String(g.ton==null?-1:g.ton);q('mem').value=g.mem||'';q('texte').value=g.texte||'';
  q('mem').onchange=()=>{if(!q('titre').value.trim()&&q('mem').value)q('titre').value=q('mem').value};
  V.querySelector('[data-a=ok]').onclick=()=>{g.titre=q('titre').value.trim()||'Sans titre';g.ton=+q('ton').value;g.mem=q('mem').value;g.texte=q('texte').value;save();editing=false;page=0;paint();paintStage();P.toast('Grille enregistrée.')};
  V.querySelector('[data-a=cancel]').onclick=()=>{editing=false;paint()};
  let arm=0;V.querySelector('[data-a=del]').onclick=e=>{if(Date.now()-arm>4000){arm=Date.now();e.target.textContent='Cliquez encore pour supprimer';return}
    G=G.filter(x=>x!==g);save();cur=G[0]?G[0].id:null;editing=false;page=0;paint();paintStage()}}
function newGrid(){const n=memName();const g={id:uid(),titre:n&&!G.some(x=>x.mem===n)?n:'Nouveau chant',ton:-1,mem:n&&!G.some(x=>x.mem===n)?n:'',texte:'[Couplet]\n| Do | Fa | Sol | Do |\n[Refrain]\n| Fa | Sol | Lam | Do |'};
  G.push(g);save();cur=g.id;page=0;editing=true;paint()}
function transpose(g,d){const nk=g.ton!=null&&g.ton>=0?(g.ton<12?mod(g.ton+d,12):12+mod(g.ton-12+d,12)):-1;
  g.texte=String(g.texte).split('\n').map(line=>{const t=line.trim();if(/^\[.*\]$/.test(t)||/^>/.test(t))return line;
    const isCh=t.includes('|')||t.split(/\s+/).every(w=>parseChord(w)||/^(%|x\d+|\(x\d+\)|-|\.)$/i.test(w));if(!isCh)return line;
    return line.replace(/[^\s|]+/g,w=>transposeTok(w,d,nk))}).join('\n');
  g.ton=nk;save();paint();paintStage();P.toast('Grille transposée'+(nk>=0?' en '+keyLabel(nk):'')+'.')}
async function exportAll(){const txt=JSON.stringify({app:'piano-de-scene',type:'grilles',version:1,grilles:G},null,1);
  if(window.claude&&window.claude.use){try{const dl=await window.claude.use('downloads');if(dl){await dl.save({filename:'mes-grilles.json',data:txt});P.toast('Fichier « mes-grilles.json » enregistré.');return}}catch(e){return}}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download='mes-grilles.json';document.body.appendChild(a);a.click();a.remove();P.toast('Fichier « mes-grilles.json » enregistré dans vos Téléchargements.')}catch(e){P.toast('Enregistrement bloqué ici.')}}
async function importFile(f){if(!f)return;try{const d=JSON.parse(await f.text());const list=(d&&d.grilles)||d;if(!Array.isArray(list))throw 0;
    let n=0;list.forEach(x=>{if(!x||typeof x.texte!=='string')return;const g={id:uid(),titre:String(x.titre||'Sans titre').slice(0,80),ton:Number.isInteger(x.ton)&&x.ton>=-1&&x.ton<24?x.ton:-1,mem:typeof x.mem==='string'?x.mem.slice(0,60):'',texte:x.texte.slice(0,20000)};
      const same=G.findIndex(y=>y.titre===g.titre);if(same>=0)G[same]=Object.assign(g,{id:G[same].id});else G.push(g);n++});
    if(!n)throw 0;save();paint();P.toast(n+' grille'+(n>1?'s':'')+' chargée'+(n>1?'s':'')+'.')}catch(e){P.toast('Ce fichier ne contient pas de grilles.')}}

/* ---------- suivre la mémoire courante et tourner les pages ---------- */
function onMem(){const n=memName(),i=P.mem;const id=i+'|'+n;if(id===lastMem)return;lastMem=id;const g=gridForMem();
  if(g){cur=g.id;page=fromBack?Math.max(0,parse(g.texte).length-1):0}else if(stageOpen()||!visible){cur=null;page=0}
  fromBack=false;if(!editing)paint();paintStage();scrollToPage()}
function step(d){if(!O.pedal)return false;if(!(visible&&!editing)&&!(stageOpen()&&O.stage))return false;
  const g=curGrid();if(!g){if(d<0)fromBack=true;return false}const n=parse(g.texte).length;
  if(d>0&&page<n-1){page++;paint();paintStage();scrollToPage();return true}
  if(d<0&&page>0){page--;paint();paintStage();scrollToPage();return true}
  if(d<0)fromBack=true;
  /* fin de la grille : on laisse passer au chant suivant ; si ce chant est le dernier, on reste */
  return false}

P=null;
PDS.register({id:'grilles',titre:'Grilles',icone:'📜',
  init(e,B){P=B;el=e;load();
    /* l'onglet Analyse envoie ici les grilles trouvées dans un morceau */
    B.grilles={identify,add(g){const n=Object.assign({id:uid()},g);G.push(n);save();cur=n.id;editing=false;page=0;paint()}};
    const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);
    e.innerHTML='<div class="card grl-top"><div><div class="grl-readout"><div class="grl-bigc"></div></div><div class="grl-sub"></div></div>'+
      '<div class="grl-opts"><label><input type="checkbox" data-o="show"> Montrer l\u2019accord joué (Jouer et mode scène)</label>'+
      '<label><input type="checkbox" data-o="stage"> Montrer la grille en mode scène</label>'+
      '<label><input type="checkbox" data-o="pedal"> La pédale et les flèches tournent les parties</label>'+
      '<label><input type="checkbox" data-o="en"> Noms anglais (C D E) pour l\u2019accord joué</label></div></div>'+
      '<div class="grl-main"><div class="grl-list"></div><div class="grl-view"></div></div>';
    big=e.querySelector('.grl-bigc');bigSub=e.querySelector('.grl-sub');
    e.querySelectorAll('[data-o]').forEach(cb=>{cb.checked=!!O[cb.dataset.o];cb.onchange=()=>{O[cb.dataset.o]=cb.checked;saveO();paintChord();paintStage()}});
    /* accord sur l'onglet Jouer : au milieu de la bande au-dessus du clavier */
    /* (depuis 2026-12 : dans le grand rectangle « Accord joué » de l'écran du haut, s'il existe) */
    const ecb=document.getElementById('ecChordBox'),fbd=ecb||document.querySelector('#mod-jouer .fallboard');if(fbd){fb=document.createElement('div');fb.className='grl-fb grl-off';fb.setAttribute('aria-live','polite');fb.innerHTML='<span class="grl-fbc"></span><span class="grl-fbd"></span>';
      if(ecb)ecb.appendChild(fb);else fbd.insertBefore(fb,fbd.lastElementChild);fbC=fb.querySelector('.grl-fbc');fbD=fb.querySelector('.grl-fbd')}
    B.onNote(onNote);B.stepHook=step;
    document.addEventListener('pds:mem',onMem);
    const S=document.getElementById('stage');if(S)new MutationObserver(()=>{if(!S.hidden){const g=gridForMem();if(g&&g.id!==cur){cur=g.id;page=0}}paintStage()}).observe(S,{attributes:true,attributeFilter:['hidden']});
    const g=gridForMem();cur=g?g.id:(G[0]&&G[0].id)||null;lastMem=P.mem+'|'+memName();
    paint();paintStage();paintChord()},
  show(){visible=true;const g=gridForMem();if(g&&!editing&&g.id!==cur){cur=g.id;page=0}paint();scrollToPage()},
  hide(){visible=false}});
/* pour les tests */
window.PDS_GRILLES={identify,chordText,parseChord,parse,transposeTok,degree};
})();
