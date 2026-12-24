/* Piano de scène : onglet « Analyse » — accords et tonalité d'un morceau (MP3, MP4, M4A, WAV…).
   Tout se passe dans l'appareil : le fichier n'est envoyé nulle part.
   1) Décodage du son (AudioContext), passage en mono 11 025 Hz.
   2) Moteur (Web Worker si possible) : tempo + temps (suivi de pulsation), spectre en demi-tons accordé,
      notes présentes par temps (NNLS sur des profils d'harmoniques), basse et aigus séparés.
   3) Étiquetage (fil principal, instantané) : découpage en accords (Viterbi), puis nom riche de chaque accord
      (7M, m9, 9sus4, 13, 7(♭9), 6(9), renversements et basses étrangères « Fa/Sol »), tonalité et modulations.
   On peut corriger un accord, régler la richesse, écouter au ralenti, envoyer la grille vers l'onglet Grilles.
   Données : localStorage 'pds.analyse.v1' (morceaux analysés, sans le son) et 'pds.analyse.opts'. */
(function(){
'use strict';
const KEY='pds.analyse.v1',OKEY='pds.analyse.opts';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mod=(n,m)=>((n%m)+m)%m;
const uid=()=>Math.random().toString(36).slice(2,9);

/* ======================= MOTEUR (aussi exécuté dans le Worker) ======================= */
function ENGINE(){
  const LO=24,NN=72,SLO=24,SN=88; /* notes 24..95 ; spectre 24..111 */
  const tw={};
  function fft(re,im){const n=re.length;let t=tw[n];
    if(!t){const rev=new Uint32Array(n);for(let i=0,j=0;i<n;i++){rev[i]=j;let b=n>>1;while(j&b){j^=b;b>>=1}j|=b}
      const c=new Float64Array(n/2),s=new Float64Array(n/2);for(let i=0;i<n/2;i++){c[i]=Math.cos(2*Math.PI*i/n);s[i]=-Math.sin(2*Math.PI*i/n)}
      t=tw[n]={rev,c,s}}
    const{rev,c,s}=t;for(let i=0;i<n;i++){const j=rev[i];if(j>i){let x=re[i];re[i]=re[j];re[j]=x;x=im[i];im[i]=im[j];im[j]=x}}
    for(let size=2;size<=n;size<<=1){const h=size>>1,st=n/size;
      for(let i=0;i<n;i+=size)for(let k=0;k<h;k++){const a=i+k,b=a+h,wr=c[k*st],wi=s[k*st];
        const xr=re[b]*wr-im[b]*wi,xi=re[b]*wi+im[b]*wr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi}}}
  const hann=n=>{const w=new Float64Array(n);for(let i=0;i<n;i++)w[i]=0.5-0.5*Math.cos(2*Math.PI*i/n);return w};

  /* --- enveloppe d'attaques (43 images/s) --- */
  function onsets(x,sr){const N=1024,H=256,w=hann(N),nf=Math.max(1,Math.floor((x.length-N)/H)+1),kb=Math.min(N/2,Math.round(5000*N/sr));
    const re=new Float64Array(N),im=new Float64Array(N);let prev=new Float64Array(kb),cur=new Float64Array(kb);const o=new Float64Array(nf);
    for(let f=0;f<nf;f++){const off=f*H;for(let i=0;i<N;i++){re[i]=(x[off+i]||0)*w[i];im[i]=0}fft(re,im);let sum=0;
      for(let k=1;k<kb;k++){const v=Math.log(1+1000*Math.hypot(re[k],im[k]));cur[k]=v;const d=v-prev[k];if(d>0)sum+=d}
      o[f]=sum;const t=prev;prev=cur;cur=t}
    /* retire la moyenne locale (~1 s), redresse, normalise */
    const L=21,out=new Float64Array(nf);let acc=0;const pre=new Float64Array(nf+1);for(let i=0;i<nf;i++){pre[i+1]=pre[i]+o[i]}
    for(let i=0;i<nf;i++){const a=Math.max(0,i-L),b=Math.min(nf,i+L+1);const m=(pre[b]-pre[a])/(b-a);out[i]=Math.max(0,o[i]-m);acc+=out[i]*out[i]}
    const sd=Math.sqrt(acc/nf)||1;for(let i=0;i<nf;i++)out[i]/=sd;return{o:out,fps:sr/H,H,N}}

  /* --- tempo (autocorrélation pondérée) + pulsation (programmation dynamique, Ellis 2007) --- */
  function beats(o,fps){const n=o.length;const minL=Math.round(fps*60/200),maxL=Math.round(fps*60/50);const ac=new Float64Array(maxL+2);
    for(let l=minL;l<=maxL+1;l++){let s=0;for(let i=l;i<n;i++)s+=o[i]*o[i-l];ac[l]=s/(n-l)}
    let best=minL,bs=-1;for(let l=minL;l<=maxL;l++){const bpm=60*fps/l;const wgt=Math.exp(-0.5*Math.pow(Math.log2(bpm/105)/0.9,2));
      /* les multiples renforcent le vrai temps */
      const s=wgt*(ac[l]+0.5*(ac[2*l]||0)+0.25*(l%2===0?ac[l/2]:(ac[Math.floor(l/2)]+ac[Math.ceil(l/2)])/2));if(s>bs){bs=s;best=l}}
    /* affine la période à la fraction près */
    let p=best;if(best>minL&&best<maxL){const a=ac[best-1],b=ac[best],c=ac[best+1];const d=(a-2*b+c);if(d<0)p=best+0.5*(a-c)/d}
    const score=new Float64Array(n),back=new Int32Array(n).fill(-1),alpha=120;
    for(let t=0;t<n;t++){let bv=0,bi=-1;const a=Math.max(0,Math.floor(t-2*p)),b=Math.floor(t-p/2);
      for(let u=a;u<=b;u++){const lg=Math.log((t-u)/p);const v=score[u]-alpha*lg*lg;if(bi<0||v>bv){bv=v;bi=u}}
      score[t]=o[t]+(bi>=0?Math.max(0,bv):0);back[t]=bi>=0&&bv>0?bi:-1}
    /* départ : meilleur score dans la dernière période */
    let t=n-1,bm=-1e9;for(let i=Math.max(0,Math.floor(n-p));i<n;i++)if(score[i]>bm){bm=score[i];t=i}
    const bt=[];while(t>=0){bt.push(t);t=back[t]}bt.reverse();
    /* complète au début et à la fin avec la période */
    while(bt.length&&bt[0]-p>=0)bt.unshift(bt[0]-p);while(bt.length&&bt[bt.length-1]+p<n)bt.push(bt[bt.length-1]+p);
    return{bt:bt.map(v=>v/fps),bpm:60*fps/p}}

  /* --- spectre en demi-tons, accordé --- */
  function features(x,sr,prog){prog=prog||(()=>{});
    const dur=x.length/sr;prog(0.03,'Tempo et pulsation…');
    const on=onsets(x,sr);const bb=beats(on.o,on.fps);let bt=bb.bt.filter(t=>t<dur);
    if(bt.length<2){bt=[];for(let t=0;t<dur;t+=0.5)bt.push(t)}
    /* deux résolutions : 8192 points (0,74 s) pour la basse, 4096 (0,37 s) au-dessus de Sol2 : meilleure précision dans le temps */
    const N=8192,H=512,half=N/2,N2=4096,half2=N2/2,w=hann(N),w2=hann(N2),nf=Math.max(1,Math.floor((x.length-N)/H)+1);
    const re=new Float64Array(N),im=new Float64Array(N),re2=new Float64Array(N2),im2=new Float64Array(N2);
    const fmag=new Float32Array(half),fmag2=new Float32Array(half2);
    const frameMag=f=>{const off=f*H;for(let i=0;i<N;i++){re[i]=(x[off+i]||0)*w[i];im[i]=0}fft(re,im);for(let k=0;k<half;k++)fmag[k]=Math.hypot(re[k],im[k])};
    const frameMag2=f=>{const off=f*H+(N-N2)/2;for(let i=0;i<N2;i++){re2[i]=(x[off+i]||0)*w2[i];im2[i]=0}fft(re2,im2);for(let k=0;k<half2;k++)fmag2[k]=2*Math.hypot(re2[k],im2[k])};
    /* 1) accord du morceau (écart au La 440) sur une image sur 8 */
    let cr=0,ci=0;
    const k0=Math.floor(90*N/sr),k1=Math.ceil(1600*N/sr);
    for(let f=0;f<nf;f+=8){frameMag(f);let mx=0;for(let k=k0;k<k1;k++)if(fmag[k]>mx)mx=fmag[k];if(mx<=0)continue;
      for(let k=k0;k<k1;k++){const m=fmag[k];if(m<0.15*mx||m<fmag[k-1]||m<fmag[k+1])continue;
        const a=Math.log(fmag[k-1]+1e-12),b=Math.log(m+1e-12),c=Math.log(fmag[k+1]+1e-12);const d=0.5*(a-c)/(a-2*b+c||1e-9);
        const fr=(k+d)*sr/N,p=69+12*Math.log2(fr/440),dv=p-Math.round(p);cr+=m*Math.cos(2*Math.PI*dv);ci+=m*Math.sin(2*Math.PI*dv)}
      if((f&127)===0)prog(0.05+0.12*f/nf,'Accord du morceau…')}
    const tuning=Math.atan2(ci,cr)/(2*Math.PI); /* en demi-tons */
    /* 2) correspondance case FFT -> demi-ton */
    const SPLIT=43-SLO;/* demi-tons < Sol2 : grande fenêtre */
    const map=(n,lo,hi)=>{const a=new Int16Array(n/2).fill(-1);for(let k=1;k<n/2;k++){const p=69+12*Math.log2(k*sr/n/440)-tuning;const r=Math.round(p)-SLO;if(r>=lo&&r<hi)a[k]=r}return a};
    const bin1=map(N,0,SPLIT),bin2=map(N2,SPLIT,SN);
    /* 3) images -> spectre demi-tons (pic par demi-ton), moyenné par temps */
    const B=bt.length,bsum=new Float64Array(B*SN),bcnt=new Float64Array(B),en=new Float64Array(B);
    const sem=new Float64Array(SN);let bi=0;
    for(let f=0;f<nf;f++){frameMag(f);frameMag2(f);sem.fill(0);let e=0;
      for(let k=1;k<half;k++){const j=bin1[k];if(j>=0&&fmag[k]>sem[j])sem[j]=fmag[k]}
      for(let k=1;k<half2;k++){const j=bin2[k];if(j>=0&&fmag2[k]>sem[j])sem[j]=fmag2[k]}
      for(let j=0;j<SN;j++)e+=sem[j]*sem[j];
      const tc=(f*H+N/2)/sr;while(bi<B-1&&tc>=bt[bi+1])bi++;
      const o=bi*SN;for(let j=0;j<SN;j++)bsum[o+j]+=sem[j];bcnt[bi]++;en[bi]+=e;
      if((f&63)===0)prog(0.17+0.58*f/nf,'Écoute des notes…')}
    for(let b=0;b<B;b++){if(!bcnt[b]){/* temps sans image : copie du voisin */const s=b>0?b-1:b+1;if(s<B&&bcnt[s]){for(let j=0;j<SN;j++)bsum[b*SN+j]=bsum[s*SN+j]/bcnt[s];en[b]=en[s]/bcnt[s]}continue}
      for(let j=0;j<SN;j++)bsum[b*SN+j]/=bcnt[b];en[b]/=bcnt[b]}
    /* 4) NNLS : profils d'harmoniques (0.7^h) */
    const HS=[0,12,19,24,28,31,34,36,38,40],W=new Float64Array(NN*SN);
    for(let n=0;n<NN;n++){const dk=LO+n<48?0.82:0.7;HS.forEach((h,i)=>{const j=n+(LO-SLO)+h;if(j<SN)W[n*SN+j]+=Math.pow(dk,i)})}
    const WtW=new Float64Array(NN*NN);for(let a=0;a<NN;a++)for(let b=0;b<NN;b++){let s=0;for(let j=0;j<SN;j++)s+=W[a*SN+j]*W[b*SN+j];WtW[a*NN+b]=s}
    const act=new Float32Array(B*NN),v=new Float64Array(SN),Wv=new Float64Array(NN),h=new Float64Array(NN),dn=new Float64Array(NN);
    for(let b=0;b<B;b++){/* blanchiment : retire la moyenne locale (±9 demi-tons) */
      for(let j=0;j<SN;j++){let s=0,c=0;for(let q=Math.max(0,j-9);q<=Math.min(SN-1,j+9);q++){s+=bsum[b*SN+q];c++}v[j]=Math.max(0,bsum[b*SN+j]-s/c)}
      let vm=0;for(let j=0;j<SN;j++)if(v[j]>vm)vm=v[j];if(vm<=0)continue;for(let j=0;j<SN;j++)v[j]/=vm;
      for(let n=0;n<NN;n++){let s=0;for(let j=0;j<SN;j++)s+=W[n*SN+j]*v[j];Wv[n]=s;h[n]=Math.max(1e-4,s)}
      for(let it=0;it<120;it++){for(let n=0;n<NN;n++){let s=0;const o=n*NN;for(let m=0;m<NN;m++)s+=WtW[o+m]*h[m];dn[n]=s}
        for(let n=0;n<NN;n++)h[n]*=Wv[n]/(dn[n]+1e-9)}
      /* basse : pas de note « fantôme » sans vraie énergie à sa fondamentale (Fa2 inventé par Fa3 + Do4…) */
      for(let n=0;n<NN&&LO+n<52;n++){const f0=v[n+(LO-SLO)];if(h[n]>f0)h[n]=f0}
      for(let n=0;n<NN;n++)act[b*NN+n]=h[n];
      if((b&15)===0)prog(0.75+0.17*b/B,'Reconnaissance des notes…')}
    let em=0;for(let b=0;b<B;b++)if(en[b]>em)em=en[b];const energy=new Float32Array(B);for(let b=0;b<B;b++)energy[b]=em?Math.sqrt(en[b]/em):0;
    const mel=melodyCands(x,sr,tuning,(p,t)=>prog(0.92+0.07*p,t));
    prog(1,'Terminé');
    return{beats:Float64Array.from(bt),bpm:bb.bpm,act,energy,tuning,dur,NN,LO,mel}}
  /* --- mélodie : candidats de hauteur par image (somme d'harmoniques, au 1/10 de demi-ton) --- */
  function melodyCands(x,sr,tuning,prog){const N=2048,H=256,w=hann(N),nf=Math.max(1,Math.floor((x.length-N)/H)+1),half=N/2;
    const LOm=40,HIm=96,R=10,NB=(HIm-LOm)*R,KC=6;const re=new Float64Array(N),im=new Float64Array(N),mag=new Float64Array(half),sal=new Float64Array(NB);
    const cb=new Int16Array(nf*KC).fill(-1),cv=new Float32Array(nf*KC),en=new Float32Array(nf);const kmax=Math.min(half-2,Math.floor(3000*N/sr));
    const HW=[1,.8,.64,.51,.41,.33,.26,.21];
    for(let f=0;f<nf;f++){const off=f*H;let e=0;for(let i=0;i<N;i++){const v=(x[off+i]||0);re[i]=v*w[i];im[i]=0;e+=v*v}fft(re,im);en[f]=Math.sqrt(e/N);
      let mx=0;for(let k=1;k<=kmax+1;k++){mag[k]=Math.sqrt(Math.hypot(re[k],im[k]));if(mag[k]>mx)mx=mag[k]}
      sal.fill(0);if(mx>0){
        for(let k=2;k<=kmax;k++){const a=mag[k];if(a<0.08*mx||a<mag[k-1]||a<mag[k+1])continue;
          const l0=Math.log(mag[k-1]+1e-9),l1=Math.log(a+1e-9),l2=Math.log(mag[k+1]+1e-9),dd=0.5*(l0-l2)/(l0-2*l1+l2||1e-9);const fr=(k+dd)*sr/N;
          for(let h=1;h<=8;h++){const m=69+12*Math.log2(fr/h/440)-tuning;if(m<LOm-0.5)break;if(m>HIm)continue;const b=(m-LOm)*R;
            const b0=Math.round(b);for(let q=b0-2;q<=b0+2;q++){if(q<0||q>=NB)continue;const dist=Math.abs(q-b)/R;sal[q]+=a*HW[h-1]*Math.cos(dist*Math.PI)*Math.cos(dist*Math.PI)}}}}
      /* garde les KC plus forts pics de saillance */
      for(let c=0;c<KC;c++){let bi=-1,bv=0;for(let q=1;q<NB-1;q++){const v=sal[q];if(v>bv&&v>=sal[q-1]&&v>=sal[q+1]){let used=false;for(let d=0;d<c;d++)if(Math.abs(cb[f*KC+d]-q)<5){used=true;break}if(!used){bv=v;bi=q}}}
        if(bi<0)break;cb[f*KC+c]=bi;cv[f*KC+c]=bv}
      if((f&255)===0)prog(f/nf,'Écoute de la mélodie…')}
    return{cb,cv,en,KC,R,LOm,fps:sr/H,t0:N/2/sr,nf}}
  return{features,fft,melodyCands}
}

/* ======================= IA : Basic Pitch (Spotify, Apache 2.0) ======================= */
/* Réseau de neurones qui écoute le morceau et sort, 86 fois par seconde, la probabilité de chaque touche (88).
   On s'en sert : 1) pour renforcer les notes « calculées » de chaque temps (accords), 2) pour la mélodie (notes du réseau). */
const BP_FPS=22050/256;
/* moyenne par temps de la probabilité de chaque note, puis renfort multiplicatif des activations calculées */
function bpBoost(F,fr,nf){const B=F.beats.length,NN=F.NN,LO=F.LO,act=F.act;
  for(let b=0;b<B;b++){const a=Math.floor(F.beats[b]*BP_FPS),z=Math.max(a+1,Math.floor((b+1<B?F.beats[b+1]:F.dur)*BP_FPS));
    for(let n=0;n<NN;n++){const k=LO+n-21;let v=0,c=0;if(k>=0&&k<88)for(let f=a;f<z&&f<nf;f++){v+=fr[f*88+k];c++}v=c?v/c:0;act[b*NN+n]*=0.15+v*v}}
  F.ia=true}
/* mélodie à partir des notes du réseau : la note la plus haute parmi les plus fortes, à chaque instant */
function bpMelody(notes,opt){opt=Object.assign({lo:52,hi:96,amin:.4,rel:.8,minLen:.13},opt||{});
  const ns=notes.filter(n=>n.m>=opt.lo&&n.m<=opt.hi&&n.a>=opt.amin).sort((x,y)=>x.t0-y.t0);if(!ns.length)return[];
  const dt=0.01,T=ns.reduce((m,n)=>Math.max(m,n.t1),0),N=Math.ceil(T/dt),pick=new Array(N+1).fill(null);let j=0;const act=[];
  for(let i=0;i<N;i++){const t=i*dt;while(j<ns.length&&ns[j].t0<=t)act.push(ns[j++]);for(let k=act.length-1;k>=0;k--)if(act[k].t1<=t)act.splice(k,1);
    if(!act.length)continue;let mx=0;for(const n of act)if(n.a>mx)mx=n.a;let best=null,bs=-1e9;
    for(const n of act)if(n.a>=mx*opt.rel){const sc=n.m-6*Math.min(1,t-n.t0);if(sc>bs){bs=sc;best=n}}pick[i]=best}
  const out=[];let c=null,st=0;
  for(let i=0;i<=N;i++){const p=pick[i];if(p!==c){if(c){const s0=st*dt,t0=c.t0>s0-0.02?c.t0:s0,t1=i*dt;if(t1-t0>=opt.minLen)out.push({t0,t1,m:c.m,v:Math.min(1,c.a)})}c=p;st=i}}
  return out}

/* ======================= ÉTIQUETAGE (accords, tonalité) ======================= */
/* rôles : R fondamentale, T tierce, F quinte (facultative), S suspendue, X 6/7, E extension, A altération */
const TYPES=[
 ['',  'R0 T4 F7',1,0],['m','R0 T3 F7',1,0],['dim','R0 T3 Q6',1,.15],['aug','R0 T4 Q8',1,.25],['sus4','R0 S5 F7',1,.05],['sus2','R0 S2 F7',2,.1],
 ['7','R0 T4 F7 X10',1,0],['7M','R0 T4 F7 X11',1,0],['m7','R0 T3 F7 X10',1,0],['m7♭5','R0 T3 Q6 X10',1,.05],['dim7','R0 T3 Q6 X9',1,.08],
 ['7sus4','R0 S5 F7 X10',1,.04],['6','R0 T4 F7 X9',2,.06],['m6','R0 T3 F7 X9',2,.08],['m7M','R0 T3 F7 X11',2,.15],
 ['add9','R0 E2 T4 F7',2,.04],['m(add9)','R0 E2 T3 F7',2,.05],['6(9)','R0 E2 T4 F7 X9',2,.03],['9','R0 E2 T4 F7 X10',2,.02],
 ['m9','R0 E2 T3 F7 X10',2,.02],['7M(9)','R0 E2 T4 F7 X11',2,.02],['9sus4','R0 E2 S5 F7 X10',2,.02],['m11','R0 E2 T3 E5 F7 X10',3,.04],
 ['m7(11)','R0 T3 E5 F7 X10',3,.05],['13','R0 E2 T4 F7 E9 X10',3,.04],['7(13)','R0 T4 F7 E9 X10',3,.05],['13sus4','R0 E2 S5 F7 E9 X10',3,.05],
 ['7(♭9)','R0 A1 T4 F7 X10',3,.06],['7(♯9)','R0 A3 T4 F7 X10',3,.06],['7(♭13)','R0 T4 F7 A8 X10',3,.08],['7(♯11)','R0 T4 A6 F7 X10',3,.08],
 ['7M(♯11)','R0 T4 A6 F7 X11',3,.07],['m6(9)','R0 E2 T3 F7 X9',3,.06],['7(♯5)','R0 T4 Q8 X10',3,.1]
].map(([suf,s,lvl,prior])=>({suf,lvl,prior,tones:s.split(' ').map(t=>({role:t[0],iv:+t.slice(1)}))}));
const S1=TYPES.filter(t=>['','m','dim','aug','sus4'].includes(t.suf));
/* seuil (en part de la note la plus forte) pour « payer » une note de l'accord */
const TH={R:.10,T:.12,F:0,Q:.14,S:.16,X:.22,E:.30,A:.36};

function chromas(F,b){const a=F.act,NN=F.NN,LO=F.LO,o=b*NN,t=new Float64Array(12),bs=new Float64Array(12);
  for(let n=0;n<NN;n++){const m=LO+n,v=a[o+n];if(!v)continue;
    /* aigus : Do3..Sol6 ; basse : Mi1..Sol3, plus forte vers le bas */
    const wt=m<48?0:m<55?(m-47)/8:m<=80?1:m<96?(96-m)/16:0;
    const wb=m<26?.6:m<=45?1:m<51?(51-m)/6:0;
    t[m%12]+=v*wt;bs[m%12]+=v*wb}
  return{t,b:bs}}
function norm(v){let m=0;for(const x of v)if(x>m)m=x;const o=new Float64Array(12);if(m>0)for(let i=0;i<12;i++)o[i]=v[i]/m;return{v:o,m}}

/* score d'un accord sur des aigus t (max=1) et une basse b (max=1, force bs) */
function scoreChord(t0,b,bs,root,ty,opt){const rich=opt.rich,inT=new Array(12).fill(false);let s=0;
  const t=new Float64Array(12);for(let p=0;p<12;p++)t[p]=Math.max(t0[p],b[p]*bs*0.9);
  const k=rich>=3?.72:rich>=2?1:1.25;
  for(const tn of ty.tones){const pc=(root+tn.iv)%12;inT[pc]=true;let th=TH[tn.role];if(tn.role==='E'||tn.role==='A')th*=k;s+=t[pc]-th}
  let out=0;for(let p=0;p<12;p++)if(!inT[p])out+=t[p];s-=opt.alpha*out;
  /* basse */
  let bp=-1,bv=0;for(let p=0;p<12;p++)if(b[p]>bv){bv=b[p];bp=p}
  if(bp>=0&&bs>0.15){if(bp===root)s+=0.55*bs;else if(inT[bp])s+=0.3*bs;else s-=0.05*bs}
  return s-ty.prior}

/* profils de tonalité (Temperley/Krumhansl) */
const KMAJ=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],KMIN=[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
function corr(a,b){const n=12;let ma=0,mb=0;for(let i=0;i<n;i++){ma+=a[i];mb+=b[i]}ma/=n;mb/=n;let s=0,sa=0,sb=0;
  for(let i=0;i<n;i++){const x=a[i]-ma,y=b[i]-mb;s+=x*y;sa+=x*x;sb+=y*y}return s/Math.sqrt(sa*sb||1)}
function keyOf(ch){let best=0,bv=-9;for(let k=0;k<24;k++){const prof=k<12?KMAJ:KMIN,ton=k%12;const p=new Array(12);for(let i=0;i<12;i++)p[(i+ton)%12]=prof[i];
  const c=corr(ch,p);if(c>bv){bv=c;best=k}}return{key:best,conf:bv}}
/* accords « attendus » d'une tonalité majeure (degré -> suffixes de triade compatibles) */
function diatonic(key,root,minor){const ton=key<12?key:(key-12+3)%12;const d=mod(root-ton,12);
  const maj={0:0,2:1,4:1,5:0,7:0,9:1,11:2},sec={2:0,4:0,9:0,10:0,3:0,8:0,5:1};
  if(maj[d]!=null&&(maj[d]===1)===minor)return .06;if(sec[d]!=null&&(sec[d]===1)===minor)return .025;return 0}

function label(F,opt){opt=Object.assign({rich:2,sw:.55,alpha:.32,bpb:4},opt||{});const B=F.beats.length;
  const T=[],Bc=[],Bs=[],E=F.energy;
  /* tonalité globale sur l'ensemble */
  const tot=new Float64Array(12);
  for(let b=0;b<B;b++){const c=chromas(F,b);const tn=norm(c.t),bn=norm(c.b);T.push(tn.v);Bc.push(bn.v);
    let s=0;for(const x of c.b)s+=x;Bs.push(s>0?Math.min(1,bn.m/s*2.2):0);for(let i=0;i<12;i++)tot[i]+=(c.t[i]+c.b[i])}
  const tot0=tot;const K=keyOf(tot);
  /* étape 1 : Viterbi sur triades (+ silence). 2 passes : la 2e favorise les changements sur les temps forts */
  const S=[];for(let r=0;r<12;r++)for(const ty of S1)S.push({r,ty});const NS=S.length+1,NC=S.length;
  const OBS=[];for(let b=0;b<B;b++){const low=E[b]<0.08,sc=new Float64Array(NS);
    for(let i=0;i<NC;i++){const st=S[i];sc[i]=low?-1:scoreChord(T[b],Bc[b],Bs[b],st.r,st.ty,{rich:1,alpha:opt.alpha})+diatonic(K.key,st.r,st.ty.suf==='m'||st.ty.suf==='dim')}
    sc[NC]=low?.5:-.6;OBS.push(sc)}
  const vit=swAt=>{const bp=[];let prev=new Float64Array(NS);
    for(let b=0;b<B;b++){const score=OBS[b],bk=new Int16Array(NS);let pm=-1e9,pi=0;if(b>0)for(let i=0;i<NS;i++)if(prev[i]>pm){pm=prev[i];pi=i}
      const cur=new Float64Array(NS),swp=swAt(b);for(let i=0;i<NS;i++){if(b===0){cur[i]=score[i];continue}const stay=prev[i],sw=pm-swp;
        if(stay>=sw){cur[i]=stay+score[i];bk[i]=i}else{cur[i]=sw+score[i];bk[i]=pi}}
      bp.push(bk);prev=cur}
    let si=0,mv=-1e9;for(let i=0;i<NS;i++)if(prev[i]>mv){mv=prev[i];si=i}
    const path=new Int16Array(B);for(let b=B-1;b>=0;b--){path[b]=si;si=bp[b][si]}return path};
  let path=vit(()=>opt.sw);
  {const bpb=opt.bpb||4,cnt=new Array(bpb).fill(0);for(let b=1;b<B;b++)if(path[b]!==path[b-1])cnt[b%bpb]++;
    let ph=0;for(let i=1;i<bpb;i++)if(cnt[i]>cnt[ph])ph=i;const half=bpb%2===0?bpb/2:-1;
    path=vit(b=>{const q=mod(b-ph,bpb);return opt.sw*(q===0?.6:q===half?.9:1.5)})}
  /* segments de l'étape 1, redécoupés quand la basse change nettement (renversements, marches de basse) */
  const bassOf=b=>{let p=-1,v=0;for(let i=0;i<12;i++)if(Bc[b][i]>v){v=Bc[b][i];p=i}return Bs[b]>0.3?p:-1};
  const segs=[];let s0=0;
  for(let b=1;b<=B;b++){const brk=b===B||path[b]!==path[s0]||(bassOf(b)>=0&&bassOf(b)!==bassOf(b-1)&&bassOf(b-1)>=0&&b-s0>=1&&
      /* nouvelle basse tenue au moins 2 temps (sinon note de passage) */b+1<B&&bassOf(b+1)===bassOf(b)&&path[b+1]===path[b]);
    if(brk){segs.push([s0,b]);s0=b}}
  /* étape 2 : nom riche de chaque segment */
  const out=[];
  for(const[a,z]of segs){const st=path[a];if(st===NC){out.push({b0:a,b1:z,nc:true});continue}
    const t=new Float64Array(12),bb=new Float64Array(12),ps=new Float64Array(12);let bsm=0,wsum=0;
    for(let b=a;b<z;b++){const w=0.3+E[b];for(let i=0;i<12;i++){t[i]+=w*T[b][i];bb[i]+=w*Bc[b][i];if(T[b][i]>0.3)ps[i]+=w}bsm+=w*Bs[b];wsum+=w}
    /* une note tenue sur tout l'accord compte plus qu'une note de mélodie passagère */
    for(let i=0;i<12;i++)t[i]=t[i]/wsum*0.5+ps[i]/wsum*0.5;
    const tn=norm(t).v,bn=norm(bb).v;bsm/=wsum||1;
    const r1=S[st].r;let best=null;
    for(let r=0;r<12;r++)for(const ty of TYPES){if(ty.lvl>opt.rich)continue;
      const minor=/^m(?!aj)/.test(ty.suf)||/^dim/.test(ty.suf);
      const sc=scoreChord(tn,bn,bsm,r,ty,opt)+(r===r1?.18:0)+diatonic(K.key,r,minor);
      if(!best||sc>best.sc)best={r,ty,sc}}
    let bpc=-1,bv=0;for(let p=0;p<12;p++)if(bn[p]>bv){bv=bn[p];bpc=p}
    const bass=bsm>0.3&&bpc>=0&&bpc!==best.r&&bn[best.r]<0.6?bpc:null;
    out.push({b0:a,b1:z,root:best.r,suf:best.ty.suf,bass})}
  /* fusion des voisins identiques */
  const m=[];for(const s of out){const l=m[m.length-1];if(l&&l.nc===s.nc&&l.root===s.root&&l.suf===s.suf&&l.bass===s.bass)l.b1=s.b1;else m.push(Object.assign({},s))}
  /* tonalité d'après les accords trouvés (degrés + accord de départ et de fin), mêlée au profil des notes */
  {const ch=m.filter(x=>!x.nc);const FIT={0:[1,0],2:[.8,1],4:[.6,1],5:[.9,0],7:[1,0],9:[.9,1],11:[.3,2],10:[.3,0],3:[.15,0],8:[.2,0]};
    const qual=x=>/^m(?!aj)/.test(x.suf)?1:/dim|♭5/.test(x.suf)?2:0;let best=K.key,bv=-1e9;
    for(let k=0;k<24;k++){const ton=k<12?k:mod(k-12+3,12),tonic=k<12?k:k-12;let sc=0,tot=0;
      for(const x of ch){const d=x.b1-x.b0;tot+=d;const f=FIT[mod(x.root-ton,12)];if(f&&(f[1]===qual(x)||(f[1]===0&&/7|9|13/.test(x.suf)&&qual(x)===0)))sc+=d*f[0];
        if(x.root===tonic&&((k<12)===(qual(x)!==1)))sc+=d*.35}
      sc=tot?sc/tot:0;const first=ch[0],last=ch[ch.length-1];
      const isT=x=>x&&x.root===tonic&&((k<12)?qual(x)===0:qual(x)===1);if(isT(last))sc+=.35;if(isT(first))sc+=.15;
      const prof=k<12?KMAJ:KMIN,pp=new Array(12);for(let i=0;i<12;i++)pp[(i+(k%12))%12]=prof[i];sc+=.5*corr(tot0,pp);
      if(sc>bv){bv=sc;best=k}}
    K.key=best}
  /* modulations : tonalité sur des fenêtres de 32 temps */
  const mods=[];const Wn=32;if(B>Wn*1.5){let last=K.key,run=null;
    for(let b=0;b+Wn<=B;b+=8){const c=new Float64Array(12);for(let q=b;q<b+Wn;q++){const w=E[q];for(let i=0;i<12;i++)c[i]+=w*(T[q][i]+Bc[q][i])}
      const k=keyOf(c).key;if(k!==last){if(run&&run.k===k){run.n++;if(run.n>=2){mods.push({b:run.b,key:k});last=k;run=null}}else run={k,b:b+Wn/2,n:1}}else run=null}}
  return{segs:m,key:K.key,keyConf:K.conf,mods}}

/* ======================= MÉLODIE / SOLO ======================= */
/* suit la voix principale parmi les candidats (Viterbi : sauts coûteux, silence possible) puis découpe en notes */
function trackMelody(M,opt){opt=Object.assign({lo:52,hi:96,jump:.06,voice:.45,reatt:2.5,minLen:.1},opt||{});const{cb,cv,en,KC,R,LOm,fps,t0,nf}=M;
  const lo=(opt.lo-LOm)*R,hi=(opt.hi-LOm)*R;
  /* normalisation : 95e centile des saillances retenues */
  const all=[];for(let f=0;f<nf;f+=3){const v=cv[f*KC];if(cb[f*KC]>=0)all.push(v)}all.sort((a,b)=>a-b);const ref=all[Math.floor(all.length*.95)]||1;
  const S=KC+1,U=KC;let prev=new Float64Array(S),bk=new Int8Array(nf*S);const pb=new Int16Array(S).fill(-1);
  const scoreOf=(f,c)=>{const b=cb[f*KC+c];if(b<0||b<lo||b>hi)return -9;return Math.min(1.5,cv[f*KC+c]/ref)};
  for(let f=0;f<nf;f++){const cur=new Float64Array(S);
    for(let c=0;c<S;c++){const sc=c===U?opt.voice:scoreOf(f,c);if(sc<-5){cur[c]=-1e9;continue}let best=-1e18,bi=U;
      if(f===0){cur[c]=sc;continue}
      for(let d=0;d<S;d++){let v=prev[d];if(v<-1e8)continue;if(c!==U&&d!==U){const b1=cb[(f-1)*KC+d],b2=cb[f*KC+c];const j=Math.abs(b1-b2)/R;v-=opt.jump*Math.min(j,12)+(j>0.6?.05:0)}
        else if(c!==d)v-=.08;if(v>best){best=v;bi=d}}
      cur[c]=best+sc;bk[f*S+c]=bi}
    prev=cur}
  let c=0,bv=-1e18;for(let d=0;d<S;d++)if(prev[d]>bv){bv=prev[d];c=d}
  const pitch=new Float32Array(nf),str=new Float32Array(nf);for(let f=nf-1;f>=0;f--){if(c===U){pitch[f]=0}else{pitch[f]=LOm+cb[f*KC+c]/R;str[f]=cv[f*KC+c]/ref}c=f>0?bk[f*S+c]:0}
  /* notes : demi-ton arrondi stable >= 3 images ; nouvelle attaque si l'énergie remonte nettement */
  const notes=[];let cur=null;const minF=Math.max(2,Math.round(opt.minLen*fps));
  for(let f=0;f<=nf;f++){const p=f<nf?pitch[f]:0;const n=p?Math.round(p):0;
    let reatt=false;if(cur&&n===cur.n&&f>=3&&f<nf&&f-cur.f0>=minF){const a=Math.min(str[f-2],str[f-3]),b=str[f];if(b>a*opt.reatt&&b>0.25)reatt=true}
    if(cur&&(n!==cur.n||reatt)){/* changement : vérifier qu'il tient */let hold=0;for(let q=f;q<Math.min(nf,f+minF);q++){if(pitch[q]&&Math.round(pitch[q])===n)hold++}
      if(n&&!reatt&&hold<minF&&f<nf){cur.f1=f+1;continue}
      if(cur.f1-cur.f0>=minF)notes.push(cur);cur=null}
    if(!cur&&n)cur={n,f0:f,f1:f+1,s:0,c:0};if(cur){cur.f1=f+1;cur.s+=str[f]||0;cur.c++}}
  const out=notes.map(x=>({t0:t0+x.f0/fps-0.5/fps,t1:t0+x.f1/fps,m:x.n,v:Math.max(30,Math.min(120,Math.round(50+50*x.s/x.c)))}));
  /* fusionne les notes identiques séparées par un trou < 40 ms */
  const m=[];for(const x of out){const l=m[m.length-1];if(l&&l.m===x.m&&x.t0-l.t1<0.04&&false)l.t1=x.t1;else m.push(x)}return m}

/* ======================= NOTATION ======================= */
const FR={sharp:['Do','Do♯','Ré','Ré♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'],flat:['Do','Ré♭','Ré','Mi♭','Mi','Fa','Sol♭','Sol','La♭','La','Si♭','Si']},
      EN={sharp:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],flat:['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']};
FR.mix=['Do','Do♯','Ré','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'];EN.mix=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const FLATMAJ=new Set([1,3,5,6,8,10]);
function spell(key){if(key==null||key<0)return'mix';const maj=key<12?key:mod(key-12+3,12);return maj===0?'mix':FLATMAJ.has(maj)?'flat':'sharp'}
function nn(pc,key,en){return(en?EN:FR)[spell(key)][mod(pc,12)]}
function keyName(k,en){if(k==null||k<0)return'';return k<12?nn(k,k,en)+(en?' major':' majeur'):nn(k-12,k,en)+(en?' minor':' mineur')}
const NUM=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
function chordHTML(c,key,mode){const t=chordName(c,key,mode);if(mode!=='num'||!c||c.nc)return esc(t);const m=/^([♭♯]?\d)(.*)$/.exec(t);return m?'<b>'+esc(m[1])+'</b><sup>'+esc(m[2])+'</sup>':esc(t)}
function chordName(c,key,mode){if(!c||c.nc)return'N.C.';
  if(mode==='num'){const ton=key<12?key:mod(key-12+3,12);const n=NUM[mod(c.root-ton,12)];return n+c.suf+(c.bass!=null?'/'+NUM[mod(c.bass-ton,12)]:'')}
  const en=mode==='en';return nn(c.root,key,en)+c.suf+(c.bass!=null?'/'+nn(c.bass,key,en):'')}
/* lecture d'un accord tapé (Do, Ré♭, Sib, C#, Bb…) */
const FRR=[['do',0],['ré',2],['re',2],['mi',4],['fa',5],['sol',7],['la',9],['si',11]],ENR={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
function readRoot(s){const l=s.toLowerCase();for(const[n,pc]of FRR)if(l.startsWith(n)){let i=n.length,p=pc;const a=s[i];if(a==='#'||a==='♯'){p++;i++}else if(a==='b'||a==='♭'){p--;i++}return{pc:mod(p,12),len:i}}
  const m=/^([A-Ga-g])([#♯b♭]?)/.exec(s);if(m){let p=ENR[m[1].toLowerCase()];if(m[2]==='#'||m[2]==='♯')p++;else if(m[2])p--;return{pc:mod(p,12),len:m[0].length}}return null}
function parseName(txt){const t=String(txt||'').trim();if(!t)return null;if(/^(n\.?c\.?|-|x)$/i.test(t))return{nc:true};const r=readRoot(t);if(!r)return null;
  let rest=t.slice(r.len),bass=null;const sl=rest.lastIndexOf('/');if(sl>=0){const br=readRoot(rest.slice(sl+1));if(br){bass=br.pc;rest=rest.slice(0,sl)}}
  rest=rest.replace(/^maj7/i,'7M').replace(/^min/i,'m').replace(/#/g,'♯').replace(/(\d)b|\(b/g,(m)=>m.replace('b','♭'));
  return{root:r.pc,suf:rest,bass:bass===r.pc?null:bass}}
/* intervalles d'un suffixe (pour jouer l'accord) */
function ivsOf(suf){const t=TYPES.find(x=>x.suf===suf);if(t)return t.tones.map(x=>x.iv);
  const s=suf||'';let iv=[0,/^m(?!aj)/.test(s)?3:/sus2/.test(s)?2:/sus/.test(s)?5:4,/♭5|dim/.test(s)?6:/aug|♯5|\+/.test(s)?8:7];
  if(/7M|maj7/.test(s))iv.push(11);else if(/dim7/.test(s))iv.push(9);else if(/7|9|11|13/.test(s))iv.push(10);
  if(/6/.test(s))iv.push(9);if(/♭9/.test(s))iv.push(1);else if(/♯9/.test(s))iv.push(3);else if(/9|add9|11|13/.test(s))iv.push(2);
  if(/♯11/.test(s))iv.push(6);else if(/11/.test(s))iv.push(5);if(/♭13/.test(s))iv.push(8);else if(/13/.test(s))iv.push(9);return[...new Set(iv)]}
/* voicing « piano » : basse à gauche, accord serré autour de Do4 sans la fondamentale si riche */
function voicing(c){const iv=ivsOf(c.suf);const bass=c.bass!=null?c.bass:c.root;
  const lh=[36+mod(bass-36,12)];if(c.bass==null)lh.push(lh[0]+12);else lh.push(48+mod(c.root-48,12));
  /* main droite : sans la fondamentale dès 4 sons, sans la quinte au-delà de 4 notes */
  let up=iv.filter(x=>!(iv.length>=4&&x===0));if(up.length>4)up=up.filter(x=>x!==7);
  const pcs=up.map(x=>mod(c.root+x,12)),base=55;const rh=pcs.map(pc=>base+mod(pc-base,12)).sort((a,b)=>a-b);
  return{lh,rh,all:[...new Set(lh.concat(rh))].sort((a,b)=>a-b)}}

/* ======================= INTERFACE ======================= */
let P=null,root=null,O={rich:3,mode:'fr',bpb:4,sw:.55,speed:1,view:'acc',reg:'aigu',mlen:.1},LOOP={a:null,b:null,on:false},LIB=[],cur=null,F=null,audioURL=null,raf=0,worker=null,busy=false;
function load(){try{const v=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(v))LIB=v}catch(e){}try{Object.assign(O,JSON.parse(localStorage.getItem(OKEY))||{})}catch(e){}}
function saveO(){try{localStorage.setItem(OKEY,JSON.stringify(O))}catch(e){}}
function saveLib(){for(let n=LIB.length;n>0;n--){try{localStorage.setItem(KEY,JSON.stringify(LIB));return}catch(e){LIB.pop()}}}
/* compacte les notes détectées (pour pouvoir changer la richesse plus tard sans le son) */
function pack(F){let m=0;for(const v of F.act)if(v>m)m=v;const q=new Uint8Array(F.act.length);for(let i=0;i<q.length;i++)q[i]=Math.round(255*Math.sqrt(F.act[i]/(m||1)));
  let s='';for(let i=0;i<q.length;i+=8192)s+=String.fromCharCode.apply(null,q.subarray(i,i+8192));
  return{beats:Array.from(F.beats,t=>Math.round(t*1000)/1000),bpm:F.bpm,act:btoa(s),en:Array.from(F.energy,v=>Math.round(v*100)/100),tuning:F.tuning,dur:F.dur,NN:F.NN,LO:F.LO}}
function unpack(p){const s=atob(p.act),a=new Float32Array(s.length);for(let i=0;i<s.length;i++){const v=s.charCodeAt(i)/255;a[i]=v*v}
  return{beats:Float64Array.from(p.beats),bpm:p.bpm,act:a,energy:Float32Array.from(p.en),tuning:p.tuning,dur:p.dur,NN:p.NN,LO:p.LO}}

const CSS=`
.ana-wrap{display:flex;flex-direction:column;gap:14px}
.ana-drop{border:2px dashed var(--line,#3a3f4b);border-radius:14px;padding:22px;text-align:center;cursor:pointer;transition:background .2s}
.ana-drop:hover,.ana-drop.ana-over{background:rgba(143,191,255,.08);border-color:var(--gold,#8fbfff)}
.ana-drop b{font-size:18px}.ana-drop small{display:block;opacity:.7;margin-top:6px}
.ana-bar{height:8px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}.ana-bar i{display:block;height:100%;background:var(--gold,#8fbfff);width:0;transition:width .2s}
.ana-head{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:baseline}
.ana-head h2{margin:0;font-size:20px}.ana-pill{padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.07);font-size:14px}
.ana-pill b{color:var(--gold,#8fbfff)}
.ana-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ana-row label{display:flex;gap:6px;align-items:center;font-size:14px}
.ana-row select{font:inherit}
.ana-stick{position:sticky;top:var(--ana-top,0px);z-index:5;background:var(--panel,#121826);margin:0 -4px;padding:8px 4px 10px;border-bottom:1px solid rgba(255,255,255,.08);box-shadow:0 10px 14px -10px #000c;display:flex;flex-direction:column;gap:8px}
.ana-play{display:flex;gap:12px;align-items:center}
.ana-play audio{flex:1;min-width:0}.ana-play video{width:min(46%,320px);max-height:180px;background:#000;border-radius:10px}
.ana-now{display:flex;align-items:center;gap:8px 18px;flex-wrap:wrap}
.ana-names{display:flex;align-items:baseline;gap:14px;min-width:0}
.ana-big{font-size:clamp(30px,5vw,58px);font-weight:700;line-height:1;color:var(--ink,#fff);white-space:nowrap}
.ana-next{font-size:clamp(15px,2vw,20px);opacity:.55;white-space:nowrap}
.ana-kb{position:relative;flex:1 1 420px;min-width:260px;height:clamp(54px,9vw,78px);user-select:none}
.ana-kb span{position:absolute;top:0;height:100%;border:1px solid #222;background:#f2f5fa;border-radius:0 0 3px 3px;box-sizing:border-box}
.ana-kb span.k{height:62%;background:#222;z-index:1;border-color:#000}
.ana-kb span.on{background:var(--gold,#8fbfff)!important}.ana-kb span.lh{background:#2f5fc4!important}
.ana-modes{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.ana-modes button[aria-pressed=true]{background:var(--gold,#8fbfff);color:#0b1020}
.ana-roll{width:100%;height:120px;display:block;border-radius:8px;background:rgba(255,255,255,.04);cursor:pointer}
.ana-loop{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:13px}.ana-loop .btn{padding:4px 10px;min-height:0}
.ana-loop .ana-on{background:var(--gold,#8fbfff);color:#0b1020}
.ana-mel{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px}
.ana-mbar{border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:14px 6px 6px;position:relative;display:flex;flex-wrap:wrap;gap:3px;min-height:40px}
.ana-mbar .ana-n{position:absolute;top:1px;left:5px;font-size:10px;opacity:.4}
.ana-mn{padding:3px 6px;border-radius:5px;background:rgba(255,255,255,.06);cursor:pointer;font-size:14px;font-weight:600}
.ana-mn:hover{background:rgba(255,255,255,.14)}.ana-mn.ana-cur{background:var(--gold,#8fbfff);color:#0b1020}
.ana-legend{font-size:12px;opacity:.65}.ana-legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 4px 0 8px;vertical-align:-1px}
.ana-c{scroll-margin-top:calc(var(--ana-top,0px) + var(--ana-stick,200px) + 12px)}
@media(max-width:700px){.ana-legend{display:none}.ana-roll{height:96px!important}.ana-play audio{flex:none;width:100%}.ana-play{flex-direction:column;align-items:stretch}.ana-play video{width:100%;max-height:130px}.ana-kb{flex-basis:100%}}
@media(max-height:560px){.ana-stick{position:static}}
.ana-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px}
.ana-bar4{border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:6px 6px 4px;display:flex;gap:4px;min-height:44px;position:relative}
.ana-bar4 .ana-n{position:absolute;top:1px;left:5px;font-size:10px;opacity:.4}
.ana-c{flex:1 1 0;min-width:0;border-radius:6px;padding:12px 3px 2px;text-align:center;cursor:pointer;font-weight:600;font-size:15px;line-height:1.15;overflow-wrap:anywhere}
.ana-bar4.ana-3 .ana-c{font-size:13px}
.ana-c:hover{background:rgba(255,255,255,.08)}.ana-c.ana-ed{color:#7fd4a0}.ana-c.ana-rep{opacity:.35;font-weight:400}
.ana-c sup{font-size:.72em;margin-left:1px}.ana-big sup{font-size:.55em}
.ana-c.ana-cur{background:var(--gold,#8fbfff);color:#111}
.ana-mod{grid-column:1/-1;font-size:13px;color:var(--gold,#8fbfff);padding:2px 4px}
.ana-lib{display:flex;flex-direction:column;gap:4px}.ana-lib div{display:flex;gap:8px;align-items:center}
.ana-lib button.ana-open{flex:1;text-align:left}
.ana-note{font-size:13px;opacity:.75;line-height:1.4}
.ana-edit{position:fixed;inset:auto 50% 50% auto;transform:translate(50%,50%);z-index:50;background:var(--card,#1b1e25);border:1px solid var(--gold,#8fbfff);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px;min-width:280px;box-shadow:0 10px 40px rgba(0,0,0,.6)}
.ana-edit input{font-size:20px;padding:6px}
.ana-sug{display:flex;flex-wrap:wrap;gap:4px}.ana-sug button{font-size:13px}
`;

function h(html){const d=document.createElement('div');d.innerHTML=html;return d.firstElementChild}
let el={};
function init(sec,PDS){P=PDS;root=sec;load();
  addEventListener('resize',()=>placeStick());
  const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  sec.innerHTML=`<div class="card ana-wrap">
   <div><h2 style="margin:0 0 4px">🎧 Analyse d'un morceau</h2>
   <div class="ana-note">Chargez un chant (MP3, MP4, M4A, WAV…). L'application trouve la tonalité, le tempo et les accords, avec les couleurs gospel (7M, m9, 9sus4, 13, 7(♭9), Fa/Sol…). Tout reste dans votre appareil. C'est une aide : vérifiez à l'oreille et touchez un accord pour le corriger.</div></div>
   <label class="ana-drop" id="anaDrop"><input type="file" id="anaFile" accept="audio/*,video/*,.mp3,.mp4,.m4a,.wav,.ogg,.aac,.flac,.webm,.mov" hidden>
     <b>📂 Choisir un fichier</b> ou le déposer ici<small>MP3, MP4 (vidéo), M4A, WAV, OGG, FLAC</small></label>
   <label class="ana-note" style="display:block;margin:6px 0"><input type="checkbox" id="anaIA"> 🧠 Écoute par intelligence artificielle (plus précis, un peu plus lent ; tout reste sur cet appareil)</label>
   <label class="ana-note" style="display:block;margin:6px 0 6px 22px"><input type="checkbox" id="anaSep"> 🎚️ Séparer les instruments d'abord (accords plus justes quand il y a du chant et de la batterie ; téléchargement unique de 172 Mo ; rapide sur un PC récent, très lent sans carte graphique compatible)</label>
   <div id="anaProg" hidden><div class="ana-bar"><i></i></div><div class="ana-note" id="anaProgT"></div></div>
   <div id="anaRes" hidden></div>
   <div id="anaLibBox"></div></div>`;
  el={drop:sec.querySelector('#anaDrop'),file:sec.querySelector('#anaFile'),prog:sec.querySelector('#anaProg'),progT:sec.querySelector('#anaProgT'),res:sec.querySelector('#anaRes'),lib:sec.querySelector('#anaLibBox')};
  const ia=sec.querySelector('#anaIA'),sp=sec.querySelector('#anaSep');ia.checked=O.ia!==false;sp.checked=!!O.sep;if(O.sep==null)hasGPU().then(g=>{if(O.sep==null){O.sep=g;sp.checked=g}});sp.disabled=!ia.checked;
  ia.onchange=()=>{O.ia=ia.checked;sp.disabled=!ia.checked;saveO()};sp.onchange=()=>{O.sep=sp.checked;saveO()};
  el.file.onchange=()=>{const f=el.file.files[0];el.file.value='';if(f)analyzeFile(f)};
  ['dragover','dragenter'].forEach(e=>el.drop.addEventListener(e,ev=>{ev.preventDefault();el.drop.classList.add('ana-over')}));
  ['dragleave','drop'].forEach(e=>el.drop.addEventListener(e,ev=>{ev.preventDefault();el.drop.classList.remove('ana-over')}));
  el.drop.addEventListener('drop',ev=>{const f=ev.dataTransfer.files&&ev.dataTransfer.files[0];if(f)analyzeFile(f)});
  paintLib()}

/* ---------- intelligence artificielle (chargée seulement au premier usage, marche hors ligne) ---------- */
let IA=null;
function loadJS(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=()=>res();s.onerror=()=>rej(new Error('chargement '+src));document.head.appendChild(s)})}
function loadIA(){if(IA)return IA;IA=(async()=>{const b='modules/ia/';
    if(!self.tf)await loadJS(b+'tf.min.js');if(!self.PDSBasicPitch)await loadJS(b+'basic-pitch.min.js');if(!self.PDSBPModel)await loadJS(b+'basic-pitch-model.js');
    const tf=self.tf;try{await tf.setBackend('webgl')}catch(e){}if(tf.getBackend()!=='webgl')await tf.setBackend('cpu');await tf.ready();
    const M=self.PDSBPModel,raw=atob(M.w),u=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);
    const model=await tf.loadGraphModel(tf.io.fromMemory(Object.assign({},M.meta,{weightData:u.buffer})));
    return new self.PDSBasicPitch.BasicPitch(Promise.resolve(model))})();
  IA.catch(()=>{IA=null});return IA}
async function runIA(x,onp){const bp=await loadIA(),B=self.PDSBasicPitch,fr=[],on=[];
  await bp.evaluateModel(x,(f,o)=>{for(const r of f)fr.push(r);for(const r of o)on.push(r)},p=>onp(Math.min(1,p)));
  const nf=fr.length,flat=new Float32Array(nf*88);for(let i=0;i<nf;i++)flat.set(fr[i],i*88);
  const notes=B.noteFramesToTime(B.outputToNotesPoly(fr,on,.5,.3,5,true,null,null,true,11)).map(n=>({t0:n.startTimeSeconds,t1:n.startTimeSeconds+n.durationSeconds,m:n.pitchMidi,a:n.amplitude}));
  return{flat,nf,notes}}

/* ---------- séparation des instruments : Demucs (Meta, MIT) via demucs-web + ONNX Runtime Web ----------
   Le modèle (172 Mo) est téléchargé une seule fois depuis Hugging Face, puis gardé dans l'appareil. */
const SEP_URL='https://huggingface.co/timcsy/demucs-web-onnx/resolve/main/htdemucs_embedded.onnx',SEP_CACHE='pds-ia-modeles';
let SEP=null,GPU=null;
function hasGPU(){if(!GPU)GPU=(async()=>{try{return!!(navigator.gpu&&await navigator.gpu.requestAdapter())}catch(e){return false}})();return GPU}
async function sepModel(onp){let c=null;try{c=await caches.open(SEP_CACHE);const r=await c.match(SEP_URL);if(r)return await r.arrayBuffer()}catch(e){c=null}
  if(!confirm('Pour séparer les instruments, l’application doit télécharger une seule fois un fichier de 172 Mo (modèle Demucs, gratuit). Le télécharger maintenant ?'))throw new Error('annule');
  const res=await fetch(SEP_URL);if(!res.ok||!res.body)throw new Error('téléchargement');const tot=+res.headers.get('Content-Length')||180534758,rd=res.body.getReader(),parts=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;onp(Math.min(1,n/tot),'Téléchargement du modèle (une seule fois) : '+Math.round(n/1048576)+' / '+Math.round(tot/1048576)+' Mo')}
  const blob=new Blob(parts);if(c)try{await c.put(SEP_URL,new Response(blob))}catch(e){console.warn('cache modèle',e)}return await blob.arrayBuffer()}
function loadSep(onp){if(SEP)return SEP;SEP=(async()=>{const b='modules/ia/';if(!self.ort)await loadJS(b+'ort/ort.webgpu.min.js');if(!self.PDSDemucs)await loadJS(b+'demucs.min.js');
    const ort=self.ort;ort.env.wasm.wasmPaths=location.protocol==='file:'?'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.0/dist/':new URL(b+'ort/',location.href).href;
    if(!self.crossOriginIsolated)ort.env.wasm.numThreads=1;
    const buf=await sepModel(onp);onp(1,'Chargement du modèle…');
    const p=new self.PDSDemucs.DemucsProcessor({ort,onLog:()=>{},sessionOptions:{executionProviders:(await hasGPU())?['webgpu','wasm']:['wasm']}});await p.loadModel(buf);return p})();
  SEP.catch(()=>{SEP=null});return SEP}
/* renvoie basse + instruments (sans voix ni batterie), mono 44,1 kHz */
async function separate(ab,onp){const pr=await loadSep((p,t)=>onp(.3*p,t));
  const len=Math.ceil(ab.duration*44100),o=new OfflineAudioContext(2,len,44100),s=o.createBufferSource();s.buffer=ab;s.connect(o.destination);s.start();const r=await o.startRendering();
  const L=r.getChannelData(0),R=r.numberOfChannels>1?r.getChannelData(1):L;pr.onProgress=i=>onp(.3+.7*i.progress,'Séparation des instruments… '+Math.round(i.progress*100)+' %');
  onp(.3,'Séparation des instruments…');const st=await pr.separate(L,R),m=new Float32Array(len);
  for(const k of['bass','other']){const a=st[k];for(let i=0;i<len;i++)m[i]+=(a.left[i]+a.right[i])*.5}return m}
async function resampleMono(x,sr,to,lp){const ab=new AudioBuffer({length:x.length,sampleRate:sr,numberOfChannels:1});ab.copyToChannel(x,0);
  const o=new OfflineAudioContext(1,Math.ceil(x.length*to/sr),to),s=o.createBufferSource();s.buffer=ab;let n=s;
  if(lp){const f=o.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;s.connect(f);n=f}n.connect(o.destination);s.start();return(await o.startRendering()).getChannelData(0)}

function progress(p,t){el.prog.hidden=false;el.prog.querySelector('i').style.width=Math.round(p*100)+'%';el.progT.textContent=t||''}

async function decode(file){const buf=await file.arrayBuffer();const AC=window.AudioContext||window.webkitAudioContext;
  const ac=P&&P.ctx?P.ctx:new AC();let ab;
  try{ab=await ac.decodeAudioData(buf.slice(0))}catch(e){ab=await decodeViaElement(file)}
  const sr=11025,len=Math.ceil(ab.duration*sr);const off=new OfflineAudioContext(1,len,sr);const s=off.createBufferSource();s.buffer=ab;
  const lp=off.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4800;s.connect(lp);lp.connect(off.destination);s.start();
  const r=await off.startRendering();let x22=null;
  try{const s2=22050,o2=new OfflineAudioContext(1,Math.ceil(ab.duration*s2),s2),b2=o2.createBufferSource();b2.buffer=ab;b2.connect(o2.destination);b2.start();x22=(await o2.startRendering()).getChannelData(0)}catch(e){}
  return{x:r.getChannelData(0),sr,dur:ab.duration,x22,ab}}
/* secours : certains MP4/MOV ne se décodent pas d'un bloc ; on lit la piste son en temps réel (accéléré) */
function decodeViaElement(file){return new Promise((res,rej)=>{const v=document.createElement('video');v.muted=false;v.src=URL.createObjectURL(file);
  v.onerror=()=>rej(new Error('format'));v.onloadedmetadata=async()=>{try{const ac=new AudioContext();const src=ac.createMediaElementSource(v);const dst=ac.createMediaStreamDestination();src.connect(dst);
    const rec=new MediaRecorder(dst.stream);const parts=[];rec.ondataavailable=e=>parts.push(e.data);rec.onstop=async()=>{try{const b=await new Blob(parts).arrayBuffer();res(await ac.decodeAudioData(b))}catch(e){rej(e)}};
    v.playbackRate=4;rec.start();await v.play();progress(0.02,'Lecture de la piste son de la vidéo…');v.onended=()=>rec.stop();
    const tick=setInterval(()=>{if(v.ended||v.paused){clearInterval(tick);return}progress(0.02+0.2*v.currentTime/v.duration,'Lecture de la piste son de la vidéo…')},400)}catch(e){rej(e)}}})}

function runEngine(x,sr,pa,pb){pa=pa==null?.25:pa;pb=pb==null?.73:pb;return new Promise((res,rej)=>{let w=null;
  try{const src='const E=('+ENGINE.toString()+')();onmessage=e=>{try{const r=E.features(e.data.x,e.data.sr,(p,t)=>postMessage({p,t}));postMessage({r},[r.act.buffer])}catch(err){postMessage({err:String(err)})}}';
    w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){w=null}
  if(!w){/* sans Worker : dans la page */setTimeout(()=>{try{res(ENGINE().features(x,sr,progress))}catch(e){rej(e)}},30);return}
  worker=w;w.onmessage=e=>{const d=e.data;if(d.p!=null)progress(pa+pb*d.p,d.t);else{w.terminate();worker=null;d.err?rej(new Error(d.err)):res(d.r)}};
  w.onerror=e=>{w.terminate();worker=null;try{res(ENGINE().features(x,sr,progress))}catch(er){rej(er)}};
  w.postMessage({x,sr},[x.buffer])})}

async function analyzeFile(file){if(busy)return;busy=true;stopPlay();
  try{progress(0.01,'Ouverture de « '+file.name+' »…');const d=await decode(file);
    if(d.dur>15*60)throw new Error('long');
    const useIA=O.ia!==false&&d.x22;let xs=d.x,x22c=d.x22,sepOK=false,p0=.25;
    /* séparation des instruments : les accords sont lus sur basse + instruments, sans voix ni batterie */
    if(useIA&&O.sep&&d.ab&&d.dur<=10*60){try{if(!await hasGPU())P.toast&&P.toast('Pas de carte graphique compatible : la séparation prendra environ '+Math.max(1,Math.round(d.dur*7/60))+' min');const m=await separate(d.ab,(p,t)=>progress(.02+.4*p,t));
        progress(.43,'Préparation…');xs=await resampleMono(m,44100,11025,4800);x22c=await resampleMono(m,44100,22050,0);sepOK=true;p0=.45}
      catch(e){console.warn('séparation',e);if(e&&e.message!=='annule')P.toast&&P.toast('Séparation des instruments impossible ici : analyse sans séparation')}}
    d.ab=null;progress(p0,'Analyse…');F=await runEngine(xs,d.sr,p0,useIA?.6-p0:.98-p0);
    if(useIA){try{const lab='Écoute par l’intelligence artificielle… ';progress(.6,lab);
        const ia=await runIA(x22c,p=>progress(.6+(sepOK?.19:.38)*p,lab+Math.round(p*(sepOK?50:100))+' %'));bpBoost(F,ia.flat,ia.nf);F.bpn=ia.notes;
        if(sepOK){/* la mélodie (chant, solo) se lit sur le morceau entier */const im=await runIA(d.x22,p=>progress(.79+.19*p,lab+Math.round(50+p*50)+' %'));F.bpn=im.notes;F.sep=true}}
      catch(e){console.warn('IA',e);P.toast&&P.toast('Intelligence artificielle indisponible ici : analyse classique')}}
    if(audioURL)URL.revokeObjectURL(audioURL);audioURL=URL.createObjectURL(file);
    cur={id:uid(),name:file.name.replace(/\.[^.]+$/,''),date:Date.now(),data:pack(F),edits:{},rich:O.rich,ia:!!F.ia,sep:!!F.sep,bpn:F.bpn?packBpn(F.bpn):null,file:file.name,video:/^video|\.mp4$|\.mov$|\.webm$/i.test(file.type+file.name)};
    LOOP={a:null,b:null,on:false};cur.mreg=O.reg;cur.mlen=O.mlen;cur.mel=packMel(retrack());relabel();LIB.unshift(cur);if(LIB.length>12)LIB.length=12;saveLib();
    el.prog.hidden=true;paint();paintLib();P.toast&&P.toast('Analyse terminée : '+keyName(cur.key,O.mode==='en'))}
  catch(e){console.error(e);el.prog.hidden=false;el.prog.querySelector('i').style.width='0';
    el.progT.textContent=e&&e.message==='long'?'Ce fichier dépasse 15 minutes : coupez-le ou choisissez un extrait.':
      'Impossible de lire ce fichier. Essayez un MP3 ou un MP4 enregistré normalement (pas protégé).'}
  busy=false}

/* recalcule les accords (richesse, sensibilité) et réapplique les corrections */
function relabel(){if(!cur)return;if(!F)F=unpack(cur.data);const L=label(F,{rich:O.rich,sw:O.sw,bpb:O.bpb});cur.key=L.key;cur.mods=L.mods;cur.segs=L.segs;cur.rich=O.rich;
  if(cur.keyFix!=null)cur.key=cur.keyFix}
function segsWithEdits(){const ed=cur.edits||{};return cur.segs.map(s=>{const e=ed[s.b0];return e?Object.assign({},s,e,{ed:true}):s})}
function beatTime(b){const bt=F.beats;return b<bt.length?bt[b]:F.dur}
/* premier temps : on aligne les mesures sur les changements d'accords */
function downbeat(segs,bpb){const cnt=new Array(bpb).fill(0);segs.forEach(s=>{cnt[mod(s.b0,bpb)]+= s.nc?0:1});let best=0;for(let i=1;i<bpb;i++)if(cnt[i]>cnt[best])best=i;return best}

function paint(){if(!cur){el.res.hidden=true;return}el.res.hidden=false;const key=cur.key,segs=segsWithEdits(),bpb=O.bpb,d0=downbeat(segs,bpb);
  const B=F.beats.length;const at=new Array(B).fill(null);segs.forEach((s,i)=>{for(let b=s.b0;b<s.b1&&b<B;b++)at[b]=i});
  /* mesures */
  const bars=[];for(let b=d0-(d0>0?bpb:0);b<B;b+=bpb)bars.push(b);
  let html='';let mi=0;const modAt=new Map((cur.mods||[]).map(m=>[m.b,m.key]));const modKeys=[...modAt.keys()].sort((a,b)=>a-b);
  bars.forEach((b0,bi)=>{while(mi<modKeys.length&&modKeys[mi]<b0+bpb){html+=`<div class="ana-mod">↗ Modulation vers ${esc(keyName(modAt.get(modKeys[mi]),O.mode==='en'))} (${fmt(beatTime(Math.max(0,modKeys[mi])))})</div>`;mi++}
    let cells='';let lastSeg=-2;
    for(let b=b0;b<b0+bpb;b++){if(b<0||b>=B)continue;const si=at[b];if(si===lastSeg)continue;lastSeg=si;const s=segs[si];const start=s.b0===b||b===Math.max(0,b0);
      const rep=s.b0<b0&&b===Math.max(0,b0);
      cells+=`<div class="ana-c${s.ed?' ana-ed':''}${rep?' ana-rep':''}" data-s="${si}" data-b="${b}" title="${fmt(beatTime(b))}">${chordHTML(s,keyAt(b),O.mode)}</div>`}
    html+=`<div class="ana-bar4${(cells.match(/ana-c/g)||[]).length>2?' ana-3':''}"><span class="ana-n">${bi+1}</span>${cells}</div>`});
  const kn=keyName(key,O.mode==='en'),mel=O.view==='mel',ML=melNotes();
  const SPEEDS=[1,.9,.8,.75,.7,.6,.5,.4,.3];
  el.res.innerHTML=`<div class="ana-wrap">
   <div class="ana-head"><h2>${esc(cur.name)}</h2><span class="ana-pill">Tonalité <b>${esc(kn)}</b></span><span class="ana-pill">Tempo <b>${Math.round(O.bpb===8?F.bpm/2:F.bpm)}</b></span>
     <span class="ana-pill">Accord <b>${F.tuning>=0?'+':''}${Math.round(F.tuning*100)}</b> cents</span></div>
   <div class="ana-stick" id="anaStick">
   <div class="ana-modes"><button class="btn" data-view="acc" aria-pressed="${!mel}">🎹 Accords</button><button class="btn" data-view="mel" aria-pressed="${mel}">🎸 Mélodie / solo</button>
     ${audioURL?`<span class="ana-loop"><label>Vitesse <select id="anaSpeed">${SPEEDS.map(v=>`<option value="${v}">${Math.round(v*100)} %</option>`).join('')}</select></label>
     <button class="btn${LOOP.a!=null?' ana-on':''}" id="anaLA" title="Début de la boucle à l'endroit écouté">A${LOOP.a!=null?' '+fmt(LOOP.a):''}</button><button class="btn${LOOP.b!=null?' ana-on':''}" id="anaLB" title="Fin de la boucle">B${LOOP.b!=null?' '+fmt(LOOP.b):''}</button>
     <button class="btn${LOOP.on?' ana-on':''}" id="anaLoop">⟲ Boucle</button>${LOOP.a!=null||LOOP.b!=null?'<button class="btn" id="anaLX" title="Effacer la boucle">✕</button>':''}</span>`:''}</div>
   ${audioURL?`<div class="ana-play"><${cur.video?'video':'audio'} id="anaPlayer" src="${audioURL}" controls preload="auto"></${cur.video?'video':'audio'}></div>`:`<div class="ana-note">Pour réécouter en suivant ${mel?'les notes':'les accords'}, rechargez le fichier « ${esc(cur.file||'')} ».</div>`}
   ${mel?'<canvas class="ana-roll" id="anaRoll"></canvas>':''}
   <div class="ana-now"><div class="ana-names"><div class="ana-big" id="anaBig">—</div><div class="ana-next" id="anaNext"></div></div><div class="ana-kb" id="anaKb"></div></div>
   <div class="ana-legend">${mel?'<i style="background:var(--gold,#8fbfff)"></i>note de la mélodie<i style="background:#2f5fc4"></i>basse de l\'accord · Do3 = Do du milieu':'<i style="background:#2f5fc4"></i>main gauche (basse)<i style="background:var(--gold,#8fbfff)"></i>main droite'}</div></div>
   ${mel?melBody(ML):accBody(html)}</div>`;
  const q=s=>el.res.querySelector(s);
  el.res.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{O.view=b.dataset.view;saveO();stopMel();paint()});
  const pl=q('#anaPlayer');
  if(pl){pl.playbackRate=O.speed;pl.preservesPitch=true;pl.addEventListener('play',loop);pl.addEventListener('seeked',()=>{lastSeg=-2;lastNote=-2;tick()});
    q('#anaSpeed').value=String(O.speed);q('#anaSpeed').onchange=e=>{O.speed=+e.target.value;saveO();pl.playbackRate=O.speed;pl.preservesPitch=true};
    q('#anaLA').onclick=()=>{LOOP.a=pl.currentTime;if(LOOP.b!=null&&LOOP.b<=LOOP.a)LOOP.b=null;keepPlay(paint)};
    q('#anaLB').onclick=()=>{LOOP.b=pl.currentTime;if(LOOP.a==null)LOOP.a=Math.max(0,LOOP.b-8);if(LOOP.b<=LOOP.a)LOOP.b=null;else LOOP.on=true;keepPlay(paint)};
    q('#anaLoop').onclick=()=>{LOOP.on=!LOOP.on;if(LOOP.on&&LOOP.a==null){LOOP.a=Math.max(0,pl.currentTime-4)}if(LOOP.on&&LOOP.b==null)LOOP.b=Math.min(F.dur,(LOOP.a||0)+8);keepPlay(paint)};
    const lx=q('#anaLX');if(lx)lx.onclick=()=>{LOOP.a=LOOP.b=null;LOOP.on=false;keepPlay(paint)}}
  if(mel)wireMel(q,pl,ML);else wireAcc(q,pl,key);
  drawKb([]);lastSeg=-1;lastNote=-2;tick();placeStick();setTimeout(placeStick,300)}
/* garde la position et la lecture quand on redessine (boucle A-B) */
function keepPlay(fn){const pl=el.res.querySelector('#anaPlayer');const t=pl?pl.currentTime:0,playing=pl&&!pl.paused;fn();const p2=el.res.querySelector('#anaPlayer');
  if(p2){const go=()=>{try{p2.currentTime=t}catch(e){}if(playing)p2.play().catch(()=>{})};if(p2.readyState>=1)go();else p2.addEventListener('loadedmetadata',go,{once:true})}}
function accBody(html){return`<div class="ana-row">
     <label>Richesse <select id="anaRich"><option value="1">Simple</option><option value="2">Riche</option><option value="3">Gospel très riche</option></select></label>
     <label>Changements <select id="anaSw"><option value="0.9">Moins</option><option value="0.55">Normal</option><option value="0.3">Plus</option></select></label>
     <label>Noms <select id="anaMode"><option value="fr">Do Ré Mi</option><option value="en">C D E</option><option value="num">Chiffres 1 4 5</option></select></label>
     <label>Mesure <select id="anaBpb"><option value="4">4 temps</option><option value="3">3 temps</option><option value="2">2 temps</option><option value="6">6 temps</option><option value="8">4 temps, tempo lent (÷2)</option></select></label>
     <label>Tonalité <select id="anaKey">${Array.from({length:24},(_,k)=>`<option value="${k}">${esc(keyName(k,O.mode==='en'))}</option>`).join('')}</select></label>
     <label><input type="checkbox" id="anaSnd"> Jouer l'accord au piano à chaque changement</label></div>
   <div class="ana-grid" id="anaGrid">${html}</div>
   <div class="ana-row"><button class="btn" id="anaToGrid">➜ Envoyer vers Grilles</button><button class="btn" id="anaCopy">📋 Copier la grille</button>
     <button class="btn" id="anaTrDn">Transposer −½</button><button class="btn" id="anaTrUp">Transposer +½</button>
     <button class="btn" id="anaReset">Annuler mes corrections</button><button class="btn" id="anaMidi">⬇ MIDI (accords + mélodie)</button></div>
   <div class="ana-note">Touchez un accord : la lecture va à cet endroit et vous l'entendez. Touchez-le encore pour le corriger. Les accords en vert sont vos corrections.</div>`}
function wireAcc(q,pl,key){
  q('#anaRich').value=String(O.rich);q('#anaSw').value=String(O.sw);q('#anaMode').value=O.mode;q('#anaBpb').value=String(O.bpb);q('#anaKey').value=String(key);q('#anaSnd').checked=!!O.snd;
  q('#anaRich').onchange=e=>{O.rich=+e.target.value;saveO();relabel();saveLib();keepPlay(paint)};
  q('#anaSw').onchange=e=>{O.sw=+e.target.value;saveO();relabel();saveLib();keepPlay(paint)};
  q('#anaMode').onchange=e=>{O.mode=e.target.value;saveO();keepPlay(paint)};
  q('#anaBpb').onchange=e=>{O.bpb=+e.target.value;saveO();relabel();saveLib();keepPlay(paint)};
  q('#anaKey').onchange=e=>{cur.keyFix=+e.target.value;cur.key=cur.keyFix;saveLib();keepPlay(paint)};
  q('#anaSnd').onchange=e=>{O.snd=e.target.checked;saveO()};
  q('#anaGrid').onclick=e=>{const c=e.target.closest('.ana-c');if(!c)return;const si=+c.dataset.s,b=+c.dataset.b;const s=segsWithEdits()[si];
    if(c.classList.contains('ana-cur')&&lastTap===si){editSeg(si);return}lastTap=si;
    if(pl){pl.currentTime=beatTime(b)+0.01}hear(s);mark(si)};
  q('#anaToGrid').onclick=toGrilles;q('#anaCopy').onclick=()=>{const t=gridText();navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>P.toast&&P.toast('Grille copiée'),()=>prompt('Grille :',t))};
  q("#anaTrDn").onclick=()=>transpose(-1);q("#anaTrUp").onclick=()=>transpose(1);q('#anaMidi').onclick=exportMidi;
  q('#anaReset').onclick=()=>{if(!Object.keys(cur.edits||{}).length)return;if(!confirm('Effacer vos corrections pour ce morceau ?'))return;cur.edits={};saveLib();paint()}}

/* ---------- mode Mélodie / solo ---------- */
const REG={aigu:[52,96,'Aigu : solo de guitare, voix, sax'],medium:[45,84,'Medium : voix d\'homme, guitare grave'],grave:[28,55,'Grave : ligne de basse'],tout:[40,96,'Tout']};
function retrack(){const r0=REG[O.reg]||REG.aigu,bpn=(F&&F.bpn)||(cur&&cur.bpn&&unpackBpn(cur.bpn));
  if(bpn){if(F&&!F.bpn)F.bpn=bpn;return bpMelody(bpn,{lo:r0[0],hi:r0[1],minLen:O.mlen+.03})}
  if(!F||!F.mel)return null;const r=REG[O.reg]||REG.aigu;return trackMelody(F.mel,{lo:r[0],hi:r[1],minLen:O.mlen})}
/* notes du réseau, compactes : [début, durée] en centièmes, note, force en % */
function packBpn(ns){const o=[];for(const n of ns)if(n.a>=.35)o.push(Math.round(n.t0*100),Math.max(1,Math.round((n.t1-n.t0)*100)),n.m,Math.round(n.a*100));return o}
function unpackBpn(a){const o=[];for(let i=0;i+3<a.length;i+=4)o.push({t0:a[i]/100,t1:(a[i]+a[i+1])/100,m:a[i+2],a:a[i+3]/100});return o}
function packMel(n){return n?n.map(x=>[Math.round(x.t0*1000)/1000,Math.round(x.t1*1000)/1000,x.m,x.v]):null}
function melNotes(){if(!cur||!cur.mel)return null;return cur.mel.map(([t0,t1,m,v])=>({t0,t1,m,v}))}
function noteLabel(m,en){const k=cur?cur.key:-1;return nn(m,k,en)+(Math.floor(m/12)-2)}
function melBody(ML){const canRe=!!(F&&(F.mel||F.bpn))||!!(cur&&cur.bpn);const r=REG[cur.mreg||O.reg]?cur.mreg||O.reg:'aigu';
  let rows='';if(ML){const segs=segsWithEdits(),bpb=O.bpb,d0=downbeat(segs,bpb),bt=F.beats,B=bt.length;const barOf=t=>{let lo=0,hi=B-1,b=0;while(lo<=hi){const m=(lo+hi)>>1;if(bt[m]<=t+0.05){b=m;lo=m+1}else hi=m-1}return Math.floor((b-d0+bpb)/bpb)};
    const bars=new Map();ML.forEach((n,i)=>{const k=barOf(n.t0);if(!bars.has(k))bars.set(k,[]);bars.get(k).push(i)});
    rows=[...bars.entries()].map(([k,ids])=>`<div class="ana-mbar"><span class="ana-n">${k} · ${fmt(ML[ids[0]].t0)}</span>${ids.map(i=>`<span class="ana-mn" data-i="${i}">${esc(noteLabel(ML[i].m,O.mode==='en'))}</span>`).join('')}</div>`).join('')}
  return`<div class="ana-row">
     <label>Registre <select id="anaReg" ${canRe?'':'disabled'}>${Object.entries(REG).map(([k,v])=>`<option value="${k}">${esc(v[2])}</option>`).join('')}</select></label>
     <label>Détail <select id="anaLen" ${canRe?'':'disabled'}><option value="0.16">Notes longues seulement</option><option value="0.1">Normal</option><option value="0.06">Toutes les notes rapides</option></select></label>
     <label>Noms <select id="anaMode"><option value="fr">Do Ré Mi</option><option value="en">C D E</option></select></label>
     <label><input type="checkbox" id="anaFollow"> Entendre chaque note au piano pendant la lecture</label></div>
   ${canRe?'':'<div class="ana-note">Pour changer le registre ou le détail, rechargez le fichier du morceau.</div>'}
   ${ML?`<div class="ana-mel" id="anaMel">${rows||'<div class="ana-note">Aucune note trouvée dans ce registre.</div>'}</div>
   <div class="ana-row"><button class="btn" id="anaMPlay">▶ Rejouer les notes au piano</button><button class="btn" id="anaMStop">■ Arrêter</button>
     <button class="btn" id="anaMidi">⬇ MIDI (mélodie + accords)</button><button class="btn" id="anaMCopy">📋 Copier les notes</button></div>
   <div class="ana-note">La mélodie la plus forte est relevée : pendant un solo, c'est en général la guitare (ou la voix, le sax). Touchez une note pour l'entendre et aller à cet endroit. Ralentissez et faites une boucle A-B pour travailler un passage. C'est une aide : vérifiez à l'oreille.</div>`
   :'<div class="ana-note">Ce morceau a été analysé avant l\'arrivée du mode Mélodie : rechargez le fichier pour relever les notes.</div>'}`}
function wireMel(q,pl,ML){q('#anaMode').value=O.mode==='en'?'en':'fr';q('#anaMode').onchange=e=>{O.mode=e.target.value;saveO();keepPlay(paint)};
  const rg=q('#anaReg'),ln=q('#anaLen');rg.value=cur.mreg||O.reg;ln.value=String(cur.mlen||O.mlen);q('#anaFollow').checked=!!O.mfollow;q('#anaFollow').onchange=e=>{O.mfollow=e.target.checked;saveO()};
  const re=()=>{cur.mreg=O.reg=rg.value;cur.mlen=O.mlen=+ln.value;saveO();cur.mel=packMel(retrack());saveLib();keepPlay(paint)};rg.onchange=re;ln.onchange=re;
  if(!ML)return;
  q('#anaMel').onclick=e=>{const c=e.target.closest('.ana-mn');if(!c)return;const n=ML[+c.dataset.i];if(pl)pl.currentTime=Math.max(0,n.t0-0.02);hearNote(n.m);markNote(+c.dataset.i,ML)};
  q('#anaMPlay').onclick=()=>playMel(ML);q('#anaMStop').onclick=stopMel;q('#anaMidi').onclick=exportMidi;
  q('#anaMCopy').onclick=()=>{const t=melText(ML);navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>P.toast&&P.toast('Notes copiées'),()=>prompt('Notes :',t))};
  const cv=q('#anaRoll');if(cv)cv.onclick=e=>{if(!pl)return;const r=cv.getBoundingClientRect();pl.currentTime=Math.max(0,rollT+(e.clientX-r.left)/r.width*ROLLW-ROLLW/3)};
  drawRoll(pl?pl.currentTime:0,ML)}
function melText(ML){const en=O.mode==='en';let out='['+cur.name+' — mélodie]\n',line=[],last=0;ML.forEach(n=>{if(n.t0-last>1.2&&line.length){out+=line.join(' ')+'\n';line=[]}line.push(noteLabel(n.m,en));last=n.t1});return out+line.join(' ')}
function hearNote(m){if(!P)return;P.ensureAudio().then(()=>{P.play([m],{dur:.7,vel:90})}).catch(()=>{})}
let melTimer=[],melHandle=null;
function stopMel(){melTimer.forEach(clearTimeout);melTimer=[];if(melHandle&&melHandle.stop)try{melHandle.stop()}catch(e){}melHandle=null;P&&P.stopAll&&P.stopAll()}
/* rejoue les notes trouvées (au piano de l'app), depuis l'endroit écouté ou la boucle A-B, à la vitesse choisie */
function playMel(ML){stopMel();const pl=el.res.querySelector('#anaPlayer');if(pl)pl.pause();const sp=O.speed||1;
  const from=LOOP.on&&LOOP.a!=null?LOOP.a:(pl?pl.currentTime:0),to=LOOP.on&&LOOP.b!=null?LOOP.b:from+60;
  const list=ML.filter(n=>n.t0>=from-0.01&&n.t0<to);if(!list.length){P.toast&&P.toast('Pas de note à partir d\'ici');return}
  P.ensureAudio().then(()=>{const t0=list[0].t0;list.forEach(n=>{const w=(n.t0-t0)/sp;melTimer.push(setTimeout(()=>{P.play([n.m],{dur:Math.max(.12,(n.t1-n.t0)/sp),vel:n.v});
      const i=ML.indexOf(n);markNote(i,ML);drawRoll(n.t0,ML)},w*1000))})}).catch(()=>{})}
let lastNote=-2,rollT=0;const ROLLW=6;
function markNote(i,ML){el.res.querySelectorAll('.ana-mn.ana-cur').forEach(c=>c.classList.remove('ana-cur'));const c=el.res.querySelector(`.ana-mn[data-i="${i}"]`);if(c)c.classList.add('ana-cur');
  const big=el.res.querySelector('#anaBig'),nx=el.res.querySelector('#anaNext');const n=ML[i];if(!big)return;const en=O.mode==='en';
  big.textContent=n?noteLabel(n.m,en):'—';const nn2=ML.slice(i+1,i+4);nx.textContent=nn2.length?'puis '+nn2.map(x=>noteLabel(x.m,en)).join(' '):'';
  /* clavier : la note + la basse de l'accord du moment */
  const segs=segsWithEdits();let bass=[];if(n){const bt=F.beats;let b=0;while(b<bt.length-1&&bt[b+1]<=n.t0)b++;const s=segs.find(x=>b>=x.b0&&b<x.b1);if(s&&!s.nc){bass=[voicing(s).lh[0]]}}
  drawKb(n?[n.m]:[],bass,n&&n.m>84?48:36,n&&n.m>84?96:84);return c}
function drawRoll(t,ML){const cv=el.res&&el.res.querySelector('#anaRoll');if(!cv||!ML)return;rollT=t;const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;
  if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  const a=t-ROLLW/3,b=t+ROLLW*2/3;const vis=ML.filter(n=>n.t1>a&&n.t0<b);let lo=60,hi=72;if(vis.length){lo=Math.min(...vis.map(n=>n.m))-2;hi=Math.max(...vis.map(n=>n.m))+2}if(hi-lo<12){const c=(hi+lo)/2;lo=c-6;hi=c+6}
  const y=m=>H-6-(m-lo)/(hi-lo)*(H-22),x=tt=>(tt-a)/ROLLW*W;const cs=getComputedStyle(root);const gold=cs.getPropertyValue('--gold').trim()||'#8fbfff';
  g.fillStyle='rgba(255,255,255,.05)';for(let m=Math.ceil(lo);m<=hi;m++){if([1,3,6,8,10].includes(m%12))g.fillRect(0,y(m)-(H-8)/(hi-lo)/2,W,(H-8)/(hi-lo))}
  if(LOOP.on&&LOOP.a!=null&&LOOP.b!=null){g.fillStyle='rgba(143,191,255,.10)';g.fillRect(x(LOOP.a),0,x(LOOP.b)-x(LOOP.a),H)}
  const rh=Math.max(5,Math.min(9,(H-22)/(hi-lo)*.8));g.font='600 12px system-ui,sans-serif';g.textBaseline='middle';
  vis.forEach(n=>{const on=t>=n.t0&&t<n.t1;g.fillStyle=on?gold:'rgba(220,230,255,.55)';const x0=x(n.t0),w=Math.max(3,x(n.t1)-x0);g.fillRect(x0,y(n.m)-rh/2,w,rh);
    if(w>14){g.fillStyle=on?gold:'rgba(235,240,255,.9)';g.fillText(noteLabel(n.m,O.mode==='en'),x0,y(n.m)-rh/2-7)}});
  g.fillStyle='#fff';g.fillRect(x(t)-1,0,2,H)}
let lastTap=-1,lastSeg=-1;
function keyAt(b){let k=cur.key;(cur.mods||[]).forEach(m=>{if(b>=m.b)k=m.key});if(cur.keyFix!=null&&!(cur.mods||[]).length)k=cur.keyFix;return k}
function fmt(t){t=Math.max(0,t);return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function hear(s){if(!s||s.nc||!P)return;const v=voicing(s);P.ensureAudio().then(()=>{P.stopAll&&P.stopAll();P.play(v.all,{dur:1.6,vel:80})}).catch(()=>{})}
function drawKb(notes,lh,lo,hi){const k=el.res.querySelector('#anaKb');if(!k)return;lo=lo||36;hi=hi||84;
  let W=0;for(let m=lo;m<=hi;m++)if(![1,3,6,8,10].includes(m%12))W++;const w=100/W;let x=0,html='';
  for(let m=lo;m<=hi;m++){const blk=[1,3,6,8,10].includes(m%12);const on=notes.includes(m),l=lh&&lh.includes(m);
    if(blk)html+=`<span class="k${on?' on':''}${l?' lh':''}" style="left:${(x-0.32)*w}%;width:${0.64*w}%"></span>`;
    else{html+=`<span class="${on?'on':''}${l?' lh':''}" style="left:${x*w}%;width:${w}%"></span>`;x++}}
  k.innerHTML=html}
/* le bloc lecteur + accord + clavier reste collé sous la barre du haut de l'application */
function placeStick(){const st=el.res&&el.res.querySelector('#anaStick');if(!st)return;let top=0;
  document.querySelectorAll('.sticky,#topSticky,header').forEach(h=>{if(h===st||h.contains(st))return;const cs=getComputedStyle(h);
    if((cs.position==='sticky'||cs.position==='fixed')&&h.offsetHeight&&cs.top!=='auto')top=Math.max(top,Math.round((parseFloat(cs.top)||0)+h.offsetHeight))});
  root.style.setProperty('--ana-top',top+'px');root.style.setProperty('--ana-stick',st.offsetHeight+'px')}
function mark(si){const segs=segsWithEdits();el.res.querySelectorAll('.ana-c.ana-cur').forEach(c=>c.classList.remove('ana-cur'));
  el.res.querySelectorAll(`.ana-c[data-s="${si}"]`).forEach(c=>c.classList.add('ana-cur'));const s=segs[si];
  const big=el.res.querySelector('#anaBig'),nx=el.res.querySelector('#anaNext');if(!big)return;
  big.innerHTML=s?chordHTML(s,keyAt(s.b0),O.mode):'—';const n=segs[si+1];nx.textContent=n?'puis '+chordName(n,keyAt(n.b0),O.mode):'';
  if(s&&!s.nc){const v=voicing(s);drawKb(v.all,v.lh)}else drawKb([])}
function tick(){const pl=el.res&&el.res.querySelector('#anaPlayer');if(!pl||!cur)return;let t=pl.currentTime;
  /* boucle A-B */
  if(LOOP.on&&LOOP.a!=null&&LOOP.b!=null&&!pl.paused&&(t>=LOOP.b||t<LOOP.a-0.3)){pl.currentTime=LOOP.a;t=LOOP.a}
  if(O.view==='mel'){const ML=melNotes();if(!ML)return;drawRoll(t,ML);let i=-1;for(let k=0;k<ML.length;k++){if(ML[k].t0<=t+0.02){if(t<ML[k].t1+0.15)i=k}else break}
    if(i!==lastNote){lastNote=i;const c=markNote(i,ML);if(i>=0&&!pl.paused&&O.mfollow)hearNote(ML[i].m);
      if(c&&!pl.paused){const st=el.res.querySelector('#anaStick'),sb=st?st.getBoundingClientRect().bottom:0;const r=c.getBoundingClientRect();if(r.top<sb+8||r.bottom>innerHeight-40)c.scrollIntoView({block:'center',behavior:'smooth'})}}
    return}
  const bt=F.beats;
  let b=0,lo=0,hi=bt.length-1;while(lo<=hi){const m=(lo+hi)>>1;if(bt[m]<=t+0.03){b=m;lo=m+1}else hi=m-1}
  const segs=segsWithEdits();const si=segs.findIndex(s=>b>=s.b0&&b<s.b1);
  if(si!==lastSeg){lastSeg=si;mark(si);if(!pl.paused&&O.snd)hear(segs[si]);
    const c=el.res.querySelector('.ana-c.ana-cur');if(c&&!pl.paused){const st=el.res.querySelector('#anaStick'),sb=st?st.getBoundingClientRect().bottom:0;const r=c.getBoundingClientRect();
      if(r.top<sb+8||r.bottom>innerHeight-40)c.scrollIntoView({block:'start',behavior:'smooth'})}}}
function loop(){cancelAnimationFrame(raf);const pl=el.res.querySelector('#anaPlayer');const f=()=>{tick();if(pl&&!pl.paused&&pl.isConnected)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function stopPlay(){cancelAnimationFrame(raf);const pl=el.res&&el.res.querySelector('#anaPlayer');if(pl)pl.pause()}

function editSeg(si){const segs=segsWithEdits(),s=segs[si];const cur0=chordName(s,keyAt(s.b0),O.mode==='num'?'fr':O.mode);
  /* propositions : variantes proches */
  const alt=[];if(!s.nc){const add=(suf,bass)=>{const c={root:s.root,suf,bass:bass===undefined?s.bass:bass};const n=chordName(c,keyAt(s.b0),O.mode==='num'?'fr':O.mode);if(n!==cur0&&!alt.includes(n))alt.push(n)};
    const minor=/^m(?!aj)/.test(s.suf);(minor?['m','m7','m9','m11','m6','m7♭5']:['','7M','7M(9)','6(9)','7','9','13','9sus4','7(♭9)','7(♯9)','sus4','add9']).forEach(x=>add(x));if(s.bass!=null)add(s.suf,null)}
  const box=h(`<div class="ana-edit"><b>Corriger l'accord (${fmt(beatTime(s.b0))})</b><input value="${esc(cur0)}"><div class="ana-sug">${alt.map(a=>`<button class="btn" data-a="${esc(a)}">${esc(a)}</button>`).join('')}</div>
    <div class="ana-note">Exemples : Fa7M, Rém9, Sol9sus4, Do/Mi, Fa/Sol, Bb13, N.C. (pas d'accord)</div>
    <div class="ana-row"><button class="btn" data-k="ok">Valider</button><button class="btn" data-k="hear">Écouter</button><button class="btn" data-k="x">Annuler</button></div></div>`);
  document.body.appendChild(box);const inp=box.querySelector('input');inp.focus();inp.select();
  const done=ok=>{if(ok){const c=parseName(inp.value);if(!c){inp.style.outline='2px solid #e55';return}cur.edits=cur.edits||{};
      const orig=cur.segs.find(x=>x.b0===s.b0);if(orig&&!orig.nc&&!c.nc&&orig.root===c.root&&orig.suf===c.suf&&orig.bass===c.bass)delete cur.edits[s.b0];
      else cur.edits[s.b0]=c.nc?{nc:true}:{root:c.root,suf:c.suf,bass:c.bass,nc:false};saveLib();paint();mark(si)}box.remove()};
  box.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a){inp.value=b.dataset.a;const c=parseName(inp.value);if(c)hear(c);return}
    if(b.dataset.k==='hear'){const c=parseName(inp.value);if(c)hear(c);return}done(b.dataset.k==='ok')};
  inp.onkeydown=e=>{if(e.key==='Enter')done(true);if(e.key==='Escape')done(false)}}

function transpose(d){const tr=s=>s.nc?s:Object.assign({},s,{root:mod(s.root+d,12),bass:s.bass==null?null:mod(s.bass+d,12)});
  /* on transpose l'affichage par des corrections sur tous les accords */
  const segs=segsWithEdits();cur.edits={};segs.forEach(s=>{if(!s.nc){const t=tr(s);cur.edits[s.b0]={root:t.root,suf:t.suf,bass:t.bass,nc:false}}});
  const sh=k=>k<12?mod(k+d,12):12+mod(k-12+d,12);cur.key=sh(cur.key);cur.keyFix=cur.key;cur.mods=(cur.mods||[]).map(m=>({b:m.b,key:sh(m.key)}));
  cur.trans=(cur.trans||0)+d;saveLib();paint();P.toast&&P.toast('Grille transposée en '+keyName(cur.key,O.mode==='en')+' (le son du morceau ne change pas)')}

function gridText(mode){mode=mode||(O.mode==='num'?'fr':O.mode);const segs=segsWithEdits(),bpb=O.bpb,d0=downbeat(segs,bpb),B=F.beats.length;
  const at=new Array(B).fill(null);segs.forEach((s,i)=>{for(let b=s.b0;b<s.b1&&b<B;b++)at[b]=i});
  const bars=[];for(let b0=d0-(d0>0?bpb:0);b0<B;b0+=bpb){const toks=[];let last=-2;for(let b=b0;b<b0+bpb;b++){if(b<0||b>=B)continue;if(at[b]!==last){last=at[b];const s=segs[last];toks.push(s?chordName(s,keyAt(b),mode).replace('N.C.','-'):'-')}}
    bars.push(toks.join(' '))}
  /* lignes de 4 mesures ; « % » quand une mesure répète la précédente */
  const lines=[];for(let i=0;i<bars.length;i+=4){const l=bars.slice(i,i+4).map((b,j)=>(j>0||i>0)&&b===bars[i+j-1]&&!b.includes(' ')?'%':b);lines.push('| '+l.join(' | ')+' |')}
  return'['+cur.name+']\n'+lines.join('\n')}
/* fichier MIDI : piste 1 mélodie, piste 2 accords (voicing piano), au tempo trouvé */
function exportMidi(){const bpm=O.bpb===8?F.bpm/2:F.bpm,PPQ=480,tk=t=>Math.max(0,Math.round(t*bpm/60*PPQ));
  const vlq=n=>{const b=[n&127];while(n>>=7)b.unshift((n&127)|128);return b};const str=t=>Array.from(new TextEncoder().encode(t));
  const track=(name,ev)=>{ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let last=0;const d=[0,255,3,...vlq(str(name).length),...str(name)];
    ev.forEach(([t,kind,ch,n,v])=>{d.push(...vlq(t-last),(kind?0x90:0x80)|ch,n,kind?v:0);last=t});d.push(0,255,47,0);return[77,84,114,107,(d.length>>>24)&255,(d.length>>16)&255,(d.length>>8)&255,d.length&255,...d]};
  const us=Math.round(60e6/bpm);const t0=[0,255,81,3,(us>>16)&255,(us>>8)&255,us&255,0,255,47,0];
  const tempo=[77,84,114,107,0,0,0,t0.length,...t0];
  const ML=melNotes()||[];const mel=[];ML.forEach(n=>{mel.push([tk(n.t0),1,0,n.m,n.v],[tk(n.t1),0,0,n.m,0])});
  const ch=[];segsWithEdits().forEach(s=>{if(s.nc)return;const a=tk(beatTime(s.b0)),b=tk(beatTime(s.b1))-1;voicing(s).all.forEach(m=>ch.push([a,1,1,m,70],[b,0,1,m,0]))});
  const tracks=[tempo,track('Melodie',mel),track('Accords',ch)];const head=[77,84,104,100,0,0,0,6,0,1,0,tracks.length,(PPQ>>8)&255,PPQ&255];
  const blob=new Blob([new Uint8Array(head.concat(...tracks))],{type:'audio/midi'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=(cur.name||'morceau').replace(/[\\/:*?"<>|]/g,'_')+'.mid';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);P.toast&&P.toast('Fichier MIDI enregistré')}
function toGrilles(){const g={titre:cur.name,ton:cur.key,mem:'',texte:gridText()};
  if(P.grilles&&P.grilles.add){P.grilles.add(g);P.show&&P.show('grilles');P.toast&&P.toast('Grille ajoutée dans l\'onglet Grilles')}
  else{try{const k='pds.grilles.v1';const G=JSON.parse(localStorage.getItem(k))||[];G.push(Object.assign({id:uid()},g));localStorage.setItem(k,JSON.stringify(G));P.toast&&P.toast('Grille ajoutée : rouvrez l\'application pour la voir dans Grilles')}catch(e){}}}

function paintLib(){if(!LIB.length){el.lib.innerHTML='';return}
  el.lib.innerHTML=`<h3 style="margin:6px 0">Morceaux déjà analysés</h3><div class="ana-lib">${LIB.map((s,i)=>`<div><button class="btn ana-open" data-i="${i}">${esc(s.name)} · ${esc(keyName(s.key,O.mode==='en'))}${cur&&cur.id===s.id?' ◀':''}</button><button class="btn" data-del="${i}" title="Retirer">✕</button></div>`).join('')}</div>
   <div class="ana-note">Le son n'est pas gardé (seulement les accords) : rechargez le fichier pour réécouter.</div>`;
  el.lib.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.del!=null){const i=+b.dataset.del;if(!confirm('Retirer « '+LIB[i].name+' » ?'))return;if(cur&&LIB[i].id===cur.id){cur=null;F=null;paint()}LIB.splice(i,1);saveLib();paintLib();return}
    const s=LIB[+b.dataset.i];if(cur&&s.id===cur.id)return;stopPlay();if(audioURL){URL.revokeObjectURL(audioURL);audioURL=null}LOOP={a:null,b:null,on:false};cur=s;F=unpack(s.data);if(!cur.segs||cur.rich!==O.rich)relabel();paint();paintLib();el.res.scrollIntoView({behavior:'smooth'})}}

/* accès pour les tests (navigateur sans interface) */
window.PDSAnalyse={ENGINE,label,trackMelody,bpBoost,bpMelody,chordName,parseName,voicing,gridText:()=>cur&&gridText(),analyzeFile,get cur(){return cur},get F(){return F}};
if(window.PDS&&PDS.register)PDS.register({id:'analyse',titre:'Analyse',icone:'🎧',init,show(){setTimeout(placeStick,50)},hide(){stopPlay();stopMel()}});
})();
