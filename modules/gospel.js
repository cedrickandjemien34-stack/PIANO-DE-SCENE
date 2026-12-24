/* Piano de scène : onglet « Gospel », un cours complet en 9 chapitres.
   Complète le coach d'accords (onglet Accords, niveaux 5 et 6) avec ce qu'il n'a pas : le RYTHME, les deux mains qui jouent
   de vraies phrases, un cantique à réharmoniser, les réponses au chanteur, le shout et l'accompagnement d'un culte.
   Chapitre 8 : techniques entendues dans les vidéos de Kevin « KC » Conley (YouTube, PrettySimpleMusic), citées avec leur lien ;
   exercices réécrits, aucune leçon recopiée.
   Exercices écrits pour l'appli ; « Amazing Grace » (mélodie New Britain, XIXe siècle) est dans le domaine public.
   Ne touche qu'à ce fichier (pont window.PDS). Données : localStorage 'pds.gospel.*'. */
(function(){
'use strict';
const NS='pds.gospel.';
const st={get(k,d){try{const v=localStorage.getItem(NS+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(NS+k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- le cours (écrit en Do, transposé dans les 12 tonalités) ----------
   Leçon : m = [temps par mesure, divisions par temps], pick = divisions de la levée, bpm = tempo conseillé.
   s = suite d'accords : [nom, degré, main gauche, main droite]. Une main = « notes:durée » à la suite, r = silence, durée en divisions.
   Les deux mains d'un accord durent toujours le même temps. */
const rp=(s,n)=>Array(n).fill(s).join(' ');
const CH=[
 {t:'1 · Le rythme gospel',d:'Avant les beaux accords : le balancement.',l:[
  {id:'g1',t:'Le 12/8 lent, le cœur du gospel',m:[4,3],bpm:58,
   x:"Dans une ballade gospel, chaque temps se divise en trois : « 1-et-puis, 2-et-puis ». La main gauche pose le temps, la main droite répond sur les deux petites notes qui suivent.",
   tip:"Comptez à voix haute « un-et-puis, deux-et-puis ». La main droite reste légère : c'est la gauche qui porte.",
   w:"5 minutes main gauche seule avec le clic, puis les deux mains à 50, puis à 58.",
   s:[['C','I','C2:3 G2:3 C3:3 G2:3',rp('r:1 E4+G4+C5:1 E4+G4+C5:1',4)],['F','IV','F2:3 C3:3 F3:3 C3:3',rp('r:1 F4+A4+C5:1 F4+A4+C5:1',4)],['C','I','C2:3 G2:3 C3:3 G2:3',rp('r:1 E4+G4+C5:1 E4+G4+C5:1',4)],['G7','V7','G2:3 D3:3 G3:3 D3:3',rp('r:1 F4+G4+B4:1 F4+G4+B4:1',4)]]},
  {id:'g2',t:'La basse qui annonce l\'accord suivant',m:[4,3],bpm:63,
   x:"Un pianiste d'église ne joue pas seulement la fondamentale : sur le dernier temps, sa basse « annonce » l'accord qui arrive, avec une note voisine. La main droite tape les temps 2 et 4, comme les mains de l'assemblée.",
   tip:"Mi mène à Fa, Fa# mène à Sol, Si mène à Do : la dernière basse est toujours un demi-ton sous la suivante.",
   w:"Main gauche seule dans 3 tonalités. Cherchez à chaque fois la note juste en dessous de l'accord suivant.",
   s:[['C','I','C2:6 G2:3 E2:3','r:3 E4+G4+C5:3 r:3 E4+G4+C5:3'],['F','IV','F2:6 C3:3 F#2:3','r:3 F4+A4+C5:3 r:3 F4+A4+C5:3'],['G7','V7','G2:6 D3:3 B2:3','r:3 F4+G4+B4:3 r:3 F4+G4+B4:3'],['C7','I7','C3:6 G2:3 C3:3','r:3 E4+Bb4+C5:3 r:3 E4+Bb4+C5:3']]},
  {id:'g3',t:'La valse gospel (3 temps)',m:[3,3],bpm:80,
   x:"Beaucoup de cantiques sont à 3 temps. En gospel, on les balance : basse sur le 1, accords sur le 2 et le 3, et une petite note de plus, juste avant la mesure suivante, qui relance.",
   tip:"La petite note de relance est courte et tardive : « deux, trois-…-et ».",
   w:"Jouez-la en boucle en fredonnant un cantique à 3 temps que vous connaissez.",
   s:[['C','I','C2:9','r:3 E4+G4+C5:3 E4+G4+C5:2 E4+G4+C5:1'],['C7','I7','C2:9','r:3 E4+G4+Bb4:3 E4+G4+Bb4:2 E4+G4+Bb4:1'],['F','IV','F2:9','r:3 F4+A4+C5:3 F4+A4+C5:2 F4+A4+C5:1'],['Fm','IVm','F2:9','r:3 F4+Ab4+C5:3 F4+Ab4+C5:2 F4+Ab4+C5:1'],['C/G','I/V','G2:9','r:3 E4+G4+C5:3 E4+G4+C5:2 E4+G4+C5:1'],['G7','V7','G2:9','r:3 F4+G4+B4:3 F4+G4+B4:2 F4+G4+B4:1']]}]},
 {t:'2 · Faire bouger un accord',d:'Un seul accord écrit, mais la musique avance.',l:[
  {id:'g4',t:'Le balancement 1-4-1 dans la main droite',m:[4,3],bpm:60,
   x:"Quand la partition dit seulement « Do » pendant une mesure, le pianiste gospel glisse le 4 à l'intérieur (Do, Fa/Do, Do) pendant que la basse ne bouge pas. Même idée sur le Fa, avec Sib. C'est l'un des sons les plus reconnaissables de l'église.",
   tip:"Gardez le doigt du haut ou du bas sur la note commune, et laissez les autres se balancer.",
   w:"Prenez un chant de deux accords et remplacez chaque accord tenu par ce balancement.",
   s:[['C','I','C2+C3:12','E4+G4+C5:3 F4+A4+C5:3 E4+G4+C5:3 F4+A4+C5:2 E4+G4+C5:1'],['C7','I7','C2+C3:12','G4+Bb4+E5:3 A4+C5+F5:3 G4+Bb4+E5:6'],['F','IV','F2+F3:12','A4+C5+F5:3 Bb4+D5+F5:3 A4+C5+F5:3 Bb4+D5+F5:2 A4+C5+F5:1'],['C','I','C2+C3:12','G4+C5+E5:3 A4+C5+F5:3 G4+C5+E5:6']]},
  {id:'g5',t:'Marcher du 1 au 4, puis revenir',m:[4,3],bpm:60,
   x:"La « marche » : Do, Rém7, Ré#°7, Do7/Mi, et on arrive sur Fa. Un accord par temps, basse en octaves. Puis on redescend : Fa, Mim7, Rém7, Do. C'est ainsi qu'on lance un refrain ou qu'on remplit une fin de phrase.",
   tip:"À l'aller, la basse monte Do Ré Ré# Mi Fa. La main droite reste groupée et monte à peine.",
   w:"Apprenez l'aller dans 4 tonalités avant d'ajouter le retour.",
   s:[['C','I','C2+C3:12','E4+G4+C5:9 E4+G4+C5:3'],['C','I','C2+C3:3','E4+G4+C5:3'],['Dm7','II','D2+D3:3','F4+A4+C5:3'],['D#°7','#II°','D#2+D#3:3','F#4+A4+C5:3'],['C7/E','I7/III','E2+E3:3','G4+Bb4+C5:3'],['F','IV','F2+F3:12','A4+C5+F5:9 A4+C5+F5:3'],['Fmaj7','IV','F2+F3:3','A4+C5+E5:3'],['Em7','III','E2+E3:3','G4+B4+D5:3'],['Dm7','II','D2+D3:3','F4+A4+C5:3'],['C','I','C2+C3:3','E4+G4+C5:3']]},
  {id:'g6',t:'Le turnaround 1-6-2-5',m:[4,3],bpm:66,
   x:"Le « turnaround » tourne en rond entre deux couplets : Do, La7, Rém9, Sol13, et on recommence. Une seule main droite de trois notes suffit, elle bouge à peine.",
   tip:"Le La7 contient Fa (5te augmentée) : cette note tire vers le Mi de Rém9.",
   w:"Laissez tourner la boucle deux minutes sans vous arrêter : c'est la situation réelle, pendant qu'on parle ou qu'on prie.",
   s:[['C6/9','I','C2:5 G2:1','E4+A4+D5:5 E4+A4+D5:1'],['A7(#5)','VI7','A2:5 A2:1','G4+C#5+F5:5 G4+C#5+F5:1'],['Dm9','II','D2:5 A2:1','F4+C5+E5:5 F4+C5+E5:1'],['G13','V','G2:5 G2:1','F4+B4+E5:5 F4+B4+E5:1']]}]},
 {t:'3 · Les accords de passage',d:'Les règles pour aller de n\'importe quel accord à n\'importe quel autre.',l:[
  {id:'g7',t:'Règle 1 : le diminué, un demi-ton en dessous',m:[4,3],bpm:60,
   x:"Pour arriver sur un accord, jouez juste avant l'accord diminué situé un demi-ton plus bas. Vers Lam : Sol#°7. Vers Fa : Mi°7. Vers Sol : Fa#°7. L'onglet Accords vous l'a montré vers le 2 ; ici on l'applique partout.",
   tip:"Trouvez d'abord la basse (un demi-ton sous l'arrivée), puis empilez des tierces mineures.",
   w:"Prenez n'importe quel chant et mettez un diminué avant UN accord par ligne. Pas plus.",
   s:[['C','I','C3:6','E4+G4+C5:6'],['G#°7','#V°','G#2:6','F4+B4+D5:6'],['Am7','VI','A2:6','G4+C5+E5:6'],['E°7','III°','E2:6','G4+Bb4+Db5:6'],['Fmaj7','IV','F2:6','A4+C5+E5:6'],['F#°7','#IV°','F#2:6','A4+C5+Eb5:6'],['C/G','I/V','G2:6','G4+C5+E5:6'],['G13','V','G2+F3:6','A4+B4+E5:6'],['C6/9','I','C3+G3:12','A4+D5+E5:12']]},
  {id:'g8',t:'Règle 2 : le 2-5 de l\'accord qui arrive',m:[4,3],bpm:60,
   x:"Chaque accord peut avoir son propre 2-5. Pour aller au 4 (Fa) : Solm9 puis Do13. Et pour revenir au 1 par la « porte de derrière » : Fam9 puis Sib13. À eux deux, ils donnent tout de suite un son gospel moderne.",
   tip:"Solm9 et Do13 : une seule note change dans la main droite (Fa descend à Mi). Fam9 et Sib13 : Mib descend à Ré.",
   w:"Apprenez les deux 2-5 séparément, puis enchaînez.",
   s:[['Cmaj9','I','C3+G3:12','D4+E4+G4+B4:12'],['Gm9','II du IV','G2:6','F4+A4+Bb4+D5:6'],['C13','V du IV','C3:6','E4+A4+Bb4+D5:6'],['Fmaj9','IV','F2+C3:12','E4+G4+A4+C5:12'],['Fm9','IVm','F2:6','Eb4+G4+Ab4+C5:6'],['Bb13','♭VII','Bb2:6','D4+G4+Ab4+C5:6'],['Cmaj9','I','C3+G3:12','D4+E4+G4+B4:12']]},
  {id:'g9',t:'Règle 3 : la chaîne de dominantes',m:[4,3],bpm:63,
   x:"Mi7, La7, Ré7, Sol7, Do : chaque accord pousse le suivant. Avec les bonnes notes, la main droite descend simplement en demi-tons, toujours presque la même forme. Très spectaculaire, et facile une fois la forme trouvée.",
   tip:"Regardez la note du haut : Sol, Fa#, Fa, Mi, Ré. La main entière glisse.",
   w:"Main droite seule jusqu'à ce que la glissade soit automatique, puis la basse.",
   s:[['E7(#9)','III7','E2:6','G#4+D5+G5:6'],['A13','VI7','A2:6','G4+C#5+F#5:6'],['D7(#9)','II7','D2:6','F#4+C5+F5:6'],['G13','V7','G2:6','F4+B4+E5:6'],['C6/9','I','C2+G2:12','E4+A4+D5:12']]},
  {id:'g10',t:'La ligne cachée : 5, 5#, 6, 7♭',m:[4,3],bpm:58,
   x:"Une seule note bouge dans l'accord de Do : Sol, Sol#, La, Sib, puis La sur le Fa, Lab sur le Fam, et Sol pour finir. L'oreille suit cette petite ligne, et le public frissonne.",
   tip:"Jouez la note qui bouge un peu plus fort que les autres.",
   w:"Chantez la ligne pendant que vous jouez : Sol, Sol#, La, Sib, La, Lab, Sol.",
   s:[['C','I','C2+C3:3','G4+C5+E5:3'],['C(#5)','I+','C2+C3:3','G#4+C5+E5:3'],['C6','I6','C2+C3:3','A4+C5+E5:3'],['C7','I7','C2+C3:3','Bb4+C5+E5:3'],['F','IV','F2+F3:6','A4+C5+F5:6'],['Fm','IVm','F2+F3:6','Ab4+C5+F5:6'],['C','I','C2+C3:12','G4+C5+E5:12']]}]},
 {t:'4 · Transformer un cantique',d:'« Amazing Grace », du recueil de chants au son gospel.',l:[
  {id:'g11',t:'Étape 1 : la mélodie et trois accords',m:[3,3],pick:3,bpm:76,
   x:"On part du cantique tout simple : la mélodie en haut de la main droite, une basse par mesure, presque uniquement Do, Fa et Sol. Il faut bien le connaître ainsi avant de l'habiller.",
   tip:"La mélodie doit chanter plus fort que les autres notes de la main droite.",
   w:"Chantez en jouant. Si vous ne pouvez pas chanter, c'est trop vite.",
   s:[['C','I','r:3','G4:3'],['C','I','C3:9','E4+C5:6 E5:2 C5:1'],['C','I','C3:9','G4+E5:6 D5:3'],['F','IV','F2:9','F4+C5:6 A4:3'],['C','I','C3:9','E4+G4:6 G4:3'],['C','I','C3:9','E4+C5:6 E5:2 C5:1'],['C','I','C3:9','G4+E5:6 D5:3'],['G','V','G2:9','B4+G5:9'],['G','V','G2:9','B4+G5:6 E5:3'],
      ['C','I','C3:9','C5+G5:6 E5:2 C5:1'],['C','I','C3:9','G4+E5:6 D5:3'],['F','IV','F2:9','F4+C5:6 A4:3'],['C','I','C3:9','E4+G4:6 G4:3'],['Am','VI','A2:9','E4+C5:6 E5:2 C5:1'],['C/G','I/V','G2:6','G4+E5:6'],['G7','V7','G2:3','F4+B4+D5:3'],['C','I','C3:9','E4+G4+C5:9'],['C','I','C3:6','E4+G4+C5:6']]},
  {id:'g12',t:'Étape 2 : la première moitié s\'habille',m:[3,3],pick:3,bpm:70,
   x:"Même mélodie, mais chaque accord mène au suivant : Do7/Mi pousse vers Fa, Lam7 remplace un Do trop long, Ré9 pousse vers Sol, et Sol se joue d'abord suspendu. La mélodie, elle, n'a pas changé d'une note.",
   tip:"Pour chaque nouvel accord, vérifiez que la note de la mélodie en fait partie : c'est LA règle de la réharmonisation.",
   w:"Alternez la version simple et la version habillée pour entendre la différence.",
   s:[['C','I','r:3','G4:3'],['C','I','C3+G3:9','E4+G4+C5:6 E5:2 C5:1'],['C7/E','I7/III','E2:9','G4+Bb4+E5:6 D5:3'],['Fmaj7','IV','F2+C3:9','E4+A4+C5:6 A4:3'],['C','I','C3+G3:9','E4+G4:6 G4:3'],['Am7','VI','A2+E3:9','G4+C5:6 E5:2 C5:1'],['D9','II7','D3:9','F#4+C5+E5:6 D5:3'],['G9sus','V','G2+F3:9','A4+C5+G5:9'],['G9','V','G2+F3:6','A4+B4+G5:6']]},
  {id:'g13',t:'Étape 3 : la fin, plein gospel',m:[3,3],pick:3,bpm:63,
   x:"La deuxième moitié avec tout ce que vous savez faire : substitution tritonique (Solb7 vers Fa), diminué de passage, Mi7/Sol# vers Lam, et la fin surprise Lab, Sib, Do sous la dernière note tenue.",
   tip:"Ralentissez sur les trois derniers accords et laissez-les sonner à la pédale.",
   w:"Enchaînez l'étape 2 puis l'étape 3 : vous avez le couplet entier.",
   s:[['C7','I7','r:3','E5:3'],['C7','I7','C2+G2:9','Bb4+E5+G5:6 E5:2 C5:1'],['C7/E','I7/III','E2:6','G4+Bb4+E5:6'],['Gb7(#5)','♭V7','Gb2:3','E4+Bb4+D5:3'],['Fmaj7','IV','F2+C3:6','E4+A4+C5:6'],['F#°7','#IV°','F#2:3','C4+Eb4+A4:3'],['C/G','I/V','G2:6','C4+E4+G4:6'],['E7(#9)/G#','III7','G#2:3','B3+D4+G4:3'],['Am7','VI','A2+E3:9','E4+G4+C5:6 E5:2 C5:1'],['D9','II7','D2+A2:6','F#4+C5+E5:6'],['G7','V7','G2:3','F4+B4+D5:3'],['Abmaj7','♭VI','Ab2+Eb3:9','Eb4+G4+C5:9'],['Bb9','♭VII','Bb2+F3:9','D4+Ab4+C5:9'],['C6/9','I','C2+G2:15','D4+E4+A4+C5:15']]}]},
 {t:'5 · Répondre au chanteur',d:'Les petites phrases entre deux lignes du chant.',l:[
  {id:'g14',t:'La note écrasée (Mib vers Mi)',m:[4,3],bpm:58,
   x:"Le goût blues du gospel : on écrase une note noire juste avant la bonne note. Sur Do : Mib vers Mi. Sur Fa : Lab vers La. Ici, on la joue d'abord lentement, dans le rythme.",
   tip:"Le même mouvement partout : tierce mineure, puis tierce majeure. Quand c'est sûr, faites-la de plus en plus courte.",
   w:"Trouvez la note écrasée des accords de Do, Fa et Sol sans regarder.",
   s:[['C7','I7','C2+G2:6 C2+Bb2:6','r:3 Eb4:1 E4:1 G4:1 C5:3 A4:1 G4:2'],['F7','IV7','F2+C3:6 F2+Eb3:6','r:3 Ab4:1 A4:1 C5:1 D5:3 C5:1 A4:2'],['C7','I7','C2+G2:6 C2+Bb2:6','r:3 Eb5:1 E5:1 G5:1 E5:3 C5:1 A4:2'],['G7','V7','G2+D3:6 G2+F3:6','r:3 Bb4:1 B4:1 D5:1 F5:3 D5:1 B4:2']]},
  {id:'g15',t:'Laisser chanter, puis répondre',m:[4,3],bpm:60,
   x:"La règle d'or de l'accompagnement : quand la voix chante, on tient l'accord. Quand elle respire, on répond avec une petite phrase. Ici : deux temps d'accord (la voix), deux temps de réponse (vous).",
   tip:"Do Ré Mi Sol La (la pentatonique) marche sur les quatre accords. Pas besoin de changer de gamme.",
   w:"Chantez « Seigneur… » sur les deux premiers temps, et répondez au piano sur les deux suivants. Puis inventez vos propres réponses.",
   s:[['C','I','C2+C3:12','E4+G4+C5:6 G5:1 E5:1 D5:1 C5:2 A4:1'],['F','IV','F2+F3:12','F4+A4+C5:6 A4:1 C5:1 D5:1 F5:2 D5:1'],['C','I','C2+C3:12','E4+G4+C5:6 E5:1 Eb5:1 D5:1 C5:2 A4:1'],['G9sus','V','G2+G3:12','F4+A4+C5:6 D5:1 C5:1 A4:1 G4:3']]},
  {id:'g16',t:'Répondre en tierces et en sixtes',m:[4,3],bpm:60,
   x:"À deux notes, la réponse devient une petite chorale. Les tierces montent sur Do7 et Fa7, les sixtes redescendent vers Do. C'est doux, vocal, et ça ne couvre jamais le chanteur.",
   tip:"Gardez l'écart entre les deux doigts et déplacez toute la main.",
   w:"Montez et descendez la gamme de Do en tierces, puis en sixtes, avant de lancer l'exercice.",
   s:[['C7','I7','C2+C3:12','E4+G4:3 F4+A4:3 G4+Bb4:6'],['F7','IV7','F2+F3:12','A4+C5:3 Bb4+D5:3 C5+Eb5:6'],['C','I','C2+C3:12','G4+E5:3 F4+D5:3 E4+C5:6'],['G7','V7','G2+G3:12','F4+D5:3 D4+B4:3 F4+B4:6']]}]},
 {t:'6 · Le shout (louange rapide)',d:'Quand l\'église se lève : tempo vif, basse qui court.',l:[
  {id:'g17',t:'La basse qui court',m:[4,2],bpm:112,
   x:"Dans le shout, la main gauche ne s'arrête jamais : une note par temps, qui monte et redescend l'accord avec la 6te et la 7e mineure. C'est elle qui fait danser.",
   tip:"Bras souple, notes courtes. Si le bras durcit, ralentissez.",
   w:"Main gauche seule : 90, puis 100, puis 112. Montez au-dessus de 140 quand c'est solide.",
   s:[['C7','I7','C2:2 E2:2 G2:2 A2:2','E4+Bb4+C5:8'],['C7','I7','Bb2:2 A2:2 G2:2 E2:2','E4+Bb4+C5:8'],['F7','IV7','F2:2 A2:2 C3:2 D3:2','Eb4+A4+C5:8'],['F7','IV7','Eb3:2 D3:2 C3:2 A2:2','Eb4+A4+C5:8'],['G7','V7','G2:2 B2:2 D3:2 E3:2','F4+B4+D5:8'],['G7','V7','F3:2 D3:2 B2:2 G2:2','F4+B4+D5:8'],['C7','I7','C3:2 Bb2:2 A2:2 G2:2','E4+Bb4+C5:8'],['C7','I7','E2:2 D2:2 C2:4','E4+Bb4+C5:8']]},
  {id:'g18',t:'La main droite à contretemps',m:[4,2],bpm:108,
   x:"La main droite joue entre les temps, là où les mains frappent en double. Main gauche sur le temps, main droite juste après : « boum-tac, boum-tac ».",
   tip:"Accords très courts, comme si la touche brûlait.",
   w:"Tapez d'abord le rythme sur la table : gauche, droite, gauche, droite. Puis au clavier.",
   s:[['C7','I7','C2:2 G2:2 C2:2 G2:2',rp('r:1 E4+Bb4+C5:1',4)],['F7','IV7','F2:2 C3:2 F2:2 C3:2',rp('r:1 Eb4+A4+C5:1',4)],['C7','I7','C2:2 G2:2 C2:2 G2:2',rp('r:1 E4+Bb4+C5:1',4)],['G7','V7','G2:2 D3:2 G2:2 D3:2',rp('r:1 F4+B4+D5:1',4)]]},
  {id:'g19',t:'Le tour de shout complet',m:[4,2],bpm:112,
   x:"Le grand tour de huit mesures : 1, 1-7e, 4, 4#°, 1 sur basse 5, 6, 2-5, et le coup final. La basse court, la main droite claque à contretemps, et tout le monde s'arrête ensemble à la fin.",
   tip:"La dernière mesure est un silence joué : un seul coup, puis rien. Le silence fait partie du shout.",
   w:"Deux mesures à la fois, puis quatre, puis le tour entier en boucle.",
   s:[['C','I','C2:2 E2:2 G2:2 E2:2',rp('r:1 E4+G4+C5:1',4)],['C7','I7','C2:2 D2:2 D#2:2 E2:2',rp('r:1 G4+Bb4+E5:1',4)],['F7','IV7','F2:2 A2:2 C3:2 A2:2',rp('r:1 A4+C5+Eb5:1',4)],['F#°7','#IV°','F#2:2 A2:2 C3:2 A2:2',rp('r:1 A4+C5+Eb5:1',4)],['C/G','I/V','G2:2 C3:2 E3:2 C3:2',rp('r:1 G4+C5+E5:1',4)],['A7','VI7','A2:2 C#3:2 E3:2 C#3:2',rp('r:1 G4+C#5+E5:1',4)],['D7','II7','D2:2 F#2:2',rp('r:1 F#4+C5+D5:1',2)],['G7','V7','G2:2 B2:2',rp('r:1 F4+B4+D5:1',2)],['C7','I7','C2+C3:1 r:7','E4+Bb4+C5:1 r:7']]}]},
 {t:'7 · Accompagner le culte',d:'Parole, adoration, dernier refrain.',l:[
  {id:'g20',t:'Jouer derrière la parole',m:[4,2],bpm:52,
   x:"Pendant une prière ou une prédication, le piano tient un tapis : quatre accords très ouverts, un par mesure, sans mélodie. Le passage de Fa majeur à Fa mineur donne l'émotion sans prendre la place de la voix.",
   tip:"Pédale, toucher très doux. Si on remarque le piano, c'est qu'il joue trop fort.",
   w:"Laissez tourner cinq minutes sous une lecture biblique à voix haute, chez vous.",
   s:[['Cadd9','I','C2+G2:8','E4+G4+D5:8'],['Am11','VI','A2+E3:8','G4+C5+D5:8'],['Fmaj9','IV','F2+C3:8','G4+A4+E5:8'],['Fm6/9','IVm','F2+C3:8','G4+Ab4+D5:8']]},
  {id:'g21',t:'La louange moderne : deux notes qui ne bougent pas',m:[4,2],bpm:72,
   x:"Dans la louange d'aujourd'hui, Do et Sol restent en haut de la main droite pendant que la basse et une note du milieu changent : 4, 5sus, 6, 1/3. Le son est large et calme.",
   tip:"Laissez le petit doigt et le pouce presque collés : seul un doigt du milieu travaille.",
   w:"Jouez-la avec une nappe de fond (onglet Jouer) et montez l'intensité à chaque tour.",
   s:[['Fadd9','IV','F2:3 C3:3 F2:2','C5+F5+G5:3 C5+F5+G5:3 C5+F5+G5:2'],['Gsus4','V','G2:3 D3:3 G2:2','C5+D5+G5:3 C5+D5+G5:3 C5+D5+G5:2'],['Am7','VI','A2:3 E3:3 A2:2','C5+E5+G5:3 C5+E5+G5:3 C5+E5+G5:2'],['C/E','I/III','E2:3 G2:3 E2:2','C5+E5+G5:3 C5+E5+G5:3 C5+E5+G5:2']]},
  {id:'g22',t:'Le vamp qui monte d\'un demi-ton',m:[4,3],bpm:69,
   x:"À la fin d'un chant, on répète une petite boucle (le « vamp »), puis on la rejoue un demi-ton plus haut, et la chorale explose. La clé : le 5 de la nouvelle tonalité (ici Lab13), joué sur la dernière mesure.",
   tip:"Pour monter d'un demi-ton, le 5 de la nouvelle tonalité est aussi le ♭6 de l'ancienne.",
   w:"Montez trois fois de suite : Do, Réb, Ré, Mib. L'onglet Transitions en montre d'autres.",
   s:[['C','I','C2+C3:6','G4+C5+E5:3 G4+C5+E5:3'],['F/C','IV/I','C2+C3:6','A4+C5+F5:3 A4+C5+F5:3'],['C','I','C2+C3:6','G4+C5+E5:6'],['Ab13','V (nouv.)','Ab2:6','Gb4+C5+F5:6'],['Db','I (nouv.)','Db2+Db3:6','Ab4+Db5+F5:3 Ab4+Db5+F5:3'],['Gb/Db','IV/I','Db2+Db3:6','Bb4+Db5+Gb5:3 Bb4+Db5+Gb5:3'],['Db','I','Db2+Db3:12','Ab4+Db5+F5:12']]}]},
 {t:'8 · Les idées de Kevin KC Conley',d:'Des techniques expliquées sur sa chaîne YouTube PrettySimpleMusic, mises en exercices.',l:[
  {id:'k1',t:'Une seule forme de main pour suivre le prédicateur',m:[4,3],bpm:66,src:['CdCvUR7TmYE','Play Gospel Preaching Chords'],
   x:"L'idée de KC : un seul accord de 9e suffit. À gauche, la basse puis les deux notes qui comptent (la 3e et la 7e). À droite, Do Ré Sol Do. On déplace cette forme sur le ♭3 et sur le 4. Puis la main droite reste sur la forme du ♭3 pendant que la gauche passe par le 6, le 2 et le 5 : on dirait trois accords savants.",
   tip:"Sur La, Ré et Sol, la main droite ne bouge pas du tout. À gauche, les deux notes du haut descendent d'un demi-ton à chaque fois.",
   w:"Apprenez la forme de l'accord dans les 12 tonalités avant de l'enchaîner. Puis répondez à une prédication, chez vous.",
   s:[['C9','I','C2:3 E3+Bb3:9','r:3 C4+D4+G4+C5:9'],['Eb9','♭III','Eb2:3 G3+Db4:3','r:3 Eb4+F4+Bb4+Eb5:3'],['F9','IV','F2:3 A3+Eb4:3','r:3 F4+G4+C5+F5:3'],['C9','I','C2:3 E3+Bb3:9','r:3 C4+D4+G4+C5:9'],['A7alt','VI7','A2:3 G3+C#4:3','r:3 Eb4+F4+Bb4+Eb5:3'],['D7alt','II7','D2:3 F#3+C4:3','r:3 Eb4+F4+Bb4+Eb5:3'],['G7alt','V7','G2:3 F3+B3:9','r:3 Eb4+F4+Bb4+Eb5:9'],['C9','I','C2:3 E3+Bb3:9','r:3 C4+D4+G4+C5:9']]},
  {id:'k2',t:'La formule 5-4-3',m:[4,3],bpm:60,src:['m0p-n0wgzV4','TransFormula System'],
   x:"KC pense en formules de chiffres. Celle-ci : 5, 4, 3, avec le 3 joué MAJEUR. En Do : Sol, Fa, Mi. Ce Mi majeur surprend l'oreille et ouvre la porte vers le 6 (Lam), vers le 4 ou vers le 1.",
   tip:"C'est le Sol# du Mi majeur qui fait tout l'effet. Faites-le chanter.",
   w:"Remplacez un Do trop long par 5-4-3 dans un chant que vous connaissez.",
   s:[['C','I','C2+C3:12','C4+E4+G4:12'],['G','V','G2+G3:3','D4+G4+B4:3'],['F','IV','F2+F3:3','C4+F4+A4:3'],['E','III','E2+E3:6','B3+E4+G#4:6'],['Am','VI','A2+E3:12','C4+E4+A4:12'],['G','V','G2+G3:3','D4+G4+B4:3'],['F','IV','F2+F3:3','C4+F4+A4:3'],['E','III','E2+E3:6','B3+E4+G#4:6'],['F','IV','F2+F3:6','C4+F4+A4:6'],['Fm','IVm','F2+F3:3','C4+F4+Ab4:3'],['G7','V7','G2+G3:3','B3+F4+G4:3'],['C','I','C2+C3:12','C4+E4+G4:12']]},
  {id:'k3',t:'La formule 4-3 et 6-5',m:[4,3],bpm:63,src:['m0p-n0wgzV4','TransFormula System'],
   x:"Sur n'importe quel accord majeur, on peut arriver d'en haut avec deux notes à la fois : le 4 descend sur le 3 et le 6 descend sur le 5. Sur Do : Fa-La glisse vers Mi-Sol. Sur Fa : Sib-Ré vers La-Do. Sur Sol : Do-Mi vers Si-Ré.",
   tip:"Comptez les chiffres à partir de l'accord joué, pas à partir de la tonalité.",
   w:"Nommez un accord majeur au hasard, trouvez son 4-3 et son 6-5 en moins de trois secondes.",
   s:[['C','I','C2+G2:12','F4+A4+C5:3 E4+G4+C5:6 F4+A4:1 E4+G4:2'],['F','IV','F2+C3:12','F4+Bb4+D5:3 F4+A4+C5:6 Bb4+D5:1 A4+C5:2'],['C','I','C2+G2:12','F4+A4+C5:3 E4+G4+C5:6 F4+A4:1 E4+G4:2'],['G','V','G2+D3:12','G4+C5+E5:3 G4+B4+D5:6 C5+E5:1 B4+D5:2']]},
  {id:'k4',t:'Le « slur » : contourner la note d\'arrivée',m:[4,3],bpm:56,src:['RWQrje7OsNY','How to ADD Slurs to ANY Song'],
   x:"Avant d'arriver sur une note, jouez celle du dessus, montez d'un demi-ton, revenez, puis posez-vous. Vers le Do : Ré Mib Ré Do. Vers le Sol : La Sib La Sol. KC l'utilise surtout avant le 1 et avant le 5 : ce sont les deux endroits où ça marche toujours.",
   tip:"Lié, sans relever la main, comme une voix qui tourne autour de la note.",
   w:"Prenez une comptine toute simple et mettez un slur avant chaque 1 et chaque 5.",
   s:[['C','I','C2+G2:12','E5:3 D5:1 Eb5:1 D5:1 C5:6'],['C/E','I/III','E2+C3:12','C5:3 A4:1 Bb4:1 A4:1 G4:6'],['F','IV','F2+C3:12','A4:3 D5:1 Eb5:1 D5:1 C5:6'],['G','V','G2+D3:12','B4:3 A4:1 Bb4:1 A4:1 G4:6']]},
  {id:'k5',t:'Garder la note du haut, passer par le diminué',m:[4,3],bpm:58,src:['m0p-n0wgzV4','TransFormula System'],
   x:"Le chanteur tient une longue note ? Gardez-la en haut et changez l'accord dessous : majeur, diminué, majeur. La note ne bouge pas, mais tout s'anime autour d'elle. Ça marche sur chaque accord majeur, et ça fait patienter pendant qu'on parle.",
   tip:"Le petit doigt reste collé à sa touche, les autres doigts bougent dessous.",
   w:"Faites-le sur les 12 accords majeurs, un par un, sans rythme d'abord.",
   s:[['C','I','C2+C3:3','E4+G4+C5:3'],['C°7','I°','C2+C3:3','Eb4+Gb4+A4+C5:3'],['C','I','C2+C3:6','E4+G4+C5:6'],['F','IV','F2+F3:3','A4+C5+F5:3'],['F°7','IV°','F2+F3:3','Ab4+B4+D5+F5:3'],['F','IV','F2+F3:6','A4+C5+F5:6'],['G','V','G2+G3:3','B4+D5+G5:3'],['G°7','V°','G2+G3:3','Bb4+Db5+E5+G5:3'],['G7','V7','G2+G3:6','B4+D5+F5+G5:6'],['C','I','C2+C3:12','G4+C5+E5:12']]},
  {id:'k6',t:'Monter avec deux accords voisins',m:[4,3],bpm:56,src:['FqwLsSqWIBU','5 Levels Of Passing Chords'],
   x:"Pour voyager sur le clavier en restant sur un seul accord, alternez-le avec l'accord mineur juste au-dessus : Do, Rém, Do, Rém… en changeant de renversement à chaque fois. La main monte (ou descend) comme sur un escalier.",
   tip:"Une forme sur deux est votre vrai accord : posez l'accent dessus.",
   w:"KC conseille une tonalité par mois : en un an, vous jouez partout. Commencez par celle de votre église.",
   s:[['C','I','C2+C3:12','C4+E4+G4:2 D4+F4+A4:2 E4+G4+C5:2 F4+A4+D5:2 G4+C5+E5:2 A4+D5+F5:2'],['C','I','C2+C3:12','C5+E5+G5:12'],['F','IV','F2+F3:12','A4+C5+F5:2 G4+Bb4+D5:2 F4+A4+C5:2 D4+G4+Bb4:2 C4+F4+A4:4'],['G7','V7','G2+G3:12','B3+F4+G4:6 D4+F4+B4:6']]}]},
 {t:'9 · KC : les accords qui montrent le chemin',d:'Des basses qui marchent pour relier deux accords simples. Tiré de ses vidéos, exercices écrits pour l\'appli.',l:[
  {id:'p1',t:'L\'accord majeur juste en dessous',m:[4,3],bpm:60,src:['fZjRbDDWKkU','5 Ways to Play Worship Chords'],
   x:"Pour annoncer un accord, jouez un accord majeur dont la basse est un demi-ton sous l'arrivée : Mi/Sol# annonce Lam, Do/Mi annonce Fa, Ré/Fa# annonce Sol, La/Do# annonce Rém, Sol/Si annonce Do. Rien que des accords de trois notes.",
   tip:"La basse joue la 3e de l'accord. C'est elle qui tire vers la suite.",
   w:"Prenez un chant à quatre accords et mettez un de ces accords avant chaque changement.",
   s:[['C','I','C2+C3:6','C4+E4+G4:6'],['E/G#','III/5♯','G#2+G#3:6','B3+E4+G#4:6'],['Am','VI','A2+A3:12','C4+E4+A4:12'],['C/E','I/III','E2+E3:6','C4+E4+G4:6'],['F','IV','F2+F3:6','C4+F4+A4:6'],['D/F#','II/4♯','F#2+F#3:6','D4+F#4+A4:6'],['G','V','G2+G3:6','D4+G4+B4:6'],['A/C#','VI/1♯','C#3:6','E4+A4+C#5:6'],['Dm','II','D3:6','F4+A4+D5:6'],['G/B','V/VII','B2:6','D4+G4+B4:6'],['C','I','C3:6','E4+G4+C5:6']]},
  {id:'p2',t:'La basse qui descend 5-4-3-2, hier et aujourd\'hui',m:[4,3],bpm:58,src:['XeYUI-6QZZo','Gospel Passing Chords, Then vs NOW'],
   x:"KC joue la même phrase comme dans les années 70, puis plus moderne. D'abord la version simple : la basse descend Sol, Fa, Mi, Ré. Ensuite on remplace le milieu par un 3-6-2 : Mi, La, Ré. L'arrivée est la même, mais le chemin est plus riche.",
   tip:"Sur le Mi et le La, la main droite ne change que deux notes : Ré devient Do#, puis on ajoute Mi.",
   w:"Jouez la version simple au premier couplet et la version riche au dernier.",
   s:[['C/G','I/V','G2+G3:6','E4+G4+C5:6'],['G/F','V/IV','F2+F3:6','D4+G4+B4:6'],['C/E','I/III','E2+E3:6','C4+E4+G4:6'],['Dm7b5','II','D2+D3:6','C4+F4+Ab4:6'],['G7','V7','G2+G3:12','B3+F4+G4:12'],['C','I','C2+C3:12','C4+E4+G4:12'],['C/G','I/V','G2+G3:6','E4+G4+C5:6'],['Em7b5','III','E2+E3:3','G4+Bb4+D5:3'],['A7(b9)','VI7','A2+A3:3','G4+Bb4+C#5+E5:3'],['Dm7b5','II','D3:6','F4+Ab4+C5:6'],['G7(b9)','V7','G2+G3:6','F4+Ab4+B4:6'],['C','I','C2+C3:12','E4+G4+C5:12']]},
  {id:'p3',t:'Remplacer le 5 par 2/1 puis 5/7',m:[4,3],bpm:60,src:['WLW4FF9CYW8','Advanced CCM & Gospel PASSING Chords'],
   x:"Au lieu de jouer simplement le Sol (le 5), jouez deux accords : Ré majeur avec Do à la basse, puis Sol avec Si à la basse. La basse descend Do, Si, et le Fa# donne une couleur lumineuse. Puis le 3 avec quinte augmentée pousse vers le 6.",
   tip:"Do reste à la basse sous le Ré majeur : ne cherchez pas à corriger, c'est ce frottement qu'on veut.",
   w:"Cherchez dans vos chants tous les longs accords de 5 et remplacez-les.",
   s:[['C','I','C2+C3:12','G4+C5+E5:12'],['D/C','II/I','C2+C3:6','F#4+A4+D5:6'],['G/B','V/VII','B2:6','G4+B4+D5:6'],['C','I','C2+C3:12','G4+C5+E5:12'],['D/C','II/I','C2+C3:6','F#4+A4+D5:6'],['G/B','V/VII','B2:6','G4+B4+D5:6'],['E7(#5)','III7','E2+D3:12','G#4+C5+E5:12'],['Am9','VI','A2+G3:12','C4+E4+B4:12']]},
  {id:'p4',t:'La basse qui descend par demi-tons',m:[4,3],bpm:58,src:['nDIoa82SU2o','How To Play Chromatic Worship Grooves'],
   x:"La basse descend Do, Si, Sib, La, Lab, Sol, et la main droite trouve un accord simple pour chaque marche : Do, Sol, Solm, Rém, Fam, Do. À chaque fois, une ou deux notes seulement bougent.",
   tip:"Pensez à la main droite comme à un chœur : chaque voix descend le moins possible.",
   w:"Idéal pour un début de chant ou un moment de prière. Apprenez d'abord la basse seule.",
   s:[['C','I','C3:6','G4+C5+E5:6'],['G/B','V/VII','B2:6','G4+B4+D5:6'],['Gm/Bb','Vm/♭7','Bb2:6','G4+Bb4+D5:6'],['Dm/A','II/VI','A2:6','F4+A4+D5:6'],['Fm/Ab','IVm/♭6','Ab2:6','F4+Ab4+C5:6'],['C/G','I/V','G2:6','E4+G4+C5:6'],['G7','V7','G2+G3:6','D4+F4+B4:6'],['C','I','C2+C3:6','E4+G4+C5:6']]},
  {id:'p5',t:'Le 4 qui tombe sur le 3, en chaîne',m:[4,3],bpm:58,src:['vZ05K2Xo5Ys','Instant Passing Chords for ANY Genre'],
   x:"La main gauche joue 4 puis 3, la main droite joue le 5 puis le 1 : Sol/Fa se résout sur Do/Mi. Descendez d'un ton et recommencez : Fa/Mib vers Sib/Ré, puis Mib/Réb vers Lab/Do. La basse descend toute la gamme chromatique, sans jamais sonner faux.",
   tip:"Ce sont toujours les deux mêmes gestes, déplacés d'un ton.",
   w:"Continuez la chaîne tout seul jusqu'à revenir au point de départ.",
   s:[['G/F','V/IV','F2+F3:6','G4+B4+D5:6'],['C/E','I/III','E2+E3:6','G4+C5+E5:6'],['F/Eb','IV/♭3','Eb2+Eb3:6','F4+A4+C5:6'],['Bb/D','♭VII/II','D2+D3:6','F4+Bb4+D5:6'],['Eb/Db','♭III/♭2','Db2+Db3:6','Eb4+G4+Bb4:6'],['Ab/C','♭VI/I','C2+C3:6','Eb4+Ab4+C5:6'],['G7','V7','G2+G3:6','D4+F4+B4:6'],['C','I','C2+C3:6','E4+G4+C5:6']]}]},
 {t:'10 · KC : les 2-5-1 et leurs cousins',d:'Des 2-5-1, 3-6 et 7-3-6 construits avec des formes très simples.',l:[
  {id:'q1',t:'Majeur, diminué, puis on monte ou on descend',m:[4,3],bpm:60,src:['1gqoeK1l5oE','Play 72 Chord Progressions'],
   x:"Le 2-5-1 le plus facile de KC. Sur la basse Ré, jouez Fa majeur. Sur la basse Sol, le même Fa devient diminué. Pour arriver en majeur, montez la forme d'un ton : Sol sur la basse Do. Pour arriver en mineur, descendez-la d'un ton : Mib sur la basse Do.",
   tip:"Main droite : majeur, diminué, puis un ton plus haut (majeur) ou un ton plus bas (mineur). C'est tout.",
   w:"Vers les 12 notes d'arrivée, en majeur et en mineur : cela fait déjà 24 enchaînements.",
   s:[['Dm7','II','D2+D3:6','F4+A4+C5:6'],['G7(b9)','V7','G2+G3:6','F4+Ab4+B4:6'],['Cmaj9','I','C2+C3:12','G4+B4+D5:12'],['Dm7','II','D2+D3:6','F4+A4+C5:6'],['G7(b9)','V7','G2+G3:6','F4+Ab4+B4:6'],['Cm7','Im','C2+C3:12','Eb4+G4+Bb4:12'],['Cm7','II (de ♭VII)','C2+C3:6','Eb4+G4+Bb4:6'],['F7(b9)','V7 (de ♭VII)','F2+F3:6','Eb4+Gb4+A4:6'],['Bbmaj9','♭VII','Bb2+F3:12','F4+A4+C5:12']]},
  {id:'q2',t:'La règle « 1 moins 3 » : un mineur 9 instantané',m:[4,3],bpm:60,src:['7i7oSTXhndE','Neo Soul Chord Progressions, One Minus Three'],
   x:"Pour un bel accord mineur 9, gardez la basse et jouez à droite l'accord majeur 7 qui est trois demi-tons plus haut. Basse La, main droite Do majeur 7 : c'est un Lam9. L'exercice fait le tour par quartes : La, Ré, Sol, Do, Fa.",
   tip:"Ne pensez pas « mineur 9 ». Pensez « majeur 7, trois demi-tons au-dessus ».",
   w:"Tirez une note au hasard et trouvez son mineur 9 en deux secondes.",
   s:[['Am9','VI','A2+E3:12','r:3 C4+E4+G4+B4:9'],['Dm9','II','D3+A3:12','r:3 F4+A4+C5+E5:9'],['Gm9','Vm','G2+D3:12','r:3 Bb3+D4+F4+A4:9'],['Cm9','Im','C3+G3:12','r:3 Eb4+G4+Bb4+D5:9'],['Fm9','IVm','F2+C3:12','r:3 Ab3+C4+Eb4+G4:9'],['E7(#5)','III7','E2+D3:12','r:3 G#3+C4+E4:9']]},
  {id:'q3',t:'La forme « MIT » : une main, deux accords',m:[4,3],bpm:58,src:['hY9qZ9l6Nmw','Tritones & 251 Chord Progressions'],
   x:"MIT est le mot de KC pour « mineur, inversé, triton » : un accord mineur renversé avec sa 6e. Exemple : Si, Mib, Fa, Lab. Avec Réb à la basse c'est un Réb9, avec Sol à la basse c'est un Sol7 altéré. Dans l'exercice, la forme descend simplement par demi-tons pendant que la basse fait 3-6-2-5-1.",
   tip:"Toute la main droite glisse d'un demi-ton à chaque accord, sans changer de forme, jusqu'au Do.",
   w:"Apprenez la forme sur trois touches de départ, puis changez seulement la basse.",
   s:[['E9','III7','E2+E3:6','D4+F#4+G#4+B4:6'],['A7alt','VI7','A2+A3:6','C#4+F4+G4+Bb4:6'],['D9','II7','D2+D3:6','C4+E4+F#4+A4:6'],['G7alt','V7','G2+G3:6','B3+Eb4+F4+Ab4:6'],['C6/9','I','C2+C3:12 G2:12','A3+D4+E4+G4:12 D4+E4+G4+C5:12']]},
  {id:'q4',t:'Le 3-6 : 1 sur 3, puis 5 sur 6',m:[4,3],bpm:60,src:['nsq3XoYpoT8','The 3-6 Method'],
   x:"Deux formules à retenir. Sur le 3, jouez l'accord de 1. Sur le 6 mineur, jouez l'accord de 5 : Sol majeur au-dessus de Lam donne un son très riche. Entre les deux, une note monte (Sol vers Sol#) pour salir un peu le 3 et pousser vers le 6.",
   tip:"La main gauche joue un vrai Lam, la main droite un vrai Sol. Deux accords simples, un accord savant.",
   w:"Jouez seulement 3-6 en boucle dans trois tonalités avant d'ajouter le 2-5-1.",
   s:[['Cadd9/E','I/III','E2+E3:6','D4+G4+C5:6'],['E7(#5)','III7','E2+D3:6','E4+G#4+C5:6'],['Am11','VI','A2+C3+E3:12','G4+B4+D5:12'],['Dm9','II','D3+A3:6','F4+A4+C5+E5:6'],['G13(b9)','V7','G2+F3:6','Ab4+B4+E5:6'],['Cmaj9','I','C2+G2:12','E4+G4+B4+D5:12']]},
  {id:'q5',t:'Le long chemin vers le 6 : ♭2, ♭5, 7, 3, 6',m:[4,3],bpm:56,src:['8CON8DReThc','736 Chord Progressions & Runs'],
   x:"Le 7-3-6 est le 2-5-1 du mineur : Si, Mi, La. KC le fait précéder d'un autre, un ton plus haut : ♭2 et ♭5. Cinq accords, et la basse saute toujours de quarte en quarte. L'effet est grandiose avant un refrain.",
   tip:"Main droite : mineur, diminué, puis la même chose un ton plus bas. C'est la recette de la leçon « Majeur, diminué ».",
   w:"Commencez par 7-3-6 seul. Ajoutez les deux premiers accords quand il est dans les doigts.",
   s:[['C#m7b5','♭II','C#3:6','E4+G4+B4:6'],['F#7(b9)','♭V7','F#2+F#3:6','E4+G4+A#4:6'],['Bm7b5','VII','B2:6','D4+F4+A4:6'],['E7(b9)','III7','E2+E3:6','D4+F4+G#4:6'],['Am9','VI','A2+E3:12 A2+E3:12','r:3 C4+E4+G4+B4:9 E4+G4+B4+C5:12']]},
  {id:'q6',t:'Le 5-1-4 : partir vers le 4',m:[4,3],bpm:60,src:['It2mU8Lq83w','INSTANT Gospel Chord Patterns'],
   x:"Quand le chant va du 1 au 4, KC transforme le 1 en accord de tension. Ici le 5 devient mineur, le 1 devient Do7 avec 9e et 5e augmentées, puis tout s'ouvre sur le Fa. Dans le 5-1-4, le 4 est la vraie arrivée : c'est un 2-5-1 déguisé.",
   tip:"Sur le Do7, la main gauche joue Do et Mi, la droite Sib, Mib, Lab. Ce Mib contre le Mi fait tout le caractère.",
   w:"Placez-le dans « Amazing Grace », juste avant le premier accord de 4.",
   s:[['Gm9','Vm','G2+F3:6','Bb3+D4+A4:6'],['C7alt','I7','C3+E3:6','Bb3+Eb4+Ab4:6'],['Fmaj9','IV','F2+C3:12','A3+C4+E4+G4:12'],['Bb9','♭VII7','Bb2+Ab3:12','C4+D4+F4:12'],['Cadd9','I','C2+C3:12','D4+E4+G4+C5:12']]},
  {id:'q7',t:'L\'accord mystère : un majeur posé sur la 3e mineure',m:[4,3],bpm:58,src:['okwz0Af98OE','Mystery Chord #1'],
   x:"Pour épicer un accord de 7e, jouez à droite l'accord majeur situé trois demi-tons au-dessus de la basse, et gardez la vraie 3e en dessous. Sur La : Do majeur avec Do#. Sur Ré : Fa majeur avec Fa#. Sur Sol : Sib majeur avec Si.",
   tip:"Le petit doigt et le pouce jouent presque la même note, à un demi-ton près. C'est voulu.",
   w:"Remplacez chaque accord de 7e d'un turnaround 1-6-2-5 par cette forme.",
   s:[['C6/9','I','C2+G2:12','A3+D4+E4+G4:12'],['A7(#9)','VI7','A2+A3:12','C#4+E4+G4+C5:12'],['D7(#9)','II7','D3:6','F#4+A4+C5+F5:6'],['G7(#9)','V7','G2+G3:6','B3+D4+F4+Bb4:6'],['C6/9','I','C2+G2:12','A3+D4+E4+G4:12']]}]},
 {t:'11 · KC : adoration et changements de tonalité',d:'Accompagner la prière, puis monter dans une autre tonalité sans surprise.',l:[
  {id:'r1',t:'Quatre formules à la place de quatre accords',m:[4,2],bpm:66,src:['xP4h52a015I','Piano Chord Substitutions for Beginners'],
   x:"Retenez des chiffres plutôt que des noms : 4 sur 2, 1 sur 4, 1 sur 6, 5 sur 1. En Do : Fa sur Ré, Do sur Fa, Do sur La, Sol sur Do. La main droite joue un accord simple, la basse le change en accord d'adoration moderne.",
   tip:"La main droite bouge à peine. Gardez la pédale et laissez sonner.",
   w:"Avec les formules, changez de tonalité tout de suite : Mib, Lab, Réb.",
   s:[['F/D','IV/II','D2+D3:8','F4+A4+C5:8'],['C/F','I/IV','F2+F3:8','E4+G4+C5:8'],['C/A','I/VI','A2+A3:8','E4+G4+C5:8'],['G/C','V/I','C2+C3:8','D4+G4+B4:8']]},
  {id:'r2',t:'Adoration : descendre et remonter le même accord',m:[4,2],bpm:66,src:['-bEww4kxUZ4','Simple Piano Worship Chords, Pattern 01'],
   x:"La basse joue la 3e de l'accord, et la main droite égrène l'accord avec sa 9e : elle descend, puis remonte. KC fait un cycle complet par accord, pédale enfoncée. Avec quatre accords, vous pouvez accompagner une longue prière.",
   tip:"Doucement et très régulier. Changez la pédale seulement quand la basse change.",
   w:"Tenez cinq minutes sans vous arrêter ni accélérer.",
   s:[['Fadd9/A','IV/VI','A2+A3:8','C5:1 A4:1 G4:1 F4:1 G4:1 A4:1 C5:2'],['Gadd9/B','V/VII','B2+B3:8','D5:1 B4:1 A4:1 G4:1 A4:1 B4:1 D5:2'],['Cadd9','I','C3:8','E5:1 D5:1 C5:1 G4:1 C5:1 D5:1 E5:2'],['Cadd9/E','I/III','E2+E3:8','E5:1 D5:1 C5:1 G4:1 C5:1 D5:1 E5:2']]},
  {id:'r3',t:'Le « flow chord » : un accord ouvert qui coule',m:[4,2],bpm:63,src:['z_z7K0R2DP0','Why this FLOW chord is a Game Changer'],
   x:"KC mélange deux accords : un accord de 7e posé sur une autre basse. Lam7 sur Fa donne Fa majeur 9. Fa majeur 7 sur Ré donne Rém9. Do majeur 7 sur La donne Lam9. On les joue ouverts, note après note, des graves vers les aigus.",
   tip:"La main gauche commence, la droite continue la même vague. On ne doit pas entendre le passage.",
   w:"Changez l'ordre des accords à votre goût : ils vont tous ensemble.",
   s:[['Fmaj9','IV','F2:1 C3:1 A3:6','r:3 E4:1 G4:1 C5:1 E5:2'],['Dm9','II','D2:1 A2:1 F3:6','r:3 C4:1 E4:1 A4:1 C5:2'],['Am9','VI','A2:1 E3:1 C4:6','r:3 E4:1 G4:1 B4:1 E5:2'],['Cmaj9','I','C2:1 G2:1 E3:6','r:3 B3:1 D4:1 G4:1 B4:2']]},
  {id:'r4',t:'La prière en mineur sur une basse qui ne bouge pas',m:[4,2],bpm:60,src:['cwZWZbo0NrI','5 Ways To Use Minor Chords for Worship'],
   x:"Pour un moment de prière intense : la main gauche reste sur le 6 mineur, la droite passe par Lam, Fa, Ré majeur, puis Fa. Le Ré majeur surprend : son Fa# éclaire la tonalité mineure, puis le Fa naturel la referme.",
   tip:"Écoutez Fa, Fa#, Fa : toute l'émotion est dans cette note.",
   w:"Faites grandir le son pendant huit tours, puis redescendez.",
   s:[['Am','VI','A2+A3:8','A4:1 C5:1 E5:1 C5:1 A4:1 C5:1 E5:2'],['F/A','IV/VI','A2+A3:8','A4:1 C5:1 F5:1 C5:1 A4:1 C5:1 F5:2'],['D/A','II/VI','A2+A3:8','A4:1 D5:1 F#5:1 D5:1 A4:1 D5:1 F#5:2'],['F/A','IV/VI','A2+A3:8','A4:1 C5:1 F5:1 C5:1 A4:1 C5:1 F5:2']]},
  {id:'r5',t:'Colorer un mineur avec le majeur d\'en dessous',m:[4,3],bpm:58,src:['y4sBXClvBOM','How to Add COLOR to Your Chords'],
   x:"Sur un accord mineur, alternez-le avec l'accord majeur un ton plus bas : Lam et Sol, Rém et Do. En changeant de renversement à chaque fois, la main monte tout le clavier et la basse ne bouge pas.",
   tip:"Le mineur est votre maison, le majeur n'est qu'un pas entre deux marches.",
   w:"Faites la montée, puis inventez votre propre descente.",
   s:[['Am11','VI','A2+A3:12','C4+E4+A4:2 D4+G4+B4:2 E4+A4+C5:2 G4+B4+D5:2 A4+C5+E5:4'],['Dm11','II','D3:12','F4+A4+D5:2 G4+C5+E5:2 A4+D5+F5:2 C5+E5+G5:2 D5+F5+A5:4'],['G13sus','V7','G2+G3:12','F4+A4+C5:6 E4+A4+C5:6'],['Cadd9','I','C2+C3:12','D4+G4+C5:12']]},
  {id:'r6',t:'Ouvrir un accord : le « drop 2 »',m:[4,3],bpm:60,src:['H6B2yDGs-Pc','The NEW Diatonic 251'],
   x:"Prenez un accord serré, repérez la deuxième note en partant du haut et descendez-la d'une octave, à la main gauche. Le même accord devient large et chantant. Ici sur un 2-5-1-6 : d'abord serré, puis ouvert.",
   tip:"Seule la note du milieu déménage. Celle du haut reste la mélodie.",
   w:"Jouez une mélodie d'église avec un accord ouvert sous chaque note longue.",
   s:[['Dm','II','D3:6 D3+D4:6','A4+D5+F5:6 A4+F5:6'],['G','V','G2:6 G3+D4:6','B4+D5+G5:6 B4+G5:6'],['C','I','C3:6 C3+C4:6','G4+C5+E5:6 G4+E5:6'],['Am','VI','A2:6 A3+E4:6','C5+E5+A5:6 C5+A5:6']]},
  {id:'r7',t:'Monter d\'un demi-ton',m:[4,3],bpm:63,src:['5UMtK8FlEFc','How To Modulate To Any Key, Pt. 1'],
   x:"La formule de KC : 1, puis 1 sur ♭7, puis 4 sur 5 dans la nouvelle tonalité. De Do vers Réb : Do, Do/Sib, Solb/Lab, Réb. L'exercice monte deux fois de suite, jusqu'à Ré.",
   tip:"La basse descend trois marches (Do, Sib, Lab), puis tombe sur la nouvelle maison.",
   w:"Chantez le refrain, montez avec la formule, chantez-le encore.",
   s:[['C','I','C2+C3:12','E4+G4+C5:12'],['C/Bb','I/♭7','Bb2+Bb3:6','E4+G4+C5:6'],['Gb/Ab','IV/V (nouv.)','Ab2+Ab3:6','Gb4+Bb4+Db5:6'],['Db','I (nouv.)','Db2+Db3:12','F4+Ab4+Db5:12'],['Db/B','I/♭7','B2:6','F4+Ab4+Db5:6'],['G/A','IV/V (nouv.)','A2+A3:6','G4+B4+D5:6'],['D','I (nouv.)','D2+D3:12','F#4+A4+D5:12']]},
  {id:'r8',t:'Monter d\'une tierce mineure',m:[4,3],bpm:60,src:['aFu4lBYim_Y','How To Change Keys Smoothly'],
   x:"Pour aller de Do à Mib, pensez déjà en Mib : 4, 5, 4 sur 6, 5 sur 7, puis 1. Soit Lab, Sib, Lab/Do, Sib/Ré, Mib. La basse monte marche après marche et l'oreille suit. Le Sol7 à la fin ramène en Do pour recommencer.",
   tip:"La main droite alterne seulement deux accords, le 4 et le 5.",
   w:"Écrivez la formule 4, 5, 4/6, 5/7, 1 sur un papier et essayez-la vers trois tonalités.",
   s:[['C','I','C2+C3:12','E4+G4+C5:12'],['Ab','IV (nouv.)','Ab2:3','Eb4+Ab4+C5:3'],['Bb','V (nouv.)','Bb2:3','F4+Bb4+D5:3'],['Ab/C','IV/VI','C3:3','Eb4+Ab4+C5:3'],['Bb/D','V/VII','D3:3','F4+Bb4+D5:3'],['Eb','I (nouv.)','Eb3:12','G4+Bb4+Eb5:12'],['G7','V7 (retour)','G2+G3:12','F4+G4+B4+D5:12']]},
  {id:'r9',t:'L\'escalier vers une autre tonalité',m:[4,3],bpm:52,src:['qHIx0orjXM0','How to Shift to ANY Key, Part 3'],
   x:"Une montée qui marche quand la nouvelle tonalité est loin. À droite, seulement le 1 et le 2 majeur de la nouvelle tonalité, en alternance. À gauche, la basse monte 1, 2, 4, 5, 6, 7 et arrive sur le 1. Ici de Do vers Lab.",
   tip:"Commencez sans hésiter : la première marche est déjà la nouvelle tonalité.",
   w:"Apprenez l'escalier dans la tonalité où vous finissez le plus souvent vos chants.",
   s:[['C','I','C2+C3:12','E4+G4+C5:12'],['Ab','I (nouv.)','Ab2:2','C4+Eb4+Ab4:2'],['Bb','II','Bb2:2','D4+F4+Bb4:2'],['Ab/Db','I/IV','Db3:2','C4+Eb4+Ab4:2'],['Bb/Eb','II/V','Eb3:2','D4+F4+Bb4:2'],['Ab/F','I/VI','F3:2','C4+Eb4+Ab4:2'],['Bb/G','II/VII','G3:2','D4+F4+Bb4:2'],['Ab','I (nouv.)','Ab2+Ab3:12','C4+Eb4+Ab4:12']]}]},
 {t:'12 · Le grand final',d:'Tout réunir, puis jouer votre propre gospel.',l:[
  {id:'g23',t:'Ballade gospel complète',m:[4,3],bpm:56,
   x:"Huit mesures qui réunissent le cours : 12/8, Mi7/Sol# vers Lam, 2-5 vers le 4, diminué de passage, 5 suspendu puis altéré, et la montée finale Lab, Sib/Do, Do.",
   tip:"Travaillez par paires d'accords. Le secret est dans le passage d'un accord au suivant, pas dans l'accord lui-même.",
   w:"Une paire de mesures par jour. Au bout de la semaine, jouez tout, puis changez de tonalité.",
   s:[['Cmaj9','I','C3:9 B2:3','D4+E4+G4+B4:6 E4+G4+B4+D5:6'],['E7(#9)/G#','III7','G#2:12','D4+G4+B4:6 G4+B4+D5:6'],['Am9','VI','A2+E3:6','G4+B4+C5+E5:6'],['Gm9','II du IV','G2:3','F4+A4+Bb4+D5:3'],['C13','V du IV','C3:3','E4+A4+Bb4+D5:3'],['Fmaj9','IV','F2+C3:9','E4+G4+A4+C5:9'],['F#°7','#IV°','F#2:3','Eb4+A4+C5:3'],['C/G','I/V','G2:6','E4+G4+C5:3 G4+C5+E5:3'],['A7(#5)','VI7','A2:6','G4+C#5+F5:6'],['Dm9','II','D3:6','F4+A4+C5+E5:6'],['G13sus','V','G2+F3:3','A4+C5+E5:3'],['G13(b9)','V','G2+F3:3','Ab4+B4+E5:3'],['Abmaj9','♭VI','Ab2+Eb3:6','G4+Bb4+C5:6'],['Bb/C','♭VII/I','C3:6','F4+Bb4+D5:6'],['C6/9','I','C2+G2:12','E4+A4+D5:12']]},
  {id:'g24',t:'À vous : improvisez sur le vamp',m:[4,3],bpm:60,free:true,
   x:"La main droite est vide, c'est votre place. Choisissez « Main droite » puis « Jouer avec » : l'appli tient la main gauche en boucle, et vous répondez avec la pentatonique (Do Ré Mi Sol La), les notes écrasées et les tierces des leçons précédentes.",
   tip:"Commencez avec trois notes seulement. Le silence entre deux phrases compte autant que les notes.",
   w:"Enregistrez-vous (onglet Enregistreur), réécoutez, et gardez votre meilleure phrase.",
   s:[['C6','I','C2:3 G2+C3+E3:3 A2+C3+E3:6','r:12'],['F6','IV','F2:3 C3+F3+A3:3 D3+F3+A3:6','r:12'],['C7','I7','C2:3 G2+C3+E3:3 Bb2+C3+E3:6','r:12'],['G9sus','V','G2:3 F3+A3+C4:9','r:12']]}]}
];
const ALL=[];CH.forEach((c,ci)=>c.l.forEach(l=>{l.ch=ci;ALL.push(l)}));

/* ---------- notes, orthographe et transposition ---------- */
const LET='CDEFGAB',NAT=[0,2,4,5,7,9,11],FR=['Do','Ré','Mi','Fa','Sol','La','Si'];
const KEYS=[['C',0,0],['F',3,5],['Bb',6,10],['Eb',2,3],['Ab',5,8],['Db',1,1],['F#',3,6],['B',6,11],['E',2,4],['A',5,9],['D',1,2],['G',4,7]];// [nom, lettres, demi-tons], cycle des quartes
const mod=(n,m)=>((n%m)+m)%m;
function parseNote(s){const m=s.match(/^([A-G])(b|#)?(\d)$/);if(!m)throw new Error('note '+s);const L=LET.indexOf(m[1]),a=m[2]==='b'?-1:m[2]?1:0;return{L,a,midi:12*(+m[3]+1)+NAT[L]+a}}
function spell(L,a,K){const L2=(L+K[1])%7,pc=mod(NAT[L]+a+K[2],12);let x=pc-NAT[L2];if(x>6)x-=12;if(x<-6)x+=12;
  if(Math.abs(x)>=2){const T=x>0?[[0,0],[0,1],[1,0],[1,1],[2,0],[3,0],[3,1],[4,0],[4,1],[5,0],[5,1],[6,0]]:[[0,0],[1,-1],[1,0],[2,-1],[2,0],[3,0],[4,-1],[4,0],[5,-1],[5,0],[6,-1],[6,0]];return T[pc]}
  if(x===1&&(L2===2||L2===6))return[(L2+1)%7,0];if(x===-1&&(L2===3||L2===0))return[(L2+6)%7,0];return[L2,x]}
const nm=([L,a])=>FR[L]+(a===1?'♯':a===-1?'♭':'');
function chordName(n,K){const p=n.split('/'),one=t=>{const m=t.match(/^([A-G])(b|#)?(.*)$/);return nm(spell(LET.indexOf(m[1]),m[2]==='b'?-1:m[2]?1:0,K))+m[3].replace(/b(?=\d)/g,'♭').replace(/#(?=\d)/g,'♯')};
  return p.length>1&&/^[A-G]/.test(p[1])?one(p[0])+'/'+one(p[1]):one(n)}
const keyName=i=>nm(spell(0,0,KEYS[i]));
function hand(str,t0){let t=t0;const ev=[];str.trim().split(/\s+/).forEach(tok=>{const[n,d]=tok.split(':');if(!(+d>0))throw new Error('durée '+tok);if(n!=='r')ev.push({t,d:+d,n:n.split('+').map(parseNote)});t+=+d});return{ev,end:t}}
/* une leçon dans une tonalité : notes [{t,d,m,h,name}], accords [{t,d,name,deg}] */
const cache={};
function build(l,ki){const id=l.id+'|'+ki;if(cache[id])return cache[id];const K=KEYS[ki];let t=0;const raw=[],segs=[];
  l.s.forEach(s=>{const g=hand(s[2],t),d=hand(s[3],t);if(g.end!==d.end)throw new Error(l.id+' '+s[0]+' : les deux mains ne durent pas pareil');
    g.ev.forEach(e=>e.n.forEach(n=>raw.push({t:e.t,d:e.d,n,h:'g'})));d.ev.forEach(e=>e.n.forEach(n=>raw.push({t:e.t,d:e.d,n,h:'d'})));
    segs.push({t,d:g.end-t,name:chordName(s[0],K),deg:s[1]});t=g.end});
  const all=raw.map(x=>x.n.midi),lo=Math.min(...all),hi=Math.max(...all);
  const c=[K[2],K[2]-12].filter(s=>lo+s>=36&&hi+s<=96).sort((a,b)=>Math.abs(a)-Math.abs(b));const sh=c.length?c[0]:K[2];// les 61 touches du PSR
  const notes=raw.map(x=>({t:x.t,d:x.d,h:x.h,m:x.n.midi+sh,name:nm(spell(x.n.L,x.n.a,K))})).sort((a,b)=>a.t-b.t||a.m-b.m);
  return cache[id]={notes,segs,len:t,lo:lo+sh,hi:hi+sh}}

/* ---------- état ---------- */
let P,root,L=null,ki=st.get('key',0),S=null,bpm=60,who=st.get('who','both'),son=st.get('son','piano'),clic=st.get('clic',true),loop=st.get('loop',true);
let prog=st.get('prog',{});// {leçon:{k:{tonalité:meilleur %}}}
const PASS=90,okKeys=id=>prog[id]?Object.values(prog[id].k).filter(v=>v>=PASS).length:0;
const h=(tag,cls,html,on)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(on)e.addEventListener('click',on);if(tag==='button')e.type='button';return e};
const $=s=>root.querySelector(s);
const visible=()=>root&&root.offsetParent!==null;

const CSS=`
.gos-wrap{display:grid;gap:16px}.gos-wrap>*{min-width:0}
.gos-hero{display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between;align-items:flex-end}
.gos-hero h2,.gos-top h2{font-size:22px;margin:0}.gos-hero p{margin:4px 0 0;color:var(--dim);max-width:62ch}
.gos-bar{height:8px;background:#212a40;border-radius:99px;overflow:hidden;margin-top:6px;min-width:220px}.gos-bar i{display:block;height:100%;background:var(--gold)}
.gos-chs{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr))}
.gos-chs h3{margin:0;font-size:17px}.gos-chs p{margin:2px 0 4px;color:var(--dim);font-size:15px}
.gos-l{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;color:var(--ink);background:#192136;border:1px solid var(--edge);border-radius:10px;padding:10px 12px;margin-top:8px;cursor:pointer;min-height:52px}
.gos-l:hover{background:#212a40}.gos-l.next{border-color:var(--gold)}.gos-l small{color:var(--dim);white-space:nowrap;flex:none}.gos-l span{min-width:0}.gos-l.ok small{color:var(--ok)}
.gos-top,.gos-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.gos-top{justify-content:space-between}
.gos-x{margin:0 0 8px;max-width:75ch}.gos-tip{margin:0 0 8px;color:var(--gold);max-width:75ch}.gos-w{margin:0;color:var(--dim);max-width:75ch}
.gos-src{margin:8px 0 0;font-size:15px;color:var(--dim)}.gos-src a{color:var(--gold)}
.gos-keys{display:flex;flex-wrap:wrap;gap:6px}
.gos-keys button{font:inherit;font-weight:600;font-size:15px;min-width:52px;min-height:44px;border-radius:10px;border:1px solid var(--edge);background:#1c2436;color:var(--ink);cursor:pointer}
.gos-keys button.ok{border-color:var(--ok)}.gos-keys button[aria-pressed="true"]{background:var(--gold);color:#0b1a33;border-color:var(--gold)}
.gos-seg{display:inline-flex;flex-wrap:wrap;border:1px solid var(--edge);border-radius:10px;overflow:hidden}
.gos-seg button{font:inherit;font-size:15px;font-weight:600;background:#1c2436;color:var(--dim);border:0;min-height:44px;padding:0 14px;cursor:pointer}
.gos-seg button[aria-pressed="true"]{background:#2c3850;color:var(--ink);box-shadow:inset 0 -3px 0 var(--gold)}
.gos-row label{color:var(--dim);font-size:15px}.gos-row input[type=range]{width:180px;max-width:100%}.gos-row .btn.big{width:auto;padding:0 20px}
.gos-roll{position:relative;overflow-x:auto;background:#0c111c;border:1px solid var(--edge);border-radius:10px}
.gos-roll svg{display:block}.gos-roll .seg{cursor:pointer}
.gos-kbbox{overflow-x:auto;margin-top:12px}
.gos-kb{position:relative;display:flex;height:120px;user-select:none;touch-action:manipulation;border-top:4px solid var(--felt)}
.gos-kw{flex:1;position:relative;background:linear-gradient(#f8fafd,#e2e8f1);border:1px solid #5f6b82;border-top:0;border-radius:0 0 4px 4px;cursor:pointer}
.gos-kn{position:absolute;top:0;height:60%;background:linear-gradient(#232a3a,#03050a);border:1px solid #000;border-radius:0 0 3px 3px;z-index:2;cursor:pointer}
.gos-kb .g{background:#4f8fd6}.gos-kb .d{background:var(--gold)}.gos-kb .hit{background:#5fbf7a}.gos-kb .bad{background:var(--bad)}
.gos-kw span{position:absolute;bottom:3px;left:0;right:0;text-align:center;font-size:10px;color:#5f6b82;pointer-events:none}
.gos-ask{font-size:20px;font-weight:600;min-height:1.5em;margin:12px 0 0}.gos-ask.ok{color:var(--ok)}.gos-ask.bad{color:var(--bad)}
.gos-leg{display:flex;flex-wrap:wrap;gap:14px;font-size:14px;color:var(--dim);margin:8px 0 0}
.gos-leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
`;

/* ---------- accueil ---------- */
function home(){stop();training=null;L=null;root.innerHTML='';const w=h('div','gos-wrap');root.appendChild(w);
  const done=ALL.filter(l=>okKeys(l.id)>0).length,next=ALL.find(l=>!okKeys(l.id))||ALL[0];
  w.appendChild(h('div','card gos-hero','<div><h2>Cours de gospel</h2><p>Douze chapitres pour jouer à l\'église : le rythme, les accords de passage, les progressions de Kevin KC Conley, un cantique transformé, les réponses au chanteur, le shout et l\'accompagnement du culte.</p></div><div><b>'+done+'</b> leçon'+(done>1?'s':'')+' réussie'+(done>1?'s':'')+' sur '+ALL.length+'<div class="gos-bar"><i style="width:'+(100*done/ALL.length)+'%"></i></div></div>'));
  const r=h('div','gos-row');r.appendChild(h('button','btn big',(done?'Continuer : ':'Commencer : ')+esc(next.t),()=>open(next)));
  r.appendChild(h('button','btn','🎓 Réviser les accords gospel',()=>P.show('accords')));r.appendChild(h('button','btn','👂 Travailler l\'oreille',()=>P.show('oreille')));w.appendChild(r);
  const g=h('div','gos-chs');CH.forEach(c=>{const s=h('section','card','<h3>'+esc(c.t)+'</h3><p>'+esc(c.d)+'</p>');
    c.l.forEach(l=>{const n=okKeys(l.id);s.appendChild(h('button','gos-l'+(n?' ok':'')+(l===next?' next':''),'<span>'+esc(l.t)+'</span><small>'+(n?'✓ '+n+'/12':l.m[0]===3?'3 temps':l.m[1]===3?'12/8':'4 temps')+'</small>',()=>open(l)))});g.appendChild(s)});
  w.appendChild(g)}
function open(l){L=l;bpm=l.bpm;render();root.scrollIntoView({block:'start'})}

/* ---------- une leçon ---------- */
function seg(items,cur,fn,label){const s=h('div','gos-seg');s.setAttribute('role','group');s.setAttribute('aria-label',label);
  items.forEach(([v,t])=>{const b=h('button','',t,()=>{s.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(v)});b.setAttribute('aria-pressed',String(v===cur));s.appendChild(b)});return s}
function render(){stop();training=null;S=build(L,ki);root.innerHTML='';const w=h('div','gos-wrap');root.appendChild(w);const i=ALL.indexOf(L);
  const top=h('div','gos-top');top.appendChild(h('button','btn','◀ Le cours',home));top.appendChild(h('h2','',esc(L.t)));const nx=h('button','btn','Leçon suivante ▶',()=>open(ALL[i+1]));nx.disabled=i>=ALL.length-1;top.appendChild(nx);w.appendChild(top);
  w.appendChild(h('section','card','<p class="gos-x">'+esc(L.x)+'</p><p class="gos-tip">💡 '+esc(L.tip)+'</p><p class="gos-w">📅 À travailler : '+esc(L.w)+(ki?' <i>(Dans ces textes, les notes sont nommées en Do ; la partition ci-dessous est en '+esc(keyName(ki))+'.)</i>':'')+'</p>'+(L.src?'<p class="gos-src">▶ La vidéo d\'origine : <a href="https://www.youtube.com/watch?v='+L.src[0]+'" target="_blank" rel="noopener">« '+esc(L.src[1])+' »</a>, Kevin KC Conley (PrettySimpleMusic), en anglais. L\'exercice ci-dessous a été écrit pour l\'appli.</p>':'')));
  const c=h('section','card');
  const ks=h('div','gos-keys');ks.setAttribute('role','group');ks.setAttribute('aria-label','Tonalité');
  KEYS.forEach((k,j)=>{const b=h('button',prog[L.id]&&prog[L.id].k[j]>=PASS?'ok':'',esc(keyName(j)),()=>{ki=j;st.set('key',j);render()});b.setAttribute('aria-pressed',String(j===ki));ks.appendChild(b)});c.appendChild(ks);
  const r1=h('div','gos-row');r1.style.marginTop='12px';
  r1.appendChild(h('label','','Je travaille'));r1.appendChild(seg([['both','Les deux mains'],['g','Main gauche'],['d','Main droite']],who,v=>{who=v;st.set('who',v);stop();if(training)train();else{say(ready());paintKb()}},'Main à travailler'));
  r1.appendChild(seg([['piano','Piano'],['rhodes','Rhodes']],son,v=>{son=v;st.set('son',v)},'Son'));
  const tl=h('label','','Tempo : <b id="gosBpm">'+bpm+'</b>');tl.htmlFor='gosTempo';const tr=h('input');tr.type='range';tr.id='gosTempo';tr.min=40;tr.max=180;tr.value=bpm;tr.oninput=()=>{bpm=+tr.value;$('#gosBpm').textContent=bpm};r1.appendChild(tl);r1.appendChild(tr);
  const tog=(t,get,set)=>{const b=h('button','btn',t,()=>{set(!get());b.setAttribute('aria-pressed',String(get()));b.style.borderColor=get()?'var(--gold)':''});b.setAttribute('aria-pressed',String(get()));b.style.borderColor=get()?'var(--gold)':'';return b};
  r1.appendChild(tog('Clic',()=>clic,v=>{clic=v;st.set('clic',v)}));r1.appendChild(tog('En boucle',()=>loop,v=>{loop=v;st.set('loop',v)}));c.appendChild(r1);
  const r2=h('div','gos-row');r2.style.margin='12px 0';
  const bl=h('button','btn big','▶ Écouter',()=>play('all'));bl.id='gosAll';const bw=h('button','btn','🎹 Jouer avec',()=>play('with'));bw.id='gosWith';
  bw.title='L\'appli joue l\'autre main (ou seulement le clic) et vous jouez la vôtre';r2.appendChild(bl);r2.appendChild(bw);
  if(!L.free){const bt=h('button','btn','👣 Pas à pas',()=>training?endTrain():train());bt.id='gosTrain';bt.title='L\'appli attend chaque note juste';r2.appendChild(bt)}if(L.free){const p=()=>prog[L.id]&&prog[L.id].k[ki]>=PASS;const b=h('button','btn',p()?'✓ Fait':'J\'ai improvisé',()=>{(prog[L.id]||(prog[L.id]={k:{}})).k[ki]=100;st.set('prog',prog);b.textContent='✓ Fait'});r2.appendChild(b)}c.appendChild(r2);
  c.appendChild(h('div','gos-roll'));c.appendChild(h('p','gos-leg','<span><i style="background:#4f8fd6"></i>Main gauche</span><span><i style="background:var(--gold)"></i>Main droite</span><span>Touchez un accord pour l\'entendre</span>'));
  c.appendChild(h('div','gos-kbbox','<div class="gos-kb"></div>'));const a=h('p','gos-ask');a.id='gosAsk';a.setAttribute('role','status');c.appendChild(a);w.appendChild(c);
  buildRoll();buildKb();say(ready())}
const ready=()=>L.free&&who!=='d'?'Choisissez « Main droite » : l\'appli tiendra la main gauche.':who==='both'?'Écoutez d\'abord, puis essayez « Pas à pas ».':'« Jouer avec » : l\'appli joue la main '+(who==='g'?'droite':'gauche')+', vous jouez l\'autre.';
function say(t,c){const a=$('#gosAsk');if(a){a.textContent=t;a.className='gos-ask'+(c?' '+c:'')}}

/* partition en blocs : le temps vers la droite, l'aigu vers le haut */
const RH=7,TOP=46;let TW=16;
const beatLen=()=>L.m[1],barLen=()=>L.m[0]*L.m[1],barOff=()=>L.pick||0;
function buildRoll(){const el=$('.gos-roll');TW=L.m[1]===3?17:22;const W=S.len*TW+8,H=TOP+(S.hi-S.lo+3)*RH;const y=m=>TOP+(S.hi+1-m)*RH;
  let s='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Notes de la leçon">';
  for(let t=0;t<=S.len;t++){const q=mod(t-barOff(),barLen());if(q%beatLen()===0)s+='<line x1="'+t*TW+'" x2="'+t*TW+'" y1="'+(q?TOP:0)+'" y2="'+H+'" stroke="'+(q?'#1c2740':'#3a4a6d')+'" stroke-width="'+(q?1:2)+'"/>'}
  S.segs.forEach((g,i)=>{const narrow=g.d*TW<74;s+='<g class="seg" data-i="'+i+'"><rect x="'+g.t*TW+'" y="0" width="'+g.d*TW+'" height="'+TOP+'" fill="transparent"/><text x="'+(g.t*TW+5)+'" y="19" font-size="'+(narrow?(g.name.length>7?10:12):16)+'" font-weight="700" fill="currentColor">'+esc(g.name)+'</text><text x="'+(g.t*TW+5)+'" y="37" font-size="'+(narrow?10:12)+'" fill="var(--dim)">'+esc(g.deg)+'</text></g>'});
  S.notes.forEach((n,i)=>{const ww=n.d*TW-2;s+='<rect class="n" data-n="'+i+'" x="'+(n.t*TW+1)+'" y="'+y(n.m)+'" width="'+ww+'" height="'+(RH*1.6)+'" rx="3" fill="'+(n.h==='g'?'#4f8fd6':'var(--gold)')+'"/>'+(ww>=n.name.length*6.2+3?'<text x="'+(n.t*TW+4)+'" y="'+(y(n.m)+RH*1.6-2.5)+'" font-size="10" font-weight="700" fill="#0b1a33" pointer-events="none">'+n.name+'</text>':'')});
  s+='<line id="gosHead" x1="0" x2="0" y1="0" y2="'+H+'" stroke="#fff" stroke-width="2"/></svg>';el.innerHTML=s;
  el.onclick=async e=>{const g=e.target.closest('.seg');if(!g||training)return;const s=S.segs[+g.dataset.i];stop();const me=run;await P.ensureAudio(son==='rhodes'?'rhodes':undefined);if(me!==run)return;head(s.t);
    const first={};S.notes.forEach(n=>{if(n.t>=s.t&&n.t<s.t+s.d){if(first[n.h]==null)first[n.h]=n.t}});
    const on=S.notes.filter(n=>n.t===first[n.h]&&n.t>=s.t&&n.t<s.t+s.d);paintKb(on);if(on.length)live.push(P.play(on.map(n=>n.m),{vel:80,dur:1.8,son}))}}
function head(t){const e=$('#gosHead'),b=$('.gos-roll');if(!e)return;const x=t*TW;e.setAttribute('x1',x);e.setAttribute('x2',x);if(x<b.scrollLeft||x>b.scrollLeft+b.clientWidth*0.75)b.scrollLeft=Math.max(0,x-b.clientWidth*0.2)}

/* petit clavier */
function buildKb(){const kb=$('.gos-kb');const lo=S.lo-mod(S.lo,12),hi=Math.max(S.hi+11-mod(S.hi,12),lo+35);const BL=[1,3,6,8,10],wh=[];for(let m=lo;m<=hi;m++)if(!BL.includes(m%12))wh.push(m);const w=100/wh.length;
  let s=wh.map(m=>'<div class="gos-kw" data-m="'+m+'">'+(m%12?'':'<span>Do</span>')+'</div>').join('');
  for(let m=lo;m<=hi;m++)if(BL.includes(m%12))s+='<div class="gos-kn" data-m="'+m+'" style="left:'+((wh.indexOf(m-1)+1)*w-w*0.32)+'%;width:'+w*0.64+'%"></div>';
  kb.innerHTML=s;kb.style.minWidth=wh.length*20+'px';
  kb.onpointerdown=async e=>{const k=e.target.closest('[data-m]');if(!k)return;const m=+k.dataset.m;await P.ensureAudio(son==='rhodes'?'rhodes':undefined);P.play([m],{vel:80,dur:0.7,son});note(m)}}
function paintKb(ns,hit){const kb=$('.gos-kb');if(!kb)return;kb.querySelectorAll('[data-m]').forEach(k=>k.classList.remove('g','d','hit','bad'));
  (ns||[]).forEach(n=>{const k=kb.querySelector('[data-m="'+n.m+'"]');if(k)k.classList.add(hit&&hit.has(n)?'hit':n.h)})}

/* ---------- lecture en rythme ---------- */
let run=0,timer=0,mode='',live=[],marks=[],clicks=null;
function b64(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer}
// clic : blocs de bois enregistrés (VCSL, CC0), déjà dans sons/batterie.js
function loadClicks(){return clicks||(clicks=(async()=>{if(!(window.INST_DATA&&window.INST_DATA.batterie))await new Promise((ok,ko)=>{const s=document.createElement('script');s.src='sons/batterie.js';s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
  const D=window.INST_DATA.batterie,get=async m=>{const i=D.zones.findIndex(z=>z.m===m&&z.l===2);const j=i<0?D.zones.findIndex(z=>z.m===m):i;const z=D.zones[j];const b=await P.ctx.decodeAudioData(b64(D.zones[z.r!=null?z.r:j].d));
    const d=b.getChannelData(0);let mx=0;for(const v of d)mx=Math.max(mx,Math.abs(v));let o=0;while(o<d.length&&Math.abs(d[o])<mx*0.05)o++;return{b,o:Math.max(0,o/b.sampleRate-0.0015)}};
  return{a:await get(76),b:await get(77)}})().catch(e=>{clicks=null;throw e}))}
function click(z,when,v){const c=P.ctx,g=c.createGain(),s=c.createBufferSource();g.gain.value=v;s.buffer=z.b;s.connect(g);g.connect(c.destination);s.start(c.currentTime+Math.max(0,when),z.o,0.5);s.onended=()=>g.disconnect()}
function stop(){run++;clearInterval(timer);timer=0;mode='';live.forEach(x=>x.stop());live=[];marks.forEach(clearTimeout);marks=[];const a=$('#gosAll'),b=$('#gosWith');if(a)a.textContent='▶ Écouter';if(b)b.textContent='🎹 Jouer avec'}
async function play(m){if(mode===m){stop();say(ready());return}stop();if(training)endTrain(true);const me=run;mode=m;$(m==='all'?'#gosAll':'#gosWith').textContent='■ Arrêter';
  await P.ensureAudio(son==='rhodes'?'rhodes':undefined);let K=null;try{K=await loadClicks()}catch(e){}
  if(me!==run)return;
  const mine=m==='all'?S.notes:S.notes.filter(n=>who!=='both'&&n.h!==who);
  const forceClic=m==='with'&&who==='both';
  say(m==='all'?'Écoutez et suivez la ligne blanche.':'Une mesure de décompte, puis à vous !');
  // position en divisions ; négative pendant le décompte
  let pos=m==='with'?-barLen():0,next=performance.now()+80;
  const tick=()=>{if(me!==run)return;const now=performance.now();if(next<now-400)next=now;// onglet resté en arrière-plan : on ne rattrape pas
    while(next<now+130){const when=(next-now)/1000,div=60/bpm/beatLen();
      if(pos>=S.len){if(!loop){const w=Math.max(0,next-now);clearInterval(timer);marks.push(setTimeout(()=>{if(me===run){stop();head(0);paintKb();say(ready())}},w+250));return}pos=0}
      const q=mod(pos-barOff(),barLen()),cq=pos<0?mod(pos,barLen()):q;
      if(K&&cq%beatLen()===0&&(clic||forceClic||pos<0))click(cq?K.b:K.a,when,cq?0.3:0.45);
      if(pos>=0){const on=mine.filter(n=>n.t===pos);['g','d'].forEach(hd=>{const ns=on.filter(n=>n.h===hd);if(!ns.length)return;const v=(hd==='g'?80:74)+(q===0?8:q%beatLen()?-7:0);
          ns.forEach(n=>live.push(P.play([n.m],{vel:v,dur:n.d*div*0.96,when,son})))});
        const p=pos,all=S.notes.filter(n=>n.t<=p&&n.t+n.d>p);marks.push(setTimeout(()=>{if(me===run){head(p);if(S.notes.some(n=>n.t===p))paintKb(all)}},when*1000))}
      if(live.length>200)live=live.slice(-100);if(marks.length>200)marks=marks.slice(-100);
      pos++;next+=div*1000}};
  timer=setInterval(tick,25);tick()}

/* ---------- pas à pas : l'appli attend les bonnes notes ---------- */
let training=null;// {steps:[[notes]],i,hit:Set,bad,good}
function train(){stop();const by=new Map();S.notes.filter(n=>who==='both'||n.h===who).forEach(n=>{if(!by.has(n.t))by.set(n.t,[]);by.get(n.t).push(n)});
  training={steps:[...by.values()],i:0,hit:new Set(),bad:false,good:0};$('#gosTrain').textContent='■ Arrêter';step();P.ensureAudio(son==='rhodes'?'rhodes':undefined)}
function endTrain(quiet){training=null;const b=$('#gosTrain');if(b)b.textContent='👣 Pas à pas';paintKb();if(!quiet)say(ready())}
function step(){const T=training,ns=T.steps[T.i];T.hit.clear();T.bad=false;head(ns[0].t);paintKb(ns);const g=[...S.segs].reverse().find(s=>s.t<=ns[0].t);
  const nms=h=>ns.filter(n=>n.h===h).map(n=>n.name).join(' ');say(g.name+' · '+[nms('g')&&'gauche : '+nms('g'),nms('d')&&'droite : '+nms('d')].filter(Boolean).join(' · ')+'  ('+(T.i+1)+'/'+T.steps.length+')')}
function note(m){const T=training;if(!T)return;const ns=T.steps[T.i];
  // la même touche d'abord, sinon la même note à une autre octave
  const f=ns.find(n=>n.m===m&&!T.hit.has(n))||ns.find(n=>mod(n.m,12)===mod(m,12)&&!T.hit.has(n));
  if(!f){if(ns.some(n=>mod(n.m,12)===mod(m,12)))return;T.bad=true;const k=root.querySelector('.gos-kb [data-m="'+m+'"]');if(k)k.classList.add('bad');$('#gosAsk').classList.add('bad');return}
  T.hit.add(f);paintKb(ns,T.hit);$('#gosAsk').classList.remove('bad');
  if(T.hit.size===ns.length){if(!T.bad)T.good++;T.i++;if(T.i<T.steps.length)step();else finish()}}
function finish(){const T=training,pc=Math.round(100*T.good/T.steps.length);endTrain(true);head(0);
  if(who==='both'){const p=prog[L.id]||(prog[L.id]={k:{}});p.k[ki]=Math.max(p.k[ki]||0,pc);st.set('prog',prog);root.querySelectorAll('.gos-keys button').forEach((b,j)=>b.classList.toggle('ok',(p.k[j]||0)>=PASS))}
  say(pc+' % du premier coup. '+(who!=='both'?'Bien ! Essayez maintenant les deux mains pour valider la leçon.':pc>=PASS?'Leçon réussie en '+keyName(ki)+' ✓ Jouez-la maintenant en rythme avec « Jouer avec ».':'Encore un essai : il faut '+PASS+' % pour valider la tonalité.'),pc>=PASS?'ok':'')}

PDS.register({id:'gospel',titre:'Gospel',icone:'🙌',
  init(el,api){P=api;root=el;const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);P.onNote((t,n)=>{if(t==='on'&&training&&visible())note(n)});home()},
  show(){if(!L)home()},
  hide(){stop();if(training)endTrain(true)}});
if(window.__GOS_TEST)window.__GOS_TEST={ALL,build,KEYS};
})();
