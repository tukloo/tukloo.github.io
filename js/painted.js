/* Painted panorama assets with independently animated atmosphere and textured collision surfaces. */
(() => {
 const images={},textures=new Map(),oldBackground=Tukloo.art.background,oldPerson=Tukloo.art.person;
 for(const [biome,file]of [['forest','woods-painted.png'],['water','mill-painted.png']]){const img=new Image();images[biome]=img;img.onload=()=>window.dispatchEvent(new Event('tukloo-art-ready'));img.src='assets/'+file;}
 function background(c,width,height,biome,time=0,cam=0,menu=false){
  const img=images[biome];if(!img?.complete||!img.naturalWidth){oldBackground(c,width,height,biome,time,cam,menu);return;}
  c.save();c.scale(width/960,height/540);c.fillStyle='#091420';c.fillRect(0,0,960,540);
  const ratio=img.naturalWidth/img.naturalHeight,iw=540*ratio,travel=Math.max(0,iw-960),offset=menu?travel*.32:Math.min(travel,cam*.085);c.drawImage(img,-offset,0,iw,540);
  // Low, broad banks of fog drift independently of the painting.
  for(let i=0;i<5;i++){const x=((i*310+time*(4+i)+cam*.03)%1600)-330,y=345+i*34;const fog=c.createRadialGradient(x,y,4,x,y,240);fog.addColorStop(0,'rgba(139,178,192,'+(menu?.035:.045)+')');fog.addColorStop(1,'rgba(139,178,192,0)');c.save();c.translate(0,y);c.scale(1,.22);c.fillStyle=fog;c.fillRect(-400,-1600,1800,3000);c.restore();}
  const r=Tukloo.art.rng(191);for(let i=0;i<55;i++){const x=((r()*1000+Math.sin(time*.35+i)*12-cam*.12)%1000+1000)%1000,y=140+r()*330+Math.sin(time*.45+i)*7,alpha=(.25+Math.sin(time*1.2+i)*.2);c.fillStyle=i%7===0?'rgba(245,208,132,'+alpha+')':'rgba(204,220,224,'+alpha*.4+')';c.beginPath();c.arc(x,y,i%7===0?1.1:.55,0,Math.PI*2);c.fill();}
  if(biome==='water'){c.strokeStyle='#bdced620';c.lineWidth=.5;for(let i=0;i<25;i++){const x=i*43+Math.sin(i)*14,y=(i*73+time*95)%530;c.beginPath();c.moveTo(x,y);c.lineTo(x-1,y+8);c.stroke();}}
  if(menu){const gr=c.createLinearGradient(0,425,0,540);gr.addColorStop(0,'#07101900');gr.addColorStop(1,'#071019');c.fillStyle=gr;c.fillRect(0,425,960,115);person(c,700,490,1.15,0,1,true);}
  c.restore();
 }
 function texture(kind){if(textures.has(kind))return textures.get(kind);const cv=document.createElement('canvas');cv.width=256;cv.height=128;const c=cv.getContext('2d'),r=Tukloo.art.rng(kind==='wood'?915:kind==='earth'?358:122);
  c.fillStyle=kind==='wood'?'#293039':kind==='earth'?'#151e22':'#141e26';c.fillRect(0,0,256,128);
  for(let i=0;i<1100;i++){const x=r()*256,y=r()*128;c.fillStyle=i%3?'rgba(134,147,144,'+(r()*.09)+')':'rgba(0,6,11,'+(r()*.2)+')';c.fillRect(x,y,r()*9+1,r()*2+.3);}
  if(kind==='wood'){for(let y=10;y<128;y+=18){c.fillStyle='#0a121a';c.fillRect(0,y,256,2);c.strokeStyle='#8c8b7660';c.lineWidth=.5;c.beginPath();c.moveTo(0,y-1);c.bezierCurveTo(80,y-5,175,y+3,256,y-2);c.stroke();}}
  else if(kind==='earth'){for(let i=0;i<95;i++){const x=r()*256,y=r()*128;c.strokeStyle=i%3?'#63737124':'#040910aa';c.lineWidth=.4+r()*1.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+15,y-3,x+35+r()*35,y+8+r()*12);c.stroke();}for(let i=0;i<250;i++){c.fillStyle=i%2?'#82917b20':'#02091070';c.beginPath();c.ellipse(r()*256,r()*128,1+r()*4,.5+r()*2,r(),0,Math.PI*2);c.fill();}}
  else{for(let y=13;y<128;y+=25){c.strokeStyle='#050d14aa';c.lineWidth=2;c.beginPath();c.moveTo(0,y);c.lineTo(256,y);c.stroke();for(let x=(y%2)*20;x<256;x+=45+r()*20){c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y+25);c.stroke();}}}
  textures.set(kind,cv);return cv;
 }
 function platform(c,s,g){if(s.x+s.w<g.cam-30||s.x>g.cam+990)return;const wood=['wood','raft','lift','orbit','fragile'].includes(s.kind),r=Tukloo.art.rng(Math.floor(s.x)+Math.floor(s.y)*57),height=s.h;
  c.save();c.beginPath();c.moveTo(s.x,s.y);for(let x=0;x<s.w;x+=14)c.lineTo(s.x+x,s.y+(x===0?0:r()*1.5));c.lineTo(s.x+s.w,s.y);c.lineTo(s.x+s.w,s.y+height);c.lineTo(s.x,s.y+height);c.closePath();c.clip();c.fillStyle=c.createPattern(texture(wood?'wood':g.id===1?'earth':'rock'),'repeat');c.fillRect(s.x,s.y,s.w,height);
  const shade=c.createLinearGradient(0,s.y,0,s.y+Math.min(height,130));shade.addColorStop(0,wood?'#aab4ad23':'#929d8b33');shade.addColorStop(.3,'#050c1422');shade.addColorStop(1,'#030a12cc');c.fillStyle=shade;c.fillRect(s.x,s.y,s.w,height);c.restore();
  c.strokeStyle=wood?'#b4b09b80':g.id===1?'#94a28a70':'#9aadb080';c.lineWidth=1;c.beginPath();c.moveTo(s.x,s.y+.5);c.lineTo(s.x+s.w,s.y+.5);c.stroke();
  if(wood){for(let x=s.x+8;x<s.x+s.w;x+=30){c.fillStyle='#10141d';c.beginPath();c.arc(x,s.y+5,1.4,0,Math.PI*2);c.fill();}if(s.kind==='lift'){c.strokeStyle='#191f28';c.lineWidth=6;c.beginPath();c.moveTo(s.x+6,s.y);c.lineTo(s.x+6,50);c.moveTo(s.x+s.w-6,s.y);c.lineTo(s.x+s.w-6,50);c.stroke();}}
  else if(g.id===1&&s.h>50){for(let x=s.x+4;x<s.x+s.w;x+=18+r()*14){const len=8+r()*15;c.strokeStyle='#1b2b2c';c.lineWidth=1;c.beginPath();c.moveTo(x,s.y+1);c.quadraticCurveTo(x-3,s.y-len,x-6,s.y-len-4);c.stroke();for(let k=1;k<5;k++){const yy=s.y-k*len/5;c.beginPath();c.moveTo(x-k*.5,yy);c.lineTo(x-k*.5-5,yy-3);c.moveTo(x-k*.5,yy);c.lineTo(x-k*.5+4,yy-2);c.stroke();}}}
 }
 function person(c,x,y,scale=1,phase=0,facing=1,lantern=true,sister=false){
  // A cloth silhouette, articulated gait, and a warm rim around the lamp hand.
  c.save();c.translate(x,y);c.scale(scale*facing,scale);const swing=Math.sin(phase),stride=swing*7,bob=Math.abs(swing)*1.2;
  if(lantern){Tukloo.art.glow(c,22,-22,115);Tukloo.art.glow(c,22,-22,32,'rgba(255,215,137,');}
  c.translate(0,-bob);c.fillStyle='#080f19';c.beginPath();c.ellipse(0,-38,6.5,7.5,-.08,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(-6,-41);c.quadraticCurveTo(-3,-50,5,-43);c.lineTo(8,-38);c.lineTo(4,-39);c.lineTo(1,-43);c.fill();
  if(!sister){const open=Tukloo.art.eyeOpenness(Tukloo.game?.active?Tukloo.game.current.t:performance.now()/1000);c.save();c.fillStyle='#f5fff9';c.shadowColor='#d8f3eb';c.shadowBlur=2*open;c.beginPath();c.ellipse(0,-38,1.15,1.45*open,0,0,Math.PI*2);c.ellipse(4,-38,1.05,1.35*open,0,0,Math.PI*2);c.fill();c.restore();}
  c.beginPath();c.moveTo(-5,-31);c.quadraticCurveTo(-9,-24,-8,-13);c.quadraticCurveTo(1,-10,9,-14);c.lineTo(5,-31);c.closePath();c.fill();c.strokeStyle='#0a1220';c.lineWidth=4;c.lineCap='round';
  for(const side of [-1,1]){c.beginPath();c.moveTo(side*3,-14);c.quadraticCurveTo(side*4+stride*side*.4,-7,side*5-stride*side,-1);c.lineTo(side*7-stride*side,0);c.stroke();}
  c.beginPath();c.moveTo(-5,-28);c.quadraticCurveTo(-10,-23,-8-stride*.3,-17);c.moveTo(5,-28);c.quadraticCurveTo(12,-24,18,-24);c.stroke();
  c.fillStyle='#9a7960';c.beginPath();c.moveTo(-6,-32);c.lineTo(6,-31);c.lineTo(6,-28);c.lineTo(-7,-29);c.fill();c.fillStyle='#8c6a56';c.beginPath();c.moveTo(-5,-30);c.bezierCurveTo(-13,-28,-15-swing*2,-32,-21,-27);c.lineTo(-18,-23);c.quadraticCurveTo(-10,-28,-5,-27);c.fill();
  if(lantern){c.strokeStyle='#bba072';c.lineWidth=.9;c.beginPath();c.arc(22,-25,3,Math.PI,0);c.stroke();c.fillStyle='#2b231d';c.fillRect(17,-22,10,13);c.strokeRect(17,-22,10,13);c.fillStyle='#f0cd85';c.fillRect(19,-20,6,9);c.fillStyle='#fff0bc';c.fillRect(21,-18,2,6);c.strokeStyle='#bb9c6e';c.beginPath();c.moveTo(22,-21);c.lineTo(22,-10);c.stroke();}
  if(!lantern&&!sister){c.fillStyle='#151d24';c.fillRect(17,-22,10,13);c.strokeStyle='#887a65';c.lineWidth=.8;c.strokeRect(17,-22,10,13);c.fillStyle='#3b3d37';c.fillRect(18,-21,8,9);}
  if(sister){c.fillStyle='#080f19';c.beginPath();c.ellipse(-4,-38,6,10,-.2,0,Math.PI*2);c.fill();}c.restore();
 }
 function box(c,b,g){if(b.x+b.w<g.cam-30||b.x>g.cam+990)return;c.save();c.translate(b.x,b.y);const metal=b.kind==='weight'||b.kind==='copper',gradient=c.createLinearGradient(0,0,b.w,b.h);gradient.addColorStop(0,metal?'#87908a':'#9b8d6d');gradient.addColorStop(.15,metal?'#39464b':'#584f40');gradient.addColorStop(1,metal?'#15212b':'#26282a');c.fillStyle=gradient;c.fillRect(0,0,b.w,b.h);c.fillStyle=c.createPattern(texture('wood'),'repeat');c.globalAlpha=metal?.15:.45;c.fillRect(2,2,b.w-4,b.h-4);c.globalAlpha=1;c.strokeStyle=metal?'#9aaba77a':'#b6a58599';c.lineWidth=1;c.strokeRect(1,1,b.w-2,b.h-2);c.fillStyle=metal?'#172631':'#342e26';for(const x of [5,b.w-9]){c.fillRect(x,0,4,b.h);c.strokeStyle='#a9a69288';c.strokeRect(x,1,4,b.h-2);for(const y of [5,b.h-6]){c.fillStyle='#b0afa0';c.beginPath();c.arc(x+2,y,1.1,0,Math.PI*2);c.fill();}}if(!metal){c.strokeStyle='#887b6099';c.lineWidth=4;c.beginPath();c.moveTo(9,b.h-3);c.lineTo(b.w-9,3);c.stroke();c.fillStyle='#d8cba3';c.font='bold 8px Georgia';c.textAlign='center';c.fillText('II',b.w/2,13);}else{c.fillStyle='#bdaf83';c.font='bold 9px Georgia';c.textAlign='center';c.fillText(({1:'I',2:'II',3:'III',4:'IV'})[b.mass]||String(b.mass),b.w/2,b.h/2+3);}c.restore();}
 Tukloo.painted={background,platform,box,images};Tukloo.art.background=background;Tukloo.art.person=person;
})();
