// Moteur du jeu : règles, dictionnaire, générateur de coups, bots, Elo. Sans dépendance ni accès à la page.
(function(g){
const T=15,CENTRE=112,JOKER=26,PRIME=50;
// lettre : [nombre, valeur]
const SAC={A:[9,1],B:[2,3],C:[2,3],D:[3,2],E:[15,1],F:[2,4],G:[2,2],H:[2,4],I:[8,1],J:[1,8],K:[1,10],L:[5,1],M:[3,2],N:[6,1],O:[6,1],P:[2,3],Q:[1,8],R:[6,1],S:[6,1],T:[6,1],U:[6,1],V:[2,4],W:[1,10],X:[1,10],Y:[1,10],Z:[1,10]};
const VAL=Object.values(SAC).map(x=>x[1]).concat(0);
// cases bonus : décrites dans un triangle du plateau, complétées par symétrie
function disposer(def){const B=new Array(225).fill('');
  for(const t in def)for(const [a,b] of def[t])for(const p of orbite(a,b))B[p]=t;return B}
const orbite=(a,b)=>{const s=new Set();for(const [r,c] of [[a,b],[b,a]])for(const y of [r,14-r])for(const x of [c,14-c])s.add(y*T+x);return[...s]};
const CLASSIQUE=disposer({MT:[[0,0],[0,7]],MD:[[1,1],[2,2],[3,3],[4,4],[7,7]],LT:[[1,5],[5,5]],LD:[[0,3],[2,6],[3,7],[6,6]]});
const ANCIEN=disposer({MT:[[0,3]],MD:[[1,5],[4,4],[3,7],[7,7]],LT:[[2,2],[3,5]],LD:[[0,0],[0,6],[2,4],[5,6],[6,6]]}); // parties commencées avant les plateaux au choix
// plateau tiré au sort : mêmes quantités que le classique (8 MT, 17 MD, 12 LT, 24 LD), symétrique, M2 et M3 jamais côte à côte, M3 loin du centre
// bords garnis : 12 à 20 bonus sur le tour, dont au moins 4 M3 ; jamais plus de 4 cases vides d'affilée au bord ; aucun anneau ni ligne vide
function reparti(B){
  const vide=y=>Math.max(...B.slice(y*T,y*T+T).map(b=>b?'x':'.').join('').split('x').map(v=>v.length)); // plus long trou de la ligne
  const an=[0,0,0,0,0,0,0,0],li=new Array(T).fill(0);let m3=0;
  B.forEach((b,p)=>{if(!b)return;const y=p/T|0,x=p%T,a=Math.min(y,x,14-y,14-x);an[a]++;li[y]++;if(!a&&b==='MT')m3++});
  return an[0]>=12&&an[0]<=20&&m3>=4&&an.slice(1,7).every(n=>n>=4)&&li.every(n=>n>=2)&&[0,1,2,3,4].every(y=>vide(y)<=[4,8,8,8,8][y]);
}
function surprise(h=Math.random){
  const tri=[];for(let a=0;a<8;a++)for(let b=a;b<8;b++)if(a<7)tri.push([a,b]);
  for(;;){
    const B=new Array(225).fill('');B[CENTRE]='MD';const reste=melanger(tri.slice(),h);let ok=true;
    for(const [t,n] of [['MT',8],['MD',16],['LT',12],['LD',24]]){
      let k=n;
      for(let i=0;i<reste.length&&k;i++){const [a,b]=reste[i],o=orbite(a,b);if(o.length>k)continue;
        if(t==='MT'&&a>3)continue;
        if(t[0]==='M'&&o.some(p=>[p%T?p-1:-1,p%T<14?p+1:-1,p-T,p+T].some(q=>B[q]&&B[q][0]==='M')||(t==='MT'&&b-a===1&&a<7)))continue;
        for(const p of o)B[p]=t;reste.splice(i--,1);k-=o.length}
      if(k){ok=false;break}
    }
    if(ok&&reparti(B))return B;
  }
}
let BONUS,ML,MM;
function activer(B){if(B===BONUS)return;BONUS=B;ML=B.map(b=>b==='LD'?2:b==='LT'?3:1);MM=B.map(b=>b==='MD'?2:b==='MT'?3:1)}
activer(CLASSIQUE);

let A,CNT,PAL;
function charger(aretes,paliers){
  A=aretes;PAL=paliers;CNT=new Int32Array(A.length).fill(-1);CNT[0]=0;
  const f=n=>{if(CNT[n]>=0)return CNT[n];let s=0;for(let e=n;;e++){s+=(A[e]>>5&1)+f(A[e]>>>7);if(A[e]&64)break}return CNT[n]=s};
  f(1);
}
// rang du mot dans le dictionnaire, ou -1
function rang(ls){
  let n=1,k=0,fin=0;
  for(const l of ls){
    if(!n)return -1;
    k+=fin;let e=n;
    while((A[e]&31)!==l){k+=(A[e]>>5&1)+CNT[A[e]>>>7];if(A[e]&64)return -1;e++}
    fin=A[e]>>5&1;n=A[e]>>>7;
  }
  return fin?k:-1;
}
const code=s=>[...s].map(c=>c.charCodeAt(0)-65),texte=ls=>ls.map(l=>String.fromCharCode(65+l)).join('');
const existe=s=>rang(code(s))>=0;

function melanger(t,h=Math.random){for(let i=t.length-1;i>0;i--){const j=h()*(i+1)|0;[t[i],t[j]]=[t[j],t[i]]}return t}
function sacNeuf(h){const s=[JOKER,JOKER];Object.values(SAC).forEach(([n],i)=>{for(let k=0;k<n;k++)s.push(i)});return melanger(s,h)}

// plateau : 225 cases, null ou {l:0..25, j:joker}. pose : [{p,l,j}]
function evaluer(b,pose){
  if(!pose.length)return{ok:false,err:'Pose des lettres sur le plateau'};
  const m=new Map(pose.map(x=>[x.p,x])),at=p=>m.get(p)||b[p];
  const R=pose.map(x=>x.p/T|0),C=pose.map(x=>x.p%T),h=R.every(r=>r===R[0]),v=C.every(c=>c===C[0]);
  if(!h&&!v)return{ok:false,err:'Les lettres doivent être alignées'};
  const vide=!b.some(Boolean);
  if(vide&&!m.has(CENTRE))return{ok:false,err:'Le premier mot passe par la case centrale'};
  if(vide&&pose.length<2)return{ok:false,err:'Le premier mot a au moins deux lettres'};
  const lire=(p,d)=>{
    const ok=q=>q>=0&&q<225&&at(q),pas=d?T:1;
    let s=p;while((d?s>=T:s%T>0)&&ok(s-pas))s-=pas;
    const r=[];for(let q=s;ok(q);q+=pas){r.push(q);if(!d&&q%T===14)break}
    return r};
  let dir=h?0:1;if(pose.length===1)dir=lire(pose[0].p,0).length>1?0:1;
  const princ=lire(pose[0].p,dir);
  if(pose.some(x=>!princ.includes(x.p)))return{ok:false,err:'Il y a un trou dans le mot'};
  const mots=[princ];for(const x of pose){const w=lire(x.p,1-dir);if(w.length>1)mots.push(w)}
  if(!vide&&mots.length===1&&princ.length===pose.length)return{ok:false,err:'Le mot doit toucher une lettre déjà posée'};
  let total=0;const res=[];
  for(const w of mots){let s=0,k=1;for(const p of w){const x=at(p),n=m.has(p);s+=(x.j?0:VAL[x.l])*(n?ML[p]:1);if(n)k*=MM[p]}
    const ls=w.map(p=>at(p).l);res.push({mot:texte(ls),pts:s*k,ok:rang(ls)>=0,cases:w});total+=s*k}
  if(pose.length===7)total+=PRIME;
  const faux=res.filter(x=>!x.ok).map(x=>x.mot);
  return{ok:!faux.length,err:faux.length?faux.join(', ')+(faux.length>1?' : mots inconnus':' : mot inconnu'):'',faux,score:total,mots:res,prime:pose.length===7};
}

// tous les coups légaux (algorithme d'Appel et Jacobson)
function coups(b,chevalet){
  const out=[],N=new Int8Array(27);for(const l of chevalet)N[l]++;
  const vide=!b.some(Boolean),CL=new Array(15),CJ=new Array(15);
  for(let dir=0;dir<(vide?1:2);dir++){
    const P=(r,c)=>dir?c*T+r:r*T+c,g=(r,c)=>r<0||c<0||r>14||c>14?null:b[P(r,c)];
    for(let r=0;r<15;r++){
      const L=new Int8Array(16).fill(-1),X=new Int32Array(15).fill(-1),XS=new Int32Array(15).fill(-1),anc=[];
      for(let c=0;c<15;c++){
        const x=g(r,c);if(x){L[c]=x.l;continue}
        const ha=g(r-1,c),ba=g(r+1,c);
        if(ha||ba){
          let a=r;while(g(a-1,c))a--;
          const w=[];let s=0,pos=0;for(let q=a;q===r||g(q,c);q++){if(q===r){pos=w.length;w.push(0)}else{const y=g(q,c);w.push(y.l);if(!y.j)s+=VAL[y.l]}}
          let mk=0;for(let l=0;l<26;l++){w[pos]=l;if(rang(w)>=0)mk|=1<<l}
          X[c]=mk;XS[c]=s;
        }
        if(vide?(r===7&&c===7):(ha||ba||g(r,c-1)||g(r,c+1)))anc.push(c);
      }
      const note=(deb,fin,idx)=>{
        let s=0,k=1,cr=0,n=0;const pose=[],mot=[];
        for(let c=deb;c<fin;c++){
          const p=P(r,c);
          if(L[c]>=0){mot.push(L[c]);if(!b[p].j)s+=VAL[L[c]];continue}
          const l=CL[c],j=CJ[c],v=(j?0:VAL[l])*ML[p];mot.push(l);s+=v;k*=MM[p];n++;
          if(XS[c]>=0)cr+=(XS[c]+v)*MM[p];
          pose.push({p,l,j});
        }
        out.push({pose,mot:texte(mot),score:s*k+cr+(n===7?PRIME:0),pal:PAL[idx],n});
      };
      const suite=(c,n,idx,deb,a,fin)=>{ // prochaine case c ; fin : le préfixe courant est un mot de rang idx-1
        if(fin&&L[c]<0&&c>a)note(deb,c,idx-1);
        if(c>14||!n)return;
        let k=idx;
        for(let e=n;;e++){
          const x=A[e],l=x&31,f=x>>5&1,ch=x>>>7;
          if(L[c]>=0){if(l===L[c]){suite(c+1,ch,k+f,deb,a,f);return}}
          else if(X[c]>>l&1){
            CL[c]=l;
            if(N[l]){N[l]--;CJ[c]=false;suite(c+1,ch,k+f,deb,a,f);N[l]++}
            if(N[26]){N[26]--;CL[c]=l;CJ[c]=true;suite(c+1,ch,k+f,deb,a,f);N[26]++}
          }
          k+=f+CNT[ch];if(x&64)return;
        }
      };
      let prec=-1;
      for(const a of anc){
        if(a>0&&L[a-1]>=0){
          let d=a;while(d>0&&L[d-1]>=0)d--;
          let n=1,k=0,f=0,ok=true;
          for(let c=d;c<a&&ok;c++){if(!n){ok=false;break}let e=n;while((A[e]&31)!==L[c]){k+=(A[e]>>5&1)+CNT[A[e]>>>7];if(A[e]&64){ok=false;break}e++}if(ok){f=A[e]>>5&1;k+=f;n=A[e]>>>7}}
          if(ok)suite(a,n,k,d,a,0);
        }else{
          const lim=a-prec-1; // cases libres à gauche, hors ancres
          const pre=[],pj=[];
          const gauche=(n,idx,rest)=>{
            const m=pre.length;for(let i=0;i<m;i++){CL[a-m+i]=pre[i];CJ[a-m+i]=pj[i]}
            suite(a,n,idx,a-m,a,0);
            if(!rest||!n)return;
            let k=idx;
            for(let e=n;;e++){
              const x=A[e],l=x&31,f=x>>5&1,ch=x>>>7;
              if(N[l]){N[l]--;pre.push(l);pj.push(false);gauche(ch,k+f,rest-1);pre.pop();pj.pop();N[l]++}
              if(N[26]){N[26]--;pre.push(l);pj.push(true);gauche(ch,k+f,rest-1);pre.pop();pj.pop();N[26]++}
              k+=f+CNT[ch];if(x&64)break;
            }
          };
          gauche(1,0,Math.min(lim,6));
        }
        prec=a;
      }
    }
  }
  return out;
}

// intérêt des lettres gardées en main
const GARDE=[1,-1,1,1,4,-2,-1,0,0,-2,-3,0,1,1,-1,0,-6,2,7,1,-2,-4,-5,2,-1,1,24];
function reliquat(ch,pose){
  const r=ch.slice();for(const x of pose)r.splice(r.indexOf(x.j?JOKER:x.l),1);
  return r;
}
function valeurGarde(r,sac){
  if(!sac)return r.length?-r.reduce((s,l)=>s+VAL[l],0)*1.5-4:12;
  let s=0,v=0;const vu={};
  for(const l of r){s+=GARDE[l];if(vu[l])s-=l===JOKER?0:3;vu[l]=1;if([0,4,8,14,20].includes(l))v++}
  const c=r.filter(l=>l!==JOKER).length-v;
  return s-Math.max(0,Math.abs(v-c)-1)*2;
}

// Profils de force t = 0 à 9, interpolés. palier : vocabulaire connu (la partie décimale = part du palier suivant) ;
// vue : chance de repérer un mot ; long : perte par lettre posée au-delà de 3 ; garde : poids de la gestion du chevalet
const PROFILS=[[0,.02,.5,0],[1,.04,.55,0],[2,.07,.6,0],[3,.12,.65,0],[3,.2,.72,.2],[4,.3,.78,.4],[5,.45,.84,.6],[6,.65,.9,.8],[7,.85,.95,1],[8,1,1,1]];
function profil(t){t=Math.max(0,Math.min(9,t));const i=Math.min(8,t|0),f=t-i,m=k=>PROFILS[i][k]*(1-f)+PROFILS[i+1][k]*f;return{palier:m(0),vue:m(1),long:m(2),garde:m(3)}}
// Elo mesuré tous les 0,5 de t : 9 180 parties simulées, ajustement logistique, bas de l'échelle fixé à 400.
const ELOS=[400, 497, 598, 787, 1001, 1215, 1441, 1563, 1654, 1872, 2013, 2126, 2234, 2360, 2447, 2566, 2650, 2695, 2734];
function parElo(e){let i=0;while(i<17&&ELOS[i+1]<e)i++;return profil((i+Math.max(0,Math.min(1,(e-ELOS[i])/(ELOS[i+1]-ELOS[i]))))/2)}
const BOTS=[
 {id:'pim',nom:'Pim',elo:400,moy:150,c:['#8fa6ff','#101a4a'],o:0,b:0,h:3,mot:'Découvre les règles, joue des mots courts.'},
 {id:'lulu',nom:'Lulu',elo:600,moy:180,c:['#ff9fb6','#5c1230'],o:1,b:1,h:1,mot:'Mots de tous les jours, sans calcul.'},
 {id:'gaston',nom:'Gaston',elo:800,moy:200,c:['#ff8a5c','#4a1a08'],o:3,b:2,h:4,mot:'Joueur du dimanche, content de son mot.'},
 {id:'nine',nom:'Nine',elo:1000,moy:230,c:['#7fe0c3','#0b4a3a'],o:0,b:1,h:0,mot:'Commence à viser les cases bonus.'},
 {id:'oscar',nom:'Oscar',elo:1200,moy:250,c:['#9fd0ff','#123a6b'],o:2,b:2,h:0,mot:'Rate peu de bonnes places.'},
 {id:'zelie',nom:'Zélie',elo:1400,moy:280,c:['#d9b3ff','#3f1a6b'],o:1,b:0,h:3,mot:'Bon vocabulaire, garde ses S.'},
 {id:'basile',nom:'Basile',elo:1600,moy:290,c:['#ffb35c','#4f2a00'],o:2,b:0,h:4,mot:'Vocabulaire large, voit les mots longs.'},
 {id:'irma',nom:'Irma',elo:1800,moy:310,c:['#ff7a86','#560b18'],o:3,b:0,h:1,mot:'Connaît les petits mots rares.'},
 {id:'victor',nom:'Victor',elo:2000,moy:330,c:['#6fd3e8','#083f4c'],o:3,b:2,h:0,mot:'Soigne son chevalet, joue long.'},
 {id:'colette',nom:'Colette',elo:2200,moy:360,c:['#c9e265','#38440a'],o:2,b:1,h:1,mot:'Place ses sept lettres dès qu’elle peut.'},
 {id:'hector',nom:'Hector',elo:2400,moy:390,c:['#b7bdd8','#1d2342'],o:3,b:2,h:4,mot:'Presque tout le dictionnaire en tête.'},
 {id:'ada',nom:'Ada',elo:2600,moy:430,c:['#ffffff','#2f3fa8'],o:0,b:1,h:2,mot:'Ne rate presque rien. Bonne chance.'}];
const DEPARTS=[['Je débute','Moins de 180 points par partie',500],['Je joue de temps en temps','Autour de 200 points',800],['Je joue souvent','Autour de 250 points',1200],['Joueur de club','Autour de 330 points',2000]];
const alea=s=>{let x=7;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619)>>>0;return(x%997)/997};
const connait=(bot,pal,mot)=>pal<=bot.palier||(pal<bot.palier+1&&alea(mot)<bot.palier%1);

function connaitCroises(b,m,bot){
  if(bot.palier>=8)return true;
  const e=evaluer(b,m.pose);return e.mots.every(w=>connait(bot,PAL[rang(code(w.mot))],w.mot));
}
function jouerBot(bot,b,ch,sac,h=Math.random){
  const C=coups(b,ch).filter(m=>connait(bot,m.pal,m.mot));
  for(const m of C)m.v=m.score+(bot.garde?bot.garde*valeurGarde(reliquat(ch,m.pose),sac):0);
  C.sort((x,y)=>y.v-x.v);
  const vu=new Map();
  for(const m of C){
    let s=vu.get(m.mot);if(s===undefined){s=h()<bot.vue*Math.pow(bot.long,Math.max(0,m.n-3));vu.set(m.mot,s)}
    if(s&&connaitCroises(b,m,bot))return{type:'mot',coup:m};
  }
  const K=C.filter(m=>m.n<=4);for(let i=0;i<30&&K.length;i++){const m=K[h()*K.length|0];if(connaitCroises(b,m,bot))return{type:'mot',coup:m}}
  if(sac>=7){const g=ch.filter(l=>l===JOKER||l===18||l===4);const jet=ch.slice();for(const l of g.slice(0,3))jet.splice(jet.indexOf(l),1);if(jet.length)return{type:'echange',lettres:jet}}
  return{type:'passe'};
}
function meilleur(b,ch,sac){let r=null,mv=-1e9;for(const m of coups(b,ch)){if(m.pal===15)continue;const v=m.score+.8*valeurGarde(reliquat(ch,m.pose),sac);if(v>mv){mv=v;r=m}}return r}

// partie à deux : j=0 ou 1
function partie(h,bonus=CLASSIQUE){const sac=sacNeuf(h);activer(bonus);return{bonus,b:new Array(225).fill(null),sac,ch:[sac.splice(0,7),sac.splice(0,7)],pts:[0,0],tour:0,nuls:0,hist:[],fin:null}}
function jouer(p,act,h=Math.random){
  activer(p.bonus||ANCIEN);
  const j=p.tour,ch=p.ch[j],main=ch.slice(),reste=p.sac.length;let ligne;
  if(act.type==='mot'){
    const e=evaluer(p.b,act.pose);if(!e.ok)return e;
    for(const x of act.pose){ch.splice(ch.indexOf(x.j?JOKER:x.l),1);p.b[x.p]={l:x.l,j:x.j}}
    p.pts[j]+=e.score;p.nuls=0;ligne={j,mot:e.mots[0].mot,pts:e.score,cases:act.pose.map(x=>x.p),prime:e.prime};
    ch.push(...p.sac.splice(0,7-ch.length));
  }else if(act.type==='echange'){
    if(p.sac.length<7)return{ok:false,err:'Il faut au moins 7 lettres dans le sac'};
    for(const l of act.lettres)ch.splice(ch.indexOf(l),1);
    ch.push(...p.sac.splice(0,act.lettres.length));p.sac.push(...act.lettres);melanger(p.sac,h);p.nuls++;
    ligne={j,ech:act.lettres.length,pts:0,cases:[]};
  }else{p.nuls++;ligne={j,passe:true,pts:0,cases:[]}}
  ligne.main=main;ligne.sac=reste;if(act.type==='mot')ligne.pose=act.pose;if(act.type==='echange')ligne.rendu=act.lettres;
  p.hist.push(ligne);
  const som=k=>p.ch[k].reduce((s,l)=>s+VAL[l],0);
  if(!ch.length&&!p.sac.length){const r=som(1-j);p.pts[j]+=r;p.pts[1-j]-=r;p.fin='vide'}
  else if(p.nuls>=6||(p.nuls>=4&&p.hist.slice(-4).every(x=>x.passe))){p.pts[0]-=som(0);p.pts[1]-=som(1);p.fin='bloque'}
  p.tour=1-j;return{ok:true,ligne};
}
// Analyse d'un coup déjà joué. Référence : le meilleur coup en mots courants (palier 3 : 25 000 formes les plus fréquentes).
// Valeur d'un coup = points marqués + 0,8 × intérêt des lettres gardées. L'écart avec la référence donne le verdict.
const COURANT={palier:3};
const VERDICTS=[[4,'parfait'],[13,'bon'],[26,'moyen'],[1e9,'raté']];
function analyser(b,ligne){
  const g=r=>.8*valeurGarde(r,ligne.sac),C=coups(b,ligne.main).filter(m=>m.pal!==15);
  for(const m of C)m.v=m.score+g(reliquat(ligne.main,m.pose));
  C.sort((x,y)=>y.v-x.v);
  const ref=C.find(m=>m.pal<=3&&connaitCroises(b,m,COURANT))||null,top=C[0]||null;
  let moi;
  if(ligne.mot)moi=ligne.pts+g(reliquat(ligne.main,ligne.pose));
  else if(ligne.rendu){const r=ligne.main.slice();for(const l of ligne.rendu)r.splice(r.indexOf(l),1);moi=g(r)}
  else moi=g(ligne.main);
  const ecart=ref?Math.max(0,ref.v-moi):0,net=m=>m&&{pose:m.pose,mot:m.mot,score:m.score};
  const v=VERDICTS.find(x=>ecart<=x[0])[1];
  return{verdict:ligne.passe&&ref&&(v==='parfait'||v==='bon')?'moyen':v,ecart,precision:100*Math.exp(-ecart/30),ref:net(ref),top:top&&ref&&top.v>ref.v+3?net(top):ref?null:net(top)};
}
// plateau tel qu'il était avant le n-ième coup
function avant(p,n){const b=new Array(225).fill(null);for(const h of p.hist.slice(0,n))for(const x of h.pose||[])b[x.p]={l:x.l,j:x.j};return b}
const attendu=(a,b)=>1/(1+Math.pow(10,(b-a)/400));
const facteurK=n=>n<10?60:n<30?32:20;
const API={T,JOKER,VAL,SAC,CLASSIQUE,ANCIEN,surprise,activer,analyser,avant,BOTS,DEPARTS,profil,parElo,PRIME,charger,rang,existe,evaluer,coups,meilleur,jouerBot,partie,jouer,melanger,attendu,facteurK,code,texte};
if(typeof module!=='undefined')module.exports=API;else g.Moteur=API;
})(this);
