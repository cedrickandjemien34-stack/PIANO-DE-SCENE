/* Coach d'accords : du 2-5-1 de base au vrai son gospel, dans les 12 tonalités.
   Module de Piano de scène (onglet « Accords »). N'utilise que le pont window.PDS. */
(function(){
'use strict';
const PFX='pds.accords.';
const st={get(k,d){try{const v=localStorage.getItem(PFX+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(PFX+k,JSON.stringify(v))}catch(e){}}};

/* ---------- parcours (écrit en Do, transposé dans les 12 tonalités) ----------
   Chaque accord : [nom, 'main gauche | main droite', degré]. Les noms suivent l'anglais (D = Ré) et sont traduits à l'affichage. */
const LEVELS=[
 {t:'Niveau 1 · Les fondations',lessons:[
  {id:'l1',t:'Le 2-5-1 en accords de trois sons',
   x:"Dans une tonalité, les accords bâtis sur les notes 2, 5 et 1 de la gamme forment l'enchaînement le plus courant de la musique : le 2-5-1. En Do : Rém, Sol, Do. On commence simple, chaque accord en position de base (fondamentale en bas).",
   tip:"Main gauche : la fondamentale seule. Main droite : trois notes, une touche sur deux.",
   ch:[['Dm','D3|D4 F4 A4','II'],['G','G2|G4 B4 D5','V'],['C','C3|C4 E4 G4','I']]},
  {id:'l2',t:'Les renversements',
   x:"Un renversement, c'est le même accord avec une autre note en haut. Do (Do Mi Sol) devient Mi Sol Do (1er renversement) puis Sol Do Mi (2e renversement). Ça permet de passer d'un accord à l'autre sans sauter partout.",
   tip:"Repérez la note du haut : c'est elle qu'on entend le plus, c'est votre « mélodie ».",
   ch:[['C','C3|C4 E4 G4','I'],['C','C3|E4 G4 C5','I'],['C','C3|G3 C4 E4','I'],['F','F2|F3 A3 C4','IV'],['F','F2|A3 C4 F4','IV'],['F','F2|C4 F4 A4','IV']]},
  {id:'l3',t:'Le 2-5-1 qui chante',
   x:"Même 2-5-1, mais avec des renversements choisis pour que la main droite bouge le moins possible. Les notes communes restent, les autres glissent d'un ton ou d'un demi-ton. C'est la base d'un accompagnement fluide.",
   tip:"Entre Rém et Sol, le Ré reste en place. Entre Sol et Do, le Si monte au Do.",
   ch:[['Dm','D3|D4 F4 A4','II'],['G','G2|D4 G4 B4','V'],['C','C3|C4 E4 G4','I']]}]},
 {t:'Niveau 2 · Les accords de 7e',lessons:[
  {id:'l4',t:'Les trois accords de 7e',
   x:"On ajoute une 4e note : la 7e. Le 2 devient mineur 7 (m7), le 5 devient 7 de dominante (7), le 1 devient majeur 7 (maj7). C'est déjà la couleur de la louange moderne.",
   tip:"m7 = mineur + 7e mineure. 7 = majeur + 7e mineure (tension). maj7 = majeur + 7e majeure (douceur).",
   ch:[['Dm7','D3|D4 F4 A4 C5','II'],['G7','G2|G3 B3 D4 F4','V'],['Cmaj7','C3|C4 E4 G4 B4','I']]},
  {id:'l5',t:'Les notes guides (3e et 7e)',
   x:"Dans un accord de 7e, les deux notes qui comptent le plus sont la 3e et la 7e : elles disent si l'accord est mineur, majeur ou dominant. Jouées seules à la main droite, elles s'enchaînent presque sans bouger.",
   tip:"Fa reste Fa, Do descend à Si, puis Fa descend à Mi et Si reste Si : une note bouge à chaque fois.",
   ch:[['Dm7','D3|F4 C5','II'],['G7','G2|F4 B4','V'],['Cmaj7','C3|E4 B4','I']]},
  {id:'l6',t:'Les 7e renversées',
   x:"Les accords de 7e se renversent aussi. Ici, deux façons de jouer le 2-5-1 à quatre notes sans jamais sauter : on garde les notes communes et on glisse.",
   tip:"Première version : Rém7 en position de base. Deuxième version : on part du 1er renversement.",
   ch:[['Dm7','D3|D4 F4 A4 C5','II'],['G7','G2|D4 F4 G4 B4','V'],['Cmaj7','C3|C4 E4 G4 B4','I'],['Dm7','D3|F4 A4 C5 D5','II'],['G7','G2|F4 G4 B4 D5','V'],['Cmaj7','C3|E4 G4 B4 C5','I']]}]},
 {t:'Niveau 3 · Les 9e',lessons:[
  {id:'l7',t:'Les 9e sans fondamentale (position A)',
   x:"La main gauche joue la fondamentale, donc la main droite peut s'en passer et prendre la 9e à la place. Résultat : des accords riches qui s'enchaînent tout seuls. Sur le Sol, la 13e (Mi) apparaît naturellement.",
   tip:"Main droite en position A : on part de la 3e (Fa pour Rém9). Seules deux notes bougent d'un accord à l'autre.",
   ch:[['Dm9','D3|F4 A4 C5 E5','II'],['G13','G2|F4 A4 B4 E5','V'],['Cmaj9','C3|E4 G4 B4 D5','I']]},
  {id:'l8',t:'Les 9e sans fondamentale (position B)',
   x:"Les mêmes accords, mais la main droite part de la 7e. Avec les positions A et B, vous pouvez rester au milieu du clavier dans toutes les tonalités.",
   tip:"Alternez : position A dans une tonalité, position B dans la suivante, pour garder la main au même endroit.",
   ch:[['Dm9','D3|C4 E4 F4 A4','II'],['G13','G2|B3 E4 F4 A4','V'],['Cmaj9','C3|B3 D4 E4 G4','I']]},
  {id:'l9',t:'Main gauche ouverte et accord 6/9',
   x:"La main gauche prend la fondamentale et la 7e (ou la quinte) : le son devient large, comme un vrai pianiste d'église. On termine sur le 6/9, l'accord de fin préféré du gospel.",
   tip:"Main gauche écartée (fondamentale + 7e), main droite serrée au milieu.",
   ch:[['Dm9','D2 C3|E4 F4 A4','II'],['G13','G2 F3|E4 A4 B4','V'],['Cmaj9','C2 B2|D4 E4 G4','I'],['C6/9','C2 G2|D4 E4 A4','I']]}]},
 {t:'Niveau 4 · 11e, 13e et altérations',lessons:[
  {id:'l10',t:'L\'accord de 11e en quartes',
   x:"Empiler des quartes donne un son moderne et ouvert. Le Rém11 se joue Ré Sol Do Fa La : on l'entend partout en louange contemporaine.",
   tip:"Main gauche : deux notes à une quarte (Ré-Sol). Main droite : trois notes (Do Fa La).",
   ch:[['Dm11','D3 G3|C4 F4 A4','II'],['G13','G2 F3|B3 E4 A4','V'],['C6/9','C3 G3|A3 D4 E4','I']]},
  {id:'l11',t:'La dominante en 13e et en sus',
   x:"Avant de résoudre, le 5 peut d'abord se jouer « sus » (la 4e à la place de la 3e), puis en 13 : ça crée une attente, puis une résolution. Très utilisé pour finir un couplet.",
   tip:"Sol13sus puis Sol13 : seule une note bouge (Do descend à Si).",
   ch:[['Dm11','D2 A2|C4 E4 F4 G4','II'],['G13sus','G2 F3|A3 C4 E4','V'],['G13','G2 F3|A3 B3 E4','V'],['Cmaj9','C2 B2|D4 E4 G4','I']]},
  {id:'l12',t:'Les dominantes altérées',
   x:"On peut « salir » le 5 avec des notes altérées : 9e bémol, 9e dièse, 13e bémol, 5te augmentée. Cette tension rend la résolution sur le 1 encore plus belle. C'est le son du jazz et du gospel moderne.",
   tip:"Sol7(b9 b13) : Fa Lab Si Mib. Sol7(#5 #9) : Si Ré# La#. Écoutez comme ça « tire » vers Do.",
   ch:[['Dm9','D3|F4 A4 C5 E5','II'],['G7(b9b13)','G2|F4 Ab4 B4 Eb5','V'],['Cmaj9','C3|E4 G4 B4 D5','I'],['Dm11','D3 G3|C4 F4 A4','II'],['G7(#5#9)','G2 F3|B3 D#4 A#4','V'],['C6/9','C3 G3|A3 D4 E4','I']]},
  {id:'l13',t:'Le 2-5-1 mineur',
   x:"Pour les chants en mineur : le 2 devient demi-diminué (ø), le 5 prend une 9e bémol, le 1 est mineur 9. Ce son triste et profond est très présent dans l'adoration.",
   tip:"Réø7 : Do Fa Lab. Sol7(b9) : Si Fa Lab. Dom9 : Sib Ré Mib Sol.",
   ch:[['Dø7','D3|C4 F4 Ab4','II'],['G7(b9)','G2|B3 F4 Ab4','V'],['Cm9','C3|Bb3 D4 Eb4 G4','I']]}]},
 {t:'Niveau 5 · Le son gospel',lessons:[
  {id:'l14',t:'Le 2-5-1 gospel',
   x:"Le vrai 2-5-1 gospel : Rém9, puis presque la même main droite sur une basse Sol (Sol13sus), puis Sol13(b9) qui pleure, et la résolution en 6/9. Quatre accords, une main droite qui bouge à peine.",
   tip:"Le passage Sol13sus → Sol13(b9) est la signature gospel : Do descend à Si, La descend à Lab.",
   ch:[['Dm9','D2 A2|C4 E4 F4 A4','II'],['G13sus','G2 F3|C4 E4 A4','V'],['G13(b9)','G2 F3|B3 E4 Ab4','V'],['C6/9','C2 G2|A3 D4 E4 G4','I']]},
  {id:'l15',t:"L'accord diminué de passage",
   x:"Entre Do et Rém, on glisse par Do#°7 : la basse monte d'un demi-ton et la tension pousse vers Rém. C'est l'accord de passage le plus utilisé à l'église.",
   tip:"La main droite garde Mi et Sol, seul le Do devient Sib.",
   ch:[['C','C3|E4 G4 C5','I'],['C#°7','C#3|E4 G4 Bb4','#I°'],['Dm7','D3|F4 A4 C5','II'],['G13','G2 F3|B3 E4 A4','V'],['C6/9','C3 G3|A3 D4 E4','I']]},
  {id:'l16',t:'La montée de basse gospel',
   x:"La basse monte note par note (Do Ré Mi Fa Fa# Sol) pendant que la main droite reste presque immobile. On l'entend dans tous les chants de louange pour lancer un refrain.",
   tip:"Gardez le Do en haut de la main droite tout du long, seule la basse avance.",
   ch:[['C','C3|C4 E4 G4','I'],['Dm7','D3|C4 F4 A4','II'],['C/E','E3|C4 E4 G4','I'],['F','F3|C4 F4 A4','IV'],['F#°7','F#3|C4 Eb4 A4','#IV°'],['C/G','G3|C4 E4 G4','I']]},
  {id:'l17',t:'La substitution tritonique',
   x:"On remplace le 5 (Sol) par l'accord situé un triton plus loin (Réb). La basse descend alors en demi-tons : Ré, Réb, Do. Effet très chic, typique du gospel et du jazz.",
   tip:"Réb9 et Sol7 partagent leurs notes guides (Fa et Si/Dob) : c'est pour ça que ça marche.",
   ch:[['Dm9','D3|F4 A4 C5 E5','II'],['Db9','Db3|F4 Ab4 B4 Eb5','bII'],['Cmaj9','C3|E4 G4 B4 D5','I']]},
  {id:'l18',t:'Le 3-6-2-5-1',
   x:"On rallonge le 2-5-1 par l'arrière : Mim7, La7(b9), puis Rém9, Sol13, Do. Le La7 est la « dominante du 2 » : il pousse vers Rém comme Sol pousse vers Do.",
   tip:"La7(b9) : Do# Sol Sib. Écoutez la note du haut : Si, Sib, La, La, Sol. Elle descend doucement jusqu'au Do.",
   ch:[['Em7','E3|D4 G4 B4','III'],['A7(b9)','A2|C#4 G4 Bb4','VI'],['Dm9','D3|C4 E4 F4 A4','II'],['G13','G2|B3 E4 F4 A4','V'],['Cmaj9','C3|B3 D4 E4 G4','I']]},
  {id:'l19',t:'La cadence « Amen »',
   x:"Le 4 majeur devient 4 mineur avant de revenir au 1 : Famaj7, Fam6, Do. C'est le son du « Amen » à la fin des cantiques, plein d'émotion.",
   tip:"Seul le La descend à Lab, puis Lab descend à Sol.",
   ch:[['Fmaj7','F2|E4 A4 C5','IV'],['Fm6','F2|D4 Ab4 C5','IVm'],['C','C3|E4 G4 C5','I']]},
  {id:'l20',t:'Gospel complet : tout ensemble',
   x:"Une grande phrase qui réunit tout : dominante secondaire, diminué de passage, renversement, dominante altérée, 2-5-1 gospel et 6/9 final. Quand vous la jouez dans les 12 tonalités, vous avez le vocabulaire d'un pianiste gospel.",
   tip:"Prenez-la lentement, accord par accord, puis augmentez le tempo.",
   ch:[['Cmaj9','C3|E4 G4 B4 D5','I'],['C7(b9)','C3|Bb3 Db4 E4 G4','I7'],['Fmaj9','F2|A3 C4 E4 G4','IV'],['F#°7','F#2|A3 C4 Eb4','#IV°'],['C/G','G2|G3 C4 E4','I'],['A7(#5#9)','A2|C#4 F4 G4 C5','VI'],['Dm9','D2 A2|C4 E4 F4 A4','II'],['G13sus','G2 F3|C4 E4 A4','V'],['G13(b9)','G2 F3|B3 E4 Ab4','V'],['C6/9','C2 G2|A3 D4 E4 G4','I']]}]},
 {t:'Niveau 6 · Gospel : passages, modulations et runs de fin',lessons:[
  {id:'l21',t:'Le passage par Mi7 (dominante du 6)',
   x:"Pour faire vivre un couplet, on passe par des « dominantes secondaires » : Mi7 pousse vers Lam comme Sol7 pousse vers Do, puis Ré9 pousse vers Sol. Avec Sol# à la basse, la basse monte vers La : c'est le son des cantiques gospel.",
   tip:"Mi7(#9)/Sol# : basse Sol#, main droite Ré Sol Si. Ensuite tout descend doucement jusqu'au Do.",
   ch:[['Cmaj9','C3|E4 G4 B4 D5','I'],['E7(#9)/G#','G#2|D4 G4 B4','III7'],['Am9','A2|C4 E4 G4 B4','VI'],['D9','D3|C4 E4 F#4 A4','II7'],['Dm9','D3|C4 E4 F4 A4','II'],['G13','G2|B3 E4 F4 A4','V'],['C6/9','C3 G3|A3 D4 E4','I']]},
  {id:'l22',t:'Glisser d\'un demi-ton (approche chromatique)',
   x:"Les pianistes gospel « tombent » sur un accord depuis le même accord un demi-ton plus haut : même forme de main, on glisse d'une touche. Effet garanti avant un 2, un 5 ou un 1.",
   tip:"Gardez la main bien en forme : seule la position bouge, d'un demi-ton vers le bas.",
   ch:[['Ebm9','Eb3|Gb4 Bb4 Db5 F5','approche'],['Dm9','D3|F4 A4 C5 E5','II'],['Ab13','Ab2|C4 F4 Gb4 Bb4','approche'],['G13','G2|B3 E4 F4 A4','V'],['Dbmaj9','Db3|F4 Ab4 C5 Eb5','approche'],['Cmaj9','C3|E4 G4 B4 D5','I']]},
  {id:'l23',t:'La fin ♭6 – ♭7 – 1',
   x:"La fin préférée du gospel : après le 4 puis le 4 mineur, on monte par Lab (le ♭6) et Sib sur basse Do (le ♭7) avant d'arriver sur Do. Ça sonne comme un grand « Amen » final.",
   tip:"Main gauche : quinte ouverte. Main droite : la note du haut monte La, Lab, Do, Sib, puis se pose.",
   ch:[['Fmaj9','F2 C3|E4 G4 A4','IV'],['Fm9','F2 C3|Eb4 G4 Ab4','IVm'],['Abmaj9','Ab2 Eb3|G4 Bb4 C5','♭VI'],['Bb/C','C3|D4 F4 Bb4','♭VII/I'],['C6/9','C2 G2|A3 D4 E4 G4','I']]},
  {id:'l24',t:'Le run de fin pentatonique',
   x:"Le « run » : une cascade de notes de la gamme pentatonique (Do Ré Mi Sol La) qui descend vers l'accord final, pendant que la main gauche tient l'accord. Jouez-la d'abord lentement, note par note, puis de plus en plus vite.",
   tip:"Par groupes de 3 : La Sol Mi · Ré Do La · Sol Mi. Les numéros sur le clavier donnent l'ordre des notes.",
   ch:[['Fmaj9','F2 C3|E4 G4 A4','IV'],['G13sus','G2 F3|C4 E4 A4','V'],['C6/9','C3 G3|A5 G5 E5 D5 C5 A4 G4 E4','run','run'],['C6/9','C2 G2|A3 D4 E4 G4','I']]},
  {id:'l25',t:'Le run qui monte, avec la note bleue',
   x:"Le run qui monte, avec la « note bleue » : Mib glisse vers Mi. C'est ce petit frottement qui donne le goût gospel et blues. On l'entend à la fin des chants et entre deux phrases.",
   tip:"Le Mib et le Mi se jouent avec deux doigts voisins (2 puis 3), comme une glissade. On finit l'accord en haut du clavier.",
   ch:[['G13sus','G2 F3|C4 E4 A4','V'],['C6/9','C3 G3|G4 A4 C5 D5 Eb5 E5 G5 A5','run','run'],['C6/9','C3 G3|E5 G5 A5 D6','I']]},
  {id:'l26',t:'Monter d\'un ton pour le dernier refrain',
   x:"Pour relancer le dernier refrain, on monte d'un ton : juste après la fin en Do, on joue le 2 et le 5 de la NOUVELLE tonalité (ici Ré). L'onglet « Transitions » propose d'autres façons de changer de tonalité entre deux chants.",
   tip:"La13sus puis La13 : seul le Ré descend à Do#. Puis on se pose en Ré 6/9.",
   ch:[['C6/9','C3 G3|A3 D4 E4','I'],['Em9','E3|G4 B4 D5 F#5','II (nouv.)'],['A13sus','A2 G3|D4 F#4 B4','V (nouv.)'],['A13','A2 G3|C#4 F#4 B4','V (nouv.)'],['D6/9','D3 A3|B3 E4 F#4','I (nouv.)']]}]}
];
const LESSONS=[];LEVELS.forEach((L,li)=>L.lessons.forEach(l=>{l.level=li;LESSONS.push(l)}));

/* ---------- notes, orthographe et transposition ---------- */
const LET='CDEFGAB',NAT=[0,2,4,5,7,9,11];
const FR=['Do','Ré','Mi','Fa','Sol','La','Si'];
// tonalités dans l'ordre du cycle des quartes (comme on les travaille à l'église) : [lettre décalée, demi-tons]
const KEYS=[['C',0,0],['F',3,5],['Bb',6,10],['Eb',2,3],['Ab',5,8],['Db',1,1],['F#',3,6],['B',6,11],['E',2,4],['A',5,9],['D',1,2],['G',4,7]];
function parseNote(s){const m=s.match(/^([A-G])(bb|##|b|#)?(-?\d)$/);const L=LET.indexOf(m[1]);const a=m[2]==='b'?-1:m[2]==='bb'?-2:m[2]==='#'?1:m[2]==='##'?2:0;
  return{L,a,midi:12*(+m[3]+1)+NAT[L]+a}}
function spellT(L,a,dl,ds){const L2=(L+dl)%7;const pc=(((NAT[L]+a+ds)%12)+12)%12;let a2=pc-NAT[L2];if(a2>6)a2-=12;if(a2<-6)a2+=12;
  if(Math.abs(a2)>=2){const SH=[[0,0],[0,1],[1,0],[1,1],[2,0],[3,0],[3,1],[4,0],[4,1],[5,0],[5,1],[6,0]],FL=[[0,0],[1,-1],[1,0],[2,-1],[2,0],[3,0],[4,-1],[4,0],[5,-1],[5,0],[6,-1],[6,0]];const r=(a2>0?SH:FL)[pc];return{L:r[0],a:r[1]}}
  return{L:L2,a:a2}}
let fr=st.get('fr',true);
function nm(L,a){/* lisibilité : Mi#→Fa, Si#→Do, Fab→Mi, Dob→Si */if(a===1&&(L===2||L===6)){L=(L+1)%7;a=0}else if(a===-1&&(L===3||L===0)){L=(L+6)%7;a=0}const acc=a===1?'#':a===-1?'b':a===2?'##':a===-2?'bb':'';return(fr?FR[L]:LET[L])+acc}
function parseName(name){const mm=name.match(/^(.*)\/([A-G][b#]?)$/);const sl=mm?[mm[1],mm[2]]:[name];const m=sl[0].match(/^([A-G])(b|#)?(.*)$/);const r={L:LET.indexOf(m[1]),a:m[2]==='b'?-1:m[2]==='#'?1:0,suf:m[3]};
  if(sl[1]){const b=sl[1].match(/^([A-G])(b|#)?$/);r.bass={L:LET.indexOf(b[1]),a:b[2]==='b'?-1:b[2]==='#'?1:0}}return r}
function quality(suf){if(/ø|m7b5/.test(suf))return'h';if(/°/.test(suf))return'o';if(/^m(?!aj)/.test(suf))return'm';if(/^maj|^6|^$|^\/|^add/.test(suf))return'M';return'd'}
function frSuf(s){return fr?s.replace(/^m(?!aj)/,'m'):s}
function degLabel(diff,q,suf){diff=((diff%12)+12)%12;
  switch(diff){case 0:return'1';case 1:return'b9';case 2:return'9';case 3:return(q==='d')?'#9':'b3';case 4:return'3';case 5:return q==='d'&&!/sus/.test(suf)?'11':(q==='M'?'11':'11');
   case 6:return(q==='h'||q==='o')?'b5':'#11';case 7:return'5';case 8:return/#5|aug|\+/.test(suf)?'#5':(q==='m'&&!/b13/.test(suf)?'b13':'b13');case 9:return q==='o'?'bb7':(/6/.test(suf)?'6':'13');case 10:return'b7';case 11:return'7'}}

/* une leçon transposée dans une tonalité */
function build(lesson,ki){const K=KEYS[ki];
  const raw=lesson.ch.map(c=>{const[l,r]=c[1].split('|');return{l:l.trim().split(/\s+/).filter(Boolean).map(parseNote),r:r.trim().split(/\s+/).filter(Boolean).map(parseNote)}});
  let lo=99,hi=0;raw.forEach(v=>v.l.concat(v.r).forEach(n=>{lo=Math.min(lo,n.midi);hi=Math.max(hi,n.midi)}));
  // décalage : ±6 demi-tons, en restant dans les 61 touches du PSR (Do1=36 à Do6=96)
  const cands=[K[2],K[2]-12].filter(s=>lo+s>=36&&hi+s<=96).sort((a,b)=>Math.abs(a)-Math.abs(b));const sh=cands.length?cands[0]:K[2];
  return lesson.ch.map((c,i)=>{const p=parseName(c[0]);const root=spellT(p.L,p.a,K[1],K[2]);const rootPc=(NAT[root.L]+root.a+120)%12;const q=quality(p.suf);
    const mk=(n,h)=>{const s=spellT(n.L,n.a,K[1],K[2]);const midi=n.midi+sh;return{midi,h,name:nm(s.L,s.a),deg:degLabel(midi-rootPc,q,p.suf)}};
    const notes=raw[i].l.map(n=>mk(n,'g')).concat(raw[i].r.map(n=>mk(n,'d')));
    let name=nm(root.L,root.a)+frSuf(p.suf);if(p.bass){const b=spellT(p.bass.L,p.bass.a,K[1],K[2]);name+='/'+nm(b.L,b.a)}
    const run=c[3]==='run';if(run){let j=0;notes.forEach(n=>{if(n.h==='d')n.deg=String(++j)})}
    return{name,root,suf:p.suf,deg:run?'run':c[2],notes,midis:notes.map(n=>n.midi),run}})}
function keyName(ki){const k=KEYS[ki][0];const p=parseName(k);return nm(p.L,p.a)}

/* ---------- progrès ---------- */
let prog=st.get('prog',{});// {lessonId:{k:{ki:true}, best:{ki:secondes}}}
function mastered(id){const p=prog[id];return p&&p.k?Object.keys(p.k).length:0}
function markKey(id,ki,secs){const p=prog[id]||(prog[id]={k:{},best:{}});p.k[ki]=true;if(!p.best[ki]||secs<p.best[ki])p.best[ki]=Math.round(secs);st.set('prog',prog)}

/* ---------- défi du jour : une leçon déjà atteinte, dans une tonalité, choisies d'après la date ---------- */
function dayStr(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function seeded(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%100000)/100000}}
function dailyPick(){const t=dayStr();if(daily.pd===t){const l=LESSONS.find(x=>x.id===daily.pl);if(l)return{l,ki:daily.pk}}
  const p=freshPick();daily.pd=t;daily.pl=p.l.id;daily.pk=p.ki;st.set('daily',daily);return p}
function freshPick(){const r=seeded('acc'+dayStr());const reach=Math.max(0,LESSONS.findIndex(l=>mastered(l.id)<12));const upto=reach<0?LESSONS.length-1:reach;
  const pool=LESSONS.slice(0,upto+1);const l=pool[Math.floor(r()*pool.length)];return{l,ki:Math.floor(r()*12)}}
let daily=st.get('daily',{date:'',done:false,streak:0,last:''});
function dailyStreak(){const y=new Date();y.setDate(y.getDate()-1);return daily.last===dayStr()||daily.last===dayStr(y)?daily.streak:0}
function markDaily(){const t=dayStr();if(daily.last===t)return;const y=new Date();y.setDate(y.getDate()-1);daily.streak=daily.last===dayStr(y)?daily.streak+1:1;daily.last=t;st.set('daily',daily)}
let dailyOn=false;

/* ---------- style ---------- */
const css=`
.acc-wrap{display:grid;gap:16px}
.acc-hero{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:flex-end}
.acc-hero h2{font-size:24px;margin:0}.acc-hero p{margin:4px 0 0;color:var(--dim)}
.acc-total{min-width:220px}.acc-bar{height:8px;background:#212a40;border-radius:99px;overflow:hidden;margin-top:6px}.acc-bar i{display:block;height:100%;background:var(--gold);border-radius:99px}
.acc-levels{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}
.acc-level h3{margin:0 0 10px;font-size:17px}
.acc-lbtn{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;color:var(--ink);background:#192136;border:1px solid var(--edge);border-radius:10px;padding:10px 12px;margin-top:8px;cursor:pointer;min-height:52px}
.acc-lbtn:hover{background:#212a40}.acc-lbtn.next{border-color:var(--gold)}
.acc-lbtn small{color:var(--dim);white-space:nowrap;font-variant-numeric:tabular-nums}
.acc-lbtn.done small{color:var(--ok)}
.acc-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
.acc-top h2{margin:0;font-size:22px}
.acc-x{color:var(--ink);margin:0 0 6px}.acc-tip{color:var(--gold);margin:0;font-size:15px}
.acc-keys{display:flex;flex-wrap:wrap;gap:6px}
.acc-keys button{font:inherit;font-weight:600;font-size:15px;min-width:52px;min-height:44px;border-radius:10px;border:1px solid var(--edge);background:#1c2436;color:var(--ink);cursor:pointer;position:relative}
.acc-keys button[aria-pressed="true"]{background:var(--gold);color:#0b1a33;border-color:var(--gold)}
.acc-keys button.ok::after{content:'✓';position:absolute;top:-6px;right:-4px;font-size:12px;background:var(--ok);color:#08140b;border-radius:99px;width:17px;height:17px;line-height:17px}
.acc-ctrl{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center}
.acc-ctrl label{color:var(--dim);font-size:15px}
.acc-ctrl input[type=range]{width:200px;max-width:100%}
.acc-seg{display:inline-flex;border:1px solid var(--edge);border-radius:10px;overflow:hidden}
.acc-seg button{font:inherit;font-size:15px;font-weight:600;background:#1c2436;color:var(--dim);border:0;min-height:44px;padding:0 14px;cursor:pointer}
.acc-seg button[aria-pressed="true"]{background:#2c3850;color:var(--ink);box-shadow:inset 0 -3px 0 var(--gold)}
.acc-chords{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
.acc-chord{flex:none;min-width:104px;text-align:left;font:inherit;color:var(--ink);background:#192136;border:1px solid var(--edge);border-radius:10px;padding:8px 12px;cursor:pointer}
.acc-chord b{display:block;font-size:19px}.acc-chord small{color:var(--dim)}
.acc-chord.cur{border-color:var(--gold);background:#1f2738}.acc-chord.good{border-color:var(--ok)}
.acc-kbbox{overflow-x:auto;padding-bottom:6px}
.acc-kb{position:relative;display:flex;height:150px;min-width:560px;user-select:none;touch-action:manipulation;border-top:4px solid var(--felt)}
.acc-w{flex:1;position:relative;background:linear-gradient(#f8fafd,#e2e8f1);border:1px solid #5f6b82;border-top:0;border-radius:0 0 4px 4px;cursor:pointer}
.acc-b{position:absolute;top:0;height:60%;background:linear-gradient(#232a3a,#03050a);border:1px solid #000;border-top:0;border-radius:0 0 3px 3px;z-index:2;cursor:pointer}
.acc-w .c{position:absolute;bottom:4px;left:0;right:0;text-align:center;font-size:10px;color:#7d8aa3}
.acc-dot{position:absolute;left:50%;transform:translateX(-50%);bottom:18px;min-width:26px;height:26px;border-radius:99px;font-size:11px;font-weight:700;line-height:26px;text-align:center;padding:0 3px;pointer-events:none}
.acc-b .acc-dot{bottom:8px}
.acc-dot.g{background:#4f8fd6;color:#fff}.acc-dot.d{background:var(--gold);color:#0b1a33}
.acc-w.on,.acc-b.on{background:linear-gradient(#cfe9d6,#5fbf7a)}
.acc-w.bad,.acc-b.bad{background:linear-gradient(#f7c9c9,var(--bad))}
.acc-legend{display:flex;flex-wrap:wrap;gap:14px;font-size:14px;color:var(--dim);margin-top:6px}
.acc-legend span::before{content:'';display:inline-block;width:12px;height:12px;border-radius:99px;margin-right:6px;vertical-align:-1px;background:var(--c)}
.acc-train{display:grid;gap:10px}
.acc-ask{font-size:clamp(26px,5vw,40px);font-weight:700;line-height:1.1}
.acc-ask small{display:block;font-size:16px;font-weight:400;color:var(--dim);margin-top:4px}
.acc-fb{min-height:26px;font-size:17px}.acc-fb.ok{color:var(--ok)}.acc-fb.bad{color:var(--bad)}
.acc-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.acc-res{font-size:18px}
.acc-note{color:var(--dim);font-size:14px;margin:0}
.acc-daily{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;border-color:var(--gold)}
.acc-daily h3{margin:0;font-size:18px}.acc-daily p{margin:2px 0 0;color:var(--dim)}
.acc-daily .ok{color:var(--ok);font-weight:600}
`;

/* ---------- interface ---------- */
let P,root,view='home',L=null,ki=st.get('key',0),chords=[],cur=0,son=st.get('son','piano'),bpm=st.get('bpm',72),strict=st.get('strict',false),mode=st.get('mode','guide');
let gam=null;// panneau « Gammes pour improviser » (modules/gammes.js)
let playing=null,training=false,t0=0,errs=0,attemptBad=false,done=[],advT=0,blind=false,challenge=null,lastLesson=st.get('last',null);
const down=new Set(),picked=new Set();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const h=(tag,attrs,html)=>{const e=document.createElement(tag);if(attrs)for(const k in attrs){if(k==='on')for(const ev in attrs.on)e.addEventListener(ev,attrs.on[ev]);else e.setAttribute(k,attrs[k])}if(html!=null)e.innerHTML=html;return e};
const pcName=pc=>{const s=spellT(0,0,0,pc);return nm(s.L,s.a)};

function stopGam(){if(gam)gam.stop()}
const gamOpts=()=>({P,fr:()=>fr,son:()=>son,bpm:()=>bpm,stopOther:stopPlay,onChord:i=>{cur=i;paint()},onPlay:()=>paint()});
function setGam(){const p=parseName(KEYS[ki][0]);
  gam.set(chords.map(c=>{const v=(c.run&&chords.find(d=>!d.run&&d.name===c.name)||c).midis;// un run : on prend le vrai accord, pas les notes de la cascade
    return{L:c.root.L,a:c.root.a,suf:c.suf,name:c.name,pcs:[...new Set(v.map(m=>m%12))],voicing:v}}),{L:p.L,a:p.a},cur)}
function renderGammes(){view='gammes';stopPlay();stopGam();training=false;challenge=null;root.innerHTML='';
  gam=PDSGammes.page(root,Object.assign(gamOpts(),{onChord:null,onPlay:null,back:renderHome,get:st.get,set:st.set,setBpm:v=>{bpm=v;st.set('bpm',v)}}))}

function stopPlay(){if(playing){playing.forEach(x=>x.stop&&x.stop());clearTimeout(playing.t);playing=null}const b=root.querySelector('#accListen');if(b)b.textContent='▶ Écouter la progression'}
async function audio(){await P.ensureAudio(son==='rhodes'?'rhodes':undefined)}
const RUNGAP=0.14;// secondes entre deux notes d'un run (au tempo 72)
const runGap=()=>RUNGAP*72/bpm;
const stepLen=(c,len)=>c.run?Math.max(len,c.notes.filter(n=>n.h==='d').length*runGap()+60/bpm):len;
async function playChord(c,o={}){await audio();const roll=o.roll==null?(c.run?runGap():0.03):o.roll;
  const g=c.notes.filter(n=>n.h==='g').map(n=>n.midi),d=c.notes.filter(n=>n.h==='d').map(n=>n.midi);
  const a=P.play(g,{vel:o.vel||82,dur:o.dur||1.8,son,when:o.when||0});const b=d.map((m,i)=>P.play([m],{vel:(o.vel||82)-6,dur:o.dur||1.8,son,when:(o.when||0)+roll*(i+1)}));return[a].concat(b)}

function renderHome(){view='home';stopPlay();stopGam();gam=null;training=false;challenge=null;
  const total=LESSONS.length*12;let got=0;LESSONS.forEach(l=>got+=mastered(l.id));
  const next=LESSONS.find(l=>mastered(l.id)<12)||LESSONS[0];
  root.innerHTML='';const w=h('div',{class:'acc-wrap'});root.appendChild(w);
  const hero=h('div',{class:'card acc-hero'});
  hero.innerHTML='<div><h2>Coach d\'accords</h2><p>Du 2-5-1 de base au vrai son gospel : 7e, 9e, 11e, 13e, renversements et accords de passage, dans les 12 tonalités.</p></div>'+
   '<div class="acc-total"><b>'+got+'</b> tonalités réussies sur '+total+'<div class="acc-bar"><i style="width:'+(100*got/total).toFixed(1)+'%"></i></div></div>';
  w.appendChild(hero);
  {const d=dailyPick();const doneToday=daily.last===dayStr();const sk=dailyStreak();
   const c=h('section',{class:'card acc-daily'});
   c.innerHTML='<div><h3>🔥 Défi du jour</h3><p>« '+esc(d.l.t)+' » en '+esc(keyName(d.ki))+', de mémoire et sans faute.'+(sk?' Série : <b>'+sk+' jour'+(sk>1?'s':'')+'</b> d\'affilée.':'')+'</p>'+(doneToday?'<p class="ok">✓ Réussi aujourd\'hui. Revenez demain pour un nouveau défi !</p>':'')+'</div>';
   c.appendChild(h('button',{class:'btn'+(doneToday?'':' big'),style:'width:auto;padding:0 22px',on:{click:()=>openLesson(d.l,d.ki)}},doneToday?'Le refaire':'Relever le défi'));
   w.appendChild(c)}
  if(window.PDSGammes){const c=h('section',{class:'card acc-daily'},'<div><h3>🎶 Gammes pour improviser</h3><p>Choisissez ou jouez un accord : les gammes à jouer dessus, et un fond pour vous entraîner. Elles sont aussi dans chaque leçon.</p></div>');
   c.appendChild(h('button',{class:'btn',on:{click:renderGammes}},'Ouvrir les gammes'));w.appendChild(c)}
  const act=h('div',{class:'acc-row'});
  act.appendChild(h('button',{class:'btn big',style:'width:auto;padding:0 22px',on:{click:()=>openLesson(next)}},(got?'Continuer : ':'Commencer : ')+esc(next.t)));
  act.appendChild(h('button',{class:'btn',on:{click:startChallenge}},'⚡ Défi éclair'));
  const nb=h('div',{class:'acc-seg',role:'group','aria-label':'Noms des notes'});
  [['Do Ré Mi',true],['C D E',false]].forEach(([t,v])=>nb.appendChild(h('button',{'aria-pressed':String(fr===v),on:{click:()=>{fr=v;st.set('fr',v);renderHome()}}},t)));
  act.appendChild(nb);w.appendChild(act);
  const lv=h('div',{class:'acc-levels'});
  LEVELS.forEach(Lv=>{const c=h('section',{class:'card acc-level'});c.appendChild(h('h3',null,esc(Lv.t)));
    Lv.lessons.forEach(l=>{const m=mastered(l.id);const b=h('button',{class:'acc-lbtn'+(l===next?' next':'')+(m>=12?' done':''),on:{click:()=>openLesson(l)}},'<span>'+esc(l.t)+'</span><small>'+(m>=12?'✓ 12/12':m+'/12')+'</small>');c.appendChild(b)});
    lv.appendChild(c)});
  w.appendChild(lv);
  w.appendChild(h('p',{class:'acc-note'},'Jouez sur le PSR branché en USB (ou cliquez les touches à l\'écran). Une tonalité est « réussie » quand vous enchaînez toute la progression de mémoire, sans faute. Votre progression reste sur cet appareil.'));
}

function openLesson(l,dailyKey){L=l;lastLesson=l.id;st.set('last',l.id);challenge=null;view='lesson';training=false;cur=0;dailyOn=dailyKey!=null;
  if(dailyOn){ki=dailyKey;mode='memoire'}else mode=st.get('mode','guide');render();
  if(dailyOn)P.toast('Défi du jour : écoutez et regardez la progression, puis « Commencer l\'exercice » en mode « De mémoire ».')}

function render(){stopPlay();stopGam();gam=null;chords=build(L,ki);root.innerHTML='';const w=h('div',{class:'acc-wrap'});root.appendChild(w);
  const top=h('div',{class:'acc-top'});
  top.appendChild(h('button',{class:'btn',on:{click:renderHome}},'◀ Toutes les leçons'));
  top.appendChild(h('h2',null,esc(L.t)));
  const idx=LESSONS.indexOf(L);const nx=h('button',{class:'btn',on:{click:()=>openLesson(LESSONS[idx+1])}},'Leçon suivante ▶');if(idx>=LESSONS.length-1)nx.disabled=true;top.appendChild(nx);
  w.appendChild(top);
  const ex=h('section',{class:'card'});ex.appendChild(h('p',{class:'acc-x'},esc(L.x)));ex.appendChild(h('p',{class:'acc-tip'},'💡 '+esc(L.tip)));w.appendChild(ex);
  // réglages
  const set=h('section',{class:'card'});set.appendChild(h('h2',null,'Tonalité'));
  const ks=h('div',{class:'acc-keys',role:'group','aria-label':'Tonalité'});
  KEYS.forEach((k,i)=>{const b=h('button',{'aria-pressed':String(i===ki),class:prog[L.id]&&prog[L.id].k[i]?'ok':'',on:{click:()=>{ki=i;st.set('key',i);training=false;cur=0;render()}}},esc(keyName(i)));ks.appendChild(b)});
  set.appendChild(ks);
  const ctl=h('div',{class:'acc-ctrl',style:'margin-top:12px'});
  const sg=h('div',{class:'acc-seg',role:'group','aria-label':'Son'});
  [['piano','Piano'],['rhodes','Rhodes']].forEach(([v,t])=>sg.appendChild(h('button',{'aria-pressed':String(son===v),on:{click:()=>{son=v;st.set('son',v);if(v==='rhodes')P.ensureAudio('rhodes');sg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===t)))}}},t)));
  ctl.appendChild(h('label',null,'Son'));ctl.appendChild(sg);
  const tl=h('label',{for:'accBpm'},'Tempo : <b id="accBpmO">'+bpm+'</b>');const tr=h('input',{type:'range',id:'accBpm',min:'40',max:'130',value:String(bpm)});
  tr.oninput=()=>{bpm=+tr.value;st.set('bpm',bpm);root.querySelector('#accBpmO').textContent=bpm};ctl.appendChild(tl);ctl.appendChild(tr);
  ctl.appendChild(h('button',{class:'btn',id:'accListen',on:{click:listen}},'▶ Écouter la progression'));
  set.appendChild(ctl);w.appendChild(set);
  // accords + clavier
  const cs=h('section',{class:'card'});cs.appendChild(h('h2',null,'Les accords <span style="font-weight:400;color:var(--dim);font-size:15px">· touchez un accord pour l\'entendre et le voir</span>'));
  const strip=h('div',{class:'acc-chords',id:'accStrip'});
  chords.forEach((c,i)=>strip.appendChild(h('button',{class:'acc-chord',on:{click:()=>{if(training)return;cur=i;paint();playChord(c)}}},'<b>'+esc(c.name)+'</b><small>'+esc(c.deg)+'</small>')));
  cs.appendChild(strip);
  cs.appendChild(h('div',{class:'acc-kbbox',style:'margin-top:12px'},'<div class="acc-kb" id="accKb"></div>'));
  cs.appendChild(h('div',{class:'acc-legend'},'<span style="--c:#4f8fd6">Main gauche</span><span style="--c:var(--gold)">Main droite</span><span style="--c:var(--ok)">Vos notes justes</span><span style="--c:var(--felt2)">Notes fausses</span>'));
  cs.appendChild(h('p',{class:'acc-note',id:'accNotes',style:'margin-top:8px'}));
  w.appendChild(cs);
  if(window.PDSGammes){gam=PDSGammes.panel(gamOpts());setGam();w.appendChild(gam.el)}
  // entraînement
  const tc=h('section',{class:'card acc-train'});tc.innerHTML='<h2 style="margin:0">S\'entraîner</h2>';
  const mrow=h('div',{class:'acc-ctrl'});
  const ms=h('div',{class:'acc-seg',role:'group','aria-label':'Mode'});
  [['guide','Guidé (notes affichées)'],['memoire','De mémoire']].forEach(([v,t])=>ms.appendChild(h('button',{'aria-pressed':String(mode===v),on:{click:()=>{mode=v;st.set('mode',v);ms.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===(v==='guide'?0:1))));if(training)startTrain()}}},t)));
  mrow.appendChild(ms);
  const ss=h('div',{class:'acc-seg',role:'group','aria-label':'Exigence'});
  [[false,'Souple'],[true,'Voicing exact']].forEach(([v,t])=>ss.appendChild(h('button',{'aria-pressed':String(strict===v),title:v?'Les notes exactes, à la même octave':'Les bonnes notes à n\'importe quelle octave, avec la bonne basse',on:{click:()=>{strict=v;st.set('strict',v);ss.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===(v?1:0))));evaluate()}}},t)));
  mrow.appendChild(ss);tc.appendChild(mrow);
  tc.appendChild(h('p',{class:'acc-note'},'Souple : les bonnes notes à n\'importe quelle octave, avec la bonne basse. Voicing exact : les touches exactes affichées.'));
  tc.appendChild(h('div',{class:'acc-ask',id:'accAsk'},'Prêt ?<small>Jouez la progression accord par accord sur votre clavier.</small>'));
  tc.appendChild(h('div',{class:'acc-fb',id:'accFb',role:'status','aria-live':'polite'}));
  const br=h('div',{class:'acc-row'});
  br.appendChild(h('button',{class:'btn big',id:'accStart',style:'width:auto;padding:0 22px',on:{click:startTrain}},'Commencer l\'exercice'));
  br.appendChild(h('button',{class:'btn',id:'accHint',on:{click:hint}},'Indice'));
  br.appendChild(h('button',{class:'btn',on:{click:()=>{picked.clear();evaluate();paint()}}},'Effacer les touches cliquées'));
  tc.appendChild(br);
  w.appendChild(tc);
  buildKb();paint();
}

/* clavier du module */
let kbLo=36,kbHi=84;
function buildKb(){const kb=root.querySelector('#accKb');if(!kb)return;
  let lo=99,hi=0;chords.forEach(c=>c.midis.forEach(m=>{lo=Math.min(lo,m);hi=Math.max(hi,m)}));
  if(challenge){lo=36;hi=84}
  kbLo=Math.max(21,lo-(lo%12)-(lo%12<3?12:0));kbHi=hi+(11-hi%12);if(kbHi-kbLo<35)kbHi=kbLo+35;
  const BL=[1,3,6,8,10];const whites=[];for(let m=kbLo;m<=kbHi;m++)if(!BL.includes(m%12))whites.push(m);const ww=100/whites.length;
  let html='';whites.forEach(m=>{html+='<div class="acc-w" data-m="'+m+'">'+(m%12===0?'<span class="c">'+(fr?'Do':'C')+(m/12-1)+'</span>':'')+'</div>'});
  for(let m=kbLo;m<=kbHi;m++)if(BL.includes(m%12)){const i=whites.indexOf(m-1);html+='<div class="acc-b" data-m="'+m+'" style="left:'+((i+1)*ww-ww*0.32)+'%;width:'+(ww*0.64)+'%"></div>'}
  kb.innerHTML=html;kb.style.minWidth=Math.max(560,whites.length*22)+'px';
  kb.onpointerdown=async e=>{const k=e.target.closest('[data-m]');if(!k)return;const m=+k.dataset.m;await audio();
    const c=chords[cur];if(training&&c&&c.run){P.play([m],{vel:80,dur:0.6,son});runNote(m);return}
    if(picked.has(m)){picked.delete(m)}else{picked.add(m);P.play([m],{vel:80,dur:0.9,son})}evaluate();paint()}}
function paint(){const kb=root.querySelector('#accKb');if(!kb)return;const c=chords[cur];
  const show=c&&!blind&&(!training||mode==='guide');const played=new Set(gam&&gam.playing()?[]:[...down,...picked]);// pendant l'improvisation, ce clavier montre seulement l'accord
  if(gam&&chords.length){gam.lock(training&&mode==='memoire');gam.select(cur)}
  const tgt=c?evalSets(c):null;
  kb.querySelectorAll('[data-m]').forEach(k=>{const m=+k.dataset.m;k.innerHTML=k.classList.contains('acc-w')&&m%12===0?'<span class="c">'+(fr?'Do':'C')+(m/12-1)+'</span>':'';
    k.classList.toggle('on',played.has(m)&&tgt&&tgt.okNote(m));k.classList.toggle('bad',played.has(m)&&tgt&&!tgt.okNote(m))});
  if(show)c.notes.forEach(n=>{const k=kb.querySelector('[data-m="'+n.midi+'"]');if(k)k.appendChild(h('span',{class:'acc-dot '+n.h},esc(n.deg)))});
  root.querySelectorAll('.acc-chord').forEach((b,i)=>{b.classList.toggle('cur',i===cur&&!challenge);b.classList.toggle('good',done.includes(i)&&training)});
  const nt=root.querySelector('#accNotes');
  if(nt){if(c&&show){const g=c.notes.filter(n=>n.h==='g'),d=c.notes.filter(n=>n.h==='d');nt.textContent=c.name+' — main gauche : '+g.map(n=>n.name).join(' ')+' · main droite : '+d.map(n=>n.name+' ('+n.deg+')').join(' ')}else nt.textContent=c&&training?'Notes cachées : jouez de mémoire. Bouton « Indice » si besoin.':''}
  if(c&&show){const first=kb.querySelector('[data-m="'+Math.min(...c.midis)+'"]');const box=kb.parentElement;if(first&&box.scrollWidth>box.clientWidth){const x=first.offsetLeft-40;if(x<box.scrollLeft||x>box.scrollLeft+box.clientWidth-200)box.scrollLeft=x}}}

/* vérification */
function evalSets(c){const T=new Set(c.midis),TP=new Set(c.midis.map(m=>m%12));
  return{okNote:m=>strict?T.has(m):TP.has(m%12)}}
/* un run : les notes de la main droite, dans l'ordre (la main gauche peut tenir l'accord) */
let runIdx=0;
function runNote(n){const c=chords[cur];const rh=c.notes.filter(x=>x.h==='d');const exp=rh[runIdx];const fb=root.querySelector('#accFb');
  const same=(a,b)=>strict?a===b:a%12===b%12;
  if(exp&&same(n,exp.midi)){runIdx++;picked.clear();if(runIdx>=rh.length){runIdx=0;success();return}fb.className='acc-fb';fb.textContent='Note '+runIdx+' sur '+rh.length+'… continuez !';paint();return}
  if(c.notes.some(x=>x.h==='g'&&x.midi%12===n%12))return;// la main gauche tient l'accord : pas une faute
  if(!attemptBad){errs++;attemptBad=true}
  const restart=same(n,rh[0].midi);runIdx=restart?1:0;
  fb.className='acc-fb bad';fb.textContent=restart?'On reprend le run depuis le début : note 1 sur '+rh.length+'.':'Pas cette note (attendu : '+exp.name+'). Reprenez le run depuis le début ('+rh[0].name+').';paint()}
function evaluate(){if(!training)return paint();const c=chords[cur];if(!c)return;if(c.run){paint();return}const pl=[...new Set([...down,...picked])].sort((a,b)=>a-b);
  const fb=root.querySelector('#accFb');if(!pl.length){fb.textContent='';fb.className='acc-fb';attemptBad=false;paint();return}
  let wrong,missing,bassOk;
  if(strict){const T=new Set(c.midis);wrong=pl.filter(m=>!T.has(m));missing=c.midis.filter(m=>!pl.includes(m));bassOk=true}
  else{const TP=new Set(c.midis.map(m=>m%12)),PP=new Set(pl.map(m=>m%12));wrong=pl.filter(m=>!TP.has(m%12));missing=[...TP].filter(p=>!PP.has(p));bassOk=pl[0]%12===Math.min(...c.midis)%12}
  if(wrong.length){if(!attemptBad){errs++;attemptBad=true}fb.className='acc-fb bad';fb.textContent='Pas tout à fait : '+[...new Set(wrong.map(m=>pcName(m%12)))].join(', ')+(wrong.length>1?' ne font':' ne fait')+' pas partie de '+c.name+'.'}
  else if(missing.length){fb.className='acc-fb';fb.textContent='Encore '+missing.length+' note'+(missing.length>1?'s':'')+'…'}
  else if(!bassOk){if(!attemptBad){errs++;attemptBad=true}fb.className='acc-fb bad';fb.textContent='Bonnes notes ! Mais la note la plus grave doit être '+pcName(Math.min(...c.midis)%12)+'.'}
  else{success();return}
  paint()}
function success(){const fb=root.querySelector('#accFb');fb.className='acc-fb ok';fb.textContent='✓ Bravo, c\'est '+chords[cur].name+' !';
  if(!done.includes(cur))done.push(cur);blind=false;paint();clearTimeout(advT);
  if(challenge){challenge.score++;advT=setTimeout(nextChallenge,900);return}
  advT=setTimeout(()=>{picked.clear();attemptBad=false;if(cur<chords.length-1){cur++;ask()}else finish()},800)}
function ask(){const c=chords[cur];const a=root.querySelector('#accAsk');runIdx=0;
  a.innerHTML=c.run?'Jouez le run sur '+esc(c.name)+'<small>Étape '+(cur+1)+' sur '+chords.length+' · les notes de la main droite une par une, dans l\'ordre · tonalité de '+esc(keyName(ki))+'</small>'
   :'Jouez : '+esc(c.name)+'<small>Accord '+(cur+1)+' sur '+chords.length+' · degré '+esc(c.deg)+' · tonalité de '+esc(keyName(ki))+'</small>';
  const fb=root.querySelector('#accFb');fb.textContent='';fb.className='acc-fb';paint()}
function startTrain(){training=true;cur=0;errs=0;done=[];picked.clear();attemptBad=false;blind=false;t0=performance.now();stopPlay();stopGam();
  root.querySelector('#accStart').textContent='Recommencer';audio();ask()}
function finish(){training=false;const secs=(performance.now()-t0)/1000;const a=root.querySelector('#accAsk');const fb=root.querySelector('#accFb');
  const perfect=errs===0&&mode==='memoire';if(perfect)markKey(L.id,ki,secs);
  let dailyWon=false;if(perfect&&dailyOn){const d=dailyPick();if(d.l===L&&d.ki===ki&&daily.last!==dayStr()){markDaily();dailyWon=true}}
  const nextKi=(ki+1)%12;
  a.innerHTML=(errs===0?'Parfait ! ':'Terminé ! ')+'<small>'+Math.round(secs)+' secondes · '+errs+' erreur'+(errs>1?'s':'')+' · tonalité de '+esc(keyName(ki))+'</small>';
  fb.className='acc-fb '+(perfect?'ok':'');
  fb.textContent=dailyWon?'🔥 Défi du jour réussi ! Série : '+daily.streak+' jour'+(daily.streak>1?'s':'')+' d\'affilée.':perfect?'Tonalité réussie ✓ ('+mastered(L.id)+'/12 pour cette leçon).':mode==='guide'?'Pour valider la tonalité, refaites-la en mode « De mémoire » sans faute.':'Presque : refaites-la sans faute pour la valider.';
  const br=root.querySelector('#accStart').parentElement;
  const nb=h('button',{class:'btn',on:{click:()=>{ki=nextKi;st.set('key',ki);render();startTrain()}}},'Tonalité suivante : '+esc(keyName(nextKi))+' ▶');br.appendChild(nb);
  root.querySelectorAll('.acc-keys button').forEach((b,i)=>b.classList.toggle('ok',!!(prog[L.id]&&prog[L.id].k[i])));
  playChord(chords[chords.length-1],{dur:2.4})}
function hint(){if(!training){if(chords[cur])playChord(chords[cur]);return}blind=false;const c=chords[cur];
  if(mode==='memoire'&&!attemptBad){errs++;attemptBad=true}
  const fb=root.querySelector('#accFb');fb.className='acc-fb';fb.textContent='Indice : '+c.notes.map(n=>n.name).join(' ')+' (compte comme une erreur en mode de mémoire).';
  const k=root.querySelector('#accKb');c.notes.forEach(n=>{const e=k.querySelector('[data-m="'+n.midi+'"]');if(e)e.appendChild(h('span',{class:'acc-dot '+n.h},esc(n.deg)))});playChord(c)}

/* écouter la progression */
async function listen(){stopGam();if(playing){stopPlay();return}await audio();const beat=60/bpm,len=2*beat;const all=[];
  const at=[];let t=0;chords.forEach((c,i)=>{const d=stepLen(c,len);at.push(t);playChord(c,{when:t,dur:d*0.98}).then(a=>all.push(...a));t+=d});at.push(t);
  playing=all;root.querySelector('#accListen').textContent='■ Arrêter';
  let i=0;const step=()=>{if(!playing)return;if(i>=chords.length){stopPlay();return}if(!training){cur=i;paint()}i++;playing.t=setTimeout(step,(at[i]-at[i-1])*1000)};step()}

/* défi éclair : un accord au hasard, dans une tonalité au hasard, parmi les leçons commencées */
function startChallenge(){const pool=LESSONS.filter(l=>mastered(l.id)>0);const src=pool.length?pool:LEVELS[0].lessons.concat(LEVELS[1].lessons);
  challenge={src,n:0,score:0,total:10,t0:performance.now()};L={t:'Défi éclair',x:'Dix accords au hasard, pris dans les leçons que vous avez commencées, dans des tonalités au hasard. Jouez-les de mémoire (n\'importe quel voicing, mais la bonne basse).',tip:'Les points : un par accord trouvé du premier coup.',ch:[['C','C3|C4 E4 G4','I']]};
  view='lesson';strict=false;mode='memoire';renderChallenge()}
function renderChallenge(){stopPlay();stopGam();gam=null;root.innerHTML='';const w=h('div',{class:'acc-wrap'});root.appendChild(w);
  const top=h('div',{class:'acc-top'});top.appendChild(h('button',{class:'btn',on:{click:()=>{challenge=null;strict=st.get('strict',false);mode=st.get('mode','guide');renderHome()}}},'◀ Toutes les leçons'));top.appendChild(h('h2',null,'⚡ Défi éclair'));top.appendChild(h('span'));w.appendChild(top);
  w.appendChild(h('section',{class:'card'},'<p class="acc-x">'+esc(L.x)+'</p>'));
  const tc=h('section',{class:'card acc-train'});
  tc.appendChild(h('div',{class:'acc-ask',id:'accAsk'}));tc.appendChild(h('div',{class:'acc-fb',id:'accFb',role:'status','aria-live':'polite'}));
  const br=h('div',{class:'acc-row'});br.appendChild(h('button',{class:'btn',id:'accHint',on:{click:()=>{challenge.miss=true;hint()}}},'Indice'));br.appendChild(h('button',{class:'btn',on:{click:()=>{challenge.miss=true;nextChallenge()}}},'Passer'));br.appendChild(h('button',{class:'btn',id:'accStart',hidden:'',on:{click:startChallenge}},'Rejouer'));tc.appendChild(br);
  tc.appendChild(h('div',{class:'acc-kbbox'},'<div class="acc-kb" id="accKb"></div>'));
  w.appendChild(tc);training=true;nextChallenge(true)}
function nextChallenge(first){if(!challenge)return;if(!first&&challenge.miss){challenge.score=Math.max(0,challenge.score-(done.length?1:0))}
  challenge.miss=false;done=[];picked.clear();attemptBad=false;errs=0;
  if(challenge.n>=challenge.total){training=false;const s=Math.round((performance.now()-challenge.t0)/1000);const best=st.get('defi',0);if(challenge.score>best)st.set('defi',challenge.score);
    root.querySelector('#accAsk').innerHTML='Score : '+challenge.score+' / '+challenge.total+'<small>'+s+' secondes · record : '+Math.max(best,challenge.score)+' / 10</small>';
    root.querySelector('#accFb').textContent='';root.querySelector('#accStart').hidden=false;chords=[];paint();return}
  challenge.n++;const l=challenge.src[Math.floor(Math.random()*challenge.src.length)];const k=Math.floor(Math.random()*12);const cs=build(l,k);
  const pool=cs.filter(x=>!x.run);const c=pool[Math.floor(Math.random()*pool.length)];chords=[c];cur=0;blind=true;
  root.querySelector('#accAsk').innerHTML='Jouez : '+esc(c.name)+'<small>Accord '+challenge.n+' sur '+challenge.total+' · vu dans « '+esc(l.t)+' »</small>';
  root.querySelector('#accFb').textContent='';buildKb();paint()}

/* notes jouées (PSR, clavier de l'ordinateur, grand clavier) */
function onNote(t,n){if(t==='on')down.add(n);else down.delete(n);if(view==='home'||view==='gammes'||root.offsetParent===null)return;
  const c=chords[cur];if(training&&c&&c.run){if(t==='on')runNote(n);return}evaluate()}

PDS.register({id:'accords',titre:'Accords',icone:'🎓',
  init(el,api){P=api;root=el;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);P.onNote(onNote);renderHome()},
  show(){if(view==='home')renderHome()},
  hide(){stopPlay();stopGam();down.clear()}});
})();
