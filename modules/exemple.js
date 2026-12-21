/* Modèle de module pour Piano de scène. Copier en modules/<id>.js (accords, oreille ou planning).
   Règles : n'écrire que ce fichier ; CSS injecté ici avec des classes préfixées ; localStorage préfixé 'pds.<id>.'.
   Pont disponible (window.PDS) :
     PDS.register({id,titre,icone,init(el,PDS),show(),hide()})  -> crée l'onglet ; el = la <section> du module
     PDS.ensureAudio(son?)            -> promesse : allume le son (+ MIDI) et attend le piano chargé ; son='rhodes' précharge le Rhodes
     PDS.ready()                      -> promesse : première couche de piano chargée
     PDS.play(notes[], {vel=90, dur=1.5 s, when=0 s relatif, son:'piano'|'rhodes'|'courant'}) -> {stop()}
                                         notes MIDI absolues (60 = Do central), sans transposition, n'émettent PAS onNote
     PDS.stopAll()                    -> coupe seulement les notes lancées par PDS.play
     PDS.onNote(fn(type,note,vel)) / PDS.offNote(fn) -> type 'on'|'off', toutes les notes jouées (PSR, clavier PC, écran, PDS.noteOn)
     PDS.noteOn(n,v) / PDS.noteOff(n) -> comme si l'on jouait la touche (son courant + onNote)
     PDS.lightKey(n,bool)             -> allume une touche du grand clavier (onglet Jouer)
     PDS.mems (lecture) [{name,s:{dKey,tr,dOn,...}}], PDS.applyMem(i), PDS.addMem(nom, réglagesPartiels) -> index
     PDS.bpm (lecture/écriture, 0 = pas de tempo) et PDS.onTempo(fn(bpm)) -> tempo commun (écho, arpégiateur, métronome)
     PDS.out -> dernier nœud audio avant la sortie (pour enregistrer) ; change si l'on change le réglage de délai
     PDS.onPedal(fn(bool)) -> pédale forte enfoncée / relâchée
     PDS.mem -> index de la mémoire courante (-1 si aucune)   PDS.tr -> transposition en demi-tons
     document 'pds:mem' (événement) -> la liste ou la mémoire courante a changé
     PDS.stepHook=fn(d) -> appelé avant chaque « mémoire suivante/précédente » (flèches, pédale, mode scène) ; renvoyer true pour l'intercepter (Grilles)
     PDS.NN  -> ['Do','Do#','Ré',...]   PDS.show(id) -> change d'onglet   PDS.toast(texte)   PDS.ctx -> AudioContext
   Le #fragment de l'adresse n'est pas utilisé par les onglets. */
PDS.register({id:'exemple',titre:'Exemple',icone:'⭐',
  init(el,P){el.innerHTML='<div class="card"><h2>Exemple</h2><button class="btn" id="exPlay">Jouer Do majeur</button></div>';
    el.querySelector('#exPlay').onclick=async()=>{await P.ensureAudio();P.play([48,64,67,72],{dur:2})}},
  show(){},hide(){}});
