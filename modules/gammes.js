/* Gammes pour improviser : pour chaque accord, quelles gammes jouer à la main droite.
   Pas d'onglet à lui : il fournit window.PDSGammes, utilisé par l'onglet « Accords » (leçons et page « Gammes pour improviser »).
     PDSGammes.scalesFor(chord, ctx) -> [{tag,titre,pourquoi,notes:[{L,a,semi,deg,avoid}]}]
       chord : {L,a,suf} (fondamentale : lettre 0..6 = C..B, altération ; suffixe comme dans accords.js ou grilles.js)
       ctx   : {rel: demi-tons entre la tonique et la fondamentale, next: accord suivant} (facultatif)
     PDSGammes.panel(opts) -> panneau (clavier, écoute, fond pour improviser)
     PDSGammes.page(el, opts) -> page « choisir un accord » */
(function(){
'use strict';
const LET='CDEFGAB',FR=['Do','Ré','Mi','Fa','Sol','La','Si'],NAT=[0,2,4,5,7,9,11];
const mod=(n,m)=>((n%m)+m)%m;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pretty=s=>s.replace(/#/g,'♯').replace(/b/g,'♭');

/* ---------- notes ---------- */
/* '#4' -> {l: 3 lettres au-dessus, s: 6 demi-tons} */
function deg(d){const m=/^(bb|b|#)?(\d)$/.exec(d),l=+m[2]-1;return{l,s:NAT[l]+(m[1]==='bb'?-2:m[1]==='b'?-1:m[1]==='#'?1:0)}}
const pcOf=r=>mod(NAT[r.L]+r.a,12);
/* la note à un degré donné d'une fondamentale, écrite avec la bonne lettre quand c'est lisible */
function at(r,d){const{l,s}=deg(d),pc=mod(pcOf(r)+s,12);let L=(r.L+l)%7,a=mod(pc-NAT[L]+6,12)-6;
  if(Math.abs(a)>1||(a===1&&(L===2||L===6))||(a===-1&&(L===3||L===0))){const up=a>0;L=NAT.indexOf(pc);a=0;if(L<0){L=NAT.indexOf(pc+(up?-1:1));a=up?1:-1}}
  return{L,a,semi:s}}
const noteName=(n,fr)=>(fr?FR[n.L]:LET[n.L])+(n.a===1?'♯':n.a===-1?'♭':n.a===2?'♯♯':n.a===-2?'♭♭':'');

/* ---------- lecture du suffixe ---------- */
function norm(s){return String(s||'').replace(/♭/g,'b').replace(/♯/g,'#').replace(/^m7M/,'mmaj7').replace(/^(7M|M7)/,'maj7').replace(/^dim7?/,'°7').replace(/^m[79]b5/,'ø7')}
function kindOf(suf){const s=norm(suf);
  if(/ø/.test(s))return'h';if(/°/.test(s))return'o';if(/^mmaj/.test(s))return'mM';if(/^m(?!aj)/.test(s))return'm';
  if(/sus/.test(s))return's';if(/^(aug|\+)/.test(s))return'aug';if(/^(maj|6|add|5|$)/.test(s))return'M';return'd'}

/* ---------- les gammes : [étiquette, titre, degrés, à éviter, pourquoi] ---------- */
const F='Facile',C='Complète',K='Couleur';
const PM='1 2 3 5 6',Pm='1 b3 4 5 b7',BM='1 2 b3 3 5 6',Bm='1 b3 4 b5 5 b7';
const G={
 pentaM:[F,r=>'Pentatonique majeure de '+r(),PM,'',"Cinq notes, aucune fausse note possible. C'est la base des phrases gospel : commencez toujours par elle."],
 pentam:[F,r=>'Pentatonique mineure de '+r(),Pm,'',"Cinq notes qui sonnent toutes bien sur cet accord mineur. Idéale pour des phrases courtes et chantantes."],
 bluesM:[K,r=>'Gamme gospel (blues majeure) de '+r(),BM,'',"La pentatonique majeure plus la note bleue. Faites glisser la 3e mineure vers la 3e majeure : c'est le son de l'église."],
 bluesm:[K,r=>'Gamme blues de '+r(),Bm,'',"La pentatonique mineure plus la note bleue (la 5te bémol). On la traverse, on ne s'y arrête pas."],
 ionian:[C,r=>r()+' majeure','1 2 3 4 5 6 7','4',"La gamme de la tonalité. La 4e frotte avec la 3e de l'accord : passez dessus sans vous arrêter."],
 lydian:[C,r=>r()+' lydien','1 2 3 #4 5 6 7','',"La gamme majeure avec la 4te augmentée. Aucune note ne frotte : son lumineux et ouvert."],
 lydianK:[K,r=>r()+' lydien','1 2 3 #4 5 6 7','',"Remplacez la 4e par la 4te augmentée : elle ne frotte plus avec la 3e. Couleur moderne, à garder pour un accord tenu."],
 dorian:[C,r=>r()+' dorien','1 2 b3 4 5 6 b7','',"La gamme mineure avec une 6te majeure. C'est la gamme du 2 dans un 2-5-1, et toutes ses notes sonnent."],
 dorianK:[K,r=>r()+' dorien','1 2 b3 4 5 6 b7','',"Remplacez la 6te mineure par la 6te majeure : plus lumineux, plus moderne."],
 aeolian:[C,r=>r()+' mineure naturelle','1 2 b3 4 5 b6 b7','b6',"La gamme mineure de base. La 6te mineure frotte avec la 5te : on la traverse."],
 phrygian:[C,r=>r()+' phrygien','1 b2 b3 4 5 b6 b7','b2 b6',"Les notes de la tonalité, en partant du 3e degré. La note juste au-dessus de la fondamentale frotte : on la traverse."],
 melmin:[C,r=>r()+' mineure mélodique','1 2 b3 4 5 6 7','',"La gamme mineure avec 6te et 7e majeures. Parfaite sur un accord mineur 6 ou mineur 7e majeure."],
 mixo:[C,r=>r()+' mixolydien','1 2 3 4 5 6 b7','4',"La gamme majeure avec la 7e mineure : la gamme naturelle d'un accord 7. La 4e frotte avec la 3e, passez dessus."],
 mixosus:[C,r=>r()+' mixolydien','1 2 3 4 5 6 b7','3',"Sur un accord sus, c'est la 4e qui sonne bien et la 3e qu'on évite : gardez-la pour l'accord suivant, quand la tension se résout."],
 lyddom:[C,r=>r()+' lydien dominant','1 2 3 #4 5 6 b7','',"Un mixolydien avec la 4te augmentée. C'est la gamme de l'accord 7 qui glisse d'un demi-ton vers le bas."],
 lyddomK:[K,r=>r()+' lydien dominant','1 2 3 #4 5 6 b7','',"Un mixolydien avec la 4te augmentée : plus rien ne frotte. Couleur jazz sur un accord 7 qu'on tient."],
 hw:[C,r=>'Demi-ton / ton de '+r(),'1 b2 #2 3 #4 5 6 b7','',"On alterne demi-ton, ton, demi-ton, ton. Elle contient la 9e bémol et la 13e : c'est la gamme du 7(♭9) gospel."],
 hwK:[K,r=>'Demi-ton / ton de '+r(),'1 b2 #2 3 #4 5 6 b7','',"On alterne demi-ton et ton. Elle ajoute de la tension : jouez-la juste avant de résoudre."],
 alt:[C,r=>r()+' altérée','1 b2 #2 3 b5 b6 b7','',"Toutes les tensions à la fois (♭9, ♯9, ♭5, ♯5). Elle doit se résoudre : finissez sur une note de l'accord suivant."],
 altK:[K,r=>r()+' altérée','1 b2 #2 3 b5 b6 b7','',"Toutes les tensions à la fois (♭9, ♯9, ♭5, ♯5). Finissez sur une note de l'accord suivant."],
 phrdom:[C,(r,t)=>'Mineure harmonique de '+t('4'),'1 b2 3 4 5 b6 b7','4',"La gamme mineure de l'accord où l'on va (on l'appelle aussi « phrygien dominant »). Très chantante avant un accord mineur."],
 phrdomK:[K,(r,t)=>'Mineure harmonique de '+t('4'),'1 b2 3 4 5 b6 b7','4',"On emprunte la gamme mineure de l'accord où l'on va, même si la résolution est majeure : l'arrivée paraît encore plus lumineuse."],
 tripenta:[F,(r,t)=>'Pentatonique majeure de '+t('b5'),'b5 b6 b7 b2 b3','',"L'astuce des pros : une simple pentatonique, prise un triton plus loin, donne toutes les notes altérées. Résolvez ensuite d'un demi-ton."],
 suspenta:[F,(r,t)=>'Pentatonique mineure de '+t('5'),'5 b7 1 2 4','',"C'est la pentatonique du 2 : gardez la même que sur l'accord 2 et laissez la basse changer dessous."],
 locr2:[C,r=>r()+' locrien (9e naturelle)','1 2 b3 4 b5 b6 b7','',"La gamme la plus douce sur un demi-diminué : toutes ses notes sonnent."],
 locr:[K,r=>r()+' locrien','1 b2 b3 4 b5 b6 b7','b2',"Les notes de la tonalité mineure. La note juste au-dessus de la fondamentale frotte : on la traverse."],
 hpenta:[F,(r,t)=>'Pentatonique mineure 6 de '+t('b3'),'b3 b5 b6 b7 1','',"Un accord mineur pris sur la 3e, avec sa 4te et sa 6te : cinq notes faciles, toutes justes."],
 wh:[C,r=>'Diminuée ton / demi-ton de '+r(),'1 2 b3 4 b5 b6 bb7 7','',"On alterne ton et demi-ton. La même forme revient tous les trois demi-tons : apprenez un petit motif et déplacez-le."],
 harmup:[C,(r,t)=>'Mineure harmonique de '+t('b2'),'1 b2 b3 b4 b5 b6 bb7','',"La basse monte d'un demi-ton vers un accord mineur : jouez déjà la gamme mineure de l'accord où l'on arrive."],
 arp:[F,r=>'Arpège diminué de '+r(),'1 b3 b5 bb7','',"Les quatre notes de l'accord, une par une, en montant. Simple et très efficace pour passer d'un accord à l'autre."],
 arpb9:[F,(r,t)=>'Arpège diminué de '+t('3'),'3 5 b7 b2','',"L'astuce du 7(♭9) : un arpège diminué pris sur la 3e. Quatre notes, toutes dans l'accord, et la même forme se déplace de trois demi-tons en trois demi-tons."],
 bluesd:[F,r=>'Gamme blues de '+r(),Bm,'',"Sa 3e mineure frotte avec la 3e majeure de l'accord : c'est justement le son blues du 7(♯9)."],
 whole:[C,r=>'Gamme par tons de '+r(),'1 2 3 #4 #5 b7','',"Rien que des tons entiers : un son flottant, qui demande à se poser."]
};

/* choix des gammes selon la qualité de l'accord et sa place dans la tonalité */
function pick(ch,ctx){const s=norm(ch.suf),k=kindOf(s),rel=ctx&&ctx.rel!=null?mod(ctx.rel,12):null,nx=ctx&&ctx.next;
  const up=nx?mod(pcOf(nx)-pcOf(ch),12):null,nxMin=nx&&'mh'.includes(kindOf(nx.suf)[0]);
  if(k==='M'){if(rel===7&&!/^maj/.test(s))return['pentaM','mixo','bluesM'];// le 5 sans sa 7e : on garde les notes de la tonalité
    if(/#11/.test(s))return['pentaM','lydian','bluesM'];
    return rel!=null&&[1,3,5,8,10].includes(rel)?['pentaM','lydian','bluesM']:['pentaM','ionian','bluesM','lydianK']}
  if(k==='mM')return['melmin'];
  if(k==='m'){if(/6/.test(s))return['pentam','melmin','dorianK','bluesm'];
    if(rel===4&&!/9|11|13/.test(s))return['pentam','phrygian','bluesm','dorianK'];
    if(rel===9||rel===0||rel===4)return['pentam','aeolian','bluesm','dorianK'];
    return['pentam','dorian','bluesm']}
  if(k==='h')return['hpenta','locr2','locr'];
  if(k==='o')return up===1&&nxMin?['arp','harmup','wh']:['arp','wh'];
  if(k==='s')return['suspenta','mixosus','bluesM'];
  if(k==='aug')return['whole'];
  /* accords de dominante (7, 9, 13, altérés) */
  const b9=/b9/.test(s),s9=/#9/.test(s),b13=/b13|#5/.test(s);
  if(b13&&s9)return['tripenta','alt'];
  if(b13)return b9?['tripenta',...(nxMin?['phrdom','altK']:['alt','phrdomK'])]:['tripenta','alt','whole'];
  if(b9)return nxMin&&up===5&&!/13/.test(s)?['arpb9','phrdom','hwK']:/13/.test(s)?['arpb9','hw']:['arpb9','hw','phrdomK'];
  if(s9)return['bluesd','hw'];
  if(/#11|b5/.test(s))return['pentaM','lyddom'];
  if(rel===1||rel===8||up===11)return['pentaM','lyddom','bluesM'];
  return['pentaM','mixo','bluesM',rel===7?'hwK':'lyddomK']}

function scalesFor(ch,ctx,fr){const r0={L:ch.L,a:ch.a},r=()=>noteName(at(r0,'1'),fr),t=d=>noteName(at(r0,d),fr);
  const inChord=ch.pcs?new Set(ch.pcs):null;
  return pick(ch,ctx).map(id=>{const g=G[id],av=g[3].split(' ');let last=-1;
    const notes=g[2].split(' ').map(d=>{const n=at(r0,d);let s=n.semi;while(s<=last)s+=12;last=s;
      return{L:n.L,a:n.a,semi:s,pc:mod(pcOf(r0)+s,12),deg:d,avoid:av.includes(d)&&!(inChord&&inChord.has(mod(pcOf(r0)+s,12)))}});
    return{id,tag:g[0],titre:g[1](r,t),pourquoi:g[4],notes}})}

/* 3e et 7e (ou 6te) de l'accord : les notes où poser ses phrases */
function targets(ch,fr){const s=norm(ch.suf),k=kindOf(s),r={L:ch.L,a:ch.a},n=d=>noteName(at(r,d),fr);
  const third=k==='s'?['4','4te']:['m','mM','h','o'].includes(k)?['b3','3e']:['3','3e'];
  const sev=k==='o'?['bb7','7e']:k==='mM'||/^maj/.test(s)?['7','7e']:/^m?6/.test(s)?['6','6te']:'mhds'.includes(k)&&/7|9|11|13|ø/.test(s)?['b7','7e']:['5','5te'];
  return[third,sev].map(([d,l])=>n(d)+' (la '+l+')')}

/* ---------- style ---------- */
const css=`
.gam-panel{display:grid;gap:12px}.gam-panel h2{margin:0}
.gam-panel h2 span{color:var(--gold)}
.gam-tabs{display:flex;flex-wrap:wrap;gap:8px}
.gam-tabs button{font:inherit;text-align:left;color:var(--ink);background:#192136;border:1px solid var(--edge);border-radius:10px;padding:8px 14px;min-height:52px;cursor:pointer}
.gam-tabs button small{display:block;color:var(--dim);font-size:13px}
.gam-tabs button[aria-pressed="true"]{border-color:var(--gold);background:#1f2b45;box-shadow:inset 0 -3px 0 var(--gold)}
.gam-notes{display:flex;flex-wrap:wrap;gap:6px}
.gam-notes span{min-width:48px;text-align:center;border:1px solid var(--edge);border-radius:8px;padding:4px 8px;font-weight:700;font-size:18px;line-height:1.2}
.gam-notes small{display:block;font-weight:400;font-size:12px;color:var(--dim)}
.gam-notes .t{background:var(--gold);color:#0b1a33;border-color:var(--gold)}.gam-notes .t small{color:#24406f}
.gam-notes .v{border-style:dashed;color:var(--dim)}
.gam-kb{position:relative;display:flex;height:150px;user-select:none;touch-action:manipulation;border-top:4px solid var(--felt)}
.gam-w{flex:1;position:relative;background:linear-gradient(#f8fafd,#e2e8f1);border:1px solid #5f6b82;border-top:0;border-radius:0 0 4px 4px;cursor:pointer}
.gam-b{position:absolute;top:0;height:60%;background:linear-gradient(#232a3a,#03050a);border:1px solid #000;border-top:0;border-radius:0 0 3px 3px;z-index:2;cursor:pointer}
.gam-d{position:absolute;left:50%;transform:translateX(-50%);bottom:12px;width:min(28px,94%);aspect-ratio:1;border-radius:99px;background:#24406f;color:#fff;font-size:clamp(9px,2.4vw,11px);font-weight:700;display:grid;place-items:center;pointer-events:none;white-space:nowrap}
.gam-b .gam-d{bottom:8px;width:min(28px,118%);background:#3d66ad}
.gam-w .gam-d.t,.gam-b .gam-d.t{background:var(--gold);color:#0b1a33;box-shadow:0 0 0 2px #24406f}
.gam-w .gam-d.v,.gam-b .gam-d.v{background:none;border:2px dashed #7d8aa3;color:#5f6b82}.gam-b .gam-d.v{color:#c3cde0}
.gam-w.on,.gam-b.on{background:linear-gradient(#cfe0ff,var(--felt2))}
.gam-w.out,.gam-b.out{background:linear-gradient(#c9d0dc,#8b96aa)}
.gam-row{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
.gam-why{margin:0}.gam-dim{margin:0;color:var(--dim);font-size:15px}.gam-tip{margin:0;color:var(--gold);font-size:15px}
.gam-legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px;color:var(--dim)}
.gam-legend i{display:inline-block;width:12px;height:12px;border-radius:99px;margin-right:6px;vertical-align:-1px;background:var(--gold)}
.gam-legend i.s{background:#3d66ad}.gam-legend i.v{background:none;border:2px dashed #7d8aa3}
.gam-pick{display:flex;flex-wrap:wrap;gap:6px}
.gam-pick button{font:inherit;font-weight:600;font-size:15px;min-width:52px;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--edge);background:#1c2436;color:var(--ink);cursor:pointer}
.gam-pick button[aria-pressed="true"]{background:var(--gold);color:#0b1a33;border-color:var(--gold)}
.gam-steps{margin:0;padding-left:22px}.gam-steps li{margin:6px 0}
.gam-steps b{color:var(--gold)}
`;
let styled=false;function style(){if(styled)return;styled=true;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
const h=(tag,attrs,html)=>{const e=document.createElement(tag);for(const k in attrs||{}){if(k==='click')e.addEventListener('click',attrs[k]);else e.setAttribute(k,attrs[k])}if(html!=null)e.innerHTML=html;return e};

/* ---------- panneau ----------
   opts : {P, fr(), son(), bpm(), stopOther(), onChord(i), onPlay()} */
let active=null,listening=false;const down=new Set();
const LO=60,HI=84,BLACK=[1,3,6,8,10];
function panel(o){style();const P=o.P;
  if(!listening){listening=true;P.onNote((t,n)=>{if(t==='on')down.add(n);else down.delete(n);if(active){active._paint();if(t==='on'&&active.heard)active.heard()}})}
  let chords=[],i=0,tonic=null,sel={},scales=[],loop=null,demo=null,locked=false;
  const el=h('section',{class:'card gam-panel'});
  const title=h('h2'),tabs=h('div',{class:'gam-tabs',role:'group','aria-label':'Gammes possibles'}),notes=h('div',{class:'gam-notes'}),why=h('p',{class:'gam-why'}),target=h('p',{class:'gam-dim'}),kb=h('div',{class:'gam-kb'}),one=h('p',{class:'gam-tip'}),hidden=h('p',{class:'gam-dim'},'Les gammes sont cachées pendant l\'exercice de mémoire : elles montreraient les notes de l\'accord.');
  const body=h('div',{class:'gam-panel'});
  const bScale=h('button',{class:'btn',click:playScale},'▶ Écouter la gamme'),bLoop=h('button',{class:'btn big',style:'width:auto;padding:0 22px',click:()=>loop?stop():startLoop()});
  const row=h('div',{class:'gam-row'});row.append(bLoop,bScale);
  const loopHelp=h('p',{class:'gam-dim'});
  const legend=h('div',{class:'gam-legend'},'<span><i></i>Notes de l\'accord (pour se poser)</span><span><i class="s"></i>Autres notes de la gamme</span><span><i class="v"></i>À traverser sans s\'arrêter</span>');
  body.append(tabs,why,notes,kb,legend,target,row,loopHelp,one);el.append(title,hidden,body);
  {const whites=[];for(let m=LO;m<=HI;m++)if(!BLACK.includes(m%12))whites.push(m);const ww=100/whites.length;
   kb.innerHTML=whites.map(m=>'<div class="gam-w" data-m="'+m+'"></div>').join('');
   for(let m=LO;m<=HI;m++)if(BLACK.includes(m%12))kb.insertAdjacentHTML('beforeend','<div class="gam-b" data-m="'+m+'" style="left:'+((whites.indexOf(m-1)+1)*ww-ww*0.32)+'%;width:'+(ww*0.64)+'%"></div>');
   kb.onpointerdown=async e=>{const k=e.target.closest('[data-m]');if(!k)return;await P.ensureAudio();P.play([+k.dataset.m],{vel:88,dur:0.9,son:o.son()});flash(+k.dataset.m,300)}}
  const lit=new Set();
  function flash(m,ms){lit.add(m);keys();setTimeout(()=>{lit.delete(m);keys()},ms)}
  const cur=()=>chords[i],scale=()=>scales[Math.min(sel[i]||0,scales.length-1)];

  function paint(){const c=cur();if(!c)return;const fr=o.fr();
    hidden.hidden=!locked;body.hidden=locked;
    title.innerHTML='Gammes pour improviser'+(locked?'':' sur <span>'+esc(c.name)+'</span>');
    const next=chords.length>1?chords[(i+1)%chords.length]:null;
    scales=scalesFor(c,{rel:tonic?pcOf(c)-pcOf(tonic):null,next},fr);const s=scale();
    tabs.innerHTML='';scales.forEach((x,j)=>tabs.appendChild(h('button',{type:'button','aria-pressed':String(x===s),click:()=>{sel[i]=j;stopDemo();paint()}},'<small>'+x.tag+'</small>'+esc(x.titre))));
    why.textContent=s.pourquoi;const tones=new Set(c.pcs);
    notes.innerHTML=s.notes.map(n=>'<span class="'+(n.avoid?'v':tones.has(n.pc)?'t':'')+'">'+noteName(n,fr)+'<small>'+(n.deg==='bb7'?'°7':pretty(n.deg))+'</small></span>').join('');
    target.innerHTML='Posez la fin de vos phrases sur <b>'+targets(c,fr).join('</b> ou <b>')+'</b>.';
    one.innerHTML=oneScale(fr);one.hidden=!one.innerHTML;
    bLoop.textContent=loop?'■ Arrêter le fond':'🎹 Lancer un fond pour improviser';
    loopHelp.textContent=loop?'Improvisez à la main droite avec les notes affichées. En bleu : une note de la gamme. En gris : une note de passage, à résoudre sur une voisine.':chords.length>1?'Les accords tournent en boucle à la main gauche ; les gammes changent toutes seules avec eux.':'L\'accord tourne en boucle à la main gauche ; vous improvisez par-dessus.';
    kb.querySelectorAll('[data-m]').forEach(k=>{const n=s.notes.find(x=>x.pc===k.dataset.m%12);k.innerHTML=n?'<span class="gam-d'+(n.avoid?' v':tones.has(n.pc)?' t':'')+'">'+noteName(n,fr)+'</span>':''});
    keys()}
  function keys(){const s=scale();if(!s)return;const inS=new Set(s.notes.map(n=>n.pc).concat(cur().pcs)),on=new Set(lit);
    // les notes jouées hors du clavier affiché sont ramenées dans ses deux octaves
    down.forEach(n=>on.add(n>=LO&&n<=HI?n:LO+mod(n,12)+(n>HI?12:0)));
    kb.querySelectorAll('[data-m]').forEach(k=>{const m=+k.dataset.m,p=on.has(m);k.classList.toggle('on',p&&inS.has(m%12));k.classList.toggle('out',p&&!inS.has(m%12))})}

  /* une seule gamme pour débuter : la pentatonique de la tonalité, là où l'accord reste dans la tonalité */
  function oneScale(fr){if(!tonic||chords.length<2)return'';const T=pcOf(tonic);
    const home=chords.filter(c=>pcOf(c)===T).pop(),minor=!!home&&kindOf(home.suf)==='m';
    const key=(minor?[0,2,3,5,7,8,10,11]:[0,2,4,5,7,9,11]).map(x=>(x+T)%12);
    const ok=chords.filter(c=>c.pcs.every(p=>key.includes(p))),names=[...new Set(ok.map(c=>c.name))];if(!names.length)return'';
    const p='💡 Pour débuter, une seule gamme : la pentatonique '+(minor?'mineure':'majeure')+' de '+noteName(tonic,fr)+' ('+(minor?Pm:PM).split(' ').map(d=>noteName(at(tonic,d),fr)).join(' ')+'). ';
    return p+(ok.length===chords.length?'Elle marche sur toute cette progression.':'Elle marche sur '+names.map(esc).join(', ')+' ; sur les autres accords, suivez la gamme affichée.')}

  /* main gauche du fond : la voix de la leçon, ramenée sous le Mi du milieu pour laisser la place à l'improvisation */
  const backing=c=>[...new Set(c.voicing.map((m,j)=>{while(m>64)m-=12;return m}))].sort((a,b)=>a-b);
  let hits=[];
  function stopDemo(){if(demo){demo.forEach(clearTimeout);demo=null}hits.forEach(x=>x.stop&&x.stop());hits=[]}
  async function playScale(){stop();o.stopOther&&o.stopOther();await P.ensureAudio();const s=scale(),c=cur(),r=60+pcOf(c);
    let up=s.notes.map(n=>r+n.semi);if(up[0]>=72)up=up.map(m=>m-12);up.push(up[0]+12);while(up[up.length-1]>HI)up=up.map(m=>m-12);
    const seq=up.concat(up.slice(0,-1).reverse()),gap=60/o.bpm()/2;
    hits.push(P.play(backing(c),{vel:62,dur:gap*(seq.length+2),son:o.son()}));demo=[];
    seq.forEach((m,j)=>{hits.push(P.play([m],{vel:92,dur:gap*(j===seq.length-1?3:1.05),when:gap*(j+1),son:o.son()}));demo.push(setTimeout(()=>flash(Math.max(m,LO),gap*900),gap*(j+1)*1000))})}
  async function startLoop(){stopDemo();o.stopOther&&o.stopOther();const L={t:0,next:0,j:i};loop=L;paint();o.onPlay&&o.onPlay();await P.ensureAudio();if(loop!==L)return;
    L.next=P.ctx.currentTime+0.1;const tick=()=>{if(loop!==L)return;const now=P.ctx.currentTime;
      if(L.next<now)L.next=now+0.05;// onglet resté en arrière-plan
      if(L.next-now<0.2){const c=chords[L.j%chords.length],b=60/o.bpm(),w=L.next-now,v=backing(c),j=L.j%chords.length;
        hits=hits.slice(-4);hits.push(P.play(v,{vel:66,dur:b*2,when:w,son:o.son()}));hits.push(P.play(v.slice(1).length?v.slice(1):v,{vel:52,dur:b*1.9,when:w+b*2,son:o.son()}));
        setTimeout(()=>{if(loop!==L)return;select(j);o.onChord&&o.onChord(j)},w*1000);
        L.next+=b*4;L.j++}
      L.t=setTimeout(tick,60)};tick()}
  function stop(){const was=loop;if(loop){clearTimeout(loop.t);loop=null}stopDemo();if(was){paint();o.onPlay&&o.onPlay()}}
  function select(j){if(j===i||!chords[j])return;i=j;if(!loop)stopDemo();paint()}
  const api={el,stop,select,playing:()=>!!loop,_paint:keys,
    lock(v){if(v===locked)return;locked=v;if(v)stop();paint()},
    /* chords : [{L,a,suf,name,pcs,voicing}], tonic : {L,a} ou null */
    set(cs,t,j){if(loop&&cs.length!==chords.length)stop();chords=cs;tonic=t||null;sel={};i=j||0;stopDemo();paint()}};
  active=api;return api}

/* ---------- page « choisir un accord » ---------- */
const TYPES=[['Majeur','','0 7','4 7 12'],['maj7 / maj9','maj9','0 7','4 11 14'],['6/9','6/9','0 7','4 9 14'],['m7 / m9','m9','0 7','3 10 14'],['m6','m6','0 7','3 9 12'],['7','7','0 7','4 10 12'],['9 / 13','13','0 10','4 9 14'],['13sus','13sus','0 10','5 9 14'],['7(♭9)','7(b9)','0 10','4 7 13'],['13(♭9)','13(b9)','0 10','4 9 13'],['7(♯9)','7(#9)','0 10','4 7 15'],['7(♯5♯9)','7(#5#9)','0 10','4 8 15'],['ø (m7♭5)','ø7','0 10','3 6 12'],['°7','°7','0 6','3 9 12']];
const ROOTS=[[0,0],[1,-1],[1,0],[2,-1],[2,0],[3,0],[3,1],[4,0],[5,-1],[5,0],[6,-1],[6,0]];
/* accord reconnu sur le clavier -> type de la liste */
function typeOf(suf){const s=norm(suf),k=kindOf(s);const f=x=>TYPES.findIndex(t=>t[1]===x);
  if(k==='M')return/^maj/.test(s)?f('maj9'):/^6/.test(s)?f('6/9'):f('');if(k==='m'||k==='mM')return/6/.test(s)?f('m6'):f('m9');
  if(k==='h')return f('ø7');if(k==='o')return f('°7');if(k==='s')return f('13sus');
  if(/#5|b13/.test(s)||k==='aug')return f('7(#5#9)');if(/b9/.test(s))return/13/.test(s)?f('13(b9)'):f('7(b9)');if(/#9/.test(s))return f('7(#9)');return/9|13/.test(s)?f('13'):f('7')}
function page(el,o){style();const P=o.P;let ri=o.get('gamR',0),ti=o.get('gamT',3);
  const w=h('div',{class:'acc-wrap'});el.appendChild(w);
  const top=h('div',{class:'acc-top'});top.append(h('button',{class:'btn',click:o.back},'◀ Toutes les leçons'),h('h2',null,'Gammes pour improviser'),h('span'));w.appendChild(top);
  w.appendChild(h('section',{class:'card'},'<h2>Comment improviser sur un accord</h2><ol class="gam-steps"><li><b>Commencez avec cinq notes.</b> Prenez la gamme « Facile » et chantez une phrase courte avant de la jouer.</li><li><b>Posez-vous sur l\'accord.</b> Finissez vos phrases sur une note claire du clavier, surtout la 3e ou la 7e.</li><li><b>Laissez respirer.</b> Jouez deux mesures, taisez-vous deux mesures : une idée, puis une réponse.</li><li><b>Ajoutez la couleur.</b> Quand c\'est facile, passez à la gamme « Complète », puis à la gamme « Couleur ».</li></ol>'));
  const ch=h('section',{class:'card'});const roots=h('div',{class:'gam-pick',role:'group','aria-label':'Fondamentale'}),types=h('div',{class:'gam-pick',role:'group','aria-label':'Type d\'accord',style:'margin-top:10px'});
  ch.append(h('h2',null,'Quel accord ?'),h('p',{class:'gam-dim',style:'margin-bottom:10px'},'Jouez un accord sur votre clavier, il est reconnu tout seul. Ou choisissez-le ici.'),roots,types);
  const tl=h('label',{for:'gamBpm',class:'gam-dim',style:'display:block;margin-top:12px'}),tr=h('input',{type:'range',id:'gamBpm',min:'40',max:'130',value:String(o.bpm())});
  const showBpm=()=>{tl.textContent='Tempo du fond : '+o.bpm();tr.style.setProperty('--p',(o.bpm()-40)/90*100+'%')};tr.addEventListener('input',()=>{o.setBpm(+tr.value);showBpm()});showBpm();ch.append(tl,tr);w.appendChild(ch);
  const pn=panel(o);w.appendChild(pn.el);
  function paint(){const fr=o.fr(),[L,a]=ROOTS[ri],T=TYPES[ti];
    roots.innerHTML='';ROOTS.forEach(([l,x],j)=>roots.appendChild(h('button',{type:'button','aria-pressed':String(j===ri),click:()=>choose(j,ti)},noteName({L:l,a:x},fr))));
    types.innerHTML='';TYPES.forEach((t,j)=>types.appendChild(h('button',{type:'button','aria-pressed':String(j===ti),click:()=>choose(ri,j)},t[0])));
    const r=36+pcOf({L,a}),v=T[2].split(' ').map(x=>r+ +x).concat(T[3].split(' ').map(x=>r+12+ +x));
    pn.set([{L,a,suf:T[1],name:noteName({L,a},fr)+pretty(T[1]),pcs:[...new Set(v.map(m=>m%12))],voicing:v}])}
  function choose(r,t){if(r===ri&&t===ti)return;ri=r;ti=t;o.set('gamR',r);o.set('gamT',t);paint()}
  paint();
  /* trois notes ou plus tenues ensemble, hors du fond : c'est un accord à montrer (on n'écoute que les touches
     enfoncées : en relâchant l'accord note par note, il ne doit pas changer de nom) */
  pn.heard=()=>{if(pn.playing()||down.size<3||!P.grilles||!P.grilles.identify)return;const c=P.grilles.identify([...down]);if(!c||c.single||c.suf==='5')return;
    choose(c.root,typeOf(c.suf))};
  return pn}

window.PDSGammes={scalesFor,kindOf,panel,page,noteName,TYPES,ROOTS,typeOf};
})();
