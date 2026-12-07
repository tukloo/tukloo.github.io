/* Original painted marsh, with independent fireflies, reeds, glass and lantern colour. */
(() => {
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 function background(c,width,height,t,cam,menu){const I=Tukloo.painted.images;if(!I.marsh?.naturalWidth||!I.garden?.naturalWidth)return false;c.save();c.scale(width/960,height/540);const scene=(img,start,span)=>{const scale=Math.max(960/img.naturalWidth,540/img.naturalHeight)*1.02,w=img.naturalWidth*scale,h=img.naturalHeight*scale;c.drawImage(img,-(w-960)*clamp((cam-start)/span),-.01*h,w,h);};scene(I.marsh,0,8800);const blend=clamp((cam-6500)/2000);if(blend){c.globalAlpha=blend;scene(I.garden,7000,8440);c.globalAlpha=1;}
  for(let i=0;i<26;i++){const x=((i*97+t*(3+i%3)-cam*.23)%1100+1100)%1100-60,y=220+(i*43)%250+Math.sin(t*.8+i)*9,a=.15+Math.sin(t*1.4+i)*.12;Tukloo.art.glow(c,x,y,10,'rgba(168,228,193,');c.fillStyle='rgba(212,245,185,'+a+')';c.beginPath();c.arc(x,y,.75,0,Math.PI*2);c.fill();}
  const shift=((cam*.36)%370+370)%370;for(let i=-1;i<4;i++){const x=i*370-shift+100;c.strokeStyle='#0e383c80';c.lineWidth=1;for(let j=0;j<5;j++){const h=21+j*3,bend=Math.sin(t*1.1+i+j*.5)*4;c.beginPath();c.moveTo(x+j*5,506);c.quadraticCurveTo(x+j*5+bend,506-h*.5,x+j*5+bend*2,506-h);c.stroke();}}
  const shade=c.createLinearGradient(0,370,0,540);shade.addColorStop(0,'#0a263000');shade.addColorStop(1,'#061b2788');c.fillStyle=shade;c.fillRect(0,370,960,170);if(menu)Tukloo.art.person(c,700,480,1.1,0,1,true);c.restore();return true;
 }
 function glass(c,s,g){if(s.x+s.w<g.cam-30||s.x>g.cam+990)return;const cyan=s.flag?.toLowerCase().includes('cyan')||g.w.flags.cyan,color=cyan?'#8ce4e6':'#ebca8e';c.save();c.fillStyle=cyan?'#6dcdcf26':'#d9b26b24';c.fillRect(s.x,s.y,s.w,s.h);c.strokeStyle=color;c.lineWidth=1;c.strokeRect(s.x,s.y,s.w,s.h);for(let x=s.x+10;x<s.x+s.w;x+=23){c.strokeStyle=cyan?'#a5efea77':'#f1d99a66';c.beginPath();c.moveTo(x,s.y+2);c.lineTo(x+9,s.y+s.h-2);c.stroke();}c.restore();}
 function drawLantern(c,g){if(!g.w.flags.cyan)return;const p=g.p;c.save();Tukloo.art.glow(c,p.x+p.w/2+p.face*22,p.y+p.h-17,60,'rgba(113,220,230,');c.fillStyle='#a5eef1';c.fillRect(p.x+p.w/2+(p.face>0?19:-25),p.y+p.h-20,6,9);c.restore();}
 Tukloo.marshScenery={background,glass,drawLantern};
})();
