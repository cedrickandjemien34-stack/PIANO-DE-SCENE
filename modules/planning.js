/* Piano de scène : onglet « Planning » de l'équipe de louange.
   Qui joue quel dimanche, liste des chants avec tonalités et tempo, envoi à l'équipe
   (WhatsApp, texte, lien de lecture) et préparation des mémoires de scène.
   Ce fichier sert aussi à planning.html (page de lecture légère pour les musiciens). */
(function(){
'use strict';
const KEY='pds.planning.v1';
const NOTES=['Do','Do♯','Ré','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'];
const ROLES=['Direction de louange','Piano','Clavier / nappes','Guitare','Basse','Batterie','Chant','Choriste','Son','Projection'];
const PAGES_URL='https://cedrickandjemien34-stack.github.io/PIANO-DE-SCENE/';
const $$=(r,s)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const keyName=k=>k&&k.n>=0?NOTES[k.n]+(k.m?' mineur':''):'';
const keyShort=k=>k&&k.n>=0?NOTES[k.n]+(k.m?'m':''):'';
function parseKey(s){s=String(s||'').trim();if(!s)return null;const m=/m(ineur)?$/i.test(s)&&!/^mi$/i.test(s)&&!/^mi[♭b#♯]$/i.test(s);
  const base=s.replace(/\s*(mineur|m)$/i,'').replace('#','♯').replace(/b$/,'♭');const n=NOTES.findIndex(x=>x.toLowerCase()===base.toLowerCase());
  const alt={'do♭':11,'ré♭':1,'re♭':1,'ré♯':3,'re♯':3,'re':2,'mi♯':5,'fa♭':4,'sol♭':6,'sol♯':8,'la♯':10,'si♯':0};
  const n2=n>=0?n:(alt[base.toLowerCase()]??-1);return n2>=0?{n:n2,m:m}:null}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function pdate(s){const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)}
function today(){return ymd(new Date())}
function nextSunday(from){const d=from?pdate(from):new Date();d.setHours(12);const add=(7-d.getDay())%7||(from?7:0);d.setDate(d.getDate()+add);return ymd(d)}
function fdate(s,opt){try{return pdate(s).toLocaleDateString('fr-FR',opt||{weekday:'long',day:'numeric',month:'long'})}catch(e){return s}}
const ftime=t=>t?String(t).replace(/^0?(\d+):(\d\d)$/,(_,h,m)=>h+' h'+(m==='00'?'':' '+m)):'';
function fshort(s){return fdate(s,{weekday:'short',day:'numeric',month:'short'})}

/* ---------- données ---------- */
function sample(){
  const t=[['Exemple : Marie','Direction de louange','Chant'],['Exemple : Jonathan','Guitare'],['Exemple : Esther','Chant','Choriste'],['Exemple : David','Batterie'],['Exemple : Samuel','Basse','Guitare'],['Exemple : Ruth','Son','Projection'],['Exemple : Moi','Piano','Clavier / nappes']].map(a=>({id:uid(),name:a[0],roles:a.slice(1),tel:'',off:[]}));
  const songs=[['Amazing Grace',7,0,72,'Intro piano seul, couplet 1 doux'],['Way Maker',4,0,68,'Pont 4 fois, monter en intensité'],['Goodness of God',8,0,63,''],['Oceans',2,0,64,'Nappe de fond tout le long'],['À toi la gloire',2,0,96,'Fin : dernier refrain a cappella'],['Agnus Dei',9,0,70,'']].map(a=>({id:uid(),title:a[0],key:{n:a[1],m:!!a[2]},bpm:a[3],notes:a[4]}));
  const by=r=>t.find(m=>m.roles.includes(r));const d1=nextSunday(),d2=nextSunday(d1);
  const svc=(date,ids)=>({id:uid(),date,time:'10:00',title:'Culte du dimanche',reh:'Samedi 17 h, à l’église',notes:'Arriver 45 min avant pour la balance.',
    team:[['Direction de louange',by('Direction de louange').id],['Piano',by('Piano').id],['Guitare',by('Guitare').id],['Basse',by('Basse').id],['Batterie',by('Batterie').id],['Chant',t[2].id],['Son',by('Son').id]].map(([role,mid])=>({role,mid})),
    songs:ids.map(i=>({sid:songs[i].id,key:null,note:''}))});
  const s1=svc(d1,[4,1,3,0]),s2=svc(d2,[2,5,1]);s2.team.forEach(r=>{if(r.role==='Guitare')r.mid=''});
  return {v:1,team:'Équipe de louange',sample:true,members:t,songs,services:[s1,s2],sel:s1.id,view:'services'}}
let D=null;
function load(){try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.v===1&&Array.isArray(v.services))return v}catch(e){}return sample()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}
const member=id=>D.members.find(m=>m.id===id);
const song=id=>D.songs.find(s=>s.id===id);
const svcById=id=>D.services.find(s=>s.id===id);
function sortServices(){D.services.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))}

/* ---------- partage ---------- */
function b64e(str){const u=new TextEncoder().encode(str);let b='';u.forEach(c=>b+=String.fromCharCode(c));return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function b64d(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s);return new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0)))}
function packSvc(s){return {d:s.date,h:s.time,t:s.title,r:s.reh,n:s.notes,
  e:s.team.filter(r=>r.mid&&member(r.mid)).map(r=>[r.role,member(r.mid).name]),
  c:s.songs.map(x=>{const g=song(x.sid);if(!g)return null;return[g.title,keyShort(x.key||g.key),g.bpm||0,x.note||g.notes||'']}).filter(Boolean)}}
function shareLink(list){const base=/^https:$/.test(location.protocol)&&!/claude\.ai|claudeusercontent/.test(location.hostname)?location.href.replace(/[#?].*$/,'').replace(/index\.html$/,''):PAGES_URL;
  return base+'planning.html#p='+b64e(JSON.stringify({v:1,g:D.team,s:list.map(packSvc)}))}
function readLink(h){const m=/[#&]p(?:lanning)?=([A-Za-z0-9_-]+)/.exec(h||'');if(!m)return null;try{const o=JSON.parse(b64d(m[1]));return o&&o.v===1&&Array.isArray(o.s)?o:null}catch(e){return null}}
function cap(s){return s?s[0].toUpperCase()+s.slice(1):s}
function messageText(list,withLink){const out=['*'+(D.team||'Équipe de louange')+'*'];
  list.forEach(s=>{const p=packSvc(s);out.push('','📅 *'+cap(fdate(s.date))+'*'+(s.time?' à '+ftime(s.time):'')+(s.title?' · '+s.title:''));
    if(s.reh)out.push('Répétition : '+s.reh);
    if(p.e.length){out.push('','*Qui joue*');p.e.forEach(([r,n])=>out.push('• '+r+' : '+n))}
    const free=s.team.filter(r=>!r.mid||!member(r.mid)).map(r=>r.role);if(free.length)out.push('• À trouver : '+free.join(', '));
    if(p.c.length){out.push('','*Chants*');p.c.forEach(([t,k,b,n],i)=>out.push((i+1)+'. '+t+(k?' — '+k:'')+(b?' — '+b+' BPM':'')+(n?' ('+n+')':'')))}
    if(s.notes)out.push('','📝 '+s.notes)});
  if(withLink)out.push('','Voir le planning : '+shareLink(list));return out.join('\n')}

/* ---------- styles ---------- */
const CSS=`
.planning-root{--pl-line:var(--edge,#26314a);--pl-soft:#0c111c}
.planning-root h2{font-size:18px;margin:0;font-weight:600}
.planning-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin:0 0 14px}
.planning-top h2{font-size:clamp(24px,3vw,32px);letter-spacing:-.02em;line-height:1.1}
.planning-top h2 small{display:block;font-size:15px;font-weight:400;color:var(--dim);letter-spacing:0;margin-top:4px}
.planning-tabs{display:flex;border:1px solid var(--pl-line);border-radius:10px;overflow:hidden}
.planning-tabs button{font:inherit;font-size:15px;color:var(--ink);background:var(--pl-soft);border:0;border-right:1px solid var(--pl-line);min-height:44px;padding:0 16px;cursor:pointer}
.planning-tabs button:last-child{border-right:0}
.planning-tabs button[aria-pressed=true]{background:var(--felt);font-weight:600}
.planning-banner{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:#101d33;border:1px solid #2c4f8a;color:#d5e6ff;border-radius:10px;padding:10px 14px;margin:0 0 14px;font-size:15px}
.planning-grid{display:grid;grid-template-columns:minmax(230px,300px) minmax(0,1fr);gap:14px;align-items:start}
.planning-list{display:flex;flex-direction:column;gap:8px}
.planning-day{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;text-align:left;font:inherit;color:var(--ink);background:var(--panel);border:1px solid var(--pl-line);border-radius:12px;padding:10px 12px;cursor:pointer}
.planning-day[aria-pressed=true]{border-color:var(--felt);box-shadow:inset 4px 0 0 var(--felt)}
.planning-day.past{opacity:.6}
.planning-cal{width:52px;text-align:center;border-radius:8px;overflow:hidden;background:#eef3fb;color:#0f1422;line-height:1.1}
.planning-cal i{display:block;font-style:normal;font-size:11px;font-weight:600;background:var(--felt);color:#fff;padding:3px 0;text-transform:lowercase}
.planning-cal b{display:block;font-size:22px;padding:3px 0 4px}
.planning-day span{display:block;font-size:15px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.planning-day small{display:block;font-size:13px;color:var(--dim)}
.planning-day small.warn{color:var(--gold)}
.planning-card{background:var(--panel);border:1px solid var(--pl-line);border-radius:12px;padding:16px 18px}
.planning-card+.planning-card{margin-top:14px}
.planning-card h3{font-size:17px;margin:0 0 10px;font-weight:600;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.planning-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.planning-root label.planning-f{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--dim)}
.planning-root input,.planning-root select,.planning-root textarea{font:inherit;font-size:16px;color:var(--ink);background:var(--pl-soft);border:1px solid var(--pl-line);border-radius:8px;padding:9px 10px;min-height:44px;width:100%}
.planning-root textarea{min-height:70px;resize:vertical}
.planning-root input:focus-visible,.planning-root select:focus-visible,.planning-root textarea:focus-visible,.planning-root button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.planning-rows{display:flex;flex-direction:column}
.planning-row{display:grid;grid-template-columns:minmax(0,170px) minmax(0,1fr) auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--pl-line)}
.planning-row:last-child{border-bottom:0}
.planning-row .planning-warn{grid-column:2/-1;font-size:13px;color:var(--gold);margin-top:-2px}
.planning-song{display:grid;grid-template-columns:28px minmax(0,1fr) 110px 76px auto;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid var(--pl-line)}
.planning-song:last-child{border-bottom:0}
.planning-song>b{font-size:20px;color:var(--gold);text-align:center}
.planning-song .planning-sub{grid-column:2/-1;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;color:var(--dim);margin-top:-2px}
.planning-song .planning-sub input{min-height:36px;padding:5px 8px;font-size:14px;flex:1 1 200px;width:auto}
.planning-mini{display:flex;gap:4px}
.planning-root .btn{font-size:15px}
.planning-mini .btn{min-height:40px;min-width:40px;padding:0 8px;font-size:15px}
.planning-actions{display:flex;flex-wrap:wrap;gap:8px}
.planning-actions .btn.go{background:var(--felt);border-color:var(--felt)}
.planning-wa{background:#1f7a46!important;border-color:#1f7a46!important;color:#fff;text-decoration:none;display:inline-flex;align-items:center}
.planning-note{font-size:14px;color:var(--dim);margin:8px 0 0}
.planning-msg{min-height:20px;font-size:15px;color:var(--ok,#5fbf7a);margin:10px 0 0}
.planning-people{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px}
.planning-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.planning-chips button{font:inherit;font-size:14px;color:var(--ink);background:var(--pl-soft);border:1px solid var(--pl-line);border-radius:999px;min-height:36px;padding:0 12px;cursor:pointer}
.planning-chips button[aria-pressed=true]{background:var(--felt);border-color:var(--felt);font-weight:600}
.planning-off{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:14px;color:var(--dim)}
.planning-off span{background:#101d33;color:#d5e6ff;border-radius:999px;padding:4px 6px 4px 10px;display:inline-flex;gap:4px;align-items:center}
.planning-off span button{font:inherit;background:none;border:0;color:inherit;cursor:pointer;font-size:16px;padding:0 4px}
.planning-count{font-size:13px;color:var(--dim)}
.planning-table{width:100%;border-collapse:collapse}
.planning-table td,.planning-table th{text-align:left;padding:6px 6px;border-bottom:1px solid var(--pl-line);vertical-align:middle}
.planning-table th{font-size:14px;color:var(--dim);font-weight:600}
.planning-table td:nth-child(2){width:110px}.planning-table td:nth-child(3){width:84px}
.planning-empty{color:var(--dim);font-size:15px;padding:10px 0}
.planning-read{max-width:760px;margin:0 auto}
.planning-read .planning-card{padding:18px 20px}
.planning-read h3{font-size:22px;letter-spacing:-.01em}
.planning-read ol{margin:0;padding-left:1.4em}.planning-read li{margin:4px 0;font-size:17px}
.planning-read li b{color:var(--gold);font-weight:600}
.planning-who{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:4px 16px;font-size:16px}
.planning-who dt{color:var(--dim)}.planning-who dd{margin:0;font-weight:600}
.planning-modal{position:fixed;inset:0;z-index:40;background:rgba(6,8,14,.94);overflow:auto;padding:max(4vh,16px) max(4vw,16px)}
@media(max-width:760px){.planning-grid{grid-template-columns:minmax(0,1fr)}.planning-list{flex-direction:row;overflow-x:auto;padding-bottom:4px}.planning-day{min-width:220px}}
@media(max-width:560px){.planning-row{grid-template-columns:minmax(0,1fr) auto}.planning-row>select:first-child,.planning-row>input:first-child{grid-column:1/-1}.planning-row .planning-warn{grid-column:1/-1}
 .planning-song{grid-template-columns:24px minmax(0,1fr) 112px}.planning-song .planning-mini{grid-column:2/-1;justify-content:flex-end}.planning-song input[type=number]{display:none}.planning-tabs{width:100%}.planning-tabs button{flex:1;padding:0 6px}}
`;
function injectCSS(){if(document.getElementById('planning-css'))return;const st=document.createElement('style');st.id='planning-css';st.textContent=CSS;document.head.appendChild(st)}

/* ---------- rendu : lecture (lien reçu) ---------- */
function readHTML(o){return '<div class="planning-read">'+o.s.map(s=>{
  const e=(s.e||[]).map(([r,n])=>'<dt>'+esc(r)+'</dt><dd>'+esc(n)+'</dd>').join('');
  const c=(s.c||[]).map(([t,k,b,n])=>'<li>'+esc(t)+(k?' — <b>'+esc(k)+'</b>':'')+(b?' · '+esc(b)+' BPM':'')+(n?'<br><small style="color:var(--dim)">'+esc(n)+'</small>':'')+'</li>').join('');
  return '<section class="planning-card"><h3>'+esc(cap(fdate(s.d)))+(s.h?' · '+esc(ftime(s.h)):'')+'</h3>'+
   (s.t?'<p style="margin:-4px 0 10px;color:var(--dim)">'+esc(s.t)+(s.r?' · Répétition : '+esc(s.r):'')+'</p>':'')+
   (e?'<h4 style="margin:12px 0 6px">Qui joue</h4><dl class="planning-who">'+e+'</dl>':'')+
   (c?'<h4 style="margin:14px 0 6px">Chants</h4><ol>'+c+'</ol>':'')+
   (s.n?'<p class="planning-note" style="font-size:15px">'+esc(s.n)+'</p>':'')+'</section>'}).join('')+'</div>'}
function importReceived(o){let n=0;o.s.forEach(p=>{
  const team=(p.e||[]).map(([role,name])=>{let m=D.members.find(x=>x.name.toLowerCase()===String(name).toLowerCase());if(!m){m={id:uid(),name:String(name).slice(0,60),roles:[role],tel:'',off:[]};D.members.push(m)}return{role,mid:m.id}});
  const songs=(p.c||[]).map(([t,k,b,note])=>{let g=D.songs.find(x=>x.title.toLowerCase()===String(t).toLowerCase());if(!g){g={id:uid(),title:String(t).slice(0,80),key:parseKey(k),bpm:+b||0,notes:''};D.songs.push(g)}const kk=parseKey(k);return{sid:g.id,key:kk&&g.key&&kk.n===g.key.n&&kk.m===g.key.m?null:kk,note:String(note||'')}});
  const ex=D.services.find(s=>s.date===p.d&&s.time===p.h);const obj={id:ex?ex.id:uid(),date:p.d,time:p.h||'',title:p.t||'',reh:p.r||'',notes:p.n||'',team,songs};
  if(ex)Object.assign(ex,obj);else D.services.push(obj);n++;D.sel=obj.id});
  if(o.g&&D.sample)D.team=o.g;sortServices();save();return n}

/* ---------- rendu : appli ---------- */
let root=null,msgTimer=0;
function say(t){const m=root&&root.querySelector('.planning-msg');if(!m)return;m.textContent=t;clearTimeout(msgTimer);msgTimer=setTimeout(()=>{m.textContent=''},6000)}
function busy(s){const used={},issues=[];s.team.forEach(r=>{if(!r.mid)return;const m=member(r.mid);if(!m)return;used[r.mid]=(used[r.mid]||0)+1;if((m.off||[]).includes(s.date))issues.push(m.name+' est indisponible ce jour-là')});
  Object.keys(used).forEach(id=>{if(used[id]>1&&!s.team.filter(r=>r.mid===id).every(r=>/chant|choriste|direction/i.test(r.role)))issues.push(member(id).name+' a deux postes')});return issues}
function served(mid,before){return D.services.filter(s=>s.date<before&&s.team.some(r=>r.mid===mid))}
function keyOptions(k,blank){let h=blank?'<option value="">'+esc(blank)+'</option>':'';for(let m=0;m<2;m++)NOTES.forEach((n,i)=>{const v=i+(m?'m':'');h+='<option value="'+v+'"'+(k&&k.n===i&&!!k.m===!!m?' selected':'')+'>'+esc(n+(m?' mineur':''))+'</option>'});return h}
function valKey(v){if(v===''||v==null)return null;return{n:parseInt(v,10),m:/m$/.test(v)}}
function render(){if(!root)return;sortServices();
  const v=D.view||'services';
  let h='<div class="planning-top"><h2>Planning de l’équipe<small>'+esc(D.team||'Équipe de louange')+'</small></h2><div class="planning-tabs" role="group" aria-label="Partie du planning">'+
    [['services','Dimanches'],['team','Équipe'],['songs','Chants']].map(([id,l])=>'<button data-act="view" data-v="'+id+'" aria-pressed="'+(v===id)+'">'+l+'</button>').join('')+'</div></div>';
  if(D.sample)h+='<div class="planning-banner"><span>Ce sont des exemples pour voir comment ça marche. Remplacez-les par votre équipe et vos chants.</span><button class="btn" data-act="clearSample">Tout effacer et commencer</button></div>';
  h+=v==='team'?teamHTML():v==='songs'?songsHTML():servicesHTML();
  h+='<p class="planning-msg" role="status"></p>';
  root.innerHTML=h}
function servicesHTML(){const t=today();let sel=svcById(D.sel);if(!sel){sel=D.services.find(s=>s.date>=t)||D.services[D.services.length-1];D.sel=sel?sel.id:null}
  const up=D.services.filter(s=>s.date>=t),past=D.services.filter(s=>s.date<t).slice(-4);
  const day=s=>{const d=pdate(s.date),miss=s.team.filter(r=>!r.mid).length,iss=busy(s).length;
    return '<button class="planning-day'+(s.date<t?' past':'')+'" data-act="sel" data-id="'+s.id+'" aria-pressed="'+(sel&&sel.id===s.id)+'"><span class="planning-cal"><i>'+esc(d.toLocaleDateString('fr-FR',{weekday:'short'}))+'</i><b>'+d.getDate()+'</b></span><span style="min-width:0"><span>'+esc(s.title||'Service')+'</span><small>'+esc(d.toLocaleDateString('fr-FR',{month:'long'}))+(s.time?' · '+esc(ftime(s.time)):'')+' · '+s.songs.length+' chant'+(s.songs.length>1?'s':'')+'</small>'+
      (miss||iss?'<small class="warn">'+(miss?miss+' poste'+(miss>1?'s':'')+' à pourvoir':'')+(miss&&iss?' · ':'')+(iss?iss+' alerte'+(iss>1?'s':''):'')+'</small>':'<small>Équipe complète</small>')+'</span></button>'};
  let h='<div class="planning-grid"><div><div class="planning-list">'+up.map(day).join('')+
    (up.length?'':'<p class="planning-empty">Aucun service à venir.</p>')+
    '<button class="btn go" data-act="addSvc" style="background:var(--felt);border-color:var(--felt)">+ Ajouter un dimanche</button>'+
    (up.length>1?'<button class="btn" data-act="shareMonth">Envoyer tout le planning à venir</button>':'')+
    (past.length?'<details><summary class="planning-count" style="cursor:pointer;padding:6px 0">Services passés</summary><div class="planning-list">'+past.reverse().map(day).join('')+'</div></details>':'')+
    '</div></div><div>'+(sel?editorHTML(sel):'<div class="planning-card"><p class="planning-empty">Ajoutez votre premier dimanche avec le bouton « + Ajouter un dimanche ».</p></div>')+'</div></div>';
  return h}
function editorHTML(s){const iss=busy(s);
  const rows=s.team.map((r,i)=>{const m=member(r.mid);const cands=D.members.filter(x=>x.roles.includes(r.role)),others=D.members.filter(x=>!x.roles.includes(r.role));
    const opt=x=>'<option value="'+x.id+'"'+(x.id===r.mid?' selected':'')+'>'+esc(x.name)+((x.off||[]).includes(s.date)?' (indisponible)':'')+'</option>';
    const w=m&&(m.off||[]).includes(s.date)?'<div class="planning-warn">'+esc(m.name)+' a dit être indisponible ce jour-là.</div>':'';
    return '<div class="planning-row"><select data-act="role" data-i="'+i+'" aria-label="Poste">'+[...new Set(ROLES.concat(r.role))].map(x=>'<option'+(x===r.role?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>'+
      '<select data-act="who" data-i="'+i+'" aria-label="Musicien pour '+esc(r.role)+'"><option value="">À trouver</option>'+(cands.length?'<optgroup label="Font ce poste">'+cands.map(opt).join('')+'</optgroup>':'')+(others.length?'<optgroup label="Autres">'+others.map(opt).join('')+'</optgroup>':'')+'</select>'+
      '<button class="btn" data-act="delRole" data-i="'+i+'" aria-label="Enlever ce poste" title="Enlever ce poste">✕</button>'+w+'</div>'}).join('');
  const mems=memList();
  const songs=s.songs.map((x,i)=>{const g=song(x.sid);if(!g)return '';const k=x.key||g.key;const mi=findMem(g.title);
    return '<div class="planning-song"><b>'+(i+1)+'</b><select data-act="song" data-i="'+i+'" aria-label="Chant">'+D.songs.map(o=>'<option value="'+o.id+'"'+(o.id===g.id?' selected':'')+'>'+esc(o.title)+'</option>').join('')+'</select>'+
      '<select data-act="skey" data-i="'+i+'" aria-label="Tonalité">'+keyOptions(k,'Tonalité ?')+'</select>'+
      '<input type="number" min="30" max="220" inputmode="numeric" data-act="sbpm" data-i="'+i+'" value="'+(g.bpm||'')+'" placeholder="BPM" aria-label="Tempo">'+
      '<div class="planning-mini"><button class="btn" data-act="up" data-i="'+i+'" aria-label="Monter">↑</button><button class="btn" data-act="down" data-i="'+i+'" aria-label="Descendre">↓</button><button class="btn" data-act="delSong" data-i="'+i+'" aria-label="Enlever ce chant">✕</button></div>'+
      '<div class="planning-sub"><input type="text" data-act="snote" data-i="'+i+'" value="'+esc(x.note||'')+'" placeholder="'+esc(g.notes?'Note : '+g.notes:'Note pour ce dimanche (ex. 2 refrains à la fin)')+'" aria-label="Note">'+
      (mems?(mi>=0?'<button class="btn" data-act="playMem" data-m="'+mi+'" style="min-height:36px">Jouer (mémoire '+(mi+1)+')</button>':''):'')+(x.key&&g.key&&(x.key.n!==g.key.n||x.key.m!==g.key.m)?'<span>original : '+esc(keyShort(g.key))+'</span>':'')+'</div></div>'}).join('');
  return '<section class="planning-card"><h3>'+esc(cap(fdate(s.date)))+'<span class="planning-count">'+(s.date<today()?'passé':'dans '+Math.round((pdate(s.date)-pdate(today()))/864e5)+' j')+'</span></h3>'+
   '<div class="planning-fields"><label class="planning-f">Date<input type="date" data-act="f" data-k="date" value="'+esc(s.date)+'"></label><label class="planning-f">Heure<input type="time" data-act="f" data-k="time" value="'+esc(s.time)+'"></label>'+
   '<label class="planning-f">Service<input type="text" maxlength="60" data-act="f" data-k="title" value="'+esc(s.title)+'" placeholder="Culte du dimanche"></label><label class="planning-f">Répétition<input type="text" maxlength="80" data-act="f" data-k="reh" value="'+esc(s.reh)+'" placeholder="Samedi 17 h"></label></div></section>'+
   '<section class="planning-card"><h3>Qui joue<span class="planning-actions"><button class="btn" data-act="auto">Compléter automatiquement</button><button class="btn" data-act="addRole">+ Poste</button></span></h3><div class="planning-rows">'+(rows||'<p class="planning-empty">Aucun poste.</p>')+'</div>'+
   (iss.length?'<p class="planning-note" style="color:var(--gold)">⚠ '+esc(iss.join(' · '))+'</p>':'')+'<p class="planning-note">« Compléter automatiquement » remplit les postes vides en faisant tourner l’équipe : ceux qui ont le moins joué ces dernières semaines passent en premier, et les indisponibles sont écartés.</p></section>'+
   '<section class="planning-card"><h3>Chants<span class="planning-actions"><select data-act="addSong" aria-label="Ajouter un chant" style="width:auto;min-width:200px"><option value="">+ Ajouter un chant…</option>'+D.songs.map(o=>'<option value="'+o.id+'">'+esc(o.title)+(o.key?' ('+esc(keyShort(o.key))+')':'')+'</option>').join('')+'<option value="__new">Nouveau chant…</option></select></span></h3>'+
   (songs||'<p class="planning-empty">Aucun chant pour l’instant.</p>')+
   (mems?'<div class="planning-actions" style="margin-top:12px"><button class="btn" data-act="toMems">Préparer mes mémoires de scène</button></div><p class="planning-note">Crée une mémoire pour chaque chant qui n’en a pas encore, avec la nappe de fond dans la bonne tonalité. Vous les retrouvez dans l’onglet du piano, dans l’ordre du service.</p>':'')+'</section>'+
   '<section class="planning-card"><h3>Notes pour l’équipe</h3><textarea data-act="f" data-k="notes" maxlength="500" placeholder="Ex. arriver 45 min avant pour la balance">'+esc(s.notes)+'</textarea></section>'+
   '<section class="planning-card"><h3>Envoyer à l’équipe</h3><div class="planning-actions"><a class="btn planning-wa" data-act="wa" href="#" target="_blank" rel="noopener">Envoyer sur WhatsApp</a><button class="btn" data-act="copyMsg">Copier le message</button><button class="btn" data-act="copyLink">Copier le lien</button></div>'+
   '<p class="planning-note">Le message contient l’équipe, les chants avec leurs tonalités et un lien qui ouvre ce dimanche sur le téléphone de chacun, sans rien installer. Le planning est rangé dans le lien lui-même : il n’est stocké sur aucun serveur, mais toute personne qui reçoit le lien peut le lire.</p></section>'+
   '<section class="planning-card"><div class="planning-actions"><button class="btn" data-act="dup">Copier vers le dimanche suivant</button><button class="btn" data-act="delSvc" style="border-color:#2c4f8a">Supprimer ce dimanche</button></div></section>'}
function teamHTML(){const t=today();
  const cards=D.members.map(m=>{const n=D.services.filter(s=>s.date>=t&&s.team.some(r=>r.mid===m.id)).length,last=served(m.id,t).pop();
    return '<section class="planning-card"><div style="display:flex;gap:8px"><input type="text" maxlength="60" data-act="mname" data-id="'+m.id+'" value="'+esc(m.name)+'" aria-label="Nom" style="font-weight:600"><button class="btn" data-act="delMember" data-id="'+m.id+'" aria-label="Retirer '+esc(m.name)+'">✕</button></div>'+
      '<div class="planning-chips" role="group" aria-label="Postes">'+ROLES.map(r=>'<button data-act="mrole" data-id="'+m.id+'" data-v="'+esc(r)+'" aria-pressed="'+m.roles.includes(r)+'">'+esc(r)+'</button>').join('')+'</div>'+
      '<input type="tel" maxlength="30" data-act="mtel" data-id="'+m.id+'" value="'+esc(m.tel||'')+'" placeholder="Téléphone (facultatif)" aria-label="Téléphone">'+
      '<div class="planning-off" style="margin-top:10px">Indisponible le :'+(m.off||[]).filter(d=>d>=t).sort().map(d=>'<span>'+esc(fshort(d))+'<button data-act="delOff" data-id="'+m.id+'" data-v="'+d+'" aria-label="Enlever">×</button></span>').join('')+
      '<input type="date" data-act="addOff" data-id="'+m.id+'" aria-label="Ajouter une date d’indisponibilité" style="width:auto;min-height:36px;padding:4px 8px"></div>'+
      '<p class="planning-count" style="margin:10px 0 0">'+(n?n+' service'+(n>1?'s':'')+' à venir':'Aucun service à venir')+(last?' · dernier : '+esc(fshort(last.date)):'')+'</p></section>'}).join('');
  return '<div class="planning-card" style="margin-bottom:14px"><label class="planning-f">Nom de l’équipe (en tête des messages)<input type="text" maxlength="60" data-act="teamName" value="'+esc(D.team||'')+'"></label></div>'+
    '<div class="planning-people">'+cards+'<section class="planning-card" style="display:flex;flex-direction:column;gap:8px;justify-content:center"><input type="text" maxlength="60" id="planning-newname" placeholder="Prénom du musicien ou chanteur" aria-label="Nouveau membre"><button class="btn" data-act="addMember" style="background:var(--felt);border-color:var(--felt)">+ Ajouter à l’équipe</button></section></div>'+
    '<div class="planning-card" style="margin-top:14px"><h3>Sauvegarde</h3><div class="planning-actions"><button class="btn" data-act="export">Enregistrer une copie (fichier)</button><button class="btn" data-act="importBtn">Charger une copie</button><input type="file" accept=".json,application/json" data-act="import" hidden></div><p class="planning-note">Le planning est gardé sur cet appareil. Pour le reprendre sur un autre appareil, enregistrez une copie ici et chargez-la là-bas.</p></div>'}
function songsHTML(){const t=today();
  const rows=D.songs.map(g=>{const used=D.services.filter(s=>s.songs.some(x=>x.sid===g.id)),last=used.filter(s=>s.date<t).pop(),next=used.find(s=>s.date>=t);
    return '<tr><td><input type="text" maxlength="80" data-act="gtitle" data-id="'+g.id+'" value="'+esc(g.title)+'" aria-label="Titre"><input type="text" maxlength="120" data-act="gnotes" data-id="'+g.id+'" value="'+esc(g.notes||'')+'" placeholder="Note (structure, intro…)" aria-label="Note" style="margin-top:6px;min-height:36px;font-size:14px">'+
      '<div class="planning-count" style="margin-top:4px">'+(next?'Prévu le '+esc(fshort(next.date)):last?'Dernière fois : '+esc(fshort(last.date)):'Pas encore joué')+'</div></td>'+
      '<td><select data-act="gkey" data-id="'+g.id+'" aria-label="Tonalité">'+keyOptions(g.key,'?')+'</select></td><td><input type="number" min="30" max="220" inputmode="numeric" data-act="gbpm" data-id="'+g.id+'" value="'+(g.bpm||'')+'" placeholder="BPM" aria-label="Tempo"></td>'+
      '<td><button class="btn" data-act="delSongLib" data-id="'+g.id+'" aria-label="Supprimer '+esc(g.title)+'">✕</button></td></tr>'}).join('');
  return '<div class="planning-card"><h3>Répertoire<span class="planning-count">'+D.songs.length+' chant'+(D.songs.length>1?'s':'')+'</span></h3><div style="overflow-x:auto"><table class="planning-table"><thead><tr><th>Chant</th><th>Tonalité</th><th>Tempo</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<div class="planning-actions" style="margin-top:12px"><input type="text" maxlength="80" id="planning-newsong" placeholder="Titre du nouveau chant" aria-label="Nouveau chant" style="flex:1 1 220px;width:auto"><button class="btn" data-act="newSong" style="background:var(--felt);border-color:var(--felt)">+ Ajouter</button>'+
    (memList()?'<button class="btn" data-act="fromMems">Reprendre mes mémoires de scène</button>':'')+'</div><p class="planning-note">La tonalité et le tempo d’un chant sont repris chaque fois que vous l’ajoutez à un dimanche. Vous pouvez changer la tonalité pour un dimanche précis sans toucher au répertoire.</p></div>'}

/* ---------- lien avec les mémoires de scène ---------- */
const P=()=>window.PDS||null;
function memList(){try{const m=P()&&P().mems;return Array.isArray(m)?m:null}catch(e){return null}}
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s*\(.*?\)\s*/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
function findMem(title){const L=memList();if(!L)return -1;const t=norm(title);return L.findIndex(m=>{const n=norm(m.name);return n===t||n.startsWith(t+' ')})}
function toMems(s){const p=P();if(!p||typeof p.addMem!=='function'){say('Les mémoires de scène ne sont pas disponibles ici.');return}
  let made=0,had=0;s.songs.forEach(x=>{const g=song(x.sid);if(!g)return;if(findMem(g.title)>=0){had++;return}const k=x.key||g.key;
    const set={};if(k){set.dKey=k.n}if(g.bpm)set.bpm=g.bpm;try{p.addMem(g.title+(k?' ('+keyShort(k)+')':''),set);made++}catch(e){}});
  render();say(made?made+' mémoire'+(made>1?'s':'')+' créée'+(made>1?'s':'')+(had?', '+had+' existai'+(had>1?'ent':'t')+' déjà':'')+'. Réglez leurs sons dans l’onglet du piano puis « Mettre à jour ».':'Tous ces chants ont déjà une mémoire.')}
function playMem(i){const p=P();if(!p)return;try{p.applyMem(i);if(p.show)p.show('jouer')}catch(e){}}

/* ---------- actions ---------- */
async function copy(t,ok){try{await navigator.clipboard.writeText(t);say(ok)}catch(e){const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();let done=false;try{done=document.execCommand('copy')}catch(_){}ta.remove();say(done?ok:'La copie est bloquée ici. Utilisez « Envoyer sur WhatsApp ».')}}
function cur(){return svcById(D.sel)}
function autoFill(s){let n=0;s.team.forEach(r=>{if(r.mid)return;const taken=new Set(s.team.map(x=>x.mid).filter(Boolean));
  const c=D.members.filter(m=>m.roles.includes(r.role)&&!(m.off||[]).includes(s.date)&&!taken.has(m.id));
  if(!c.length)return;const score=m=>{const h=served(m.id,s.date).filter(x=>pdate(s.date)-pdate(x.date)<56*864e5).length;const l=served(m.id,s.date).pop();return[h,l?l.date:'']};
  c.sort((a,b)=>{const A=score(a),B=score(b);return A[0]-B[0]||A[1].localeCompare(B[1])});r.mid=c[0].id;n++});return n}
function exportFile(){const txt=JSON.stringify(D,null,1),name='planning-louange.json';
  (async()=>{if(window.claude&&window.claude.use){try{const dl=await window.claude.use('downloads');if(dl){await dl.save({filename:name,data:txt});say('Copie enregistrée.');return}}catch(e){say('Enregistrement annulé.');return}}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();say('Copie « '+name+' » enregistrée dans vos Téléchargements.')}catch(e){say('L’enregistrement est bloqué ici.')}})()}
function onClick(e){const b=e.target.closest('[data-act]');if(!b||!root.contains(b))return;const a=b.dataset.act,s=cur(),i=+b.dataset.i;
  if(b.tagName==='SELECT'||(b.tagName==='INPUT'&&b.type!=='button'))return;
  switch(a){
  case 'view':D.view=b.dataset.v;break;
  case 'sel':D.sel=b.dataset.id;break;
  case 'clearSample':if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Confirmer : tout effacer';setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent='Tout effacer et commencer'}},4000);return}
    D={v:1,team:'Équipe de louange',members:[],songs:[],services:[],sel:null,view:'team'};break;
  case 'addSvc':{const last=D.services[D.services.length-1];const date=nextSunday(last&&last.date>=today()?last.date:null);const roles=last?last.team.map(r=>r.role):['Direction de louange','Piano','Guitare','Basse','Batterie','Chant','Son'];
    const ns={id:uid(),date,time:last?last.time:'10:00',title:last?last.title:'Culte du dimanche',reh:'',notes:'',team:roles.map(role=>({role,mid:''})),songs:[]};D.services.push(ns);D.sel=ns.id;break}
  case 'dup':{if(!s)return;const ns=JSON.parse(JSON.stringify(s));ns.id=uid();ns.date=nextSunday(s.date);ns.team.forEach(r=>r.mid='');D.services.push(ns);D.sel=ns.id;save();render();say('Copié vers le '+fdate(ns.date)+' : mêmes chants et postes, équipe à compléter.');return}
  case 'delSvc':if(!s)return;if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Confirmer la suppression';setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent='Supprimer ce dimanche'}},4000);return}
    D.services=D.services.filter(x=>x!==s);D.sel=null;break;
  case 'addRole':s.team.push({role:'Chant',mid:''});break;
  case 'delRole':s.team.splice(i,1);break;
  case 'auto':{const n=autoFill(s);save();render();say(n?n+' poste'+(n>1?'s':'')+' rempli'+(n>1?'s':'')+'. Vérifiez puis envoyez à l’équipe.':'Aucun poste vide ne peut être rempli : ajoutez des membres qui font ces postes dans « Équipe ».');return}
  case 'up':if(i>0){[s.songs[i-1],s.songs[i]]=[s.songs[i],s.songs[i-1]]}break;
  case 'down':if(i<s.songs.length-1){[s.songs[i+1],s.songs[i]]=[s.songs[i],s.songs[i+1]]}break;
  case 'delSong':s.songs.splice(i,1);break;
  case 'toMems':toMems(s);return;
  case 'playMem':playMem(+b.dataset.m);return;
  case 'wa':b.href='https://wa.me/?text='+encodeURIComponent(messageText([s],true));return;
  case 'copyMsg':copy(messageText([s],true),'Message copié : collez-le dans le groupe de l’équipe.');return;
  case 'copyLink':copy(shareLink([s]),'Lien copié.');return;
  case 'shareMonth':{const up=D.services.filter(x=>x.date>=today());copy(messageText(up,true),'Planning des '+up.length+' prochains services copié : collez-le dans le groupe.');return}
  case 'addMember':{const inp=root.querySelector('#planning-newname'),n=inp.value.trim();if(!n){inp.focus();return}D.members.push({id:uid(),name:n,roles:[],tel:'',off:[]});D.sample=false;save();render();say(n+' est ajouté. Cochez ses postes.');return}
  case 'delMember':{const m=member(b.dataset.id);if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Sûr ?';setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent='✕'}},4000);return}
    D.members=D.members.filter(x=>x!==m);D.services.forEach(x=>x.team.forEach(r=>{if(r.mid===m.id)r.mid=''}));break}
  case 'mrole':{const m=member(b.dataset.id),r=b.dataset.v;m.roles=m.roles.includes(r)?m.roles.filter(x=>x!==r):m.roles.concat(r);break}
  case 'delOff':{const m=member(b.dataset.id);m.off=(m.off||[]).filter(d=>d!==b.dataset.v);break}
  case 'newSong':{const inp=root.querySelector('#planning-newsong'),n=inp.value.trim();if(!n){inp.focus();return}D.songs.push({id:uid(),title:n,key:null,bpm:0,notes:''});break}
  case 'delSongLib':{const g=song(b.dataset.id);const used=D.services.some(x=>x.songs.some(y=>y.sid===g.id));if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Sûr ?';say(used?'« '+g.title+' » est dans des dimanches : il en sera retiré.':'');setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent='✕'}},4000);return}
    D.songs=D.songs.filter(x=>x!==g);D.services.forEach(x=>{x.songs=x.songs.filter(y=>y.sid!==g.id)});break}
  case 'fromMems':{const L=memList()||[];let n=0;L.forEach(m=>{const t=String(m.name).replace(/\s*\((Do|Ré|Mi|Fa|Sol|La|Si)[^)]*\)\s*$/,'').trim();if(!t||D.songs.some(g=>norm(g.title)===norm(t)))return;
      D.songs.push({id:uid(),title:t.slice(0,80),key:m.s&&m.s.dOn?{n:((m.s.dKey+(m.s.tr||0))%12+12)%12,m:false}:null,bpm:m.s&&m.s.bpm||0,notes:''});n++});save();render();say(n?n+' chant'+(n>1?'s':'')+' repris de vos mémoires.':'Vos mémoires sont déjà toutes dans le répertoire.');return}
  case 'export':exportFile();return;
  case 'importBtn':root.querySelector('[data-act=import]').click();return;
  default:return}
  save();render()}
function onChange(e){const el=e.target,a=el.dataset.act;if(!a)return;const s=cur(),i=+el.dataset.i,v=el.value;
  switch(a){
  case 'f':if(!s)return;if(el.dataset.k==='date'&&!v)return;s[el.dataset.k]=el.dataset.k==='notes'||el.dataset.k==='title'||el.dataset.k==='reh'?v.trim():v;break;
  case 'role':s.team[i].role=v;break;
  case 'who':s.team[i].mid=v;break;
  case 'song':s.songs[i].sid=v;s.songs[i].key=null;break;
  case 'skey':{const g=song(s.songs[i].sid),k=valKey(v);if(g&&!g.key){g.key=k;s.songs[i].key=null}else s.songs[i].key=k&&g&&g.key&&k.n===g.key.n&&k.m===g.key.m?null:k;break}
  case 'sbpm':{const g=song(s.songs[i].sid);if(g)g.bpm=Math.max(0,Math.min(240,parseInt(v,10)||0));break}
  case 'snote':s.songs[i].note=v.trim();save();return;
  case 'addSong':if(!v)return;if(v==='__new'){D.view='songs';save();render();const n=root.querySelector('#planning-newsong');if(n)n.focus();say('Écrivez le titre du chant puis « + Ajouter ». Revenez ensuite à « Dimanches ».');return}
    s.songs.push({sid:v,key:null,note:''});break;
  case 'mname':{const m=member(el.dataset.id);if(v.trim())m.name=v.trim();break}
  case 'mtel':member(el.dataset.id).tel=v.trim();save();return;
  case 'addOff':{const m=member(el.dataset.id);if(v&&!(m.off||[]).includes(v)){m.off=(m.off||[]).concat(v)}break}
  case 'teamName':D.team=v.trim()||'Équipe de louange';break;
  case 'gtitle':{const g=song(el.dataset.id);if(v.trim())g.title=v.trim();break}
  case 'gnotes':song(el.dataset.id).notes=v.trim();save();return;
  case 'gkey':song(el.dataset.id).key=valKey(v);break;
  case 'gbpm':song(el.dataset.id).bpm=Math.max(0,Math.min(240,parseInt(v,10)||0));break;
  case 'import':{const f=el.files[0];if(!f)return;f.text().then(t=>{const o=JSON.parse(t);if(!o||o.v!==1||!Array.isArray(o.services)||!Array.isArray(o.members))throw 0;D=o;D.sample=false;save();render();say('Copie chargée : '+o.services.length+' services, '+o.members.length+' membres.')}).catch(()=>say('Ce fichier n’est pas une copie du planning.'));return}
  default:return}
  save();render()}

/* ---------- lien reçu dans l'appli ---------- */
function showReceived(o){const box=document.createElement('div');box.className='planning-modal planning-root';box.setAttribute('role','dialog');box.setAttribute('aria-label','Planning reçu');
  box.innerHTML='<div class="planning-read"><div class="planning-top"><h2>Planning reçu<small>'+esc(o.g||'Équipe de louange')+'</small></h2><div class="planning-actions"><button class="btn" data-x="add" style="background:var(--felt);border-color:var(--felt)">Ajouter à mon planning</button><button class="btn" data-x="close">Fermer</button></div></div></div>'+readHTML(o);
  box.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(!x)return;if(x.dataset.x==='add'){const n=importReceived(o);D.sample=false;D.view='services';save();render();if(P()&&P().show)P().show('planning')}box.remove();try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}});
  document.body.appendChild(box)}

/* ---------- démarrage ---------- */
function mount(el){injectCSS();D=load();root=el;root.classList.add('planning-root');root.addEventListener('click',onClick);root.addEventListener('change',onChange);render()}
const API={id:'planning',titre:'Planning',label:'Planning',icone:'📅',
  init(el){mount(el)},mount(el){mount(el)},show(){if(root)render()},hide(){}};
window.PlanningLouange={messageText:l=>messageText(l,true),readLink,readHTML,_D:()=>D};
function boot(){
  const page=document.getElementById('planning-lecture');
  if(page){injectCSS();D=load();const o=readLink(location.hash);page.classList.add('planning-root');
    if(!o){page.innerHTML='<div class="planning-read"><section class="planning-card"><h3>Lien incomplet</h3><p>Ce lien de planning est coupé ou abîmé. Demandez à la personne de vous le renvoyer.</p></section></div>';return}
    document.title=(o.g||'Planning')+' · '+(o.s[0]?fshort(o.s[0].d):'');
    page.innerHTML='<div class="planning-read"><div class="planning-top"><h2>'+esc(o.g||'Équipe de louange')+'<small>'+(o.s.length>1?o.s.length+' services':'Planning du service')+'</small></h2><a class="btn" id="planning-keep" href="index.html'+esc(location.hash)+'" style="display:inline-flex;align-items:center;text-decoration:none">Ajouter à mon appli</a></div></div>'+readHTML(o)+
      '<p class="planning-note" style="text-align:center;max-width:760px;margin:16px auto 0">Envoyé avec Piano de scène. « Ajouter à mon appli » sert au responsable qui utilise l’application ; pour simplement lire, rien à faire.</p>';return}
  injectCSS();
  const o=readLink(location.hash);
  let tries=0;(function reg(){const p=P();if(p&&typeof p.register==='function'){p.register(API);if(o){D=D||load();showReceived(o)}return}
    if(++tries<100)return setTimeout(reg,100);
    const host=document.getElementById('mod-planning');if(host){mount(host);if(o)showReceived(o)}})()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
