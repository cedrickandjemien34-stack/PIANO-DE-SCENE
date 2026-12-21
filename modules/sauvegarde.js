/* Piano de scène : sauvegarde de toutes les données dans un fichier.
   - Sauvegarde automatique (Chrome/Edge sur ordinateur) : on choisit une fois un fichier ;
     ensuite chaque changement (mémoires, grilles, planning, progrès, réglages, prises) y est réécrit.
   - Partout (téléphone compris) : « Télécharger / envoyer une sauvegarde » et « Restaurer depuis un fichier ».
   Données sauvegardées : toutes les clés localStorage 'piano.*' et 'pds.*' + les prises de l'enregistreur
   (IndexedDB 'pds-enregistreur'). Réglages de ce module : 'pds.sauvegarde.*' (jamais restaurés).
   Poignée du fichier automatique : IndexedDB 'pds-sauvegarde' (store 'kv'). */
(function(){
'use strict';
const OWN='pds.sauvegarde.';
const QUIET=new Set(['pds.tab','pds.sub','pds.fam','pds.kbsmall']);
const ours=k=>typeof k==='string'&&(k.startsWith('piano.')||k.startsWith('pds.'))&&!k.startsWith(OWN);
const FS=typeof window.showSaveFilePicker==='function';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt={get(k,d){try{const v=localStorage.getItem(OWN+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
           set(k,v){try{_set.call(localStorage,OWN+k,JSON.stringify(v))}catch(e){}}};

/* ---------- petite base pour la poignée de fichier et la copie d'avant restauration ---------- */
let kvp=null;
function kv(){return kvp||(kvp=new Promise((ok,ko)=>{const r=indexedDB.open('pds-sauvegarde',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}))}
async function kvDo(mode,fn){const d=await kv();return new Promise((ok,ko)=>{const t=d.transaction('kv',mode);const r=fn(t.objectStore('kv'));t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>ko(t.error)})}
const kvGet=k=>kvDo('readonly',s=>s.get(k)),kvPut=(k,v)=>kvDo('readwrite',s=>s.put(v,k)),kvDel=k=>kvDo('readwrite',s=>s.delete(k));

/* ---------- prises de l'enregistreur ---------- */
function recDb(){return new Promise((ok,ko)=>{const r=indexedDB.open('pds-enregistreur',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('prises'))r.result.createObjectStore('prises',{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
async function recAll(){try{const d=await recDb();return await new Promise((ok,ko)=>{const r=d.transaction('prises','readonly').objectStore('prises').getAll();r.onsuccess=()=>{ok(r.result||[]);d.close()};r.onerror=()=>{ko(r.error);d.close()}})}catch(e){return[]}}
async function recReplace(list){const d=await recDb();await new Promise((ok,ko)=>{const t=d.transaction('prises','readwrite');const s=t.objectStore('prises');s.clear();list.forEach(p=>s.put(p));t.oncomplete=ok;t.onerror=()=>ko(t.error)});d.close()}
const b64=blob=>new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>ko(f.error);f.readAsDataURL(blob)});
async function packVal(v){if(v instanceof Blob)return{$blob:await b64(v),type:v.type};
  if(Array.isArray(v))return Promise.all(v.map(packVal));
  if(v&&typeof v==='object'&&!(v instanceof Date)){const o={};for(const k of Object.keys(v))o[k]=await packVal(v[k]);return o}return v}
async function unpackVal(v){if(v&&typeof v==='object'&&typeof v.$blob==='string'){const r=await fetch(v.$blob);return new Blob([await r.arrayBuffer()],{type:v.type||''})}
  if(Array.isArray(v))return Promise.all(v.map(unpackVal));
  if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=await unpackVal(v[k]);return o}return v}

/* ---------- fabriquer / lire une sauvegarde ---------- */
function device(){const u=navigator.userAgent;return /Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iPhone / iPad':/Windows/.test(u)?'PC Windows':/Mac/.test(u)?'Mac':'appareil'}
async function build(withTakes){const ls={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(ours(k))ls[k]=localStorage.getItem(k)}
  const prises=withTakes?await packVal(await recAll()):null;
  return{app:'piano-de-scene',v:1,date:new Date().toISOString(),appareil:device(),ls,prises}}
function count(ls,key){try{const v=JSON.parse(ls[key]);return Array.isArray(v)?v.length:Array.isArray(v&&v.services)?v.services.length:0}catch(e){return 0}}
function summary(d){const ls=d.ls||{};const n=[];const m=count(ls,'piano.mems'),g=count(ls,'pds.grilles.v1'),p=count(ls,'pds.planning.v1'),r=Array.isArray(d.prises)?d.prises.length:0;
  if(m)n.push(m+' mémoire'+(m>1?'s':''));if(g)n.push(g+' grille'+(g>1?'s':''));if(p)n.push(p+' dimanche'+(p>1?'s':'')+' de planning');if(r)n.push(r+' prise'+(r>1?'s':'')+' enregistrée'+(r>1?'s':''));
  n.push('progrès et réglages');return n.join(', ')}
const fname=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return'PianoDeScene-sauvegarde-'+d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'.json'};
function fdate(iso){const d=new Date(iso);if(isNaN(d))return'';const s=(Date.now()-d)/1000;
  if(s<60)return'à l’instant';if(s<3600)return'il y a '+Math.round(s/60)+' min';if(s<86400&&new Date().getDate()===d.getDate())return'aujourd’hui à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  return'le '+d.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})+' à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}

/* ---------- sauvegarde automatique ---------- */
let handle=null,perm='none',dirty=false,tm=0,writing=null,P=null,card=null,pill=null;
async function canWrite(ask){if(!handle)return false;try{let q=await handle.queryPermission({mode:'readwrite'});if(q!=='granted'&&ask)q=await handle.requestPermission({mode:'readwrite'});perm=q;return q==='granted'}catch(e){perm='denied';return false}}
async function writeNow(){if(!handle)return;if(writing)return writing.then(()=>{if(dirty)return writeNow()});
  writing=(async()=>{try{if(!(await canWrite(false))){paint();return}dirty=false;const d=await build(opt.get('takes',true));const w=await handle.createWritable();await w.write(JSON.stringify(d));await w.close();
      opt.set('last',d.date);opt.set('lastHow','auto');opt.set('err','')}catch(e){dirty=true;opt.set('err',String(e&&e.message||e))}finally{writing=null;paint()}})();return writing}
function changed(k){if(!ours(k))return;if(!QUIET.has(k)){opt.set('dirty',true)}if(QUIET.has(k)&&!opt.get('dirty',false))return;dirty=true;clearTimeout(tm);tm=setTimeout(()=>{if(handle)writeNow();else paint()},3000);paintSoon()}
const _set=Storage.prototype.setItem,_rem=Storage.prototype.removeItem;
Storage.prototype.setItem=function(k,v){const r=_set.call(this,k,v);if(this===window.localStorage)try{changed(k)}catch(e){}return r};
Storage.prototype.removeItem=function(k){const r=_rem.call(this,k);if(this===window.localStorage)try{changed(k)}catch(e){}return r};
/* les prises vont dans IndexedDB : on surveille aussi le compteur de prises et on revérifie de temps en temps */
let recN=-1;async function pollRec(){const n=(await recAll()).length;if(recN>=0&&n!==recN&&opt.get('takes',true)){opt.set('dirty',true);dirty=true;if(handle)writeNow();else paint()}recN=n}
let pt=0;function paintSoon(){clearTimeout(pt);pt=setTimeout(paint,250)}

async function chooseFile(){try{const h=await window.showSaveFilePicker({suggestedName:'PianoDeScene-sauvegarde.json',types:[{description:'Sauvegarde Piano de scène',accept:{'application/json':['.json']}}]});
    handle=h;await kvPut('handle',h);opt.set('file',h.name);perm='granted';dirty=true;await writeNow();P&&P.toast&&P.toast('Sauvegarde automatique activée dans « '+h.name+' ».')}catch(e){if(e&&e.name!=='AbortError')P&&P.toast&&P.toast('Impossible d’utiliser ce fichier : '+(e.message||e))}}
async function stopAuto(){handle=null;perm='none';await kvDel('handle');opt.set('file','');paint()}
async function resume(){if(await canWrite(true)){if(dirty||opt.get('dirty',false))await writeNow();P&&P.toast&&P.toast('Sauvegarde automatique reprise.')}paint()}

/* ---------- télécharger / envoyer / restaurer ---------- */
async function download(){const d=await build(opt.get('takes',true));const blob=new Blob([JSON.stringify(d)],{type:'application/json'});const name=fname();
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
  opt.set('last',d.date);opt.set('lastHow','dl');if(!handle){opt.set('dirty',false);dirty=false}paint();P&&P.toast&&P.toast('Sauvegarde téléchargée : '+name)}
async function share(){const d=await build(opt.get('takes',true));const file=new File([JSON.stringify(d)],fname(),{type:'application/json'});
  try{await navigator.share({files:[file],title:'Sauvegarde Piano de scène'});opt.set('last',d.date);opt.set('lastHow','share');if(!handle){opt.set('dirty',false);dirty=false}paint()}catch(e){if(e&&e.name!=='AbortError')download()}}
const canShare=()=>{try{return!!(navigator.canShare&&navigator.canShare({files:[new File(['{}'],'t.json',{type:'application/json'})]}))}catch(e){return false}};
let pending=null;
async function readFile(f){try{const d=JSON.parse(await f.text());if(!d||d.app!=='piano-de-scene'||!d.ls||typeof d.ls!=='object')throw 0;pending=d;paint()}
  catch(e){pending=null;paint();P&&P.toast&&P.toast('Ce fichier n’est pas une sauvegarde de Piano de scène.')}}
async function apply(d,isUndo){if(!isUndo){try{await kvPut('avant',await build(true))}catch(e){}}
  const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(ours(k))keys.push(k)}
  keys.forEach(k=>_rem.call(localStorage,k));Object.keys(d.ls).forEach(k=>{if(ours(k))_set.call(localStorage,k,String(d.ls[k]))});
  if(Array.isArray(d.prises)){try{await recReplace(await unpackVal(d.prises))}catch(e){}}
  opt.set('restored',{date:d.date,appareil:d.appareil||'',undo:!!isUndo});opt.set('dirty',true);
  if(handle)try{dirty=true;await writeNow()}catch(e){}
  location.reload()}
async function undo(){const d=await kvGet('avant');if(!d)return;await kvDel('avant');apply(d,true)}

/* ---------- affichage ---------- */
const css=`.sav-card{margin-bottom:14px}
.sav-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;margin-bottom:10px}
.sav-head h2{margin:0!important}
.sav-st{display:flex;align-items:center;gap:8px;font-size:15px}
.sav-st .dot{flex:none}
.sav-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}
.sav-box{border:1px solid var(--edge);border-radius:12px;padding:12px 14px}
.sav-box h3{font-size:16px;margin:0 0 6px}
.sav-box p{font-size:14px;color:var(--dim);margin:0 0 10px}
.sav-btns{display:flex;flex-wrap:wrap;gap:8px}
.sav-btns .btn{font-size:15px}
.sav-btns .btn.main{background:var(--felt);border-color:var(--felt)}
.sav-chk{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--dim);margin-top:10px}
.sav-chk input{width:20px;height:20px;accent-color:var(--felt)}
.sav-pend{margin-top:10px;padding:10px 12px;border:1px solid var(--felt2);border-radius:10px;background:#101d33;font-size:15px}
.sav-pend b{color:var(--gold)}
.sav-note{font-size:13px;color:var(--dim);margin:12px 0 0}
.sav-pill{cursor:pointer;font:inherit}`;

function stateText(){const last=opt.get('last',''),d=opt.get('dirty',false),file=opt.get('file','');
  if(handle&&perm!=='granted')return{c:'warn',t:'Sauvegarde automatique en pause : touchez « Reprendre »',short:'Sauvegarde en pause'};
  if(handle&&opt.get('err',''))return{c:'warn',t:'Le fichier « '+file+' » n’a pas pu être écrit',short:'Sauvegarde : erreur'};
  if(handle)return{c:'on',t:'Sauvegarde automatique dans « '+file+' »'+(last?' · dernière '+fdate(last):''),short:'Sauvegardé'};
  if(!last)return{c:'warn',t:'Rien n’est encore sauvegardé dans un fichier',short:'Pas de sauvegarde'};
  if(d)return{c:'warn',t:'Des changements ne sont pas encore sauvegardés · dernière sauvegarde '+fdate(last),short:'À sauvegarder'};
  return{c:'on',t:'Tout est sauvegardé · '+fdate(last),short:'Sauvegardé'}}
function paint(){const s=stateText();
  if(pill){pill.innerHTML='<span class="dot '+s.c+'"></span>💾 '+esc(s.short);pill.title=s.t}
  if(!card)return;const auto=FS,last=opt.get('last',''),undoable=!!card.dataset.undo;
  card.innerHTML='<div class="sav-head"><h2>💾 Sauvegarde de vos données</h2><div class="sav-st"><span class="dot '+s.c+'"></span><span>'+esc(s.t)+'</span></div></div>'+
   '<div class="sav-grid">'+
   '<div class="sav-box"><h3>Sauvegarde automatique</h3>'+(auto?
      (handle?'<p>Chaque changement (mémoires, grilles, planning, progrès, réglages, prises) est écrit tout seul dans ce fichier, quelques secondes après.</p><div class="sav-btns">'+
          (perm!=='granted'?'<button class="btn main" data-a="resume">Reprendre la sauvegarde automatique</button>':'<button class="btn" data-a="now">Sauvegarder maintenant</button>')+
          '<button class="btn" data-a="choose">Changer de fichier</button><button class="btn" data-a="stop">Arrêter</button></div>'
       :'<p>Choisissez une fois un fichier (par exemple dans votre dossier Google Drive ou OneDrive) : ensuite tout y est sauvegardé tout seul, à chaque changement.</p><div class="sav-btns"><button class="btn main" data-a="choose">Choisir le fichier de sauvegarde</button></div>')
     :'<p>Sur ce navigateur (téléphone), l’appli ne peut pas écrire seule dans un fichier. Touchez « Envoyer » ou « Télécharger » après vos changements : un rappel s’affiche quand une sauvegarde manque.</p>')+
     '<label class="sav-chk"><input type="checkbox" data-a="takes"'+(opt.get('takes',true)?' checked':'')+'> Inclure les prises de l’enregistreur (fichier plus gros)</label></div>'+
   '<div class="sav-box"><h3>Sauvegarde en un geste</h3><p>Un fichier avec tout dedans, à garder ou à envoyer sur votre autre appareil (Drive, WhatsApp, e-mail, clé USB).</p><div class="sav-btns">'+
     (canShare()?'<button class="btn main" data-a="share">Envoyer la sauvegarde…</button>':'')+'<button class="btn'+(canShare()?'':' main')+'" data-a="dl">Télécharger la sauvegarde</button></div></div>'+
   '<div class="sav-box"><h3>Restaurer sur cet appareil</h3><p>Ouvrez le fichier de sauvegarde venu de l’autre appareil : vos mémoires, grilles, planning, progrès et réglages reviennent.</p><div class="sav-btns"><button class="btn" data-a="open">Ouvrir un fichier de sauvegarde…</button>'+
     (undoable?'<button class="btn" data-a="undo">Annuler la dernière restauration</button>':'')+'</div>'+
     (pending?'<div class="sav-pend">Sauvegarde du <b>'+esc(new Date(pending.date).toLocaleString('fr-FR',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}))+'</b>'+(pending.appareil?' ('+esc(pending.appareil)+')':'')+' : '+esc(summary(pending))+'.<br>Elle remplacera les données de cet appareil (une copie de l’état actuel est gardée pour annuler).<div class="sav-btns" style="margin-top:8px"><button class="btn main" data-a="apply">Remplacer par cette sauvegarde</button><button class="btn" data-a="cancel">Annuler</button></div></div>':'')+
     '<input type="file" accept=".json,application/json" hidden data-a="file"></div>'+
   '</div><p class="sav-note">Passer du PC au téléphone : sur le PC, choisissez le fichier de sauvegarde automatique dans votre dossier Google Drive (ou envoyez-vous la sauvegarde). Sur le téléphone, ouvrez « Réglages et clavier » puis « Ouvrir un fichier de sauvegarde… » et prenez ce fichier dans Drive.</p>'}
async function onClick(e){const b=e.target.closest('[data-a]');if(!b||b.tagName==='INPUT')return;const a=b.dataset.a;
  if(a==='choose')chooseFile();else if(a==='stop')stopAuto();else if(a==='resume')resume();else if(a==='now'){dirty=true;await writeNow();P&&P.toast&&P.toast('Sauvegardé.')}
  else if(a==='dl')download();else if(a==='share')share();else if(a==='open')card.querySelector('input[type=file]').click();
  else if(a==='apply'&&pending)apply(pending);else if(a==='cancel'){pending=null;paint()}else if(a==='undo')undo()}
function onChange(e){const t=e.target;if(t.dataset.a==='takes'){opt.set('takes',t.checked);opt.set('dirty',true);dirty=true;if(handle)writeNow();else paint()}
  else if(t.dataset.a==='file'&&t.files[0])readFile(t.files[0])}
function goCard(){if(P&&P.show)P.show('jouer');if(P&&P.showSub)P.showSub('reglages');if(card){const st=document.getElementById('topSticky'),off=st&&getComputedStyle(st).position==='sticky'?st.offsetHeight+12:12;window.scrollTo({top:card.getBoundingClientRect().top+window.scrollY-off,behavior:'smooth'})}}

async function init(){P=window.PDS||null;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const host=document.getElementById('sp-reglages');
  if(host){card=document.createElement('section');card.className='card sav-card';card.setAttribute('aria-label','Sauvegarde de vos données');host.insertBefore(card,host.firstChild);
    card.addEventListener('click',onClick);card.addEventListener('change',onChange)}
  const status=document.querySelector('header .status');
  if(status){pill=document.createElement('button');pill.type='button';pill.className='pill sav-pill';pill.onclick=goCard;status.appendChild(pill)}
  try{const h=await kvGet('handle');if(h&&FS){handle=h;await canWrite(false)}}catch(e){}
  try{if(await kvGet('avant')&&card)card.dataset.undo='1'}catch(e){}
  const r=opt.get('restored',null);if(r){opt.set('restored',null);setTimeout(()=>P&&P.toast&&P.toast((r.undo?'Restauration annulée : vos données d’avant sont revenues.':'Sauvegarde du '+new Date(r.date).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})+(r.appareil?' ('+r.appareil+')':'')+' restaurée.')),600)}
  /* sauvegarde automatique en pause après redémarrage : on la reprend au premier clic, si le navigateur le demande */
  if(handle&&perm!=='granted'){const once=()=>{document.removeEventListener('pointerdown',once,true);document.removeEventListener('keydown',once,true);resume()};
    document.addEventListener('pointerdown',once,true);document.addEventListener('keydown',once,true)}
  else if(handle&&opt.get('dirty',false))writeNow();
  /* rappel (sans fichier automatique) : des changements et plus de 3 jours sans sauvegarde */
  if(!handle&&opt.get('dirty',false)){const last=Date.parse(opt.get('last',''))||0,shown=Date.parse(opt.get('remind',''))||0;
    if(Date.now()-last>3*864e5&&Date.now()-shown>864e5){opt.set('remind',new Date().toISOString());setTimeout(()=>P&&P.toast&&P.toast('Pensez à sauvegarder vos mémoires et grilles : bouton « 💾 » en haut.'),4000)}}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&handle&&dirty)writeNow()});
  pollRec();setInterval(pollRec,20000);setInterval(paint,60000);
  paint()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
