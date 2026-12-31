{
const KEY='tchin-v1', app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const LIQ=['#ffb01f','#e8325a','#ff7a2f','#8fd14f','#38a6e8','#f58ac0','#b04a2f','#f7e04a'];
let S={v:1,view:'home',players:[],uid:1,packs:Object.fromEntries(MODES.famille.packs.map(k=>[k,1])),len:30,force:1,son:true,kind:'alcool',draft:'',mdraft:'',mine:[],mode:'famille',tab:'partie',adv:false,solo:null,theme:null,arc:null,rec:{},un:null,epice:false,max:30,equipes:false,sc:[0,0],tour:0,vu:false,seen:[],card:null,n:0,phase:'play',sel:[],res:null,rules:[],undo:null,sheet:null,ruleId:null};
let timers=[], left=0, live='';   // live : minuteur en cours, jamais sauvegardé
const stop=()=>{timers.forEach(t=>{clearTimeout(t);clearInterval(t)});timers=[];live=''};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

/* Son */
let ac;
const beep=(f=660,d=.12,type='triangle',v=.16)=>{ if(!S.son)return; try{ac??=new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{} };
const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};

/* Personnages : le verre dit ce que boit le joueur */
let gid=0;
function glass(kind,col,look=0,mood='smile'){
  const id='g'+(++gid), ink='#2a0a1c';
  const face=(x,y)=>`<g fill="${ink}"><ellipse cx="${x-13}" cy="${y}" rx="4.5" ry="6"/><ellipse cx="${x+13}" cy="${y}" rx="4.5" ry="6"/><circle cx="${x-11.5}" cy="${y-2}" r="1.6" fill="#fff"/><circle cx="${x+14.5}" cy="${y-2}" r="1.6" fill="#fff"/></g>${mood==='oh'?`<ellipse cx="${x}" cy="${y+15}" rx="5" ry="6.5" fill="${ink}"/>`:`<path d="M${x-9} ${y+10}q9 13 18 0z" fill="${ink}"/><path d="M${x-4} ${y+15}q4 3 8 0" stroke="#ff7d92" stroke-width="3" fill="none"/>`}<g fill="#ff5c7a" opacity=".55"><ellipse cx="${x-23}" cy="${y+9}" rx="5" ry="3.5"/><ellipse cx="${x+23}" cy="${y+9}" rx="5" ry="3.5"/></g>`;
  const legs=(x,y)=>`<path d="M${x-13} ${y}v10h-9M${x+13} ${y}v10h9" fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const rgb=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)), ton=(k,b)=>`rgb(${rgb.map(x=>Math.round(x*k+b)).join()})`;
  const wrap=s=>`<svg viewBox="0 0 120 150" aria-hidden="true"><defs><linearGradient id="l${id}" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="${ton(.72,71)}"/><stop offset=".45" stop-color="${col}"/><stop offset="1" stop-color="${ton(.7,0)}"/></linearGradient></defs><ellipse cx="60" cy="145" rx="38" ry="4.5" fill="#000" opacity=".28"/>${s.replaceAll(`fill="${col}"`,`fill="url(#l${id})"`)}</svg>`;
  if(kind==='soft') return wrap(`${legs(58,134)}<path d="M68 60L82 8h14" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><clipPath id="${id}"><path d="M22 32h74l-9 98q-1 8-9 8H40q-8 0-9-8z"/></clipPath><g clip-path="url(#${id})"><path d="M0 0h120v150H0z" fill="#fff" opacity=".65"/><path d="M0 54q30-8 60 0t60 0v96H0z" fill="${col}"/><rect x="34" y="50" width="17" height="17" rx="4" fill="#fff" opacity=".65" transform="rotate(14 42 58)"/><rect x="62" y="56" width="16" height="16" rx="4" fill="#fff" opacity=".55" transform="rotate(-12 70 64)"/><path d="M84 0h36v150H74z" fill="${ink}" opacity=".14"/></g><circle cx="24" cy="34" r="17" fill="#ffe14a"/><circle cx="24" cy="34" r="12.5" fill="#fff6b8"/><path d="M24 22v24M12 34h24M16 26l16 16M32 26L16 42" stroke="#ffd21f" stroke-width="2.5"/>${face(58,94)}`);
  const v=look%3;
  if(v===0) return wrap(`${legs(54,134)}<path d="M86 58h10q14 0 14 14v24q0 14-14 14H86" fill="none" stroke="#fff" stroke-width="10"/><path d="M18 36h72v94q0 8-8 8H26q-8 0-8-8z" fill="${col}"/><path d="M76 40h14v90q0 8-8 8h-6z" fill="${ink}" opacity=".15"/><path d="M26 58v58" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/><path d="M14 44q-6-16 10-20 6-14 22-8 12-10 24 1 18-3 20 13 8 10-3 18-3 14-12 4-8 10-18 2-10 9-19 0-12 6-24-10z" fill="#fff"/>${face(54,86)}`);
  if(v===1) return wrap(`<path d="M60 96v40" stroke="#fff" stroke-width="8"/><path d="M32 142q28-14 56 0z" fill="#fff"/><clipPath id="${id}"><path d="M28 14h64q14 88-32 88T28 14z"/></clipPath><g clip-path="url(#${id})"><path d="M0 0h120v150H0z" fill="#fff" opacity=".6"/><path d="M0 40q30-7 60 0t60 0v80H0z" fill="${col}"/><path d="M82 0h40v120H62q24-20 20-120z" fill="${ink}" opacity=".15"/></g>${face(60,60)}`);
  return wrap(`<path d="M60 84v52" stroke="#fff" stroke-width="8"/><path d="M32 142q28-14 56 0z" fill="#fff"/><clipPath id="${id}"><path d="M8 24h104q-4 66-52 66T8 24z"/></clipPath><g clip-path="url(#${id})"><path d="M0 0h120v150H0z" fill="#fff" opacity=".6"/><path d="M0 36q30-6 60 0t60 0v80H0z" fill="${col}"/><path d="M90 0h40v120H60q34-24 30-120z" fill="${ink}" opacity=".15"/></g><path d="M84 34L104 4" stroke="#fff" stroke-width="4"/><circle cx="94" cy="19" r="8" fill="#d81e46"/><circle cx="91" cy="16" r="2.2" fill="#fff"/>${face(58,54)}`);
}
const P=id=>S.players.find(p=>p.id===id);
const face=(p,m)=>glass(p.kind,LIQ[p.id%LIQ.length],p.id,m);
const EQ=['Les Rouges','Les Bleus'];
const team=e=>S.players.filter(p=>p.eq===e);
// complète les joueurs sans équipe en gardant les équipes équilibrées
const ranger=()=>S.players.forEach(p=>{if(p.eq!==0&&p.eq!==1)p.eq=team(0).length<=team(1).length?0:1});
const melanger=()=>{const l=shuf(S.players),d=rnd(2);l.forEach((p,i)=>p.eq=(i+d)%2)};
const adv=a=>{const l=S.players.filter(p=>p.id!==a&&(!S.equipes||p.eq!==P(a)?.eq));return l.length?l:S.players.filter(p=>p.id!==a)};
const can=k=>!(k==='imposteur'&&S.equipes)&&!((k==='imposteur'||k==='vote')&&S.players.length<3);
const packsOn=()=>Object.keys(PACKS).filter(k=>S.packs[k]&&can(k)).concat(S.mine.length?['perso']:[]);
const info=t=>S.card?.th&&t!=='eau'?S.card.th==='chill'?{...THEMES.chill,c:CHILL[t].c,nom:POPTYPES[t]}:{...THEMES[S.card.th],nom:THEMES[S.card.th].nom+', '+POPTYPES[t].toLowerCase()}:t==='perso'?{nom:'Votre carte',c:'#74452a',t:'#fff'}:t==='eau'?{nom:"Tournée d'eau",c:'#12627a',t:'#fff'}:PACKS[t];
const gorg=n=>n+(n>1?' gorgées':' gorgée');

/* Tirage */
function draw(){
  stop(); S.phase='play'; S.sel=[]; S.res=null; S.undo=null;
  S.rules=S.rules.filter(r=>r.end>S.n);
  if(S.n>=S.max)return finish();
  S.n++;
  if(S.n%10===0&&S.players.some(p=>p.kind==='alcool')){S.card={type:'eau'};return}
  const th=S.theme&&(S.theme==='mix'?pick(['films','musique','jeux']):S.theme), src=th==='chill'&&S.epice?{...POP.chill,...CHAUD}:th?POP[th]:CARTES;
  let types=S.un&&th?[S.un]:th?Object.keys(src).filter(can):S.solo&&can(S.solo)?[S.solo]:packsOn();
  if(!types.length)types=['qui'];
  if(S.rules.length>=2&&types.length>1)types=types.filter(t=>t!=='regle');
  if(types.length>1)types=types.filter(t=>t!==S.card?.type);
  const type=th==='jeux'&&(S.arc||Math.random()<.65)?'arcade':th==='hot'&&Math.random()<.45?'quest':pick(types), pre=(th?th+'/':'')+(th==='chill'&&S.epice?'x/':'')+type+':', pool=(type==='perso'?S.mine:src[type]).map((c,i)=>[c,pre+(type==='perso'?c:i)]).filter(x=>!(type==='arcade'&&S.arc)||x[0]===S.arc).filter(x=>type!=='quest'||x[0][1]===Math.min(3,1+Math.floor(3*(S.n-1)/S.max)));
  let free=pool.filter(x=>!S.seen.includes(x[1]));
  if(!free.length){S.seen=S.seen.filter(k=>!k.startsWith(pre));free=pool}
  const [c,k]=pick(free); S.seen.push(k);
  const mine=S.equipes&&team(S.tour).length?team(S.tour):S.players;
  const low=Math.min(...mine.map(p=>p.turns)), a=pick(mine.filter(p=>p.turns===low));
  // en équipes : on affronte un adversaire, mais on devine avec un partenaire
  const amis=S.players.filter(p=>p!==a&&p.eq===a.eq), b=pick(S.equipes?(type==='devine'&&amis.length?amis:adv(a.id)):S.players.filter(p=>p!==a));
  const card={type,th,a:a.id,b:b.id,pen:1+rnd(S.force),trio:shuf(S.players).slice(0,3).map(p=>p.id)};
  const raw=Array.isArray(c)?c[0]:c;
  if(['defi','quiz','duel','pile','cartes','devine','rebus','secret','arcade','quest','av','mytho','tete','roi'].includes(type)||String(raw).includes('{a}')){a.turns++;S.tour=1-a.eq||0}
  if(type==='duel'||type==='devine'||type==='arcade')b.turns++;
  if(type==='quiz'){card.txt=c[0];card.good=c[1][0];card.ch=shuf(c[1])}
  else if(type==='plutot')card.ch=c;
  else if(type==='imposteur'){const w=shuf(c);card.mot=w[0];card.faux=w[1];card.ordre=shuf(S.players).map(p=>p.id);card.imp=pick(card.ordre);card.i=0;card.debut=pick(card.ordre)}
  else if(type==='devine'){card.theme=c[0];card.mots=shuf(c[1]);card.w=card.k=0}
  else if(type==='arcade'){card.g=c;card.s=[]}
  else if(type==='av'){const l=S.epice?ACTIONS_CHAUD:ACTIONS,q=pre+'act:';let r=l.map((x,i)=>i).filter(i=>!S.seen.includes(q+i));if(!r.length){S.seen=S.seen.filter(k=>!k.startsWith(q));r=l.map((x,i)=>i)}const i=pick(r);card.verite=c;card.action=l[i]}
  else if(type==='vote'){card.txt=c;card.ordre=shuf(S.players).map(p=>p.id);card.i=0;card.votes={}}
  else if(type==='mytho'){card.txt=c;card.vrai=Math.random()<.5}
  else if(type==='tete')card.ch=c;
  else if(type==='pmu'){card.ordre=S.players.map(p=>p.id);card.paris={};card.ordre.forEach(i=>card.paris[i]=rnd(4));card.pos=[0,0,0,0]}
  else if(type==='roi'){card.val=c;card.coul=rnd(4);const r=ROI[c];if(!['tous','donne','perd','qui'].includes(r[2]))S.rules=[...S.rules.slice(-1),{id:S.n,txt:fill(r[1],card),court:fill(r[2],card),end:S.n+8,pen:card.pen}]}
  else if(type==='quest'){card.txt=c[0];card.niv=c[1]}
  else if(type==='rebus'){card.txt=c[0];card.good=c[1]}
  else if(type==='secret'){card.txt=c;card.sec=45}
  else if(type==='roue'){card.ordre=S.players.map(p=>p.id);card.elu=pick(card.ordre);card.txt=c[0];card.eff=c[1]}
  else if(type==='pile')card.but=c;
  else if(type==='cartes'){card.txt=c;card.v=[2+rnd(12)];while(card.v.length<4){const x=1+rnd(13);if(x!==card.v.at(-1))card.v.push(x)}card.suite=[0,0,0,0].map(()=>rnd(4));card.s=0}
  else if(type==='defi'){card.txt=c[0];card.sec=c[1]}
  else if(type==='regle'){card.txt=c[0];card.court=c[1];S.rules.push({id:S.n,txt:fill(c[0],card),court:fill(c[1],card),end:S.n+8,pen:card.pen})}
  else if(Array.isArray(c)){card.txt=c[0];card.hint=c[1]}
  else card.txt=c;
  S.card=card;
}
const fill=(s,c)=>String(s).replaceAll('{a}',P(c.a)?.name??'Quelqu’un').replaceAll('{b}',P(c.b)?.name??'quelqu’un').replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
function confettis(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  for(let i=0;i<44;i++){const e=document.createElement('i');e.className='conf';e.style.left=rnd(100)+'%';e.style.background=pick(['#f1cf97','#fff3ec','#e2385c','#d9a65c']);document.body.append(e);
    e.animate([{transform:'none'},{transform:`translate(${rnd(160)-80}px,${innerHeight+40}px) rotate(${rnd(1440)}deg)`}],{duration:1800+rnd(1800),delay:rnd(700),easing:'cubic-bezier(.3,.2,.6,1)',fill:'both'}).onfinish=()=>e.remove()}
}
function finish(){
  if(S.view==='game')confettis();
  stop();S.sheet=null;S.view='end';
  if(!S.solo&&S.n>=10&&!S.fini){const d=S.sc[0]-S.sc[1];(S.equipes?(d?team(d>0?0:1):[]):[rank()[0]]).forEach(w=>w.wins=(w.wins||0)+1)}
  S.fini=true;
}
const rank=()=>[...S.players].sort((a,b)=>a.pts-b.pts||b.given-a.given);
/* Pénalités : gorgées pour les adultes, avec ou sans alcool */
function apply(ids,n,giver){
  S.undo=JSON.stringify({sc:S.sc,players:S.players,phase:S.phase,sel:S.sel});
  if(giver&&P(giver))P(giver).given+=n*ids.length;
  S.res=ids.map(P).filter(Boolean).map(p=>{
    const alc0=p.alc; p.pts+=n; if(S.equipes)S.sc[1-p.eq]++; let txt,eau=false;
    if(p.kind==='soft')txt=gorg(n)+' sans alcool';
    else{const b=p.alc;p.alc+=n;txt=gorg(n);eau=Math.floor(p.alc/12)>Math.floor(b/12)}
    return{id:p.id,txt,eau,n,alc0}});
  S.phase='res'; beep(520);buzz(40);
}

/* Écrans */
const KINDS={alcool:'Alcool',soft:'Sans alcool'};
const seg=(act,cur,opts)=>`<div class="seg" role="group">${opts.map(([v,l])=>`<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`;
const ligne=p=>`<li>${face(p)}<b>${esc(p.name)}${p.wins?`<small>${p.wins} victoire${p.wins>1?'s':''}</small>`:''}</b>${S.equipes?`<button class="x" data-act="camp" data-v="${p.id}" aria-label="Changer ${esc(p.name)} d’équipe">${ico('camp')}</button>`:''}<select id="k${p.id}" data-kind="${p.id}" aria-label="Boisson de ${esc(p.name)}">${Object.entries(KINDS).map(([k,l])=>`<option value="${k}"${k===p.kind?' selected':''}>${l}</option>`).join('')}</select><button class="x" data-act="del" data-v="${p.id}" aria-label="Retirer ${esc(p.name)}"${S.view==='game'&&S.players.length<3?' disabled':''}>${ico('x')}</button></li>`;
const editor=()=>`${seg('kind',S.kind,Object.entries(KINDS))}
<form class="add" data-form="add"><input id="nom" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Prénom" aria-label="Prénom du joueur" value="${esc(S.draft)}"><button>Ajouter</button></form>
${S.view==='home'&&S.players.length>1?`<div class="eqs">${seg('equipes',S.equipes,[[false,'Chacun pour soi'],[true,'En équipes']])}</div>`:''}
${S.equipes?EQ.map((n,e)=>`<h3 class="eq e${e}">${n}</h3><ul class="pl">${team(e).map(ligne).join('')||'<li>Personne ici pour l’instant</li>'}</ul>`).join('')+(S.view==='home'?'<button class="more" data-act="melanger">Mélanger les équipes</button><p class="note">Une seule règle : quand quelqu’un perd, l’équipe adverse marque 1 point.</p>':''):`<ul class="pl">${S.players.map(ligne).join('')}</ul>`}`;
const badge=k=>`<i class="bd" style="--c:${PACKS[k].c};--t:${PACKS[k].t}">${ico(k)}</i>`;
const home=()=>{const n=S.players.length,vide=S.equipes&&!(team(0).length&&team(1).length),ok=n>1&&!vide&&packsOn().length,mini=S.tab==='mini',pop=S.tab==='pop',chill=S.tab==='chill';return`
<header class="hero"><div class="w"><h1>Tchin !</h1><div class="trio">${glass('alcool','#ffb01f',0)}${glass('alcool','#e8325a',1)}${glass('soft','#ff7a2f')}</div></div></header>
<main class="w home">
${S.vu?'':`<section class="how"><h2>Comment on joue</h2><ol><li>Ajoutez les joueurs et ce qu’ils boivent.</li><li>Lisez la carte à voix haute et jouez.</li><li>Le perdant boit le nombre de gorgées indiqué.</li></ol></section>`}
<section><h2>Qui joue ?</h2>${editor()}<p class="note">${n<2?'Ajoutez au moins deux joueurs.':'Celui qui conduit joue en « Sans alcool ».'}</p></section>
<section><h2>On joue à quoi ?</h2>${seg('tab',S.tab,[['partie','Partie'],['chill','Chill'],['mini','Mini-jeux'],['pop','Culture pop']])}
${chill?`<div class="eqs">${seg('epice',S.epice,[[false,'Tranquille'],[true,'Spicy 18+']])}</div><div class="list"><button data-act="start" data-v="chill:mix"${n<2||vide?' disabled':''}><i class="bd" style="--c:var(--or2);--t:var(--noir)">${ico('chill')}</i><span><strong>La soirée complète</strong>Tous les jeux ci-dessous, mélangés</span></button>${Object.entries(CHILL).map(([id,m])=>{const no=n<2||vide||!can(id);return`<button data-act="start" data-v="chill:${id}"${no?' disabled':''}><i class="bd" style="--c:${m.c};--t:#fff">${ico(id)}</i><span><strong>${POPTYPES[id]}</strong>${id==='vote'&&n<3?'À partir de 3 joueurs':m.d}</span></button>`}).join('')}</div>`:pop?`<div class="list">${[...Object.entries(THEMES).filter(([id])=>['films','musique','jeux'].includes(id)),['mix',{nom:'Grand mélange',desc:'Les trois thèmes à la fois',c:'#7a5312',t:'#fff'}]].map(([id,m])=>`<button data-act="start" data-v="pop:${id}"${n<2||vide?' disabled':''}><i class="bd" style="--c:${m.c};--t:${m.t}">${ico(id)}</i><span><strong>${m.nom}</strong>${m.desc}</span></button>`).join('')}</div><p class="note">20 cartes par partie. Touchez un thème pour commencer.</p><h3 class="sub">Jouer à un seul jeu d’arcade</h3><div class="list">${JEUX_ARC.map(id=>`<button data-act="start" data-v="arc:${id}"${n<2||vide?' disabled':''}><i class="bd" style="--c:${THEMES.jeux.c};--t:#fff">${ico(id)}</i><span><strong>${ARC[id].nom}</strong>${ARC[id].duo?'À deux en même temps':'Chacun son tour'}${S.rec[id]?' · Record : '+esc(S.rec[id].nom)+', '+S.rec[id].s:''}</span></button>`).join('')}</div>`:mini?`<div class="list">${MINI.map(m=>{const no=n<2||vide||!can(m);return`<button data-act="start" data-v="${m}"${no?' disabled':''}>${badge(m)}<span><strong>${PACKS[m].nom}</strong>${m==='imposteur'&&S.equipes?'Se joue chacun pour soi':m==='imposteur'&&n<3?'À partir de 3 joueurs':PACKS[m].desc}</span></button>`}).join('')}</div>`
:`<div class="modes">${Object.entries(MODES).map(([id,m])=>{return`<button data-act="mode" data-v="${id}" aria-pressed="${S.mode===id}"><strong>${m.nom}</strong>${m.desc}</button>`}).join('')}</div>
<button class="more" data-act="adv" aria-expanded="${S.adv}">${S.adv?'Masquer les réglages':'Personnaliser la partie'}</button>
${S.adv?`<div class="adv"><div><h3>Cartes</h3><div class="packs">${Object.entries(PACKS).map(([id,p])=>{return`<button data-act="pack" data-v="${id}" aria-pressed="${!!S.packs[id]}">${badge(id)}<span>${p.nom}</span></button>`}).join('')}</div></div>
<div><h3>Durée</h3>${seg('len',S.len,[[15,'15 cartes'],[30,'30 cartes'],[60,'60 cartes']])}</div><div><h3>Pénalité maximum</h3>${seg('force',S.force,[[1,'1 gorgée'],[2,'2 gorgées'],[3,'3 gorgées']])}</div><div><h3>Sons</h3>${seg('son',S.son,[[true,'Activés'],[false,'Coupés']])}</div>
<div><h3>Vos propres cartes</h3><form class="add" data-form="mine"><input id="carte" maxlength="180" autocomplete="off" placeholder="{a} imite tonton Michel" aria-label="Texte de votre carte" value="${esc(S.mdraft)}"><button>Ajouter</button></form><p class="note">{a} et {b} deviennent des prénoms au hasard.</p><ul class="mine">${S.mine.map((m,i)=>`<li><span>${esc(m)}</span><button class="x" data-act="unmine" data-v="${i}" aria-label="Supprimer cette carte">${ico('x')}</button></li>`).join('')}</ul></div></div>`:''}`}
</section>
<p class="note">Jeu réservé aux adultes, 18 ans et plus. L'abus d'alcool est dangereux pour la santé, à consommer avec modération. Chacun peut passer son tour à tout moment.</p>
</main>${mini||pop||chill?'':`<div class="go"><div class="w"><button class="big" data-act="start" data-v="partie"${ok?'':' disabled'}>${n<2?'Ajoutez deux joueurs':ok?'Lancer la partie':vide?'Une équipe est vide':'Choisissez des cartes'}</button></div></div>`}${S.sheet==='hot'?sheet():''}`};

const who=(ex)=>`<p class="ask">${ex?'À qui ? Touchez un ou plusieurs prénoms.':'Qui a perdu ? Touchez les prénoms.'}</p><div class="who">${(ex?adv(ex):S.players).map(p=>`<button data-act="sel" data-v="${p.id}" aria-pressed="${S.sel.includes(p.id)}"${S.equipes?` class="e${p.eq}"`:''}>${face(p)}<span>${esc(p.name)}</span></button>`).join('')}</div>`;
const next=(l='Carte suivante')=>`<button class="big" data-act="next">${l}</button>`;
const BOMB=`<svg class="bomb" viewBox="0 0 200 200" aria-hidden="true"><path d="M128 56q10-34 40-26" fill="none" stroke="#ffb01f" stroke-width="8" stroke-linecap="round"/><path d="M170 8l5 14 15-3-9 12 10 11-15-1-5 14-6-13-14 2 9-11-9-12 14 2z" fill="#ffd21f"/><rect x="106" y="48" width="38" height="28" rx="6" fill="#ff9ec4" transform="rotate(24 125 62)"/><circle cx="92" cy="118" r="70" fill="#d81e46"/><path d="M130 59a70 70 0 1 1-90 106 80 80 0 0 0 90-106z" fill="#8f0f2f"/><ellipse cx="62" cy="80" rx="17" ry="10" fill="#fff" opacity=".7" transform="rotate(-38 62 80)"/><g fill="#fff"><ellipse cx="70" cy="114" rx="11" ry="14"/><ellipse cx="108" cy="114" rx="11" ry="14"/></g><g fill="#2a0a1c"><circle cx="73" cy="117" r="6"/><circle cx="105" cy="117" r="6"/><path d="M76 146q13-16 26 0z"/></g><path d="M54 94l24 8M124 94l-24 8" stroke="#2a0a1c" stroke-width="7" stroke-linecap="round"/></svg>`;

const sec=x=>x.toFixed(2).replace('.',',');
const carte=(v,s)=>`<div class="kc${s<2?' r':''}"><b>${{1:'A',11:'V',12:'D',13:'R'}[v]??v}</b><svg viewBox="0 0 24 24" aria-hidden="true">${['<path d="M12 21C2 13 3 5 8 5q3 0 4 3 1-3 4-3c5 0 6 8-4 16z"/>','<path d="M12 2l8 10-8 10-8-10z"/>','<path d="M12 2c10 8 10 14 5 14q-3 0-4-2 0 5 3 7H8q3-2 3-7-1 2-4 2C2 16 2 10 12 2z"/>','<path d="M12 2a5 5 0 0 1 4 8 5 5 0 1 1-3 6q0 3 3 6H8q3-3 3-6a5 5 0 1 1-3-6 5 5 0 0 1 4-8z"/>'][s]}</svg></div>`;
// l'élu est tiré avant : la roue s'arrête au milieu de sa part
const angle=c=>{const n=c.ordre.length;return 360*5-(c.ordre.indexOf(c.elu)+.5)*360/n};
function wheel(c){const n=c.ordre.length,pt=(a,r)=>[100+r*Math.sin(a),100-r*Math.cos(a)].map(x=>x.toFixed(2)).join(' ');
  const cols=['#b01a3e','#22418f','#a86a0c','#51307d','#b8481a','#2f6b3a','#96345f'];
  return `<div class="wh"><svg id="wheel" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="99" fill="#f1cf97"/>${c.ordre.map((id,i)=>{const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,k=i===n-1&&n%7===1?3:i%7,m=(i+.5)*360/n;return`<path d="M100 100L${pt(a,93)}A93 93 0 0 1 ${pt(b,93)}z" fill="${cols[k]}"/><text x="184" y="100" text-anchor="end" dominant-baseline="central" transform="rotate(${m-90} 100 100)" font-size="${n>9?10:13}" font-weight="800" fill="#fff" stroke="none">${esc((P(id)?.name??'').slice(0,9))}</text>`}).join('')}<circle cx="100" cy="100" r="15" fill="#f1cf97"/></svg><i></i></div>`}
function game(){
  const c=S.card,f=info(c.type),t=c.type,A=P(c.a),B=P(c.b),ph=S.phase;
  let pic='',txt='',mid='',foot='',pen=`<p class="pen">En jeu : ${gorg(c.pen)}</p>`;
  const pics=(ps,m)=>`<div class="pic">${ps.filter(Boolean).map(p=>face(p,m)).join('')}</div>`;
  const val=(n0='Personne')=>`<button class="big" data-act="lose">${S.sel.length?'Valider':n0}</button>`;
  if(ph==='res'){
    txt=S.res.length>1?'Santé à vous !':'Santé !'; pen='';
    mid=`<ul class="res">${S.res.map((r,i)=>{const p=P(r.id);return p?`<li>${face(p,'oh')}<div><strong>${esc(p.name)}</strong>${esc(r.txt)}${r.eau?'<br><b>Prends aussi un grand verre d’eau.</b>':''}</div>${!p.jk&&!r.off?`<button class="jk" data-act="joker" data-v="${i}">Joker</button>`:''}</li>`:''}).join('')}</ul>`;
    foot=`${next()}<button class="ln" data-act="undo">Annuler mon choix</button>`;
  }else if(ph==='give'){
    pic=pics([A]);txt=esc(fill('Bravo {a} ! Choisis qui perd.',c));
    foot=`${who(c.a)}<button class="big" data-act="give">${S.sel.length?'Donner':'Personne'}</button>`;
  }else if(t==='eau'){
    pic=`<div class="pic">${['#38a6e8','#7ed6ff','#38a6e8'].map(x=>glass('soft',x)).join('')}</div>`;txt="Un verre d'eau pour tout le monde";pen='';mid=`<p class="hint">Profitez-en pour grignoter, et vérifier qui rentre comment. Celui qui conduit ne boit pas.</p>`;foot=next("C'est bu");
  }else if(t==='quiz'){
    pic=pics([A]);txt=esc(c.txt);mid=`<p class="hint">${esc(A?.name??'')} répond seul.</p>`;
    const done=ph==='rep',ok=c.rep===c.good;
    foot=`<div class="two ans">${c.ch.map((x,i)=>`<button data-act="rep" data-v="${i}"${done?` disabled style="opacity:1"`:''} class="${done?(x===c.good?'ok':x===c.rep?'ko':''):''}">${esc(x)}</button>`).join('')}</div>${done?`<button class="big" data-act="${ok?'win':'fail'}">${ok?'Bonne réponse ! Choisir qui perd':'Raté, continuer'}</button>`:''}`;
  }else if(t==='defi'){
    pic=pics(c.txt.includes('{b}')?[A,B]:[A]);txt=esc(fill(c.txt,c));
    mid=live==='chrono'?`<div class="time" id="time">${left}</div>`:`<button data-act="chrono">Lancer le chrono, ${c.sec} s</button>`;
    foot=`<div class="two"><button class="big" data-act="win">Réussi</button><button class="big alt" data-act="fail">Raté</button></div>`;
  }else if(t==='bombe'){
    txt=esc('Citez '+c.txt);pic=`<div class="${live==='bombe'?'shake':''}">${BOMB}</div>`;
    if(ph==='boom'){txt='Boum ! Qui tenait le téléphone ?';foot=who()+val()}
    else if(live==='bombe'){pen='';mid='<p class="hint">Une réponse, puis passe le téléphone. Pas de répétition !</p>'}
    else{mid='<p class="hint">Chacun donne une réponse et passe le téléphone. Celui qui le tient quand ça explose perd.</p>';foot=`<button class="big" data-act="bombe">Allumer la mèche</button>`}
  }else if(t==='duel'){
    if(ph==='duelfin'){pic=pics([P(c.lose)],'oh');txt=esc((P(c.win)?.name??'')+' gagne !');mid=`<p class="hint">${c.faux?esc((P(c.lose)?.name??'')+' a touché avant le signal.'):'En '+(c.ms/1000).toFixed(2).replace('.',',')+' seconde.'}</p>`;foot=`<button class="big" data-act="duelok">Continuer</button>`}
    else{pic=pics([A,B]);txt=esc(fill('{a} contre {b}',c));mid='<p class="hint">Posez le téléphone entre vous. Au signal, touchez votre moitié. Trop tôt, c’est perdu.</p>';foot='<button class="big" data-act="duel">Prêts</button>'}
  }else if(t==='imposteur'){
    const q=P(c.ordre[c.i]);
    if(ph==='play'){pic=pics(c.trio.map(P));txt='Un imposteur est parmi vous';mid='<p class="hint">Chacun regarde son mot en secret. Un seul joueur a un mot différent, et il ne le sait pas. Donnez un indice chacun, puis votez.</p>';foot='<button class="big" data-act="impgo">Distribuer les mots</button>'}
    else if(ph==='pass'){pen='';pic=pics([q]);txt=esc('Au tour de '+(q?.name??''));mid='<p class="hint">Les autres, fermez les yeux !</p>';foot='<button class="big" data-act="impvoir">Voir mon mot</button>'}
    else if(ph==='mot'){pen='';txt=esc(q?.id===c.imp?c.faux:c.mot);mid=`<p class="hint">${esc(q?.name??'')}, retiens ton mot et ne le montre à personne.</p>`;foot='<button class="big" data-act="impsuite">C’est retenu, cacher</button>'}
    else if(ph==='debat'){pic=pics([P(c.debut)]);txt=esc((P(c.debut)?.name??'')+' commence');mid='<p class="hint">Un indice chacun, sans dire son mot. Après un ou deux tours, votez à trois.</p>';foot='<button class="big" data-act="impfin">Révéler l’imposteur</button>'}
    else{pic=pics([P(c.imp)],'oh');txt=esc((P(c.imp)?.name??'')+" était l'imposteur");mid=`<p class="hint">Son mot : <b>${esc(c.faux)}</b>. Celui des autres : <b>${esc(c.mot)}</b>.</p>`;foot='<div class="two"><button class="big" data-act="impvu">Démasqué</button><button class="big alt" data-act="implibre">Il s’en sort</button></div>'}
  }else if(t==='devine'){
    if(live==='devine'){pen='';txt=esc(c.mots[c.w%c.mots.length]);mid=`<div class="time" id="time">${left}</div><p class="hint">${c.k} trouvé${c.k>1?'s':''} sur 5</p>`;foot='<div class="two"><button class="big" data-act="devok">Trouvé</button><button class="big alt" data-act="devpass">Passer</button></div>'}
    else if(ph==='devfin'){const ok=c.k>=5;pic=pics([A,B],ok?'smile':'oh');txt=ok?'Bravo, 5 mots !':c.k+' sur 5, perdu';foot=`<button class="big" data-act="${ok?'win':'devperd'}">${ok?'Choisir qui perd':'Continuer'}</button>`}
    else{pic=pics([A,B]);txt=esc(fill('{b} fait deviner {a}',c));mid=`<p class="hint">Thème : <b>${esc(c.theme)}</b>. ${esc(B?.name??'')} tient le téléphone et décrit les mots sans les dire. 5 mots en 45 secondes, sinon les deux perdent.</p>`;foot='<button class="big" data-act="devgo">C’est parti</button>'}
  }else if(t==='roue'){
    const e=P(c.elu);
    if(ph==='rouefin'){pic=pics([e]);txt=esc(fill((e?.name??'')+' '+c.txt,c));
      foot=c.eff==='perd'?'<button class="big" data-act="rperd">Continuer</button>':c.eff==='donne'?'<button class="big" data-act="rdonne">Choisir</button>':c.eff==='autres'?'<button class="big" data-act="rautres">Continuer</button>':'<div class="two"><button class="big" data-act="next">C’est sauvé</button><button class="big alt" data-act="rperd">C’est perdu</button></div>'}
    else{pic=wheel(c);txt=live==='roue'?'Sur qui ça tombe ?':'À la roue de décider';foot=`<button class="big" data-act="roue"${live==='roue'?' disabled':''}>Tourner</button>`}
  }else if(t==='pile'){
    if(ph==='pilefin'){const ok=c.err<=.5;pic=pics([A],ok?'smile':'oh');txt=sec(c.fait)+' secondes';mid=`<p class="hint">${ok?'Bien joué, à':'Raté, à'} ${sec(c.err)} s de l’objectif de ${c.but} secondes.</p>`;foot=`<button class="big" data-act="${ok?'win':'fail'}">${ok?'Choisir qui perd':'Continuer'}</button>`}
    else if(live==='pile'){pen='';pic=pics([A]);txt=`Arrête à ${c.but} secondes`;mid='<p class="hint">Compte dans ta tête…</p>';foot='<button class="big stop" data-act="pilestop">Stop</button>'}
    else{pic=pics([A]);txt=esc(fill(`{a}, arrête le chrono à ${c.but} secondes pile`,c));mid='<p class="hint">Le temps reste caché. Une demi-seconde d’écart est tolérée.</p>';foot='<button class="big" data-act="pile">Démarrer</button>'}
  }else if(t==='cartes'){
    pic=`<div class="jeu">${c.v.map((v,i)=>i<=c.s||(ph==='cfin'&&i===c.s+1)?carte(v,c.suite[i]):'<div class="kc dos"></div>').join('')}</div>`;
    if(ph==='cfin'){txt='Perdu !';foot='<button class="big" data-act="fail">Continuer</button>'}
    else if(c.s===3){txt='Trois sur trois !';foot='<button class="big" data-act="win">Choisir qui perd</button>'}
    else{txt=esc(fill('{a}, la suivante est…',c));mid='<p class="hint">Trouve trois fois de suite. L’as est la plus petite, le roi la plus grande.</p>';foot='<div class="two"><button class="big" data-act="plus">Plus haute</button><button class="big alt" data-act="moins">Plus basse</button></div>'}
  }else if(t==='arcade'){
    const g=ARC[c.g],rec=S.rec[c.g],vs=`<div class="vs">${[A,B].map((p,i)=>`<span>${esc(p?.name??'')}<b>${c.s[i]??'–'}</b></span>`).join('')}</div>`;
    if(ph==='arcfin'){const e=c.lose===null;pic=pics(e?[A,B]:[P(c.lose)],'oh');txt=e?'Égalité, trinquez !':esc((P(c.win)?.name??'')+' gagne !');mid=(g.duo?'':vs)+(c.record?'<p class="hint"><b>Nouveau record !</b></p>':'');foot='<button class="big" data-act="arcperd">Continuer</button>'}
    else{pic=pics(g.duo?[A,B]:[c.s.length?B:A]);txt=g.nom;mid=g.duo?`<p class="hint"><b>${esc(fill('{a} contre {b}',c))}.</b> ${g.but}</p>`:c.s.length?vs+`<p class="hint">${esc(B?.name??'')}, il faut faire mieux que ${c.s[0]} !</p>`:`<p class="hint"><b>${esc(fill('{a} contre {b}',c))}.</b> ${g.but}</p>`;
      if(rec&&!c.s.length&&!g.duo)mid+=`<p class="hint">Record : ${esc(rec.nom)}, ${rec.s}</p>`;
      foot=`<button class="big" data-act="arcgo">${g.duo?'Jouer':esc('À '+(c.s.length?B:A)?.name+' de jouer')}</button>`}
  }else if(t==='av'){
    if(ph==='avq'){txt=esc(fill(c[c.choix],c));foot='<div class="two"><button class="big" data-act="win">C’est fait</button><button class="big alt" data-act="fail">Je refuse</button></div>'}
    else{pic=pics([A]);txt=esc(fill('{a}, action ou vérité ?',c));foot='<div class="two"><button class="big" data-act="av" data-v="action">Action</button><button class="big" data-act="av" data-v="verite">Vérité</button></div>'}
  }else if(t==='vote'){
    const v=P(c.ordre[c.i]);
    if(ph==='votev'){pen='';txt='Qui de nous '+esc(c.txt)+' ?';mid=`<p class="hint"><b>Au tour de ${esc(v?.name??'')}.</b> Touche un prénom, puis passe le téléphone.</p>`;foot=`<div class="who">${S.players.map(p=>`<button data-act="voter" data-v="${p.id}">${face(p)}<span>${esc(p.name)}</span></button>`).join('')}</div>`}
    else if(ph==='votef'){const n=c.ordre.length,l=S.players.map(p=>[p,c.votes[p.id]||0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);txt='Qui de nous '+esc(c.txt)+' ?';mid=`<div class="votes">${l.map(([p,k])=>`<div><span>${esc(p.name)}</span><i><b style="width:${k/n*100}%"></b></i><strong>${k}</strong></div>`).join('')}</div>`;foot='<button class="big" data-act="votefin">Continuer</button>'}
    else{pic=pics(c.trio.map(P));txt='Qui de nous '+esc(c.txt)+' ?';mid='<p class="hint">Chacun vote en cachette sur le téléphone. Le plus cité perd.</p>';foot='<button class="big" data-act="votego">Voter en secret</button>'}
  }else if(t==='mytho'){
    if(ph==='myt'){pen='';txt=c.vrai?'Dis la vérité':'Invente tout';mid=`<p class="hint">Raconte <b>${esc(c.txt)}</b>. ${c.vrai?'Une histoire vraie, mais qui semble fausse.':'Un gros mytho, mais qui semble vrai.'} Ne montre pas l’écran !</p>`;foot='<button class="big" data-act="myv">J’ai lu, cacher</button>'}
    else if(ph==='myv'){pic=pics([A]);txt=esc(fill('{a} raconte ',c)+c.txt);mid='<p class="hint">À la fin, à trois, tout le monde annonce : vrai ou mytho ?</p>';foot='<button class="big" data-act="myf">Révéler</button>'}
    else if(ph==='myf'){pic=pics([A],c.vrai?'smile':'oh');txt=c.vrai?'C’était vrai !':'C’était un mytho !';mid=`<p class="hint">Qui s’est trompé ? Si personne ne s’est trompé, ${esc(A?.name??'')} perd.</p>`;foot=who()+`<button class="big" data-act="lose1">${S.sel.length?'Valider':'Personne, '+esc(A?.name??'')+' boit'}</button>`}
    else{pic=pics([A]);txt=esc(fill('{a}, prends le téléphone',c));mid='<p class="hint">Regarde en cachette si tu dois dire vrai ou mentir.</p>';foot='<button class="big" data-act="myt">Voir en secret</button>'}
  }else if(t==='tete'){
    const q=`${esc(c.ch[0])} ou ${esc(c.ch[1].charAt(0).toLowerCase()+c.ch[1].slice(1))} ?`;
    if(ph==='tetc'){pen='';txt=q;mid=`<p class="hint">${esc(A?.name??'')}, touche ta réponse sans la montrer.</p>`;foot=`<div class="two ans">${c.ch.map((x,i)=>`<button data-act="tetr" data-v="${i}">${esc(x)}</button>`).join('')}</div>`}
    else if(ph==='tetv'){pic=pics([A]);txt=q;mid=`<p class="hint">Qu’a choisi ${esc(A?.name??'')} ? À trois, tout le monde répond en même temps.</p>`;foot='<button class="big" data-act="tetf">Révéler</button>'}
    else if(ph==='tetf'){pic=pics([A]);txt=esc(c.ch[c.rep]);mid=`<p class="hint">C’est la réponse de ${esc(A?.name??'')}. Qui s’est trompé ?</p>`;foot=who(0)+val()}
    else{pic=pics([A]);txt=esc(fill('{a}, prends le téléphone',c));mid='<p class="hint">Fais ton choix en cachette. Les autres devront le deviner.</p>';foot='<button class="big" data-act="tetc">Choisir en secret</button>'}
  }else if(t==='pmu'){
    const col=S.players.map(p=>c.paris[p.id]??0);
    pen='';mid=`<div class="piste">${COUREURS.map((x,i)=>`<div class="lane"><span class="cr" id="cr${i}" style="left:${c.pos[i]*8.6}%">${glass(x[1],x[2],x[3],ph==='pmuf'&&i!==c.vainq?'oh':'smile')}</span></div>`).join('')}</div>`;
    if(ph==='pmuf'){txt=COUREURS[c.vainq][0]+' gagne !';foot='<button class="big" data-act="pmufin">Voir qui boit</button>'}
    else if(live==='pmu'){txt='C’est parti !'}
    else{txt='Faites vos paris';mid+='<p class="hint">Touchez un prénom pour changer son verre. Ceux qui se trompent boivent une gorgée.</p>';foot=`<div class="who">${S.players.map((p,i)=>`<button data-act="pari" data-v="${p.id}">${glass(COUREURS[col[i]][1],COUREURS[col[i]][2],COUREURS[col[i]][3])}<span>${esc(p.name)}</span></button>`).join('')}</div><button class="big" data-act="pmugo">Lancer la course</button>`}
  }else if(t==='roi'){
    const r=ROI[c.val],e=r[2];pic=`<div class="jeu roi">${carte(c.val,c.coul)}</div>`;txt=r[0];mid=`<p class="hint">${esc(fill(r[1],c))}</p>`;
    if(e==='tous')foot='<button class="big" data-act="tous">Santé !</button>';
    else if(e==='donne')foot='<button class="big" data-act="win">Choisir qui perd</button>';
    else if(e==='perd')foot='<button class="big" data-act="fail">Continuer</button>';
    else if(e==='qui')foot=who(0)+val();
    else{mid+='<p class="hint">Valable 8 cartes. Quelqu’un craque ? Touchez la règle en haut de l’écran.</p>';foot=next('Compris')}
  }else if(t==='quest'){
    pic=pics([A]);txt=esc(fill(c.txt,c));mid=`<p class="feu" role="img" aria-label="Chaleur ${c.niv} sur 3">${[1,2,3].map(i=>`<span${i<=c.niv?' class="on"':''}>${ico('hot')}</span>`).join('')}</p>`;
    foot='<div class="two"><button class="big" data-act="win">J’ai répondu</button><button class="big alt" data-act="fail">Je refuse</button></div>';
  }else if(t==='rebus'){
    if(ph==='sol'){txt=esc(c.good);foot='<div class="two"><button class="big" data-act="win">Trouvé</button><button class="big alt" data-act="fail">Raté</button></div>'}
    else{txt=esc(c.txt);mid=`<p class="hint">${esc(fill('{a}, quel titre se cache derrière ces images ?',c))}</p>`;foot='<button class="big" data-act="sol">Voir la réponse</button>'}
  }else if(t==='secret'){
    if(ph==='titre'){txt=esc(c.txt);mid=`<p class="hint">${esc(fill('{a}, '+THEMES[c.th].secret,c))}.</p>${live==='chrono'?`<div class="time" id="time">${left}</div>`:`<button data-act="chrono">Lancer le chrono, ${c.sec} s</button>`}`;foot='<div class="two"><button class="big" data-act="win">Trouvé</button><button class="big alt" data-act="fail">Raté</button></div>'}
    else{pic=pics([A]);txt=esc(fill('{a}, prends le téléphone',c));mid='<p class="hint">Regarde le titre sans le montrer, puis fais-le deviner à la table.</p>';foot='<button class="big" data-act="titre">Voir le titre en secret</button>'}
  }else if(t==='regle'){
    pic=pics(c.txt.includes('{a}')?[A]:c.trio.map(P));txt=esc(fill(c.txt,c));mid='<p class="hint">Valable 8 cartes. Quelqu’un craque ? Touchez la règle en haut de l’écran.</p>';foot=next('Compris');
  }else{
    const uses=String(c.txt??'').includes('{a}');
    pic=pics(uses?(c.txt.includes('{b}')?[A,B]:[A]):c.trio.map(P));
    txt=t==='jamais'?"Je n'ai jamais "+esc(c.txt):t==='qui'?'Qui de nous '+esc(c.txt)+' ?':t==='plutot'?`${esc(c.ch[0])} ou ${esc(c.ch[1].charAt(0).toLowerCase()+c.ch[1].slice(1))} ?`:esc(fill(c.txt,c));
    const h={jamais:"Ceux qui l'ont déjà fait perdent.",qui:'À trois, tout le monde pointe. Le plus désigné perd.',plutot:'À trois, main levée pour le premier choix. La minorité perd.'}[t]??c.hint;
    mid=h?`<p class="hint">${esc(fill(h,c))}</p>`:'';foot=who()+val();
  }
  const compact=ph!=='res'&&(S.equipes||S.players.length>6);
  return `<div class="game${lastKey===[S.view,S.n,S.phase].join()?'':' new'}" style="--c:${f.c};--t:${f.t}"><div class="w top"><button data-act="sheet" data-v="quit" aria-label="Quitter">${ico('x')}</button><div class="bar" role="img" aria-label="Carte ${S.n} sur ${S.max}"><i style="width:${S.n/S.max*100}%"></i></div><button data-act="sheet" data-v="aide" aria-label="Expliquer cette carte">${ico('qui')}</button><button data-act="sheet" data-v="players" aria-label="Joueurs">${ico('gens')}</button></div>
${S.equipes?`<p class="score" aria-label="Rouges ${S.sc[0]}, Bleus ${S.sc[1]}"><span class="e0">Rouges <b>${S.sc[0]}</b></span><span class="e1"><b>${S.sc[1]}</b> Bleus</span></p>`:''}
${S.rules.filter(r=>r.id!==S.n).length?`<div class="w rules">${S.rules.filter(r=>r.id!==S.n).map(r=>`<button data-act="rule" data-v="${r.id}">${esc(r.court)}</button>`).join('')}</div>`:''}
<main class="w card">${pic?(compact?pic.replace('class="pic"','class="pic sm"'):pic):''}<h2 class="kind">${c.th&&c.th!=='chill'&&t!=='eau'?ico(c.th):ICO[t]?ico(t):''}${f.nom}</h2><h1 class="txt${t==='rebus'&&ph==='play'?' emo':ph==='mot'||live==='devine'||ph==='titre'?' mot':''}">${txt}</h1>${mid}${pen}</main><div class="foot"><div class="w">${foot}${ph==='play'&&!live&&t!=='eau'&&t!=='regle'?'<button class="ln" data-act="next">Passer cette carte</button>':''}</div></div></div>${S.sheet?sheet():''}`;
}
function sheet(){
  let h='';
  if(S.sheet==='aide')h=`<h2>${info(S.card.type).nom}</h2><p>${AIDE[S.card.type]}</p><p><b>Quand on perd :</b> on boit le nombre de gorgées indiqué, avec ou sans alcool. Le joker annule une fois par partie.${S.equipes?' L’équipe adverse marque 1 point par perdant.':''}</p><button class="big" data-act="close">J’ai compris</button>`;
  if(S.sheet==='players')h=`<h2>Joueurs</h2><p>Quelqu'un a assez bu ? Passez-le en « Sans alcool », la partie continue.</p><div>${editor()}</div><button class="big" data-act="close">Reprendre</button>`;
  if(S.sheet==='hot')h=`<h2>Mode Hot, 18 ans et plus</h2><p>Les questions sont intimes et parfois très chaudes. Tout le monde à table doit être majeur et d’accord pour jouer.</p><p>Chacun peut refuser ou passer une carte sans se justifier. Ce qui se dit ici reste ici.</p><button class="big" data-act="hotgo">Nous sommes tous majeurs et d’accord</button><button data-act="close">Retour</button>`;
  if(S.sheet==='quit')h=`<h2>Arrêter la partie ?</h2><button class="big" data-act="finish">Voir les résultats</button><button data-act="home">Retour à l'accueil</button><button data-act="close">Continuer à jouer</button>`;
  if(S.sheet==='rule'){const r=S.rules.find(x=>x.id===S.ruleId);h=r?`<h2>${esc(r.txt)}</h2><p>Encore ${Math.max(1,r.end-S.n+1)} carte${r.end-S.n>0?'s':''}. Qui a craqué ?</p>${who()}<button class="big" data-act="rulelose">${S.sel.length?'Valider':'Personne, on continue'}</button>`:''}
  return `<div class="over"><div class="sheet" role="dialog" aria-modal="true">${h}</div></div>`;
}
function end(){
  const r=rank(),top=r.slice(0,3),g=[...S.players].sort((a,b)=>b.given-a.given)[0],l=r[r.length-1];
  const order=top.length>2?[top[1],top[0],top[2]]:top;
  const d=S.sc[0]-S.sc[1],g0=S.equipes&&d?team(d>0?0:1):null;
  const titre=S.equipes?(d?EQ[d>0?0:1]+' gagnent !':'Égalité parfaite !'):esc(r[0].name)+(S.solo?' gagne':' gagne la soirée');
  const haut=S.equipes?`<div class="pic sm eqwin">${(g0||S.players).slice(0,8).map(p=>face(p)).join('')}</div><p class="score"><span class="e0">Rouges <b>${S.sc[0]}</b></span><span class="e1"><b>${S.sc[1]}</b> Bleus</span></p>`:null;
  return `<div class="end"><div class="w"><h1>${titre}</h1>${haut??`<div class="pod">${order.map(p=>{const i=top.indexOf(p);return`<div${i?'':' class="un"'}>${face(p)}<p style="padding-bottom:${[62,38,16][i]}px">${i?i+1+'e':'1er'}<br>${esc(p.name)}</p></div>`}).join('')}</div>`}</div><div class="body"><div class="w">
<ul style="margin:0">${r.map(p=>`<li><span>${esc(p.name)}</span><span>${p.pts} pénalité${p.pts>1?'s':''}</span></li>`).join('')}</ul>
<p>${l.pts?`<b>Plus grande soif :</b> ${esc(l.name)}. `:''}${g.given?`<b>Meilleur camarade :</b> ${esc(g.name)}, ${g.given} pénalité${g.given>1?'s':''} offerte${g.given>1?'s':''}.`:''}</p>
<p class="note" style="margin:0">Ceux qui ont bu ne reprennent pas le volant. Si quelqu'un ne se réveille pas ou respire mal, appelez le 112.</p>
<button class="big" data-act="start">Rejouer</button><button data-act="home">Retour à l'accueil</button></div></div></div>`;
}
let lastKey='';
function render(){
  gid=0; const y=scrollY, sy=app.querySelector('.sheet')?.scrollTop;
  app.innerHTML=S.view==='game'&&S.card?game():S.view==='end'&&S.players.length?end():home();
  const key=[S.view,S.n,S.phase].join(); scrollTo(0,key===lastKey?y:0); lastKey=key;
  const s=app.querySelector('.sheet'); if(s&&sy)s.scrollTop=sy;
  save();
}
function duel(){
  stop();live='duel';const c=S.card;let go=0,done=false;
  const el=document.createElement('div');el.className='duel';
  el.innerHTML=[c.a,c.b].map(id=>`<button data-id="${id}"><span>${esc(P(id).name)}<br><small>Attends…</small></span></button>`).join('');
  app.append(el);
  timers.push(setTimeout(()=>{go=performance.now();el.classList.add('now');el.querySelectorAll('small').forEach(x=>x.textContent='Touche !');beep(880,.2);buzz(60)},1500+rnd(3500)));
  el.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||done)return;done=true;const id=+b.dataset.id,o=id===c.a?c.b:c.a;
    c.faux=!go;c.win=go?id:o;c.lose=go?o:id;c.ms=go?performance.now()-go:0;
    // le clic qui suit l'appui ne doit pas toucher le bouton du dessous
    timers.push(setTimeout(()=>{stop();S.phase='duelfin';render()},450))});
}
const addP=()=>{const i=document.getElementById('nom'),n=i.value.trim();if(!n||S.players.length>=16)return;
  S.players.push({id:S.uid++,name:n,kind:S.kind,pts:0,alc:0,given:0,turns:S.players.length?Math.min(...S.players.map(p=>p.turns)):0});ranger();S.draft='';render();document.getElementById('nom')?.focus()};
let t0=0;
const compte=(nom,n,fin)=>{stop();live=nom;left=n;timers.push(setInterval(()=>{left--;const e=document.getElementById('time');if(e)e.textContent=left;if(left<=3)beep(left>0?600:240,left>0?.1:.6);if(left<=0){stop();buzz(300);fin()}},1000))};
const devineCarte=d=>{const c=S.card;if((c.v[c.s+1]-c.v[c.s])*d>0){c.s++;beep(700+c.s*120)}else{S.phase='cfin';beep(180,.3)}};
const ACT={
  kind:v=>S.kind=v, del:v=>{S.players=S.players.filter(p=>p.id!==+v);const c=S.card;
    if(S.view==='game'&&c&&c.a){S.sel=S.sel.filter(x=>x!==+v);if([c.a,c.b,c.win,c.lose].includes(+v)||c.ordre){S.n--;draw()}}},
  pack:v=>{S.packs[v]=S.packs[v]?0:1;S.mode=null}, len:v=>{S.len=+v;if(S.mode!=='piment')S.mode=null}, force:v=>{S.force=+v;if(S.mode!=='piment')S.mode=null}, tab:v=>S.tab=v, adv:()=>S.adv=!S.adv,
  mode:v=>{const m=MODES[v];S.mode=v;S.packs=Object.fromEntries(Object.keys(PACKS).map(k=>[k,m.packs.includes(k)?1:0]));S.len=m.len;S.force=m.force}, son:v=>S.son=v==='true',
  unmine:v=>S.mine.splice(+v,1),
  start:v=>{if(v?.startsWith('chill:')&&S.epice&&!S.hotok){S.att=v;S.sheet='hot';return}const hot=v==='partie'&&S.mode==='piment';if(hot&&!S.hotok){S.att=v;S.sheet='hot';return}if(v){S.un=v.startsWith('chill:')&&v!=='chill:mix'?v.slice(6):null;S.arc=v.startsWith('arc:')?v.slice(4):null;S.theme=S.arc?'jeux':v.startsWith('pop:')?v.slice(4):v.startsWith('chill:')?'chill':hot?'hot':null;S.solo=v==='partie'||S.theme?null:v}S.max=S.arc?5:S.theme==='hot'?S.len:S.un==='pmu'?6:S.un?15:S.theme==='chill'?25:S.theme?20:S.solo?10:S.len;S.fini=false;S.vu=true;S.sc=[0,0];S.tour=rnd(2);ranger();S.players.forEach(p=>{p.pts=p.alc=p.given=p.turns=0;p.jk=false});S.n=0;S.rules=[];S.card=null;S.sheet=null;S.view='game';draw();beep(660)},
  next:()=>draw(), sel:v=>{v=+v;S.sel=S.sel.includes(v)?S.sel.filter(x=>x!==v):[...S.sel,v]},
  lose:()=>S.sel.length?apply(S.sel,S.card.pen):draw(),
  give:()=>S.sel.length?apply(S.sel,S.card.pen,S.card.a):draw(),
  win:()=>{stop();S.sel=[];S.phase='give'}, fail:()=>{stop();apply([S.card.a],S.card.pen)},
  rep:v=>{S.card.rep=S.card.ch[+v];S.phase='rep';beep(S.card.rep===S.card.good?880:180,.25)},
  undo:()=>{const u=JSON.parse(S.undo);S.players=u.players;S.sc=u.sc;S.phase=u.phase;S.sel=u.sel;S.res=null},
  equipes:v=>{S.equipes=v==='true';if(S.equipes)melanger()}, melanger, camp:v=>{const p=P(+v);p.eq=1-p.eq},
  joker:v=>{const r=S.res[+v],p=P(r.id);if(!p||p.jk)return;p.jk=true;if(S.equipes)S.sc[1-p.eq]--;p.pts-=r.n;p.alc=r.alc0;r.off=true;r.eau=false;r.txt='Joker joué, pénalité annulée.';beep(990,.2)},
  epice:v=>S.epice=v==='true',
  av:v=>{const c=S.card;c.choix=v;S.phase='avq';if(v==='action'){const l=S.epice?ACTIONS_CHAUD:ACTIONS;S.seen.push('chill/'+(S.epice?'x/':'')+'av:act:'+l.indexOf(c.action))}},
  votego:()=>S.phase='votev', voter:v=>{const c=S.card;c.votes[v]=(c.votes[v]||0)+1;if(++c.i>=c.ordre.length)S.phase='votef'},
  votefin:()=>{const c=S.card,m=Math.max(...Object.values(c.votes));apply(Object.keys(c.votes).filter(k=>c.votes[k]===m).map(Number),c.pen)},
  myt:()=>S.phase='myt', myv:()=>S.phase='myv', myf:()=>{S.sel=[];S.phase='myf'}, lose1:()=>apply(S.sel.length?S.sel:[S.card.a],S.card.pen),
  tetc:()=>S.phase='tetc', tetr:v=>{S.card.rep=+v;S.phase='tetv'}, tetf:()=>{S.sel=[];S.phase='tetf'},
  tous:()=>apply(S.players.map(p=>p.id),1),
  pari:v=>{const c=S.card;c.paris[v]=((c.paris[v]??0)+1)%4},
  pmugo:()=>{stop();live='pmu';const c=S.card;c.pos=[0,0,0,0];
    timers.push(setInterval(()=>{const i=rnd(4);c.pos[i]++;beep(300+c.pos[i]*40,.05);const e=document.getElementById('cr'+i);if(e)e.style.left=c.pos[i]*8.6+'%';
      if(c.pos[i]>=10){stop();c.vainq=i;live='pmu';timers.push(setTimeout(()=>{stop();S.phase='pmuf';S.sheet=null;beep(880,.3);buzz(80);render()},700))}},330))},
  pmufin:()=>{const c=S.card,l=S.players.filter(p=>(c.paris[p.id]??0)!==c.vainq).map(p=>p.id);l.length?apply(l,1):draw()},
  hotgo:()=>{S.hotok=true;S.sheet=null;ACT.start(S.att||'partie')},
  arcgo:()=>{const c=S.card,g=ARC[c.g],i=c.s.length,j=P(i?c.b:c.a);
    ARC.lancer(c.g,g.duo?[P(c.a).name,P(c.b).name]:[j.name],f=>beep(f,.09),r=>{
      if(S.card!==c)return;
      if(g.duo){c.win=r?c.b:c.a;c.lose=r?c.a:c.b;S.phase='arcfin'}
      else{c.s.push(r);if(r>0&&r>(S.rec[c.g]?.s??0)){S.rec[c.g]={nom:j.name,s:r};c.record=true}
        if(c.s.length===2){const d=c.s[0]-c.s[1];c.lose=d?(d>0?c.b:c.a):null;c.win=d?(d>0?c.a:c.b):null;S.phase='arcfin'}}
      render()})},
  arcperd:()=>{const c=S.card;apply(c.lose===null?[c.a,c.b]:[c.lose],c.pen)},
  sol:()=>{S.phase='sol'}, titre:()=>{S.phase='titre'},
  impgo:()=>S.phase='pass', impvoir:()=>S.phase='mot', impsuite:()=>{S.card.i++;S.phase=S.card.i<S.card.ordre.length?'pass':'debat'}, impfin:()=>S.phase='impfin',
  impvu:()=>apply([S.card.imp],S.card.pen), implibre:()=>apply(S.card.ordre.filter(i=>i!==S.card.imp),1),
  devgo:()=>{S.card.w=S.card.k=0;compte('devine',45,()=>{S.phase='devfin';S.sheet=null;render()})},
  devok:()=>{const c=S.card;c.k++;c.w++;beep(880);if(c.k>=5){stop();S.phase='devfin'}}, devpass:()=>{S.card.w++}, devperd:()=>apply([S.card.a,S.card.b],S.card.pen),
  roue:()=>{stop();live='roue';const c=S.card;requestAnimationFrame(()=>requestAnimationFrame(()=>{const w=document.getElementById('wheel');if(w)w.style.transform=`rotate(${angle(c)}deg)`}));timers.push(setTimeout(()=>{stop();S.phase='rouefin';S.sheet=null;beep(780,.25);buzz(80);render()},4300))},
  rperd:()=>apply([S.card.elu],S.card.pen), rautres:()=>apply(S.card.ordre.filter(i=>i!==S.card.elu),1), rdonne:()=>{S.card.a=S.card.elu;S.phase='give'},
  pile:()=>{stop();live='pile';t0=performance.now()}, pilestop:()=>{const c=S.card;c.fait=(performance.now()-t0)/1000;c.err=Math.abs(c.fait-c.but);stop();S.phase='pilefin';beep(520)},
  plus:()=>devineCarte(1), moins:()=>devineCarte(-1),
  chrono:()=>{stop();live='chrono';left=S.card.sec;timers.push(setInterval(()=>{left--;const e=document.getElementById('time');if(e)e.textContent=left>0?left:'Stop !';if(left<=3)beep(left>0?600:240,left>0?.1:.6);if(left<=0){timers.forEach(clearInterval);buzz(300)}},1000))},
  bombe:()=>{stop();live='bombe';const fin=Date.now()+15000+rnd(30000);const tic=()=>{const r=fin-Date.now();if(r<=0){stop();S.phase='boom';beep(90,.9,'sawtooth',.25);buzz([200,80,400]);S.sheet=null;render();return}beep(700,.05);timers.push(setTimeout(tic,r<6000?300:800))};tic()},
  duelok:()=>apply([S.card.lose],S.card.pen),
  sheet:v=>{S.sheet=v}, close:()=>{S.sheet=null}, home:()=>{stop();S.sheet=null;S.view='home'}, finish,
  rule:v=>{S.ruleId=+v;S.sheet='rule';S.keep={phase:S.phase,res:S.res};S.sel=[]},
  rulelose:()=>{const r=S.rules.find(x=>x.id===S.ruleId);S.sheet=null;if(!S.sel.length)return;stop();const s=S.sel;S.sel=[];apply(s,r.pen);S.ruleRes=true}
};
app.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act;
  if(a==='duel')return duel();
  // une règle enfreinte n'annule pas la carte en cours
  if((a==='next'||a==='undo')&&S.ruleRes){S.ruleRes=false;if(a==='undo'){const u=JSON.parse(S.undo);S.players=u.players;S.sc=u.sc}S.phase=S.keep.phase;S.res=S.keep.res;S.sel=[];S.undo=null;if(S.phase==='res'&&a==='next')draw();return render()}
  if(a==='undo'&&!S.undo)return;
  if(a==='start'||a==='home'||a==='finish')S.ruleRes=false;
  ACT[a](b.dataset.v);render()});
app.addEventListener('change',e=>{const k=e.target.dataset.kind;if(k){P(+k).kind=e.target.value;render()}});
app.addEventListener('input',e=>{if(e.target.id==='nom')S.draft=e.target.value;if(e.target.id==='carte')S.mdraft=e.target.value;save()});
app.addEventListener('submit',e=>{e.preventDefault();if(e.target.dataset.form==='add')addP();else{const v=document.getElementById('carte').value.trim();if(v){S.mine.push(v);S.mdraft='';render();document.getElementById('carte').focus()}}});
function boot(d){let o=d?.S;if(!o)try{o=JSON.parse(localStorage.getItem(KEY))}catch{}if(o?.v===1)S={...S,...o,packs:{...S.packs,...o.packs},mode:o.mode!==undefined?o.mode:null,max:o.max??o.len};
  // les anciennes versions acceptaient des enfants : on retire ces joueurs
  if(S.players.some(p=>p.kind==='enfant')){S.players=S.players.filter(p=>p.kind!=='enfant');S.view='home';S.sheet=null}
  if(!KINDS[S.kind])S.kind='alcool';ranger();render()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?hot.ready(boot):boot(hot?.data);
}
