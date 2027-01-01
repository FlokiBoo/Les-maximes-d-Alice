/* Yam : règles et bots, sans affichage. Fonctionne aussi dans Node pour les simulations. */
const Yam=(()=>{
const CASES=[
 ...['As','Deux','Trois','Quatre','Cinq','Six'].map((nom,i)=>({nom,aide:i?`Additionne les ${nom.toLowerCase()}.`:'Un point par as.'})),
 {nom:'Brelan',aide:'Trois dés identiques : total des cinq dés.'},
 {nom:'Carré',aide:'Quatre dés identiques : total des cinq dés.'},
 {nom:'Full',aide:'Trois dés identiques et deux autres identiques : 25 points.'},
 {nom:'Petite suite',aide:'Quatre dés qui se suivent : 30 points.'},
 {nom:'Grande suite',aide:'Cinq dés qui se suivent : 40 points.'},
 {nom:'Yam',aide:'Cinq dés identiques : 50 points.'},
 {nom:'Chance',aide:'Total des cinq dés, sans condition.'}];
const SEUIL=63,BONUS=35;
function points(c,des){
  const n=[0,0,0,0,0,0];let s=0;for(const d of des){n[d-1]++;s+=d}
  if(c<6)return n[c]*(c+1);
  const m=Math.max(...n),suite=l=>{let r=0;for(const x of n){r=x?r+1:0;if(r>=l)return true}return false};
  return [m>=3?s:0,m>=4?s:0,m===5||(m===3&&n.includes(2))?25:0,suite(4)?30:0,suite(5)?40:0,m===5?50:0,s][c-6];
}
const haut=f=>f.slice(0,6).reduce((a,b)=>a+(b||0),0);
const bonus=f=>haut(f)>=SEUIL?BONUS:0;
const total=f=>f.reduce((a,b)=>a+(b||0),0)+bonus(f);
const finie=f=>f.every(x=>x!==null);
function de(){ // tirage équitable : les valeurs qui favoriseraient certains dés sont rejetées
  const t=new Uint8Array(1);do crypto.getRandomValues(t);while(t[0]>=252);return t[0]%6+1}

// ---------- bots
// Tous les groupes de 0 à 5 dés, triés. Garder un groupe vaut la moyenne des groupes obtenus en y ajoutant un dé.
const GR=[[[]]];for(let k=1;k<6;k++)GR.push(GR[k-1].flatMap(g=>[1,2,3,4,5,6].filter(d=>!g.length||d>=g.at(-1)).map(d=>[...g,d])));
const cle=g=>g.reduce((a,d)=>a+10**(d-1),0);
const PTS=new Map(GR[5].map(g=>[cle(g),CASES.map((_,c)=>points(c,g))]));
// ce que rapporte en moyenne chaque case : la remplir pour moins que ça est une perte
const MOY=[2.1,5.3,8.6,12.2,15.7,19.2,21.7,13.1,22.6,29.5,32.7,16.9,22];
// flou : erreur de jugement du bot sur chaque case, en points, retirée à chaque tour
// moy : moyenne mesurée sur 1500 parties simulées par bot
const BOTS=[
 {id:'gaston',nom:'Gaston',moy:190,mot:'Joue à l’instinct',poids:0,prime:false,flou:9},
 {id:'odette',nom:'Odette',moy:215,mot:'Prudente, oublie parfois le bonus',poids:.7,prime:false,flou:4},
 {id:'blaise',nom:'Blaise',moy:235,mot:'Calcule toutes les probabilités',poids:1,prime:true,flou:0}];
function chanceBonus(f,c,pts){
  let s=haut(f)+(c<6?pts:0),v=0;for(let i=0;i<6;i++)if(f[i]===null&&i!==c){s+=MOY[i];v+=(i+1)**2}
  return v?1/(1+Math.exp(-1.7*(s-SEUIL+.5)/Math.sqrt(v*.9))):+(s>=SEUIL)}
function avis(bot){const g=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());return CASES.map(()=>g()*bot.flou)}
function juge(bot,f,flou){const memo={};return k=>{let b=-1e9,bc=-1;PTS.get(k).forEach((p,c)=>{if(f[c]!==null)return;
  const v=p-bot.poids*MOY[c]+flou[c]+(bot.prime?BONUS*(memo[c+'/'+p]??=chanceBonus(f,c,p)):0);if(v>b){b=v;bc=c}});return[b,bc]}}
// Décision : {garde:[5 booléens]} pour relancer, ou {case:c} pour inscrire
function decider(bot,f,des,reste,flou=avis(bot)){
  const j=juge(bot,f,flou),kd=cle(des);if(!reste)return{case:j(kd)[1]};
  let fin=new Map(GR[5].map(g=>{const k=cle(g);return[k,j(k)[0]]})),E;
  for(let r=0;r<reste;r++){
    E=new Map(fin);
    for(let k=4;k>=0;k--)for(const g of GR[k]){const q=cle(g);let s=0;for(let d=0;d<6;d++)s+=E.get(q+10**d);E.set(q,s/6)}
    if(r<reste-1)fin=new Map(GR[5].map(g=>[cle(g),meilleur(g,E)[0]]));
  }
  const[,m]=meilleur(des,E);return m===31?{case:j(kd)[1]}:{garde:des.map((_,i)=>!!(m>>i&1))};
}
function meilleur(des,E){let b=-1e9,bm=31;for(let m=31;m>=0;m--){let k=0;for(let i=0;i<5;i++)if(m>>i&1)k+=10**(des[i]-1);const v=E.get(k);if(v>b+1e-9){b=v;bm=m}}return[b,bm]}
return{CASES,SEUIL,BONUS,BOTS,points,haut,bonus,total,finie,de,decider,avis};
})();
if(typeof module!=='undefined')module.exports=Yam;
