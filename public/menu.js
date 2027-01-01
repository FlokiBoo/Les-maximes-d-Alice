/* Menu commun à toutes les pages de L'Atelier de Maxime : bouton en haut à droite, panneau qui s'ouvre à droite.
   Dans le jeu, le bouton vit dans le menu du jeu : il ne gêne donc jamais une partie en cours. */
(()=>{
const base=new URL('.',document.currentScript.src).href;
const PAGES=[
 {id:'atelier',url:'',nom:"L'Atelier de Maxime",txt:'Toutes les pages au même endroit',c:'#1a1a1a',s:'A'},
 {id:'maximes',url:'maximes',nom:'Les maximes de Maxime',txt:'Des questions pour se découvrir',c:'#7B61FF',s:'?'},
 {id:'jeu',url:'jeu/index.html',nom:'Orbes et Gardiens',txt:'Le jeu de défense contre les Yokai',c:'#2f8a3a',s:'●'},
 {id:'pattes-et-legendes',url:'pattes-et-legendes/index.html',nom:'Pattes & Légendes',txt:'Quatre héros contre les monstres des légendes',c:'#e2662a',s:'P'},
 {id:'motelo',url:'motelo/index.html',nom:'Motelo',txt:'Le jeu de lettres contre des bots de ton niveau',c:'#2f55e8',s:'M'},
 {id:'carrement',url:'carrement/index.html',nom:'Carrément',txt:'Le jeu de cartes à quatre défis, en équipes',c:'#12352f',s:'C'},
 {id:'yam',url:'yam/index.html',nom:'Yam',txt:'Le jeu de dés classique, seul ou à plusieurs',c:'#8a1c46',s:'Y'},
 {id:'retro-2026',url:'retro-2026/index.html',nom:'Rétro 2026',txt:'Le bilan de l’année, Max et Kiki',c:'#c8482a',s:'26'}];
const rel=location.href.startsWith(base)?location.href.slice(base.length):'';
const ici=(PAGES.find((p,i)=>i&&rel.startsWith(p.id))||PAGES[0]).id;
function pose(){
  const css=document.createElement('style');
  css.textContent=`
  #ms-btn{all:unset;box-sizing:border-box;position:absolute;top:10px;right:12px;z-index:20;display:flex;align-items:center;gap:8px;height:44px;padding:0 16px;border-radius:22px;background:#1a1a1a;color:#fff;font:600 16px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 0 0 1px #ffffff40}
  #ms-btn i{width:16px;height:12px;border:solid #fff;border-width:2px 0;position:relative}#ms-btn i::after{content:"";position:absolute;left:0;right:0;top:3px;height:2px;background:#fff}
  #ms-btn:focus-visible,#ms a:focus-visible,#ms button:focus-visible{outline:3px solid #ffcf3f;outline-offset:2px}
  @media(max-width:760px){#menu:has(#ms-btn){padding-top:66px}}
  #ms{border:0;padding:0;margin:0 0 0 auto;width:min(340px,88vw);height:100dvh;max-height:none;max-width:none;background:#fff;color:#1a1a1a;font:16px/1.35 system-ui,sans-serif;overflow:auto}
  #ms[open]{animation:ms .2s ease-out}#ms::backdrop{background:#000a}
  @keyframes ms{from{transform:translateX(100%)}}@media(prefers-reduced-motion:reduce){#ms[open]{animation:none}}
  #ms .h{display:flex;justify-content:space-between;align-items:center;padding:10px 12px 10px 20px;font-weight:700;font-size:18px}
  #ms button{all:unset;box-sizing:border-box;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;font-size:24px;cursor:pointer}
  #ms a{display:flex;gap:14px;align-items:center;padding:12px 20px;min-height:64px;box-sizing:border-box;color:inherit;text-decoration:none}
  #ms a:hover{background:#f1f1ef}#ms a[aria-current]{background:#eceae4}
  #ms a>span{flex:none;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;color:#fff;font-weight:700;font-size:18px}
  #ms b{display:block;font-size:17px}#ms small{display:block;font-size:14px;color:#5c5c58}`;
  document.head.append(css);
  const b=document.createElement('button');b.id='ms-btn';b.type='button';b.innerHTML='<i></i>Menu';b.setAttribute('aria-haspopup','dialog');
  if(ici==='jeu'||ici==='pattes-et-legendes'||ici==='motelo'||ici==='carrement'||ici==='yam'||ici==='retro-2026')b.lastChild.data='Autres pages';
  const d=document.createElement('dialog');d.id='ms';d.setAttribute('aria-label','Autres pages');
  d.innerHTML='<div class="h">Aller à<button type="button" aria-label="Fermer">×</button></div><nav>'+PAGES.map(p=>`<a href="${base+p.url}"${p.id===ici?' aria-current="page"':''}><span style="background:${p.c}">${p.s}</span><div><b>${p.nom}</b><small>${p.id===ici?'Tu es ici':p.txt}</small></div></a>`).join('')+'</nav>';
  (ici==='jeu'&&document.getElementById('menu')||ici==='pattes-et-legendes'&&document.getElementById('ecran')||(ici==='motelo'||ici==='carrement'||ici==='yam'||ici==='retro-2026')&&document.getElementById('accueil')||document.body).append(b);document.body.append(d);
  b.onclick=()=>d.showModal();
  d.onclick=e=>{const a=e.target.closest('a');if(e.target===d||e.target.closest('button')||(a&&a.hasAttribute('aria-current'))){e.preventDefault();d.close()}};
  d.addEventListener('keydown',e=>e.stopPropagation()); // les raccourcis du jeu ne réagissent pas derrière le panneau
}
document.readyState==='loading'?addEventListener('DOMContentLoaded',pose):pose();
})();
