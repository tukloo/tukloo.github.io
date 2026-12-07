/* Deterministic, layered canvas art. All artwork is generated locally. */
(() => {
  const TAU=Math.PI*2, cache=new Map();
  const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function path(c,pts,fill){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill();}
  function pine(c,x,y,h,r,color){
    c.fillStyle=color;c.beginPath();c.moveTo(x-h*.017,y-h);c.lineTo(x+h*.018,y);c.lineTo(x-h*.027,y);c.fill();
    // Uneven branch fans and fine twig tips avoid repeated geometric triangles.
    for(let i=0;i<29;i++){const f=i/29,yy=y-h+h*f,ww=h*(.012+.17*f)*(r()*.35+.8);for(const side of [-1,1]){c.beginPath();c.moveTo(x,yy-h*.055);for(let j=1;j<=7;j++){const q=j/7;c.lineTo(x+side*ww*q,yy-h*.025*q+r()*h*.012);c.lineTo(x+side*ww*(q-.04),yy+h*(.008+r()*.018));}c.lineTo(x+side*ww*.56,yy+h*.017);c.lineTo(x,yy+h*.045);c.closePath();c.fill();c.strokeStyle=color;c.lineWidth=Math.max(.5,h*.0014);for(let j=0;j<6;j++){const q=.22+j*.13;c.beginPath();c.moveTo(x+side*ww*q,yy);c.lineTo(x+side*ww*(q+.13),yy-h*(.018+r()*.015));c.stroke();}}}
  }
  function branch(c,x,y,len,angle,width,depth,r,color){
    const ex=x+Math.cos(angle)*len,ey=y+Math.sin(angle)*len;
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(angle-.12)*len*.5,y+Math.sin(angle-.12)*len*.5,ex,ey);c.stroke();
    if(depth>0){branch(c,ex,ey,len*(.61+r()*.12),angle-.3-r()*.4,width*.64,depth-1,r,color);branch(c,ex,ey,len*(.6+r()*.12),angle+.3+r()*.5,width*.62,depth-1,r,color);}
  }
  function makeLayer(biome,layer){
    const cv=document.createElement('canvas');cv.width=1600;cv.height=650;const c=cv.getContext('2d'),r=rng(144+layer*797+biome.length*77);
    const colors=biome==='mine'?['#626452','#454d42','#29342c','#11201b']:biome==='tower'?['#74898c','#4e686d','#2a464b','#142e32']:biome==='water'?['#628b81','#416b64','#234b43','#102d29']:['#6d9181','#486d5c','#294b3c','#0e2921'];
    const color=colors[layer];
    if(biome==='mine'){
      for(let x=-100;x<1700;x+=150+r()*170){const h=250+r()*400;c.fillStyle=color;c.fillRect(x,650-h,18+layer*6,h);path(c,[[x-80,650-h],[x+140,650-h-20],[x+140,650-h+8],[x-80,650-h+28]],color);for(let k=0;k<5;k++){c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.moveTo(x+10,k*110);c.lineTo(x+100,k*110+100);c.stroke();}}
    }else if(['sky','tower','storm'].includes(biome)){
      c.beginPath();c.moveTo(0,650);for(let x=0;x<=1600;x+=50)c.lineTo(x,420+Math.sin(x*.007+layer)*75+r()*35+layer*25);c.lineTo(1600,650);c.fillStyle=color;c.fill();
      for(let x=60;x<1600;x+=330+r()*190){const y=500+r()*70;path(c,[[x-35,y],[x-22,y-85-r()*80],[x+4,y-130-r()*110],[x+30,y]],color);if(biome==='storm')branch(c,x,y,90,-1.6,5,3,r,color);}
    }else if(biome==='observatory'){
      for(let x=-80;x<1650;x+=290+r()*200){const y=500+r()*60,h=80+r()*130;c.fillStyle=color;c.fillRect(x,y-h,100,h+70);c.beginPath();c.arc(x+50,y-h,50,Math.PI,0);c.fill();for(let i=0;i<3;i++){c.fillStyle='#819bb516';c.fillRect(x+17+i*25,y-h+20,7,25);}c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.moveTo(x+50,y-h-50);c.lineTo(x+50,y-h-95);c.stroke();}
    }else if(biome==='roots'){
      for(let x=-60;x<1650;x+=280+r()*160){const y=620,h=170+r()*170;branch(c,x,y,h,-1.5,22+layer*9,5,r,color);c.strokeStyle=color;c.lineWidth=12+layer*7;c.beginPath();c.moveTo(x-140,650);c.bezierCurveTo(x+80,560,x+130,460,x+80,370);c.stroke();}
    }else if(biome==='marsh'||biome==='water'){
      for(let x=-80;x<1680;x+=220+r()*230){const y=540+r()*60;branch(c,x,y,95+r()*80,-1.5,5+layer*2,biome==='water'?4:3,r,color);if(biome==='water'&&layer<2)pine(c,x+110,y,200+r()*160,r,color);c.strokeStyle=color;c.lineWidth=1;for(let j=0;j<20;j++){c.beginPath();c.moveTo(x+j*8,y+20);c.quadraticCurveTo(x+j*8-4,y-20,x+j*8+6,y-40-r()*30);c.stroke();}}
    }else{
      for(let x=-80;x<1680;x+=(biome==='frost'?200:75)+r()*125){const h=(180+r()*270)*(layer===3?1.5:1),y=520+r()*80;pine(c,x,y,h,r,color);if(r()>.58)branch(c,x+35,y,90+layer*28,-Math.PI/2,5+layer*3,4,r,color);}
    }
    c.fillStyle=color;c.beginPath();c.moveTo(0,650);for(let x=0;x<=1600;x+=20)c.lineTo(x,535+Math.sin(x*.007+layer)*18+r()*9);c.lineTo(1600,650);c.fill();
    return cv;
  }
  function glow(c,x,y,r,color='rgba(244,206,133,'){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'.4)');g.addColorStop(.18,color+'.13)');g.addColorStop(1,color+'0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function wheel(c,x,y,r,t){c.save();c.translate(x,y);c.rotate(t);c.strokeStyle='#11241fd9';c.lineWidth=9;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.lineWidth=4;c.beginPath();c.arc(0,0,r-13,0,TAU);c.stroke();for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillStyle='#172d27';c.fillRect(-4,0,8,r);c.fillRect(-15,r-6,30,13);}c.restore();}
  function tower(c,x,y,s,lit){c.save();c.translate(x,y);c.scale(s,s);path(c,[[-28,0],[-20,-190],[20,-190],[30,0]],'#203c36');c.fillStyle='#132d28';c.fillRect(-27,-218,54,31);path(c,[[-38,-219],[0,-242],[38,-219]],'#10281f');c.fillRect(-35,-190,70,7);for(let j=0;j<4;j++){c.fillStyle='#10291f';c.fillRect(-2,-j*45-25,5,14);}c.fillStyle=lit?'#e5d2a0':'#799584';c.fillRect(-17,-214,34,20);if(lit){glow(c,0,-203,100);const g=c.createLinearGradient(0,0,400,0);g.addColorStop(0,'#edd6a633');g.addColorStop(1,'#edd6a600');path(c,[[0,-211],[550,-290],[550,-100],[0,-197]],g);}c.restore();}
  function eyeOpenness(time){const t=((time%9.6)+9.6)%9.6;for(const start of [3.1,8.2])if(t>=start&&t<start+.18)return Math.max(.035,1-Math.sin((t-start)/.18*Math.PI));return 1;}
  function eyes(c,time){const open=eyeOpenness(time),g=Tukloo.game?.active?Tukloo.game.current:null,eye=g?.visual?.eye,gaze=eye?.gazeX??.12,down=eye?.gazeY??0,size=eye?.pupil??.54;c.save();for(const [x,rx,ry]of [[-.5,1.7,2.3],[4.4,1.5,2.1]]){c.save();c.beginPath();c.ellipse(x,-38,rx,ry*open,0,0,TAU);c.fillStyle='#f5fff9';c.shadowColor='#d8f3eb';c.shadowBlur=1.8*open;c.fill();c.shadowBlur=0;c.clip();c.fillStyle='#10232d';c.beginPath();c.ellipse(x+gaze,-38+down,size,1.13*(size/.65)*open,0,0,TAU);c.fill();if(open>.3){c.fillStyle='#b5cfce';c.beginPath();c.arc(x+gaze-.2,-38.5+down,.22,0,TAU);c.fill();}c.restore();}c.restore();}
  function shoe(c,x,y,tilt=0){c.save();c.translate(x,y);c.rotate(tilt);c.fillStyle='#b12f3b';c.beginPath();c.moveTo(-2.8,-4.5);c.lineTo(1.7,-4.5);c.lineTo(2.2,-2.8);c.quadraticCurveTo(6,-3,6.3,-.4);c.quadraticCurveTo(2.4,1,-3,0);c.closePath();c.fill();c.strokeStyle='#521c28';c.lineWidth=1;c.beginPath();c.moveTo(-3,.2);c.quadraticCurveTo(1.5,1.4,6.2,.1);c.stroke();c.strokeStyle='#e29b8a';c.lineWidth=.55;c.beginPath();c.moveTo(-1.8,-3.7);c.lineTo(.8,-3.7);c.moveTo(.3,-2.8);c.lineTo(2,-2.6);c.stroke();c.restore();}
  function scarfPoints(time,phase=0,speed=0){const top=[],bottom=[],motion=Math.min(1,Math.abs(speed)/205),length=27+motion*8;for(let i=0;i<=10;i++){const u=i/10,x=-5-u*length,y=-29+Math.sin(time*6.7-u*6+phase*.08)*(1+u*3.5+motion*2)*u-Math.sin(u*Math.PI)*motion*2,width=3.6-u*2;top.push([x,y]);bottom.push([x,y+width]);}return [...top,...bottom.reverse()];}
  function scarf(c,phase=0,sister=false){const g=Tukloo.game?.active?Tukloo.game.current:null,time=g?g.t:performance.now()/1000,points=scarfPoints(time,phase,g?.p.vx||0);c.fillStyle=sister?'#bd987d':'#ad6250';c.fillRect(-6,-32,13,4);path(c,points,c.fillStyle);c.strokeStyle='#e3a77a66';c.lineWidth=.65;c.beginPath();points.slice(0,11).forEach(([x,y],i)=>i?c.lineTo(x,y+.4):c.moveTo(x,y+.4));c.stroke();}
  function person(c,x,y,scale=1,phase=0,facing=1,lantern=true,sister=false){
    c.save();c.translate(x,y);c.scale(scale*facing,scale);const step=Math.sin(phase)*6,bob=Math.abs(Math.sin(phase))*.9;c.translate(0,-bob);
    if(lantern)glow(c,20,-20,100);
    c.fillStyle='#071713';c.beginPath();c.arc(0,-38,7,0,TAU);c.fill();path(c,[[-6,-31],[5,-31],[8,-13],[-8,-13]],'#081914');
    if(!sister)eyes(c,Tukloo.game?.active?Tukloo.game.current.t:performance.now()/1000);
    c.strokeStyle='#071713';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-4,-14);c.lineTo(-6+step,-1);c.moveTo(4,-14);c.lineTo(5-step,-1);c.moveTo(-5,-28);c.lineTo(-8-step*.5,-17);c.moveTo(5,-27);c.lineTo(16,-21);c.stroke();
    if(!sister){shoe(c,-6+step,-1,-Math.sin(phase)*.08);shoe(c,5-step,-1,Math.sin(phase)*.08);}
    scarf(c,phase,sister);
    if(sister){c.fillStyle='#071713';c.beginPath();c.ellipse(-4,-38,7,10,-.4,0,TAU);c.fill();}else if(lantern){c.strokeStyle='#d1b77e';c.lineWidth=1;c.strokeRect(16,-20,8,11);c.beginPath();c.arc(20,-22,3,Math.PI,0);c.stroke();c.fillStyle='#f8dfa1';c.fillRect(18,-18,4,7);}
    c.restore();
  }
  function background(c,w,h,biome,t=0,cam=0,menu=false){
    c.save();c.scale(w/960,h/540);
    const chapter=Tukloo.chapters.find(x=>x.biome===biome),p=chapter.palette;
    const bg=c.createLinearGradient(0,0,0,540);bg.addColorStop(0,p[0]);bg.addColorStop(.64,p[1]);bg.addColorStop(1,p[0]);c.fillStyle=bg;c.fillRect(0,0,960,540);
    const moon=c.createRadialGradient(680,170,5,680,170,260);moon.addColorStop(0,p[2]+'65');moon.addColorStop(1,p[2]+'00');c.fillStyle=moon;c.fillRect(0,0,960,540);
    c.fillStyle=p[2]+'88';c.beginPath();c.arc(684,142,biome==='tower'?24:34,0,TAU);c.fill();
    for(let l=0;l<4;l++){
      const key=biome+l;if(!cache.has(key)){cache.set(key,makeLayer(biome,l));while(cache.size>8)cache.delete(cache.keys().next().value);}
      const speed=[.08,.17,.29,.43][l],offset=((cam*speed)%1600+1600)%1600;
      c.globalAlpha=[.33,.48,.69,.83][l];c.drawImage(cache.get(key),-offset,-80);c.drawImage(cache.get(key),1600-offset,-80);c.globalAlpha=1;
      if(l<3){const fog=c.createLinearGradient(0,260,0,540);fog.addColorStop(0,p[2]+'00');fog.addColorStop(.65,p[2]+['15','16','10'][l]);fog.addColorStop(1,p[2]+'00');c.fillStyle=fog;c.fillRect(0,250,960,290);}
      if(l===1){
        if(biome==='water'){path(c,[[540,432],[540,260],[700,225],[800,270],[800,432]],'#2b4941');path(c,[[520,263],[670,210],[820,265]],'#233e36');c.fillStyle='#73917a';c.fillRect(609,288,28,41);wheel(c,778,391,76,t*.09);}
        if(biome==='mine'){c.save();c.translate(710,215);c.rotate(t*.03);c.strokeStyle='#6e755c88';c.lineWidth=20;c.beginPath();c.arc(0,0,120,0,TAU);c.stroke();for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillStyle='#53634f';c.fillRect(-12,110,24,27);}c.restore();}
        if(biome==='tower'||biome==='storm')tower(c,720,435,1.4,menu&&biome==='tower');
        if(biome==='marsh'){for(let i=0;i<7;i++){const x=480+i*52,y=430-Math.sin(i)*12;path(c,[[x,y],[x-22,y-90-i*11],[x+4,y-135-i*9],[x+24,y-40]],'#94b7a34a');c.strokeStyle='#c4dbb544';c.beginPath();c.moveTo(x+4,y-135-i*9);c.lineTo(x,y);c.stroke();}}
        if(biome==='roots'){for(let i=0;i<5;i++)branch(c,400+i*90,600,180+i*20,-1.2-i*.1,22,4,rng(80+i),'#5a583b88');}
        if(biome==='observatory'){c.fillStyle='#33445c';c.fillRect(540,300,260,150);c.beginPath();c.arc(670,300,130,Math.PI,0);c.fill();c.strokeStyle='#8d9bab55';c.lineWidth=3;c.beginPath();c.ellipse(670,220,160,40,-.6,0,TAU);c.stroke();path(c,[[630,270],[735,170],[752,188],[650,290]],'#879caa88');}
        if(biome==='sky'){for(let i=0;i<4;i++){const x=520+i*100;c.strokeStyle='#6f8c7b';c.lineWidth=4;c.beginPath();c.moveTo(x,440);c.lineTo(x,240-i*23);c.stroke();c.save();c.translate(x,240-i*23);c.rotate(t*.3+i);for(let k=0;k<3;k++){c.rotate(TAU/3);path(c,[[0,0],[4,-65],[20,-70],[8,-7]],'#778e7588');}c.restore();}}
      }
    }
    // Long shafts of light cut through the canopy.
    c.save();c.globalCompositeOperation='screen';for(let i=0;i<3;i++){const x=520+i*100;const ray=c.createLinearGradient(x,0,x-140,520);ray.addColorStop(0,'#c3d8b900');ray.addColorStop(.6,'#c3d8b909');ray.addColorStop(1,'#c3d8b900');path(c,[[x,0],[x+25,0],[x-110,540],[x-270,540]],ray);}c.restore();
    const r=rng(811);for(let i=0;i<37;i++){const x=(r()*1000+Math.sin(t*.2+i)*15)%960,y=180+r()*310+Math.sin(t*.4+i)*8;c.fillStyle=i%4===0?'#f1d79288':'#c2d2ba30';c.beginPath();c.arc(x,y,i%4===0?1.2:.6,0,TAU);c.fill();}
    if(biome==='water'){const water=c.createLinearGradient(0,420,0,540);water.addColorStop(0,'#49777b88');water.addColorStop(1,'#0d262d');c.fillStyle=water;c.fillRect(0,448,960,92);for(let i=0;i<20;i++){c.fillStyle='#afc9ba18';c.fillRect((i*73+t*7)%1050-40,453+i*4,20+i*2,.7);}}
    if(biome==='tower'||biome==='storm'){c.strokeStyle='#c8dbd723';c.lineWidth=.7;for(let i=0;i<55;i++){let x=(i*83-t*135)%1040,y=(i*43+t*180)%540;c.beginPath();c.moveTo(x,y);c.lineTo(x-13,y+21);c.stroke();}}
    if(biome==='frost'){c.fillStyle='#d1e8dd55';for(let i=0;i<65;i++){const x=(i*71+t*8)%960,y=(i*31+t*11)%540;c.beginPath();c.arc(x,y,1+(i%3)*.3,0,TAU);c.fill();}path(c,[[0,480],[220,466],[410,482],[680,462],[960,480],[960,540],[0,540]],'#92b2b369');}
    if(menu){
      path(c,[[0,520],[100,490],[200,510],[310,485],[420,501],[560,470],[650,478],[720,461],[780,478],[850,466],[960,475],[960,540],[0,540]],'#0b2119');
      const rr=rng(555);for(let x=0;x<960;x+=4){const yy=485+Math.sin(x*.01)*12;c.strokeStyle='#162c21';c.lineWidth=1;c.beginPath();c.moveTo(x,540);c.quadraticCurveTo(x-5,yy,x+rr()*15-8,yy-rr()*20);c.stroke();}
      if(biome==='forest'){branch(c,900,560,210,-1.64,23,5,rng(55),'#0c241c');pine(c,100,560,650,rng(123),'#0b211b');}
      Tukloo.art.person(c,biome==='forest'?697:455,biome==='forest'?478:490,1.25,0,1,true);
      const vignette=c.createRadialGradient(520,270,150,480,280,660);vignette.addColorStop(0,'#07171300');vignette.addColorStop(1,'#071713c0');c.fillStyle=vignette;c.fillRect(0,0,960,540);
    }
    c.restore();
  }
  Tukloo.art={background,person,glow,path,wheel,tower,rng,pine,branch,eyeOpenness,eyes,shoe,scarf,scarfPoints};
})();
