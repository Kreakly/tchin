// Installation, hors ligne et écran toujours allumé
{
const $=i=>document.getElementById(i), ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const installee=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const sw=navigator.serviceWorker, dejaLa=sw?.controller;
sw?.register('sw.js').catch(()=>{});
// nouvelle version : on recharge tout de suite, sauf en pleine partie
sw?.addEventListener('controllerchange',()=>{if(dejaLa&&!document.querySelector('.game'))location.reload()});
let vu;try{vu=sessionStorage.getItem('inst')}catch{}
if(!installee&&!vu){
  const pas=ios?['Ouvrez cette page dans Safari.','Touchez le bouton Partager (carré avec une flèche).','Choisissez « Sur l’écran d’accueil », puis « Ajouter ».']
    :['Touchez le menu ⋮ du navigateur.','Choisissez « Ajouter à l’écran d’accueil » ou « Installer ».'];
  $('etapes').innerHTML=pas.map(x=>`<li>${x}</li>`).join('');$('inst').hidden=false;
}
let demande;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();demande=e;$('instok').hidden=false;$('etapes').hidden=true});
$('instok').onclick=async()=>{const d=demande;if(!d)return;demande=null;$('instok').hidden=true;$('etapes').hidden=false;d.prompt();if((await d.userChoice).outcome==='accepted')$('inst').hidden=true};
$('instnon').onclick=()=>{$('inst').hidden=true;try{sessionStorage.setItem('inst','1')}catch{}};
const veille=()=>{if(document.visibilityState==='visible')navigator.wakeLock?.request('screen').catch(()=>{})};
document.addEventListener('visibilitychange',veille);document.addEventListener('click',veille,{once:true});
}
