// Vrais mini-jeux d'arcade, dessinés sur un canvas.
// Chaque jeu reçoit h {W,H,c,pt(n),fin(resultat),bip(f)} et renvoie {maj(dt),dessin(),bas(x,y,id),glisse(x,y,id)}.
// duo : les deux jouent ensemble et fin() reçoit le gagnant (0 en bas, 1 en haut). Sinon fin() reçoit le score.
const ARC={
 tour:{nom:"La tour infernale",but:"Touche l'écran pour poser chaque caisse. Ce qui dépasse tombe.",unite:"étages",jeu(h){
   const BH=30,{W,H,c}=h,cols=['#c41f43','#d9702c','#e0ac4e','#4f8d3b','#1f8a80','#2f66c4','#7a48b0'];
   let pile=[{x:W/2-85,w:170}],n=0,cam=0,dir=1,chute=[],eclat=0,b={x:0,w:170},v=170;
   const y=i=>H-70-i*BH+cam;
   const bloc=(x,yy,w,i)=>{c.fillStyle=cols[i%7];c.fillRect(x,yy,w,BH-2);c.fillStyle='#ffffff38';c.fillRect(x,yy,w,5);c.fillStyle='#00000030';c.fillRect(x,yy+BH-8,w,6)};
   return{maj(dt){b.x+=dir*v*dt;if(b.x>W-b.w){b.x=W-b.w;dir=-1}if(b.x<0){b.x=0;dir=1}
      cam+=(Math.max(0,(pile.length-7)*BH)-cam)*Math.min(1,dt*6);eclat=Math.max(0,eclat-dt*3);
      chute.forEach(p=>{p.vy+=900*dt;p.y+=p.vy*dt});chute=chute.filter(p=>p.y<H+60)},
    dessin(){pile.forEach((p,i)=>bloc(p.x,y(i),p.w,i));if(eclat){const p=pile.at(-1);c.globalAlpha=eclat;c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(p.x-4,y(pile.length-1)-4,p.w+8,BH+6);c.globalAlpha=1}
      chute.forEach(p=>bloc(p.x,p.y,p.w,p.i));if(!h.mort)bloc(b.x,y(pile.length),b.w,pile.length)},
    bas(){const p=pile.at(-1),d=b.x-p.x,i=pile.length;
      if(Math.abs(d)<6){b.x=p.x;eclat=1;h.bip(990)}
      else{const g=Math.max(b.x,p.x),dr=Math.min(b.x+b.w,p.x+p.w);
        if(dr<=g){chute.push({x:b.x,y:y(i),w:b.w,vy:0,i});return h.fin(n)}
        chute.push(d>0?{x:dr,y:y(i),w:b.x+b.w-dr,vy:0,i}:{x:b.x,y:y(i),w:g-b.x,vy:0,i});b.x=g;b.w=dr-g;h.bip(420+n*18)}
      pile.push({x:b.x,w:b.w});n++;h.pt(n);v=Math.min(430,170+n*13);dir=n%2?-1:1;b={x:n%2?W-b.w:0,w:b.w}}}}},
 bouchon:{nom:"Bouchon volant",but:"Touche l'écran pour faire sauter le bouchon entre les bouteilles.",unite:"bouteilles",jeu(h){
   const{W,H,c}=h,X=W*.28,R=13;let y=H*.45,vy=-250,t=0,obs=[],n=0;
   const ajoute=x=>{const g=Math.max(136,176-n*2),o=80+Math.random()*(H-g-190);obs.push({x,o,g,ok:false})};ajoute(W+60);
   const bouteille=(x,y0,ht,haut)=>{c.save();c.translate(x+29,haut?y0+ht:y0);if(haut)c.scale(1,-1);
     c.fillStyle='#2f7a4a';c.beginPath();c.moveTo(-9,0);c.lineTo(9,0);c.lineTo(9,34);c.quadraticCurveTo(29,46,29,72);c.lineTo(29,Math.max(74,ht));c.lineTo(-29,Math.max(74,ht));c.lineTo(-29,72);c.quadraticCurveTo(-29,46,-9,34);c.fill();
     c.fillStyle='#e0ac4e';c.fillRect(-11,0,22,13);c.fillStyle='#fff3ec';c.fillRect(-29,96,58,38);c.fillStyle='#c41f43';c.fillRect(-29,110,58,9);c.fillStyle='#ffffff30';c.fillRect(-22,66,6,Math.max(0,ht-60));c.restore()};
   return{etat:()=>({y,vy,o:obs.find(o=>o.x+58>X-R)}),maj(dt){t+=dt;vy+=900*dt;y+=vy*dt;const v=Math.min(230,150+n*4);obs.forEach(o=>o.x-=v*dt);if(obs.at(-1).x<W-205)ajoute(W+10);obs=obs.filter(o=>o.x>-70);
      for(const o of obs){if(!o.ok&&o.x+58<X-R){o.ok=true;n++;h.pt(n);h.bip(880)}
        // le goulot (18 px) est plus étroit que le corps (58 px)
        const touche=(bord,sens)=>{const prof=sens*(y-bord)+R-4;if(prof<=0)return false;const l=prof>46?29:11;return Math.abs(X-(o.x+29))<l+R-5};
        if(touche(o.o,-1)||touche(o.o+o.g,1))return h.fin(n)}
      if(y>H-R||y<-40)h.fin(n)},
    dessin(){obs.forEach(o=>{bouteille(o.x,0,o.o,true);bouteille(o.x,o.o+o.g,H-o.o-o.g,false)});
      c.save();c.translate(X,y);c.rotate(Math.max(-.5,Math.min(1.1,vy/500)));c.fillStyle='#d8a86a';c.beginPath();c.roundRect(-15,-12,30,24,6);c.fill();c.fillStyle='#b98548';c.fillRect(-15,5,30,5);c.fillStyle='#2a0710';c.beginPath();c.arc(5,-3,2.6,0,7);c.arc(12,-3,2.6,0,7);c.fill();c.fillStyle='#fff3ec';c.beginPath();c.ellipse(-10,vy<0?4:-6,8,4,-.4,0,7);c.fill();c.restore()},
    bas(){vy=-300;h.bip(520)}}}},
 serpent:{nom:"Le serpent",but:"Glisse le doigt pour tourner. Mange les cerises, évite les murs et ta queue.",unite:"cerises",jeu(h){
   const{W,H,c}=h,N=15,q=W/N,M=Math.floor((H-10)/q),oy=(H-M*q)/2;let s=[{x:5,y:M>>1},{x:4,y:M>>1},{x:3,y:M>>1}],d=[1,0],file=[],t=0,n=0,f,o;
   const cerise=()=>{do f={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*M)};while(s.some(p=>p.x===f.x&&p.y===f.y))};cerise();
   return{etat:()=>({s,f,d,N,M}),tourne(x,y){const e=file.at(-1)||d;if(file.length<2&&(x?!e[0]:!e[1]))file.push([x,y])},
    maj(dt){t+=dt;const pas=Math.max(.075,.165-n*.004);if(t<pas)return;t=0;if(file.length)d=file.shift();const p={x:s[0].x+d[0],y:s[0].y+d[1]};
      const mange=p.x===f.x&&p.y===f.y;if(p.x<0||p.y<0||p.x>=N||p.y>=M||s.slice(0,mange?undefined:-1).some(k=>k.x===p.x&&k.y===p.y))return h.fin(n);
      s.unshift(p);if(mange){n++;h.pt(n);h.bip(880);cerise()}else s.pop()},
    dessin(){for(let i=0;i<N;i++)for(let j=0;j<M;j++)if((i+j)%2){c.fillStyle='#ffffff09';c.fillRect(i*q,oy+j*q,q,q)}c.strokeStyle='#f1cf9766';c.lineWidth=2;c.strokeRect(1,oy,W-2,M*q);
      const cx=(f.x+.5)*q,cy=oy+(f.y+.55)*q;c.strokeStyle='#7fbf5f';c.beginPath();c.moveTo(cx,cy-3);c.quadraticCurveTo(cx+2,cy-10,cx+8,cy-11);c.stroke();c.fillStyle='#ee2f57';c.beginPath();c.arc(cx,cy,q*.34,0,7);c.fill();c.fillStyle='#fff9';c.beginPath();c.arc(cx-3,cy-3,2,0,7);c.fill();
      s.forEach((p,i)=>{c.fillStyle=i?(i%2?'#4fae7a':'#3f9868'):'#7fe0a4';c.beginPath();c.roundRect(p.x*q+1,oy+p.y*q+1,q-2,q-2,i?6:9);c.fill()});
      const e=s[0],ex=(e.x+.5)*q+d[0]*4,ey=oy+(e.y+.5)*q+d[1]*4;c.fillStyle='#17030a';c.beginPath();c.arc(ex-d[1]*5,ey-d[0]*5,2.6,0,7);c.arc(ex+d[1]*5,ey+d[0]*5,2.6,0,7);c.fill()},
    bas(x,y){o=[x,y]},glisse(x,y){if(!o)return;const a=x-o[0],b=y-o[1];if(Math.max(Math.abs(a),Math.abs(b))<20)return;Math.abs(a)>Math.abs(b)?this.tourne(Math.sign(a),0):this.tourne(0,Math.sign(b));o=[x,y]}}}},
 barman:{nom:"Le barman",but:"Glisse le plateau pour rattraper les verres. Évite les bombes. Trois erreurs et c'est fini.",unite:"verres",jeu(h){
   const{W,H,c}=h,Y=H-70,L=86;let x=W/2,cible=W/2,obj=[],t=0,n=0,vies=3,rouge=0;
   const rate=()=>{vies--;rouge=1;h.bip(160);if(!vies)h.fin(n)};
   return{etat:()=>({obj,Y}),maj(dt){x+=(cible-x)*Math.min(1,dt*22);rouge=Math.max(0,rouge-dt*3);t-=dt;if(t<=0){t=Math.max(.36,.95-n*.018);obj.push({x:26+Math.random()*(W-52),y:-30,v:Math.min(430,170+n*7)*(.9+Math.random()*.25),b:n>3&&Math.random()<.22,k:Math.floor(Math.random()*4)})}
      for(const o of obj){if(h.mort)break;o.y+=o.v*dt;if(!o.f&&o.y>Y-24&&o.y<Y+12&&Math.abs(o.x-x)<L/2+8){o.f=1;if(o.b)rate();else{n++;h.pt(n);h.bip(700+n%5*70)}}else if(o.y>H+20&&!o.f){o.f=1;if(!o.b)rate()}}
      obj=obj.filter(o=>!o.f)},
    dessin(){if(rouge){c.fillStyle=`rgba(238,47,87,${rouge*.35})`;c.fillRect(0,0,W,H)}
      obj.forEach(o=>{c.save();c.translate(o.x,o.y);if(o.b){c.fillStyle='#120207';c.beginPath();c.arc(0,4,16,0,7);c.fill();c.strokeStyle='#ffffff66';c.lineWidth=1.5;c.stroke();c.strokeStyle='#ffd27a';c.lineWidth=3;c.beginPath();c.moveTo(6,-11);c.quadraticCurveTo(10,-22,18,-19);c.stroke();c.fillStyle='#ff6a3d';c.beginPath();c.arc(18,-19,4,0,7);c.fill()}
        else{c.fillStyle='#ffffffb0';c.beginPath();c.moveTo(-15,-20);c.lineTo(15,-20);c.lineTo(11,18);c.lineTo(-11,18);c.fill();c.fillStyle=['#ffb01f','#e8325a','#5cc46a','#4aa8ee'][o.k];c.beginPath();c.moveTo(-13.5,-9);c.lineTo(13.5,-9);c.lineTo(11,18);c.lineTo(-11,18);c.fill()}c.restore()});
      c.fillStyle='#8d6a35';c.fillRect(x-4,Y+8,8,H-Y);c.fillStyle='#f1cf97';c.beginPath();c.roundRect(x-L/2,Y,L,12,6);c.fill();c.fillStyle='#fff8';c.fillRect(x-L/2+8,Y+2,L-16,2);
      for(let i=0;i<3;i++){c.fillStyle=i<vies?'#ee2f57':'#ffffff26';c.beginPath();c.arc(20+i*20,20,6.5,0,7);c.fill()}},
    bas(a){cible=Math.max(L/2,Math.min(W-L/2,a))},glisse(a){this.bas(a)}}}},
 memoire:{nom:"Mémoire de bar",but:"Regarde les verres s'allumer, puis refais la suite dans l'ordre.",unite:"tours",jeu(h){
   const{W,H,c}=h,col=['#e8325a','#ffb01f','#38a6e8','#4fb866'],T=Math.min(W/2-22,H/2-50),oy=(H-2*T-14)/2+14;let suite=[],i=0,mode='montre',t=-.5,on=-1,n=0,doux=0;
   const plus=()=>{suite.push(Math.floor(Math.random()*4));i=0;t=-.6;mode='montre'};plus();const son=k=>h.bip([392,494,587,784][k]);
   const zone=k=>[15+(k%2)*(T+14),oy+(k>>1)*(T+14)];
   return{etat:()=>({suite,i,mode,zone,T}),maj(dt){if(doux>0){doux-=dt;if(doux<=0)on=-1}if(mode!=='montre')return;t+=dt;const p=Math.max(.3,.62-n*.03);if(t<0)return;const k=Math.floor(t/p);if(k>=suite.length){on=-1;mode='joue';return}const vu=t%p<p*.68?suite[k]:-1;if(vu!==on){on=vu;if(vu>=0)son(vu)}},
    dessin(){c.textAlign='center';c.fillStyle='#f1cf97';c.font='700 18px Figtree';c.fillText(mode==='montre'?'Regarde…':'À toi : '+i+' sur '+suite.length,W/2,oy-18);
      for(let k=0;k<4;k++){const[x,y]=zone(k);c.globalAlpha=on===k?1:.34;c.fillStyle=col[k];c.beginPath();c.roundRect(x,y,T,T,26);c.fill();if(on===k){c.strokeStyle='#fff';c.lineWidth=5;c.stroke()}
        c.fillStyle='#fff';const m=x+T/2,b=y+T/2;c.beginPath();c.moveTo(m-24,b-34);c.lineTo(m+24,b-34);c.quadraticCurveTo(m+24,b+8,m+4,b+8);c.lineTo(m+4,b+30);c.lineTo(m+18,b+36);c.lineTo(m-18,b+36);c.lineTo(m-4,b+30);c.lineTo(m-4,b+8);c.quadraticCurveTo(m-24,b+8,m-24,b-34);c.fill();c.globalAlpha=1}},
    bas(x,y){if(mode!=='joue')return;const k=[0,1,2,3].find(k=>{const[a,b]=zone(k);return x>a&&x<a+T&&y>b&&y<b+T});if(k===undefined)return;on=k;doux=.22;if(k!==suite[i])return h.fin(n);son(k);if(++i===suite.length){n++;h.pt(n);plus()}}}}},
 pong:{nom:"Pong de comptoir",duo:true,but:"Posez le téléphone à plat entre vous. Chacun glisse sa raquette de son côté. Premier à 3 points.",jeu(h){
   const{W,H,c}=h,L=78;let r=[W/2,W/2],s=[0,0],b,v,att,traine=[];const doigt={};
   const sert=k=>{b={x:W/2,y:H/2};const a=(Math.random()-.5)*1;v=[Math.sin(a)*250,Math.cos(a)*250*(k?-1:1)];att=.9;traine=[]};sert(Math.random()<.5?1:0);
   return{etat:()=>({b,r,s}),maj(dt){if((att-=dt)>0)return;traine.push({...b});if(traine.length>9)traine.shift();b.x+=v[0]*dt;b.y+=v[1]*dt;
      if(b.x<9){b.x=9;v[0]=Math.abs(v[0])}if(b.x>W-9){b.x=W-9;v[0]=-Math.abs(v[0])}
      [[0,H-46,1],[1,46,-1]].forEach(([k,y,d])=>{if(v[1]*d>0&&(b.y+9*d-y)*d>=0&&(b.y-14*d-y)*d<14&&Math.abs(b.x-r[k])<L/2+9){const f=Math.min(720,Math.hypot(...v)*1.08),a=(b.x-r[k])/(L/2)*.95;v=[Math.sin(a)*f,-d*Math.cos(a)*f];b.y=y-9*d;h.bip(k?620:480)}});
      const g=b.y>H+12?1:b.y<-12?0:-1;if(g>=0){s[g]++;h.bip(240);if(s[g]===3)h.fin(g);else sert(1-g)}},
    dessin(){c.strokeStyle='#f1cf9755';c.lineWidth=2;c.setLineDash([9,9]);c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();c.setLineDash([]);
      c.font='600 64px Fraunces';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffffff30';c.fillText(s[0],W/2,H*.7);c.save();c.translate(W/2,H*.3);c.rotate(Math.PI);c.fillText(s[1],0,0);c.restore();c.textBaseline='alphabetic';
      traine.forEach((p,i)=>{c.globalAlpha=i/22;c.fillStyle='#fff';c.beginPath();c.arc(p.x,p.y,8,0,7);c.fill()});c.globalAlpha=1;
      [[0,H-46,'#ee3f66'],[1,34,'#4f86f7']].forEach(([k,y,q])=>{c.fillStyle=q;c.beginPath();c.roundRect(r[k]-L/2,y,L,12,6);c.fill()});c.fillStyle='#fff3ec';c.beginPath();c.arc(b.x,b.y,9,0,7);c.fill()},
    bas(x,y,id){doigt[id]=y>H/2?0:1;this.glisse(x,y,id)},glisse(x,y,id){if(id in doigt)r[doigt[id]]=Math.max(L/2,Math.min(W-L/2,x))}}}},
 baston:{nom:"Bras de fer",duo:true,but:"Posez le téléphone à plat entre vous. Tapotez votre moitié le plus vite possible pour repousser l'autre.",jeu(h){
   const{W,H,c}=h;let m=H/2,vu=H/2,t=12,ondes=[],n=[0,0];
   return{maj(dt){t-=dt;vu+=(m-vu)*Math.min(1,dt*14);ondes.forEach(o=>o.a-=dt*2.4);ondes=ondes.filter(o=>o.a>0);if(m<H*.12)h.fin(0);else if(m>H*.88)h.fin(1);else if(t<=0)h.fin(m===H/2?(Math.random()<.5?0:1):m<H/2?0:1)},
    dessin(){c.fillStyle='#2453bd';c.fillRect(0,0,W,vu);c.fillStyle='#c41f43';c.fillRect(0,vu,W,H-vu);ondes.forEach(o=>{c.strokeStyle=`rgba(255,255,255,${o.a})`;c.lineWidth=4;c.beginPath();c.arc(o.x,o.y,18+(1-o.a)*46,0,7);c.stroke()});
      c.fillStyle='#f1cf97';c.fillRect(0,vu-4,W,8);c.beginPath();c.arc(vu?W/2:0,vu,31,0,7);c.fill();c.fillStyle='#2a0710';c.font='650 26px Fraunces';c.textAlign='center';c.textBaseline='middle';c.fillText(Math.max(0,Math.ceil(t)),W/2,vu+1);
      c.fillStyle='#ffffffd0';c.font='600 24px Fraunces';c.fillText('Tapote !',W/2,(vu+H)/2);c.save();c.translate(W/2,vu/2);c.rotate(Math.PI);c.fillText('Tapote !',0,0);c.restore();c.textBaseline='alphabetic'},
    bas(x,y){const k=y>vu?0:1;n[k]++;m+=(k?1:-1)*H*.012;ondes.push({x,y,a:1});if(n[k]%3===0)h.bip(k?500:400)}}}},

 // Lance un jeu en plein écran. fini(resultat) n'est pas appelé si on quitte avec la croix.
 lancer(id,noms,bip,fini){
   const g=ARC[id],el=document.createElement('div');el.className='arc'+(g.duo?' duo':'');
   el.innerHTML='<div class="arctop"><button aria-label="Quitter le jeu">'+ico('x')+'</button><strong></strong><b></b></div><div class="arczone"><canvas></canvas><div class="arcmsg"><h2></h2><p></p><button class="big"></button></div></div>';
   const q=s=>el.querySelector(s),cv=q('canvas'),msg=q('.arcmsg'),go=msg.querySelector('button');
   q('strong').textContent=noms.join(' contre ');q('b').textContent=g.duo?'':'0';document.body.append(el);
   const r=q('.arczone').getBoundingClientRect(),k=r.width/360,c=cv.getContext('2d'),dpr=Math.min(3,devicePixelRatio||1);
   cv.width=r.width*dpr;cv.height=r.height*dpr;
   let raf,der,j,act=false;const ferme=()=>{cancelAnimationFrame(raf);el.remove()};
   const h={W:360,H:r.height/k,c,mort:false,bip:f=>bip(f),pt:n=>q('b').textContent=n,fin(x){if(h.mort)return;h.mort=true;act=false;bip(110);
     setTimeout(()=>{msg.querySelector('h2').textContent=g.duo?noms[x]+' gagne !':x+' '+g.unite.replace(/s$/,x>1?'s':'');msg.querySelector('p').textContent='';go.textContent='Continuer';go.onclick=()=>{ferme();fini(x)};msg.hidden=false},g.duo?500:800)}};
   j=ARC.enCours=g.jeu(h);
   const peint=()=>{c.setTransform(k*dpr,0,0,k*dpr,0,0);c.clearRect(0,0,h.W,h.H);c.globalAlpha=1;j.dessin()};
   const boucle=t=>{const dt=Math.min(.034,(t-(der??t))/1000);der=t;if(act||h.mort&&id==='tour')j.maj(dt);peint();raf=requestAnimationFrame(boucle)};
   const pos=e=>[(e.clientX-r.left)/k,(e.clientY-r.top)/k,e.pointerId];
   cv.onpointerdown=e=>{e.preventDefault();if(act)j.bas(...pos(e))};cv.onpointermove=e=>{if(act)j.glisse?.(...pos(e))};
   el.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
   q('.arctop button').onclick=ferme;
   msg.querySelector('h2').textContent=g.nom;msg.querySelector('p').textContent=g.but;go.textContent='Jouer';
   go.onclick=()=>{msg.hidden=true;act=true;bip(660)};raf=requestAnimationFrame(boucle);
 }
};
const JEUX_ARC=['tour','bouchon','serpent','barman','memoire','pong','baston'];
