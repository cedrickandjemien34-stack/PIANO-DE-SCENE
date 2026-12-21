/* Piano de scène · module « Oreille » : entraînement de l'oreille (intervalles, accords jusqu'aux 13e,
   renversements, accords et notes dans une tonalité, progressions 2-5-1 et gospel, trouver la tonalité).
   Ne touche qu'à ce fichier. Utilise le pont window.PDS fourni par index.html. */
(function(){
'use strict';
const NS='pds.oreille.';
const store={get(k,d){try{const v=localStorage.getItem(NS+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v))}catch(e){}}};

/* ---------------- réglages ---------------- */
const O=Object.assign({nota:'fr',son:'piano',key:'random',speed:'mid',dir:'mix',midi:true,all:false},store.get('opts',{}));
function saveOpts(){store.set('opts',O)}

/* ---------------- noms des notes ---------------- */
const LET_FR=['Do','Ré','Mi','Fa','Sol','La','Si'],LET_EN=['C','D','E','F','G','A','B'],LET_PC=[0,2,4,5,7,9,11];
// tonalité -> [lettre, altération]
const KEYSPELL={0:[0,0],1:[1,-1],2:[1,0],3:[2,-1],4:[2,0],5:[3,0],6:[3,1],7:[4,0],8:[5,-1],9:[5,0],10:[6,-1],11:[6,0]};
function acc(a){return a===0?'':a===1?'♯':a===-1?'♭':a===2?'𝄪':a===-2?'♭♭':''}
function letName(l,a){return (O.nota==='fr'?LET_FR:LET_EN)[l]+acc(a)}
function keyName(pc){const[l,a]=KEYSPELL[((pc%12)+12)%12];return letName(l,a)}
// degré écrit ("1","♭7","♯4"...) -> [index de degré 0..6, demi-tons]
const DEG_ST=[0,2,4,5,7,9,11];
function parseDeg(d){let a=0;d=String(d);while(d[0]==='♭'||d[0]==='b'){a--;d=d.slice(1)}while(d[0]==='♯'||d[0]==='#'){a++;d=d.slice(1)}const n=+d-1;return[n,DEG_ST[n]+a]}
function spellDeg(tonic,deg){const[tl,ta]=KEYSPELL[tonic];const[n,st]=parseDeg(deg);const l=(tl+n)%7;const pc=(tonic+st)%12;let a=((pc-LET_PC[l])%12+12)%12;if(a>6)a-=12;return letName(l,a)}
function degSt(deg){return parseDeg(deg)[1]}

/* ---------------- accords ---------------- */
// v : disposition (demi-tons au-dessus de la basse), main gauche puis main droite. pcs : notes réelles.
const T={
 maj:{n:'Majeur',s:'',v:[0,12,16,19,24]},
 min:{n:'Mineur',s:'m',v:[0,12,15,19,24]},
 dim:{n:'Diminué',s:'°',v:[0,12,15,18,24]},
 aug:{n:'Augmenté',s:'+',v:[0,12,16,20,24]},
 sus4:{n:'Sus 4',s:'sus4',v:[0,12,17,19,24]},
 sus2:{n:'Sus 2',s:'sus2',v:[0,12,14,19,24]},
 maj7:{n:'Majeur 7 (7M)',s:'7M',v:[0,12,16,19,23]},
 dom7:{n:'Septième (dominante)',s:'7',v:[0,12,16,19,22]},
 m7:{n:'Mineur 7',s:'m7',v:[0,12,15,19,22]},
 m7b5:{n:'Demi-diminué (m7♭5)',s:'m7♭5',v:[0,12,15,18,22]},
 dim7:{n:'Diminué 7',s:'°7',v:[0,12,15,18,21]},
 sus7:{n:'7 sus4',s:'7sus4',v:[0,12,17,19,22]},
 add9:{n:'Add 9',s:'add9',v:[0,12,16,19,26]},
 six:{n:'Sixte (6)',s:'6',v:[0,12,16,19,21]},
 m6:{n:'Mineur 6',s:'m6',v:[0,12,15,19,21]},
 maj9:{n:'7M avec 9e',s:'7M(9)',v:[0,12,16,19,23,26]},
 dom9:{n:'Neuvième (9)',s:'9',v:[0,10,16,19,26]},
 m9:{n:'Mineur 9',s:'m9',v:[0,10,15,19,26]},
 six9:{n:'6/9',s:'6/9',v:[0,7,16,21,26]},
 sus9:{n:'9 sus4 (accord de 11e)',s:'9sus4',v:[0,12,22,26,29]},
 m11:{n:'Mineur 11',s:'m11',v:[0,10,15,17,22,26]},
 dom13:{n:'Treizième (13)',s:'13',v:[0,10,16,21,26]},
 sus13:{n:'13 sus4',s:'13sus4',v:[0,10,17,21,26]},
 maj7s11:{n:'7M ♯11 (lydien)',s:'7M(♯11)',v:[0,12,16,23,26,30]},
 mmaj7:{n:'Mineur 7M',s:'m(7M)',v:[0,12,15,19,23]},
 d7s9:{n:'7 ♯9 (gospel, blues)',s:'7(♯9)',v:[0,10,16,22,27]},
 d7b9:{n:'7 ♭9',s:'7(♭9)',v:[0,10,16,19,25]},
 d13b9:{n:'13 ♭9',s:'13(♭9)',v:[0,10,16,21,25]},
 alt:{n:'7 altéré (♯5 ♯9)',s:'7(♯5♯9)',v:[0,10,16,20,27]},
 m9maj:{n:'Mineur 9 sur 7M',s:'m(7M9)',v:[0,11,15,19,26]},
 maj13:{n:'7M avec 13e',s:'7M(13)',v:[0,11,16,21,26]},
 m11b5:{n:'Demi-diminué avec 11e',s:'m7♭5(11)',v:[0,10,15,17,18]},
};
for(const k in T)T[k].pcs=[...new Set(T[k].v.map(x=>x%12))];
function chordName(rootName,t){return rootName+T[t].s}
function degLabel(d,t){const s=T[t].s;return /^[0-9]/.test(s)?d+'('+s.replace(/[()]/g,'')+')':d+s}

/* ---------------- moteur de son ---------------- */
let P=null; // le pont PDS
const live=[];
function stopAll(){live.splice(0).forEach(h=>{try{h&&h.stop&&h.stop()}catch(e){}});try{P&&P.stopAll&&P.stopAll()}catch(e){}}
function hum(v){return Math.max(30,Math.min(120,Math.round(v+(Math.random()*10-5))))}
function play(notes,when,dur,vel){notes=[].concat(notes).filter(n=>n>=21&&n<=108);if(!P||!notes.length)return;
  const son=O.son;
  // léger roulé pour sonner comme un vrai pianiste
  notes.slice().sort((a,b)=>a-b).forEach((n,i)=>{const h=P.play([n],{vel:hum(vel||78),dur:dur,when:Math.max(0,when+i*0.012),son});live.push(h)})}
const SPD={slow:1.35,mid:1,fast:0.72};
function sp(){return SPD[O.speed]||1}

/* voix conduite pour les progressions : main gauche = basse, main droite = accord sans fondamentale, au plus près de l'accord précédent */
function upperPcs(t,root){const ty=T[t];let ps=ty.v.filter(x=>x>=12||(x>0&&x<12&&x!==7)).map(x=>(root+x)%12);
  ps=[...new Set(ps)];if(ps.length>=4)ps=ps.filter(p=>p!==root%12||ps.length<4);return ps.length>=3?ps:[...new Set(ty.v.map(x=>(root+x)%12))]}
function candidates(pcs){const out=[];const s=pcs.slice().sort((a,b)=>a-b);
  for(let r=0;r<s.length;r++){const rot=s.slice(r).concat(s.slice(0,r));let cur=rot[0]+48;const v=[cur];for(let i=1;i<rot.length;i++){let n=rot[i]+48;while(n<=cur)n+=12;v.push(n);cur=n}
    for(let sh=-12;sh<=24;sh+=12){const w=v.map(x=>x+sh);if(w[0]>=52&&w[w.length-1]<=81)out.push(w)}}return out}
function closest(pcs,prev){const c=candidates(pcs);if(!c.length)return pcs.map(p=>60+p);if(!prev){const target=64;return c.sort((a,b)=>Math.abs(a[0]-target)-Math.abs(b[0]-target))[0]}
  const ctr=prev.reduce((a,b)=>a+b,0)/prev.length;
  return c.sort((a,b)=>{const ca=a.reduce((x,y)=>x+y,0)/a.length,cb=b.reduce((x,y)=>x+y,0)/b.length;return Math.abs(ca-ctr)-Math.abs(cb-ctr)})[0]}
function bassNote(pc){let n=36+((pc-4+12)%12)+4;if(n>47)n-=12;return n} // basse entre Mi1 et Ré#2
function voiceProg(tonic,chords){let prev=null;return chords.map(c=>{const root=(tonic+degSt(c[0]))%12;const bpc=c[2]?(tonic+degSt(c[2]))%12:root;
  const rh=closest(upperPcs(c[1],root),prev);prev=rh;const b=bassNote(bpc);return[b,b+12].concat(rh)})}
function playSeq(voicings,start,dur){voicings.forEach((v,i)=>play(v,start+i*dur,dur*1.05,72));return start+voicings.length*dur}
function cadence(tonic,start){const d=0.85*sp();return playSeq(voiceProg(tonic,[['1','maj'],['4','maj'],['5','dom7'],['1','maj']]),start,d)+0.35}

/* ---------------- les exercices ---------------- */
const NOTE7={'1':0,'2':2,'3':4,'4':5,'5':7,'6':9,'7':11,'♭2':1,'♭3':3,'♯4':6,'♭6':8,'♭7':10};
const INT=[['2m','Seconde mineure',1],['2M','Seconde majeure',2],['3m','Tierce mineure',3],['3M','Tierce majeure',4],['4J','Quarte juste',5],['TT','Triton',6],['5J','Quinte juste',7],['6m','Sixte mineure',8],['6M','Sixte majeure',9],['7m','Septième mineure',10],['7M','Septième majeure',11],['8','Octave',12],['9m','Neuvième mineure',13],['9M','Neuvième majeure',14]];
const INTMAP=Object.fromEntries(INT.map(x=>[x[0],x]));
function rnd(n){return Math.floor(Math.random()*n)}
function pick(a){return a[rnd(a.length)]}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function tonicOf(){return O.key==='random'?rnd(12):+O.key}
function pcsOf(notes){return[...new Set(notes.map(n=>((n%12)+12)%12))]}

const PROG=[ // [degré, type, basse]
 {t:'Les bases',items:[
  {id:'p1451',n:'1 – 4 – 5 – 1',c:[['1','maj'],['4','maj'],['5','maj'],['1','maj']]},
  {id:'p1564',n:'1 – 5 – 6m – 4',c:[['1','maj'],['5','maj'],['6','min'],['4','maj']]},
  {id:'p1645',n:'1 – 6m – 4 – 5',c:[['1','maj'],['6','min'],['4','maj'],['5','maj']]},
  {id:'p6415',n:'6m – 4 – 1 – 5',c:[['6','min'],['4','maj'],['1','maj'],['5','maj']]},
  {id:'p1415',n:'1 – 4 – 1 – 5',c:[['1','maj'],['4','maj'],['1','maj'],['5','maj']]},
  {id:'p4561',n:'4 – 5 – 6m – 1',c:[['4','maj'],['5','maj'],['6','min'],['1','maj']]}]},
 {t:'Le 2-5-1 de base (7e)',items:[
  {id:'p251',n:'2m7 – 5(7) – 1(7M)',c:[['2','m7'],['5','dom7'],['1','maj7']]},
  {id:'p1625',n:'1(7M) – 6m7 – 2m7 – 5(7)',c:[['1','maj7'],['6','m7'],['2','m7'],['5','dom7']]},
  {id:'p36251',n:'3m7 – 6m7 – 2m7 – 5(7) – 1(7M)',c:[['3','m7'],['6','m7'],['2','m7'],['5','dom7'],['1','maj7']]},
  {id:'p4536',n:'4(7M) – 5(7) – 3m7 – 6m7',c:[['4','maj7'],['5','dom7'],['3','m7'],['6','m7']]},
  {id:'p2511',n:'2m7 – 5(7) – 1(7M) – 1(6)',c:[['2','m7'],['5','dom7'],['1','maj7'],['1','six']]},
  {id:'p1425',n:'1(7M) – 4(7M) – 2m7 – 5(7)',c:[['1','maj7'],['4','maj7'],['2','m7'],['5','dom7']]}]},
 {t:'Le 2-5-1 enrichi (9e, 13e)',items:[
  {id:'p251a',n:'2m9 – 5(13) – 1(7M9)',c:[['2','m9'],['5','dom13'],['1','maj9']]},
  {id:'p251b',n:'2m7 – 5(7♭9) – 1(7M)',c:[['2','m7'],['5','d7b9'],['1','maj7']]},
  {id:'p251c',n:'2m9 – 5(9sus4) – 5(13) – 1(6/9)',c:[['2','m9'],['5','sus9'],['5','dom13'],['1','six9']]},
  {id:'p251d',n:'2m7 – ♭2(7) – 1(7M)  (substitution tritonique)',c:[['2','m7'],['♭2','dom9'],['1','maj7']]},
  {id:'p251e',n:'2m11 – 5(13sus4) – 1(7M9)',c:[['2','m11'],['5','sus13'],['1','maj9']]},
  {id:'p251f',n:'6m9 – 2m9 – 5(13) – 1(6/9)',c:[['6','m9'],['2','m9'],['5','dom13'],['1','six9']]}]},
 {t:'Le 2-5-1 gospel',items:[
  {id:'pg1',n:'2m11 – 5(13♭9) – 1(6/9)',c:[['2','m11'],['5','d13b9'],['1','six9']]},
  {id:'pg2',n:'2m9 – 5(7♯5♯9) – 1(7M9)',c:[['2','m9'],['5','alt'],['1','maj9']]},
  {id:'pg3',n:'3(7♯9) – 6m9 – 2m9 – 5(13) – 1',c:[['3','d7s9'],['6','m9'],['2','m9'],['5','dom13'],['1','six9']]},
  {id:'pg4',n:'2m9 – 5(9sus4) – 5(13♭9) – 1(7M9)',c:[['2','m9'],['5','sus9'],['5','d13b9'],['1','maj9']]},
  {id:'pg5',n:'6(7♯9) – 2m11 – 5(13♭9) – 1(6/9)',c:[['6','d7s9'],['2','m11'],['5','d13b9'],['1','six9']]},
  {id:'pg6',n:'2m9 – ♭2(13) – 1(6/9)',c:[['2','m9'],['♭2','dom13'],['1','six9']]}]},
 {t:'Les accords de passage',items:[
  {id:'pp1',n:'1 – ♯1°7 – 2m7 – 5(7)',c:[['1','maj7'],['♯1','dim7'],['2','m7'],['5','dom7']]},
  {id:'pp2',n:'4 – ♯4°7 – 1/5 – 5(7) – 1',c:[['4','maj7'],['♯4','dim7'],['1','maj','5'],['5','dom7'],['1','maj']]},
  {id:'pp3',n:'1 – 1/3 – 4 – ♯4°7 – 1/5',c:[['1','maj'],['1','maj','3'],['4','maj'],['♯4','dim7'],['1','maj','5']]},
  {id:'pp4',n:'1 – 1(7) – 4 – 4m6 – 1  (plagale mineure)',c:[['1','maj'],['1','dom7'],['4','maj'],['4','m6'],['1','maj']]},
  {id:'pp5',n:'7m7♭5 – 3(7) – 6m7  (le 7-3-6)',c:[['7','m7b5'],['3','dom7'],['6','m7']]},
  {id:'pp6',n:'4m7 – ♭7(9) – 1(7M)  (la porte de derrière)',c:[['4','m7'],['♭7','dom9'],['1','maj7']]}]},
 {t:'Gospel avancé (renversements et couleurs)',items:[
  {id:'pa1',n:'1 – 5/7 – 6m – 1/5 – 4 – 1/3 – 2m7 – 5',c:[['1','maj'],['5','maj','7'],['6','min'],['1','maj','5'],['4','maj'],['1','maj','3'],['2','m7'],['5','dom7']]},
  {id:'pa2',n:'1/3 – 4(7M9) – ♯4°7 – 1/5 – 6m9 – 2m11 – 5(13♭9) – 1',c:[['1','maj9','3'],['4','maj9'],['♯4','dim7'],['1','six9','5'],['6','m9'],['2','m11'],['5','d13b9'],['1','six9']]},
  {id:'pa3',n:'7m7♭5 – 3(7♯9) – 6m9 – 2m9 – 5(13) – 1(6/9)',c:[['7','m7b5'],['3','d7s9'],['6','m9'],['2','m9'],['5','dom13'],['1','six9']]},
  {id:'pa4',n:'♭6(7M) – ♭7(9sus4) – 1(6/9)  (fin gospel)',c:[['♭6','maj7'],['♭7','sus9'],['1','six9']]},
  {id:'pa5',n:'4(7M9) – 3m7 – 2m9 – 1/3 – 4 – 5(9sus4) – 1',c:[['4','maj9'],['3','m7'],['2','m9'],['1','maj7','3'],['4','maj9'],['5','sus9'],['1','six9']]},
  {id:'pa6',n:'1 – 1(7)/3 – 4 – ♯4°7 – 5(13) – 3(7♯9) – 6m9',c:[['1','six9'],['1','dom7','3'],['4','maj9'],['♯4','dim7'],['5','dom13'],['3','d7s9'],['6','m9']]}]},
 {t:'Fins de chants gospel',items:[
  {id:'pf1',n:'4(7M) – 4m6 – 1(6/9)  (le « Amen »)',c:[['4','maj7'],['4','m6'],['1','six9']]},
  {id:'pf2',n:'♭6(7M) – ♭7(add9) – 1(6/9)  (la montée finale)',c:[['♭6','maj7'],['♭7','add9'],['1','six9']]},
  {id:'pf3',n:'♭3(7M) – ♭6(7M) – ♭2(7M) – 1(6/9)  (fin chromatique)',c:[['♭3','maj7'],['♭6','maj7'],['♭2','maj7'],['1','six9']]},
  {id:'pf4',n:'1 – 1(7)/♭7 – 4/6 – 4m/♭6 – 1/5 – 5(13) – 1  (basse qui descend)',c:[['1','maj'],['1','dom7','♭7'],['4','maj','6'],['4','min','♭6'],['1','maj','5'],['5','dom13'],['1','six9']]},
  {id:'pf5',n:'6m9 – ♭6(9) – 5(13sus4) – 1(6/9)',c:[['6','m9'],['♭6','dom9'],['5','sus13'],['1','six9']]},
  {id:'pf6',n:'2m9 – 5(9sus4) – 5(13♭9) – 1(7M9) – ♭7(9) – 1',c:[['2','m9'],['5','sus9'],['5','d13b9'],['1','maj9'],['♭7','dom9'],['1','six9']]}]}
];
const PROGMAP={};PROG.forEach(L=>L.items.forEach(it=>PROGMAP[it.id]=it));

const KCH=[ // accords dans la tonalité
 {t:'1, 4 et 5',items:[['1','maj'],['4','maj'],['5','maj']]},
 {t:'+ 2m et 6m',items:[['1','maj'],['2','min'],['4','maj'],['5','maj'],['6','min']]},
 {t:'Les 7 accords de la gamme',items:[['1','maj'],['2','min'],['3','min'],['4','maj'],['5','maj'],['6','min'],['7','dim']]},
 {t:'Avec les 7e',items:[['1','maj7'],['2','m7'],['3','m7'],['4','maj7'],['5','dom7'],['6','m7'],['7','m7b5']]},
 {t:'Accords empruntés et dominantes secondaires',items:[['1','maj'],['2','min'],['4','maj'],['5','maj'],['6','min'],['1','dom7'],['2','dom7'],['3','dom7'],['6','dom7'],['♭7','maj'],['4','min'],['♭6','maj']]},
 {t:'Couleurs gospel',items:[['1','six9'],['2','m9'],['3','m7'],['4','maj9'],['5','dom13'],['6','m9'],['3','d7s9'],['5','sus9'],['♭7','dom9'],['4','m6'],['♯4','dim7'],['6','d7s9']]}
];
function kchLabel(c,tonic){const ty=T[c[1]];const dl=degLabel(c[0],c[1]);return{big:dl,small:tonic==null?'':spellDeg(tonic,c[0])+ty.s}}

const TON=[ // trouver la tonalité : progressions jouées sans annonce
 {t:'Cadences simples',pool:['p1451','p1415']},
 {t:'Progressions de chants',pool:['p1564','p1645','p6415','p4561','p4536','p1625']},
 {t:'Progressions gospel',pool:['p251a','p251c','pg3','pp2','pa1','pa4','pp4','pg5']}
];

/* Chaque exercice : niveaux, et make(level) -> question {tonic?, opts:[{id,big,small,pcs?,bass?}], answer:id, play(t0), show:notes[], ctx:bool} */
/* modulations : un chant finit dans une tonalité, la transition mène à une autre */
const MODUL=['','+1 · un demi-ton','+2 · un ton','+3 · une tierce mineure','+4 · une tierce majeure','+5 · une quarte','+6 · un triton','+7 · une quinte','+8 · une sixte mineure','+9 · une sixte majeure','+10 · une septième mineure','+11 · une septième majeure'];
const MODUL_EX=['','Do → Do♯ (Ré♭)','Do → Ré','Do → Mi♭','Do → Mi','Do → Fa','Do → Fa♯','Do → Sol','Do → La♭','Do → La','Do → Si♭','Do → Si'];
const MODS=[
 {id:'int',titre:'Intervalles',desc:'La distance entre deux notes. La base pour retrouver une mélodie.',
  levels:[{t:'Tierce, quinte, octave',i:['3M','5J','8']},{t:'+ seconde et quarte',i:['2M','3M','4J','5J','8']},{t:'+ tierce mineure et sixte',i:['2M','3m','3M','4J','5J','6M','8']},{t:'Tous dans l’octave',i:['2m','2M','3m','3M','4J','TT','5J','6m','6M','7m','7M','8']},{t:'Jusqu’à la 9e',i:INT.map(x=>x[0])}],
  make(L){const ids=this.levels[L].i;const id=pick(ids);const semi=INTMAP[id][2];let dir=O.dir==='mix'?pick(['up','down','harm']):O.dir;
   const lo=55+rnd(10);const a=dir==='down'?lo+semi:lo,b=dir==='down'?lo:lo+semi;const notes=[a,b];
   return{answer:id,opts:ids.map(x=>({id:x,big:x,small:INTMAP[x][1],pcs:pcsOf([lo,lo+INTMAP[x][2]]),semi:INTMAP[x][2]})),show:[lo,lo+semi],
     info:dir==='up'?'Montant':dir==='down'?'Descendant':'Ensemble',
     play(t){const d=0.9*sp();if(dir==='harm'){play(notes,t,1.8*sp(),80);return t+1.9*sp()}play([a],t,d*1.1,82);play([b],t+d,d*1.4,82);return t+d*2.4},
     hear(o){const d=0.9*sp();const t=0;if(dir==='harm'){play([lo,lo+o.semi],t,1.6,80);return}const x=dir==='down'?lo+o.semi:lo,y=dir==='down'?lo:lo+o.semi;play([x],t,d,82);play([y],t+d,d*1.3,82)},
     midiMatch(notes){if(notes.length<2)return null;const s=notes.slice().sort((p,q)=>p-q);const d=s[s.length-1]-s[0];return ids.find(x=>INTMAP[x][2]===d)||ids.find(x=>INTMAP[x][2]%12===d%12&&d>0)||'?'}}}},
 {id:'acc',titre:'Couleurs d’accords',desc:'Majeur, mineur, 7e, 9e, 11e, 13e, couleurs gospel : reconnaître l’accord à l’oreille.',
  levels:[{t:'Majeur ou mineur',i:['maj','min']},{t:'Les triades',i:['maj','min','dim','aug','sus4','sus2']},{t:'Les accords de 7e',i:['maj7','dom7','m7','m7b5','dim7']},{t:'6e et 9e',i:['add9','six','maj9','dom9','m9','six9']},{t:'11e et 13e',i:['sus9','m11','dom13','sus13','maj7s11','maj13']},{t:'Couleurs gospel',i:['d7s9','d7b9','d13b9','alt','mmaj7','dim7','dom13','sus9']},{t:'Tout mélangé',i:['maj7','dom7','m7','m7b5','dim7','maj9','dom9','m9','six9','sus9','m11','dom13','maj7s11','d7s9','d7b9','d13b9','alt','mmaj7'],mix:6}],
  make(L){const lv=this.levels[L];const id=pick(lv.i);const root=rnd(12);const b=bassNote(root);const notes=T[id].v.map(x=>b+x);
   let ids=lv.i;if(lv.mix)ids=shuffle([id].concat(shuffle(lv.i.filter(x=>x!==id)).slice(0,lv.mix-1)));
   const rn=keyName(root);
   return{answer:id,opts:ids.map(x=>({id:x,big:T[x].s||'Majeur',small:T[x].n,pcs:T[x].pcs.map(p=>(p+root)%12),notes:T[x].v.map(v=>b+v),name:chordName(rn,x)})),show:notes,info:'Fondamentale : '+rn,
     play(t){play(notes,t,2.4*sp(),76);return t+2.5*sp()},hear(o){play(o.notes,0,2,76)},midiMatch:matchPcs}}},
 {id:'ren',titre:'Renversements',desc:'Quelle note est à la basse ? État fondamental, 1er, 2e ou 3e renversement.',
  levels:[{t:'Accord majeur',ty:['maj']},{t:'Majeur et mineur',ty:['maj','min']},{t:'Accords de 7e',ty:['maj7','dom7','m7']},{t:'Tout mélangé, sans basse doublée',ty:['maj','min','maj7','dom7','m7','m7b5'],bare:1}],
  make(L){const lv=this.levels[L];const ty=pick(lv.ty);const root=rnd(12);const tones=T[ty].pcs.slice(0,4).sort((a,b)=>a-b);
   const n=tones.length;const inv=rnd(n);const names=['État fondamental','1er renversement','2e renversement','3e renversement'],what=['basse = fondamentale','basse = tierce','basse = quinte','basse = septième'];
   const build=k=>{const rot=tones.slice(k).concat(tones.slice(0,k)).map(p=>(p+root)%12);const bass=bassNote(rot[0])+(lv.bare?12:0);let cur=bass+(lv.bare?0:12);const v=lv.bare?[bass]:[bass,bass+12];
     rot.forEach((p,i)=>{if(lv.bare&&i===0)return;let x=p+Math.floor(cur/12)*12;while(x<=cur)x+=12;if(i===0&&!lv.bare)x=bass+12;else v.push(x);cur=x});if(!lv.bare)v.push(bass+12);return[...new Set(v)].sort((a,b)=>a-b)};
   const notes=build(inv);const rn=keyName(root);
   return{answer:'i'+inv,opts:Array.from({length:n},(_,k)=>({id:'i'+k,big:names[k],small:what[k],bassPc:(tones[k]+root)%12,notes:build(k)})),show:notes,info:'Accord : '+chordName(rn,ty),
     play(t){play(notes,t,2.2*sp(),76);return t+2.3*sp()},hear(o){play(o.notes,0,2,76)},
     midiMatch(ns,opts){const lo=Math.min(...ns)%12;const o=opts.find(x=>x.bassPc===lo);return o?o.id:'?'}}}},
 {id:'kch',titre:'Accords dans une tonalité',desc:'Après la cadence, quel degré entends-tu ? 1, 4, 5, 6m… Pour jouer les chants d’oreille.',
  levels:KCH.map(k=>({t:k.t})),
  make(L){const items=KCH[L].items;const tonic=tonicOf();const c=pick(items);const idx=items.indexOf(c);
   const vo=k=>{const root=(tonic+degSt(items[k][0]))%12;const b=bassNote(root);return T[items[k][1]].v.map(x=>b+x)};
   const notes=vo(idx);
   return{tonic,answer:'k'+idx,ctx:true,opts:items.map((x,k)=>{const lb=kchLabel(x,tonic);return{id:'k'+k,big:lb.big,small:lb.small,pcs:T[x[1]].pcs.map(p=>(p+tonic+degSt(x[0]))%12),notes:vo(k)}}),show:notes,info:'Tonalité : '+keyName(tonic)+' majeur',
     play(t,noCtx){if(!noCtx)t=cadence(tonic,t);play(notes,t,2.2*sp(),76);return t+2.3*sp()},hear(o){play(o.notes,0,2,76)},midiMatch:matchPcs}}},
 {id:'deg',titre:'Notes dans une tonalité',desc:'Après la cadence, quelle note de la gamme ? Le secret pour retrouver une mélodie.',
  levels:[{t:'1, 3 et 5',i:['1','3','5']},{t:'Do ré mi fa sol (1 à 5)',i:['1','2','3','4','5']},{t:'Toute la gamme',i:['1','2','3','4','5','6','7']},{t:'Toute la gamme, sur 2 octaves',i:['1','2','3','4','5','6','7'],wide:1},{t:'Avec les notes « blue » (♭3, ♭7…)',i:['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7']}],
  make(L){const lv=this.levels[L];const tonic=tonicOf();const d=pick(lv.i);const base=60+((tonic+6)%12)-6;let n=base+NOTE7[d];if(lv.wide)n+=pick([-12,0,0,12]);
   return{tonic,answer:d,ctx:true,opts:lv.i.map(x=>({id:x,big:x,small:spellDeg(tonic,x),pcs:[(tonic+NOTE7[x])%12],notes:[base+NOTE7[x]]})),show:[n],info:'Tonalité : '+keyName(tonic)+' majeur',
     play(t,noCtx){if(!noCtx)t=cadence(tonic,t);play([n],t,1.6*sp(),84);return t+1.7*sp()},hear(o){play(o.notes,0,1.4,84)},
     midiMatch(ns,opts){if(ns.length!==1)return null;const o=opts.find(x=>x.pcs[0]===ns[0]%12);return o?o.id:'?'}}}},
 {id:'prog',titre:'Progressions : 2-5-1 et gospel',desc:'Du 1-4-5 au 2-5-1 gospel avec 9e, 11e, 13e, accords de passage et renversements.',
  levels:PROG.map(L=>({t:L.t})),
  make(L){const items=PROG[L].items;const tonic=tonicOf();const it=pick(items);const ids=shuffle([it].concat(shuffle(items.filter(x=>x!==it)).slice(0,3)));
   const vo=voiceProg(tonic,it.c);const dur=1.5*sp();
   return{tonic,answer:it.id,prog:true,opts:ids.map(x=>({id:x.id,big:x.n,small:x.c.map(c=>spellDeg(tonic,c[0])+T[c[1]].s+(c[2]?'/'+spellDeg(tonic,c[2]):'')).join(' – '),it:x})),
     show:vo[vo.length-1],info:'Tonalité : '+keyName(tonic)+' majeur',
     play(t){return playSeq(vo,t,dur)+0.5},hear(o){playSeq(voiceProg(tonic,o.it.c),0,dur)},chart:it,voicings:vo}}},
 {id:'mod',titre:'Modulations entre deux chants',desc:'Un chant se termine, une transition gospel mène au suivant : de combien la tonalité est-elle montée ?',
  levels:[{t:'Demi-ton, ton ou quarte',i:[1,2,5]},{t:'Jusqu’à la quarte',i:[1,2,3,4,5]},{t:'Toutes les distances',i:[1,2,3,4,5,6,7,8,9,10,11]}],
  make(L){const ids=this.levels[L].i;const d=pick(ids);const a=tonicOf();const b=(a+d)%12;const dur=1.1*sp();
   const v1=voiceProg(a,[['1','maj'],['4','maj'],['5','dom7'],['1','six9']]);
   const v2=voiceProg(b,pick([[['2','m9'],['5','dom13'],['1','six9']],[['5','sus9'],['5','d13b9'],['1','six9']],[['♭6','maj7'],['♭7','add9'],['1','six9']]]));
   return{tonic:a,answer:'m'+d,opts:ids.map(x=>({id:'m'+x,big:MODUL[x],small:MODUL_EX[x],pcs:[(a+x)%12],notes:[48+(a+x)%12,60+(a+x)%12,64+(a+x)%12,67+(a+x)%12]})),
     show:v2[v2.length-1],info:'Départ : '+keyName(a)+' majeur',
     play(t){const e=playSeq(v1,t,dur);return playSeq(v2,e+0.15,dur*1.15)+0.4},hear(o){play(o.notes,0,1.8,72)},
     midiMatch(ns,opts){if(ns.length!==1)return null;const o=opts.find(x=>x.pcs[0]===ns[0]%12);return o?o.id:'?'}}}},
 {id:'ton',titre:'Trouver la tonalité',desc:'Un chant commence : trouve la note de repos (la tonique) en cherchant sur ton clavier.',
  levels:TON.map(x=>({t:x.t})),
  make(L){const tonic=rnd(12);const it=PROGMAP[pick(TON[L].pool)];const vo=voiceProg(tonic,it.c);const dur=1.4*sp();
   const all=[0,1,2,3,4,5,6,7,8,9,10,11];
   return{tonic,answer:'t'+tonic,keys:true,noAuto:true,opts:all.map(p=>({id:'t'+p,big:keyName(p),small:'',pcs:[p],notes:[48+p,60+p,64+p,67+p]})),show:vo[vo.length-1],info:'Progression : '+it.n,
     play(t){const e=playSeq(vo,t,dur);return playSeq(vo,e,dur)+0.4},hear(o){play(o.notes,0,1.6,72)},chartLate:it}}}
];
const MODMAP=Object.fromEntries(MODS.map(m=>[m.id,m]));
function matchPcs(ns,opts){const s=new Set(pcsOf(ns));if(s.size<3)return null;let best=null,bs=0;opts.forEach(o=>{const t=new Set(o.pcs);let inter=0;s.forEach(p=>{if(t.has(p))inter++});const sc=inter/(s.size+t.size-inter);if(sc>bs){bs=sc;best=o}});return bs>=0.6?best.id:'?'}

/* ---------------- progrès ---------------- */
let ST=store.get('stats',{});
function ms(id){return ST[id]||(ST[id]={un:0,lv:{},it:{}})}
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function saveStats(){store.set('stats',ST)}
function record(mod,item,ok){const m=ms(mod);const k=item;const a=m.it[k]||[0,0];a[1]++;if(ok)a[0]++;m.it[k]=a;
  const days=ST._days||(ST._days={});const t=today();days[t]=(days[t]||0)+1;ST._tot=(ST._tot||0)+1;if(ok)ST._ok=(ST._ok||0)+1;saveStats()}
function streak(){const days=ST._days||{};let n=0;const d=new Date();if(!days[today()])d.setDate(d.getDate()-1);
  for(;;){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(days[k]){n++;d.setDate(d.getDate()-1)}else break}return n}
function unlocked(mod){return O.all?MODMAP[mod].levels.length-1:Math.min(ms(mod).un,MODMAP[mod].levels.length-1)}
function itemLabel(mod,k){const m=MODMAP[mod];
  if(mod==='int')return(INTMAP[k]||[k,k])[1];if(mod==='acc')return T[k]?T[k].n+(T[k].s?' ('+T[k].s+')':''):k;
  if(mod==='ren'){return['État fondamental','1er renversement','2e renversement','3e renversement'][+k.slice(1)]||k}
  if(mod==='prog')return PROGMAP[k]?PROGMAP[k].n:k;if(mod==='deg')return'Degré '+k;if(mod==='kch')return'Degré '+k;if(mod==='ton')return'Trouver la tonique';if(mod==='mod')return'Modulation '+(MODUL[+k.slice(1)]||k);return k}

/* ---------------- défi du jour : 10 questions variées, à ton niveau, les mêmes toute la journée ---------------- */
let DAY=store.get('daily',{last:'',streak:0,best:{}});
function seeded(str){let x=2166136261;for(let i=0;i<str.length;i++){x^=str.charCodeAt(i);x=Math.imul(x,16777619)}return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return((x>>>0)%100000)/100000}}
function dailyPlan(){const r=seeded('oreille'+today());const mods=MODS.map(m=>m.id);for(let i=mods.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[mods[i],mods[j]]=[mods[j],mods[i]]}
  return Array.from({length:N},(_,i)=>{const id=mods[i%mods.length];const u=unlocked(id);return[id,Math.max(0,u-(r()<0.35?1:0))]})}
function yesterday(){const d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function dayStreak(){return DAY.last===today()||DAY.last===yesterday()?DAY.streak:0}
async function startDaily(){await ready();const plan=dailyPlan();cur={daily:true,plan,mod:plan[0][0],lv:plan[0][1],i:0,res:[],q:null,answered:false,miss:[]};view='q';next()}

/* ---------------- interface ---------------- */
const CSS=`
.oreille-root{display:grid;gap:16px}
.oreille-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px}
.oreille-head h2{margin:0;font-size:24px}
.oreille-head p{margin:4px 0 0;color:var(--dim,#9ba9c2)}
.oreille-stats{display:flex;gap:8px;flex-wrap:wrap}
.oreille-pill{background:var(--panel,#121826);border:1px solid var(--edge,#26314a);border-radius:999px;padding:6px 14px;font-size:15px;white-space:nowrap}
.oreille-pill b{color:var(--gold,#8fbfff)}
.oreille-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.oreille-mod{background:var(--panel,#121826);border:1px solid var(--edge,#26314a);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:10px}
.oreille-mod h3{margin:0;font-size:19px}
.oreille-mod p{margin:0;color:var(--dim,#9ba9c2);font-size:15px;flex:1}
.oreille-lv{font-size:14px;color:var(--gold,#8fbfff)}
.oreille-bar{height:8px;background:#222b3e;border-radius:4px;overflow:hidden}.oreille-bar i{display:block;height:100%;background:var(--felt,#2f6fdc)}
.oreille-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.oreille-levels{display:grid;gap:8px}
.oreille-level{display:flex;align-items:center;gap:12px;text-align:left;font:inherit;font-size:16px;color:var(--ink,#eef3fb);background:#0c111c;border:1px solid var(--edge,#26314a);border-radius:10px;min-height:54px;padding:8px 14px;cursor:pointer}
.oreille-level:hover:not(:disabled){border-color:var(--gold,#8fbfff)}
.oreille-level:disabled{opacity:.45;cursor:not-allowed}
.oreille-level .n{font-weight:700;color:var(--gold,#8fbfff);min-width:70px}
.oreille-level .s{margin-left:auto;font-size:14px;color:var(--dim,#9ba9c2)}
.oreille-q{background:var(--panel,#121826);border:1px solid var(--edge,#26314a);border-radius:12px;padding:18px;display:grid;gap:14px}
.oreille-qtop{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;color:var(--dim,#9ba9c2);font-size:15px}
.oreille-dots{display:flex;gap:5px}.oreille-dots i{width:12px;height:12px;border-radius:50%;background:#2f3a52}.oreille-dots i.ok{background:var(--ok,#5fbf7a)}.oreille-dots i.ko{background:var(--bad,#e8505a)}.oreille-dots i.cur{outline:2px solid var(--gold,#8fbfff)}
.oreille-ask{font-size:20px;font-weight:600;margin:0}
.oreille-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.oreille-opts.wide{grid-template-columns:1fr}
.oreille-opts.keys{grid-template-columns:repeat(auto-fill,minmax(76px,1fr))}
.oreille-opt{font:inherit;text-align:left;color:var(--ink,#eef3fb);background:#0c111c;border:1px solid var(--edge,#26314a);border-radius:10px;min-height:58px;padding:8px 12px;cursor:pointer;line-height:1.25}
.oreille-opt b{display:block;font-size:18px}.oreille-opt small{display:block;font-size:13px;color:var(--dim,#9ba9c2);margin-top:2px}
.oreille-opt:hover{border-color:var(--gold,#8fbfff)}
.oreille-opt.ok{background:#1d3a26;border-color:var(--ok,#5fbf7a)}.oreille-opt.ko{background:#3d1518;border-color:var(--bad,#e8505a)}
.oreille-opt.heard{outline:2px dashed var(--gold,#8fbfff)}
.oreille-fb{min-height:28px;font-size:17px}.oreille-fb.ok{color:var(--ok,#5fbf7a)}.oreille-fb.ko{color:var(--bad,#e8505a)}
.oreille-chart{display:flex;flex-wrap:wrap;gap:6px}
.oreille-chip{font:inherit;color:var(--ink,#eef3fb);background:#1c2436;border:1px solid var(--edge,#26314a);border-radius:8px;padding:6px 10px;cursor:pointer;font-size:15px}
.oreille-chip small{color:var(--dim,#9ba9c2);margin-left:4px}
.oreille-kb{position:relative;height:84px;display:flex;user-select:none;touch-action:none;border-top:3px solid var(--felt,#2f6fdc);border-radius:0 0 6px 6px;overflow:hidden}
.oreille-kb .w{flex:1;background:linear-gradient(#f3f6fb,#dbe2ee);border-right:1px solid #8e9ab0;position:relative;cursor:pointer}
.oreille-kb .b{position:absolute;top:0;height:58%;background:linear-gradient(#212a3c,#090807);border-radius:0 0 3px 3px;z-index:2;cursor:pointer}
.oreille-kb .on{background:linear-gradient(#cfe0ff,var(--felt2,#5ea0ff))!important}.oreille-kb .b.on{background:linear-gradient(#123a7a,var(--felt,#2f6fdc))!important}
.oreille-kb .ans{background:linear-gradient(#cdebd5,#5fbf7a)!important}.oreille-kb .b.ans{background:linear-gradient(#1e5d31,#5fbf7a)!important}
.oreille-kb .w span{position:absolute;bottom:3px;left:0;right:0;text-align:center;font-size:10px;color:#5e6a80}
.oreille-hint{font-size:14px;color:var(--dim,#9ba9c2);margin:0}
.oreille-sum{display:grid;gap:10px}
.oreille-big{font-size:40px;font-weight:700;margin:0}
.oreille-set{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.oreille-set label{display:block;font-size:15px;color:var(--dim,#9ba9c2);margin-bottom:6px}
.oreille-seg{display:flex;border:1px solid var(--edge,#26314a);border-radius:10px;overflow:hidden}
.oreille-seg button{flex:1;font:inherit;font-size:15px;color:var(--ink,#eef3fb);background:#0c111c;border:0;border-right:1px solid var(--edge,#26314a);min-height:44px;cursor:pointer;padding:0 6px}
.oreille-seg button:last-child{border-right:0}.oreille-seg button[aria-pressed=true]{background:var(--felt,#2f6fdc);font-weight:600}
.oreille-weak{margin:0;padding-left:20px}.oreille-weak li{margin:4px 0}
.oreille-tabs{display:flex;gap:8px;flex-wrap:wrap}
.oreille-daily{border-color:var(--gold,#8fbfff)}
.oreille-primary{background:var(--felt,#2f6fdc)!important;border-color:var(--felt,#2f6fdc)!important}
@media (max-width:560px){.oreille-kb .w span{display:none}.oreille-opts{grid-template-columns:1fr 1fr}.oreille-big{font-size:32px}}
`;

let root=null,view='home',cur=null; // cur = série en cours
const $=s=>root.querySelector(s);
function h(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

async function ready(){try{if(P.ensureAudio)await P.ensureAudio(O.son==='rhodes'?'rhodes':undefined);else if(P.ready)await P.ready()}catch(e){}}

function render(){if(!root)return;if(view==='home')renderHome();else if(view==='levels')renderLevels();else if(view==='q')renderQ();else if(view==='sum')renderSum();else if(view==='prog')renderProgress();else if(view==='set')renderSet()}

function renderHome(){const tot=ST._tot||0,ok=ST._ok||0;
  root.innerHTML=`<div class="oreille-root"><div class="oreille-head"><div><h2>Entraînement de l’oreille</h2><p>Écoute, reconnais, puis réponds en cliquant ou en jouant sur ton clavier.</p></div>
  <div class="oreille-stats"><span class="oreille-pill">Série de jours : <b>${streak()}</b></span><span class="oreille-pill">Réponses : <b>${tot}</b></span><span class="oreille-pill">Réussite : <b>${tot?Math.round(ok/tot*100):0} %</b></span></div></div>
  <div class="oreille-mod oreille-daily"><h3>🔥 Défi du jour</h3><p>10 questions variées, choisies pour aujourd’hui à ton niveau. 7 bonnes réponses pour le réussir.${dayStreak()?' Série : <b>'+dayStreak()+' jour'+(dayStreak()>1?'s':'')+'</b> d’affilée.':''}${DAY.last===today()?' <b style="color:var(--ok,#5fbf7a)">✓ Réussi aujourd’hui ('+(DAY.best[today()]||0)+'/10).</b>':''}</p>
   <div class="oreille-row"><button class="btn ${DAY.last===today()?'':'oreille-primary'}" data-daily>${DAY.last===today()?'Le refaire':'Relever le défi'}</button></div></div>
  <div class="oreille-tabs"><button class="btn" data-go="prog">Mes progrès</button><button class="btn" data-go="set">Réglages</button></div>
  <div class="oreille-grid">${MODS.map(m=>{const u=unlocked(m.id),n=m.levels.length,done=Object.values(ms(m.id).lv).filter(x=>x.best>=8).length;
   return`<div class="oreille-mod"><h3>${h(m.titre)}</h3><p>${h(m.desc)}</p><div class="oreille-lv">Niveau ${u+1} sur ${n} · ${h(m.levels[u].t)}</div><div class="oreille-bar"><i style="width:${Math.round(done/n*100)}%"></i></div>
   <div class="oreille-row"><button class="btn oreille-primary" data-start="${m.id}">Continuer</button><button class="btn" data-lv="${m.id}">Choisir un niveau</button></div></div>`}).join('')}</div></div>`;
  root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{view=b.dataset.go;render()});
  root.querySelector('[data-daily]').onclick=startDaily;
  root.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>start(b.dataset.start,unlocked(b.dataset.start)));
  root.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{cur={mod:b.dataset.lv};view='levels';render()})}

function renderLevels(){const m=MODMAP[cur.mod];const u=unlocked(m.id);
  root.innerHTML=`<div class="oreille-root"><div class="oreille-head"><div><h2>${h(m.titre)}</h2><p>${h(m.desc)} Réussis 8 sur 10 pour débloquer le niveau suivant.</p></div><button class="btn" data-back>Retour</button></div>
  <div class="oreille-levels">${m.levels.map((L,i)=>{const r=ms(m.id).lv[i];return`<button class="oreille-level" data-i="${i}" ${i>u?'disabled':''}><span class="n">Niveau ${i+1}</span><span>${h(L.t)}</span><span class="s">${i>u?'Verrouillé':r?'Meilleur : '+r.best+'/10':'Nouveau'}</span></button>`}).join('')}</div></div>`;
  $('[data-back]').onclick=home;root.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>start(m.id,+b.dataset.i))}

function home(){stopAll();cur=null;view='home';render()}

const N=10;
async function start(mod,lv){await ready();cur={mod,lv,i:0,res:[],q:null,answered:false,miss:[]};view='q';next()}
function next(){if(cur.daily){const s=cur.plan[cur.res.length]||cur.plan[0];cur.mod=s[0];cur.lv=s[1]}const m=MODMAP[cur.mod];let q,guard=0;do{q=m.make(cur.lv)}while(cur.q&&q.answer===cur.q.answer&&guard++<2&&m.levels.length);cur.q=q;cur.answered=false;cur.heard=null;render();setTimeout(()=>playQ(false),250)}
function playQ(noCtx){if(!cur||!cur.q)return;stopAll();const t0=0.05;cur.q.play(t0,noCtx)}

function kbHtml(lo,hi){let w=[],html='';for(let m=lo;m<=hi;m++)if(![1,3,6,8,10].includes(m%12))w.push(m);const ww=100/w.length;
  w.forEach(m=>{html+=`<div class="w" data-m="${m}">${m%12===0?'<span>'+h(keyName(0))+(Math.floor(m/12)-1)+'</span>':''}</div>`});
  for(let m=lo;m<=hi;m++)if([1,3,6,8,10].includes(m%12)){const i=w.indexOf(m-1);html+=`<div class="b" data-m="${m}" style="left:${(i+1)*ww-ww*0.32}%;width:${ww*0.64}%"></div>`}
  return`<div class="oreille-kb">${html}</div>`}

function renderQ(){const m=MODMAP[cur.mod],q=cur.q,L=m.levels[cur.lv];
  const ask={int:'Quel intervalle entends-tu ?',acc:'Quelle est la couleur de cet accord ?',ren:'Quelle position (quelle note à la basse) ?',kch:'Quel accord de la tonalité ?',deg:'Quelle note de la gamme ?',prog:'Quelle progression entends-tu ?',ton:'Quelle est la tonique (la note de repos) ?',mod:'De combien la tonalité monte-t-elle ?'}[m.id];
  const midiTip=O.midi&&!q.prog?(q.noAuto?'Cherche la note sur ton clavier (PSR ou l’écran), puis clique sur son nom.':m.id==='int'?'Ou joue les deux notes sur ton clavier.':m.id==='deg'?'Ou joue la note sur ton clavier.':m.id==='mod'?'Ou joue la nouvelle tonique (la note de repos du 2e chant) sur ton clavier.':m.id==='ren'?'Ou joue l’accord sur ton clavier avec la bonne note à la basse.':'Ou joue l’accord sur ton clavier (n’importe quelle position).'):'';
  root.innerHTML=`<div class="oreille-root"><div class="oreille-q">
   <div class="oreille-qtop"><span>${cur.daily?'🔥 Défi du jour · ':''}${h(m.titre)} · Niveau ${cur.lv+1} : ${h(L.t)}</span><span class="oreille-dots">${Array.from({length:N},(_,i)=>`<i class="${i<cur.res.length?(cur.res[i]?'ok':'ko'):i===cur.i?'cur':''}"></i>`).join('')}</span></div>
   <div class="oreille-row"><p class="oreille-ask">${h(ask)}</p><span class="oreille-pill">${h(q.info||'')}</span></div>
   <div class="oreille-row"><button class="btn oreille-primary" data-replay>Réécouter</button>${q.ctx?'<button class="btn" data-noctx>Sans la cadence</button><button class="btn" data-cad>Cadence seule</button>':''}${m.id==='prog'||m.id==='ton'?'':''}<button class="btn" data-quit>Arrêter la série</button></div>
   <div class="oreille-opts ${q.prog?'wide':''} ${q.keys?'keys':''}">${q.opts.map(o=>`<button class="oreille-opt" data-o="${h(o.id)}"><b>${h(o.big)}</b>${o.small&&(!q.prog||cur.answered)?'<small>'+h(o.small)+'</small>':''}</button>`).join('')}</div>
   <div class="oreille-fb" aria-live="polite"></div><div class="oreille-after"></div>
   ${kbHtml(36,84)}
   <p class="oreille-hint">${h(midiTip)} Après ta réponse, clique sur n’importe quel choix pour l’écouter et comparer.</p>
  </div></div>`;
  $('[data-replay]').onclick=()=>playQ(false);if(q.ctx){$('[data-noctx]').onclick=()=>playQ(true);$('[data-cad]').onclick=()=>{stopAll();cadence(q.tonic,0.05)}}
  $('[data-quit]').onclick=home;
  root.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>choose(b.dataset.o,false));
  wireKb()}

function wireKb(){const kb=root.querySelector('.oreille-kb');if(!kb)return;const down=new Map();
  kb.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-m]');if(!k)return;e.preventDefault();kb.setPointerCapture(e.pointerId);const m=+k.dataset.m;down.set(e.pointerId,m);if(P.noteOn)P.noteOn(m,90);else play([m],0,1,90);});
  const up=e=>{if(down.has(e.pointerId)){const m=down.get(e.pointerId);down.delete(e.pointerId);if(P.noteOff)P.noteOff(m)}};kb.addEventListener('pointerup',up);kb.addEventListener('pointercancel',up)}
function lightKb(notes,cls){const kb=root&&root.querySelector('.oreille-kb');if(!kb)return;kb.querySelectorAll('.'+cls).forEach(e=>e.classList.remove(cls));notes.forEach(n=>{const e=kb.querySelector('[data-m="'+n+'"]');if(e)e.classList.add(cls)})}

function choose(id,fromMidi){const q=cur.q,m=MODMAP[cur.mod];
  if(cur.answered){const o=q.opts.find(x=>x.id===id);if(o){stopAll();q.hear(o);root.querySelectorAll('.oreille-opt').forEach(b=>b.classList.toggle('heard',b.dataset.o===id))}return}
  if(id==='?'){const fb=$('.oreille-fb');fb.className='oreille-fb ko';fb.textContent='Je n’ai pas reconnu ce que tu as joué. Réessaie, ou clique sur ta réponse.';return}
  cur.answered=true;const ok=id===q.answer;cur.res.push(ok);record(m.id,q.answer,ok);
  if(!ok)cur.miss.push({q:q.answer,a:id,big:(q.opts.find(x=>x.id===q.answer)||{}).big,said:(q.opts.find(x=>x.id===id)||{}).big});
  root.querySelectorAll('.oreille-opt').forEach(b=>{if(b.dataset.o===q.answer)b.classList.add('ok');else if(b.dataset.o===id)b.classList.add('ko')});
  if(q.prog){root.querySelectorAll('.oreille-opt').forEach(b=>{const o=q.opts.find(x=>x.id===b.dataset.o);if(o&&!b.querySelector('small'))b.insertAdjacentHTML('beforeend','<small>'+h(o.small)+'</small>')})}
  const right=q.opts.find(x=>x.id===q.answer);const fb=$('.oreille-fb');fb.className='oreille-fb '+(ok?'ok':'ko');
  fb.textContent=(ok?'Bravo ! ':'Pas tout à fait. ')+'C’était : '+right.big+(right.small&&!q.prog?' · '+right.small:'')+(right.name?' ('+right.name+')':'')+(m.id==='ton'?' majeur':'')+(fromMidi?' · réponse jouée au clavier':'');
  lightKb(q.show||[],'ans');
  let after='';
  const chart=q.chart||q.chartLate;
  if(chart){const tn=q.tonic;after+='<div class="oreille-chart">'+chart.c.map((c,i)=>`<button class="oreille-chip" data-ch="${i}">${h(degLabel(c[0],c[1])+(c[2]?'/'+c[2]:''))}<small>${h(spellDeg(tn,c[0])+T[c[1]].s+(c[2]?'/'+spellDeg(tn,c[2]):''))}</small></button>`).join('')+'</div><p class="oreille-hint">Clique sur un accord pour l’entendre seul et le voir sur le clavier.</p>'}
  after+=`<div class="oreille-row" style="margin-top:8px"><button class="btn oreille-primary" data-next>${cur.res.length>=N?'Voir le résultat':'Question suivante'}</button><button class="btn" data-replay2>Réécouter la question</button></div>`;
  $('.oreille-after').innerHTML=after;
  if(chart){const vo=voiceProg(q.tonic,chart.c);root.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{stopAll();const v=vo[+b.dataset.ch];play(v,0,2,74);lightKb(v,'ans')})}
  $('[data-next]').onclick=advance;$('[data-replay2]').onclick=()=>{playQ(false);lightKb(q.show||[],'ans')};
  $('[data-next]').focus()}
function advance(){if(!cur)return;cur.i++;if(cur.res.length>=N){finish();return}next()}

function finish(){stopAll();if(cur.daily){const sc=cur.res.filter(Boolean).length;cur.score=sc;const t=today();DAY.best[t]=Math.max(DAY.best[t]||0,sc);
    cur.won=sc>=7&&DAY.last!==t;if(cur.won){DAY.streak=DAY.last===yesterday()?DAY.streak+1:1;DAY.last=t}
    const keep={};Object.keys(DAY.best).sort().slice(-30).forEach(k=>keep[k]=DAY.best[k]);DAY.best=keep;store.set('daily',DAY);view='sum';render();return}
  const m=MODMAP[cur.mod];const score=cur.res.filter(Boolean).length;const s=ms(m.id);const r=s.lv[cur.lv]||{best:0,runs:0};r.runs++;if(score>r.best)r.best=score;s.lv[cur.lv]=r;
  cur.score=score;cur.unlock=false;if(score>=8&&cur.lv>=s.un&&cur.lv<m.levels.length-1){s.un=cur.lv+1;cur.unlock=true}saveStats();view='sum';render()}

function renderDailySum(){const sc=cur.score;const t=today();const won=DAY.last===t;
  const msg=cur.won?'🔥 Défi du jour réussi ! Série : '+DAY.streak+' jour'+(DAY.streak>1?'s':'')+' d’affilée.':won?'Défi déjà réussi aujourd’hui : bel entraînement en plus !':'Il faut 7 bonnes réponses sur 10 pour réussir le défi. Tu peux le refaire aujourd’hui.';
  root.innerHTML=`<div class="oreille-root"><div class="oreille-q oreille-sum"><div class="oreille-qtop"><span>🔥 Défi du jour</span></div>
  <p class="oreille-big">${sc} / ${N}</p><p class="oreille-ask">${h(msg)}</p>
  ${cur.miss.length?'<div><p class="oreille-hint">Ce que tu as confondu (entendu → répondu) :</p><ul class="oreille-weak">'+cur.miss.map(x=>'<li>'+h(x.big+' → '+x.said)+'</li>').join('')+'</ul></div>':''}
  <div class="oreille-row"><button class="btn ${won?'':'oreille-primary'}" data-again>Refaire le défi</button><button class="btn ${won?'oreille-primary':''}" data-home>Retour aux exercices</button></div></div></div>`;
  $('[data-again]').onclick=startDaily;$('[data-home]').onclick=home}
function renderSum(){if(cur.daily)return renderDailySum();const m=MODMAP[cur.mod];const sc=cur.score;const last=cur.lv>=m.levels.length-1;
  const msg=sc===10?'Parfait ! Ton oreille est prête pour la suite.':sc>=8?'Très bien !':sc>=5?'Bon travail. Encore une série et tu y es.':'Courage : refais ce niveau, l’oreille progresse à chaque série.';
  const grouped={};cur.miss.forEach(x=>{const k=x.big+' → '+x.said;grouped[k]=(grouped[k]||0)+1});
  root.innerHTML=`<div class="oreille-root"><div class="oreille-q oreille-sum"><div class="oreille-qtop"><span>${h(m.titre)} · Niveau ${cur.lv+1} : ${h(m.levels[cur.lv].t)}</span></div>
  <p class="oreille-big">${sc} / ${N}</p><p class="oreille-ask">${h(msg)}</p>
  ${cur.unlock?`<p class="oreille-fb ok">Niveau ${cur.lv+2} débloqué : ${h(m.levels[cur.lv+1].t)}</p>`:''}
  ${cur.miss.length?'<div><p class="oreille-hint">Ce que tu as confondu (entendu → répondu) :</p><ul class="oreille-weak">'+Object.entries(grouped).map(([k,n])=>'<li>'+h(k)+(n>1?' ('+n+' fois)':'')+'</li>').join('')+'</ul></div>':''}
  <div class="oreille-row">${cur.unlock||(sc>=8&&!last&&cur.lv<unlocked(m.id))?`<button class="btn oreille-primary" data-nextlv>Niveau suivant</button>`:''}<button class="btn ${cur.unlock?'':'oreille-primary'}" data-again>Refaire ce niveau</button><button class="btn" data-home>Retour aux exercices</button></div></div></div>`;
  const nl=$('[data-nextlv]');if(nl)nl.onclick=()=>start(m.id,cur.lv+1);$('[data-again]').onclick=()=>start(m.id,cur.lv);$('[data-home]').onclick=home}

function renderProgress(){const tot=ST._tot||0,ok=ST._ok||0;
  const weak=[];MODS.forEach(m=>{const it=ms(m.id).it;for(const k in it){const[a,n]=it[k];if(n>=3)weak.push({m,k,p:a/n,n})}});weak.sort((a,b)=>a.p-b.p);
  const days=ST._days||{};const last14=[];const d=new Date();for(let i=13;i>=0;i--){const x=new Date(d);x.setDate(d.getDate()-i);const k=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');last14.push([x,days[k]||0])}
  const mx=Math.max(10,...last14.map(x=>x[1]));
  root.innerHTML=`<div class="oreille-root"><div class="oreille-head"><div><h2>Mes progrès</h2><p>${tot} réponses, ${tot?Math.round(ok/tot*100):0} % de réussite, ${streak()} jour(s) d’affilée.</p></div><button class="btn" data-back>Retour</button></div>
  <div class="oreille-q"><p class="oreille-ask">Les 14 derniers jours</p><div style="display:flex;align-items:flex-end;gap:4px;height:90px">${last14.map(([x,n])=>`<div title="${x.toLocaleDateString('fr-FR')} : ${n} réponses" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:2px;height:100%"><div style="width:100%;height:${Math.round(n/mx*70)}px;min-height:2px;background:${n?'var(--felt,#2f6fdc)':'#2f3a52'};border-radius:3px"></div><span style="font-size:11px;color:var(--dim,#9ba9c2)">${x.getDate()}</span></div>`).join('')}</div></div>
  <div class="oreille-grid">${MODS.map(m=>{const s=ms(m.id);let a=0,n=0;for(const k in s.it){a+=s.it[k][0];n+=s.it[k][1]}const u=unlocked(m.id);
    return`<div class="oreille-mod"><h3>${h(m.titre)}</h3><div class="oreille-lv">Niveau ${u+1} sur ${m.levels.length}</div><p>${n?Math.round(a/n*100)+' % de réussite sur '+n+' réponses':'Pas encore commencé'}</p><div class="oreille-bar"><i style="width:${n?Math.round(a/n*100):0}%"></i></div></div>`}).join('')}</div>
  <div class="oreille-q"><p class="oreille-ask">À travailler en priorité</p>${weak.length?'<ul class="oreille-weak">'+weak.slice(0,8).map(w=>`<li><b>${h(itemLabel(w.m.id,w.k))}</b> · ${h(w.m.titre)} : ${Math.round(w.p*100)} % (${w.n} fois)</li>`).join('')+'</ul>':'<p class="oreille-hint">Fais quelques séries : je te montrerai ici ce qui te pose le plus de difficultés.</p>'}</div>
  <div class="oreille-row"><button class="btn" data-reset>Tout remettre à zéro</button></div></div>`;
  $('[data-back]').onclick=home;let arm=0;$('[data-reset]').onclick=e=>{if(Date.now()-arm>4000){arm=Date.now();e.target.textContent='Cliquer encore pour confirmer';return}ST={};saveStats();render()}}

function seg(key,opts){return`<div class="oreille-seg" data-k="${key}">${opts.map(([v,t])=>`<button data-v="${v}" aria-pressed="${String(O[key])===String(v)}">${h(t)}</button>`).join('')}</div>`}
function renderSet(){
  root.innerHTML=`<div class="oreille-root"><div class="oreille-head"><div><h2>Réglages de l’oreille</h2><p>Ils sont gardés sur cet appareil.</p></div><button class="btn" data-back>Retour</button></div>
  <div class="oreille-q oreille-set">
   <div><label>Nom des notes</label>${seg('nota',[['fr','Do Ré Mi'],['en','C D E']])}</div>
   <div><label>Son des exercices</label>${seg('son',[['piano','Piano à queue'],['rhodes','Rhodes'],['courant','Son choisi']])}</div>
   <div><label>Vitesse des accords</label>${seg('speed',[['slow','Lente'],['mid','Moyenne'],['fast','Rapide']])}</div>
   <div><label>Intervalles joués</label>${seg('dir',[['up','Montants'],['down','Descendants'],['harm','Ensemble'],['mix','Mélangés']])}</div>
   <div><label>Tonalité des exercices</label><select data-key><option value="random">Au hasard (conseillé)</option>${[0,1,2,3,4,5,6,7,8,9,10,11].map(p=>`<option value="${p}" ${String(O.key)===String(p)?'selected':''}>${h(keyName(p))} majeur</option>`).join('')}</select></div>
   <div><label>Répondre en jouant sur le clavier</label>${seg('midi',[['true','Oui'],['false','Non']])}</div>
   <div><label>Niveaux</label>${seg('all',[['false','À débloquer'],['true','Tous ouverts']])}</div>
  </div></div>`;
  if(O.key==='random')$('[data-key]').value='random';
  $('[data-back]').onclick=home;$('[data-key]').onchange=e=>{O.key=e.target.value;saveOpts()};
  root.querySelectorAll('.oreille-seg').forEach(box=>box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=box.dataset.k;let v=b.dataset.v;if(v==='true')v=true;else if(v==='false')v=false;O[k]=v;saveOpts();renderSet()})}

/* ---------------- réponse au clavier (PSR, clavier PC, écran) ---------------- */
let cap=new Set(),held=new Set(),capT=0;
function onNote(type,note,vel){if(!root||view!=='q'||!cur||!cur.q)return;
  if(type==='on'&&vel>0){held.add(note);cap.add(note);lightKb([...held],'on');clearTimeout(capT)}
  else{held.delete(note);lightKb([...held],'on');if(!held.size){clearTimeout(capT);capT=setTimeout(evalCap,120)}}}
function evalCap(){const ns=[...cap];cap=new Set();if(!O.midi||!cur||!cur.q||cur.answered||cur.q.noAuto||cur.q.prog||!cur.q.midiMatch)return;
  const id=cur.q.midiMatch(ns,cur.q.opts);if(id==null)return;choose(id,true)}

document.addEventListener('keydown',e=>{if(!root||view!=='q'||!cur||!root.offsetParent)return;if(e.key==='Enter'&&cur.answered&&document.activeElement&&!document.activeElement.closest('.oreille-q')){e.preventDefault();advance()}});

/* ---------------- branchement dans Piano de scène ---------------- */
function inject(){if(document.getElementById('oreille-css'))return;const st=document.createElement('style');st.id='oreille-css';st.textContent=CSS;document.head.appendChild(st)}
const MOD={id:'oreille',titre:'Oreille',icone:'👂',
  init(el,pds){P=pds||window.PDS;root=el;inject();if(P&&P.onNote)P.onNote(onNote);render()},
  show(){if(root)render()},
  hide(){stopAll();if(view==='q'){} }};
window.PDS_OREILLE={MOD,MODS,T,PROG,voiceProg,spellDeg,keyName,get cur(){return cur}}; // pour les tests
function reg(){if(window.PDS&&window.PDS.register){window.PDS.register(MOD);return true}return false}
if(!reg()){let n=0;const t=setInterval(()=>{if(reg()||++n>100)clearInterval(t)},100)}
})();
