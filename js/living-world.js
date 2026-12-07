/* Living scenery is deterministic and decorative. It follows game time, so
   pausing freezes wingbeats, wind, ripples and the character's expression. */
(() => {
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=(n,m)=>((n%m)+m)%m,TAU=Math.PI*2;
 function flight(time,cam=0,biome='forest'){
  const mill=biome==='water'||biome==='factory',count=mill?9:12,result=[];
  for(let i=0;i<count;i++){const r=Tukloo.art.rng(3127+i*191+(mill?700:0)),depth=.18+(i%3)*.17,face=i%4===0?-1:1,speed=14+r()*22,phase=r()*TAU,seed=r()*1400;
   result.push({kind:mill||i>9?'bat':'bird',x:wrap(seed+time*speed*face-cam*depth,1400)-220,y:65+r()*155+Math.sin(time*.42+phase)*17+Math.sin(time*1.1+phase)*4,scale:.26+depth*.65,wing:Math.sin(time*(mill?10.8:6.5)+phase),bank:Math.sin(time*.7+phase)*.15,alpha:.3+depth*.9,face});
  }return result;
 }
 function flyer(c,b){c.save();c.translate(b.x,b.y);c.scale(b.face*b.scale,b.scale);c.rotate(b.bank);c.globalAlpha=b.alpha;c.fillStyle='#101e28';const lift=b.wing*10;
  if(b.kind==='bat'){
   for(const side of [-1,1]){c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(side*6,-9-lift,side*16,-5-lift);c.lineTo(side*12,2-lift*.4);c.quadraticCurveTo(side*9,-1-lift*.45,side*8,5-lift*.2);c.quadraticCurveTo(side*5,1-lift*.2,side*3,5);c.closePath();c.fill();}
   c.beginPath();c.ellipse(0,1,2,4,0,0,TAU);c.fill();c.beginPath();c.moveTo(-2,-2);c.lineTo(-2.5,-6);c.lineTo(0,-3);c.lineTo(2.5,-6);c.lineTo(2,-2);c.fill();
  }else{
   for(const side of [-1,1]){c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(side*3,-5-lift*.7,side*9,-7-lift,side*15,-5-lift);c.lineTo(side*10,-1-lift*.65);c.lineTo(side*7,2-lift*.35);c.quadraticCurveTo(side*3,4,0,2);c.closePath();c.fill();}
   c.beginPath();c.ellipse(0,1,4,1.8,0,0,TAU);c.fill();c.beginPath();c.arc(3.4,0,1.5,0,TAU);c.fill();c.beginPath();c.moveTo(4,-.4);c.lineTo(7,.5);c.lineTo(4,1);c.moveTo(-3,1);c.lineTo(-8,-1);c.lineTo(-6,2);c.lineTo(-8,4);c.closePath();c.fill();
  }c.restore();
 }
 function leaves(time,cam){const items=[];for(let i=0;i<17;i++){const r=Tukloo.art.rng(822+i*43),speed=10+r()*12;items.push({x:wrap(r()*1200+time*(7+r()*8)-cam*.3,1220)-130+Math.sin(time*.65+i)*14,y:wrap(r()*620+time*speed,620)-40,angle:time*(.4+r()*.6)+i,scale:.6+r()*.65,alpha:.18+r()*.28});}return items;}
 function background(c,width,height,biome,t=0,cam=0,menu=false){previous(c,width,height,biome,t,cam,menu);if(!['forest','water','factory','roots','marsh'].includes(biome))return;c.save();c.scale(width/960,height/540);
  for(const b of flight(t,cam,biome))flyer(c,b);
  if(!['water','factory'].includes(biome))for(const leaf of leaves(t,cam)){c.save();c.globalAlpha=leaf.alpha;c.translate(leaf.x,leaf.y);c.rotate(leaf.angle);c.scale(leaf.scale,Math.cos(leaf.angle)*.5+.6);c.fillStyle='#a5a675';c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(0,-3,5,0);c.quadraticCurveTo(0,4,-4,0);c.fill();c.restore();}
  c.restore();
 }
 function foreground(c,g){const {w,p}=g,t=g.t,forest=g.chapter.biome==='forest';if(!forest&&!w.mill&&!w.factory&&!w.giant)return;
  // Each stem is rooted to a real bank, not to the camera or the player.
  for(const s of w.solids){if(s.h<50||s.x+s.w<g.cam||s.x>g.cam+960)continue;const spacing=forest?155:245,start=s.x+28;for(let x=start;x<s.x+s.w-16;x+=spacing){if(x<g.cam-35||x>g.cam+995)continue;const r=Tukloo.art.rng(Math.floor(x)*17),root=clamp(x+(r()-.5)*(forest?70:100),s.x+10,s.x+s.w-10),height=(forest?13:17)+r()*13,bend=Math.sin(t*.85+x*.017)*3+Math.sin(t*1.4+x)*.8;c.save();c.strokeStyle=forest?'#6d8a6b75':'#6b96937a';c.lineWidth=.8;
    for(let j=-1;j<=1;j++){const tip=root+j*4+bend;c.beginPath();c.moveTo(root,s.y);c.quadraticCurveTo(root+j*3,s.y-height*.5,tip,s.y-height+j*3);c.stroke();if(forest)for(let k=1;k<5;k++){const u=k/5,y=s.y-height*u;c.beginPath();c.moveTo(root+(tip-root)*u*u,y);c.quadraticCurveTo(root-6+u*bend,y-4,root-6+u*bend,y-5);c.moveTo(root+(tip-root)*u*u,y);c.quadraticCurveTo(root+5+u*bend,y-3,root+6+u*bend,y-4);c.stroke();}}
    c.restore();}}
  const light=g.visual?.lampGlow??(w.flags.lanternOff?0:1);if(light>.02){for(let i=0;i<2;i++){const x=p.x+p.w/2+22+Math.sin(t*1.3+i*3)*15,y=p.y+p.h-29+Math.cos(t*1.8+i)*11,wing=1+Math.sin(t*28+i)*.8;c.save();c.globalAlpha=light*.45;c.fillStyle='#dcd4b2';c.beginPath();c.ellipse(x-1,y,wing,1,-.6,0,TAU);c.ellipse(x+1,y,wing,1,.6,0,TAU);c.fill();c.restore();}}
 }
 function expression(g){const {p,w}=g,v=g.visual||{},d=v.focus;let curiosity=0,fear=0,target=d;
  if(d){const known=!!(w.flags[d.id||d.flag]||w.flags['note_'+d.id]);curiosity=(known?.24:.95)*(1-clamp((v.interestAge||0)/9,0,.8));}
  for(const m of [...(w.memories||[]),...(w.expedition?(w.items||[]).filter(q=>!w.flags[q.key]).map(q=>({...q,id:'item-'+q.key})):[])]){if(g.collected.includes(m.id))continue;const dist=Math.hypot(p.x+10-m.x,p.y+20-m.y),interest=clamp(1-dist/170,0,1);if(interest>curiosity){curiosity=interest;target={x:m.x,y:m.y+25};}}
  for(const b of [...(w.expedition?[w.skate,w.wisp]:[]),...(w.creatures||[]),...(w.watchers||[]),...(w.enemies||[]).map(e=>({...e,alert:e.state==='aim'?.7:e.state==='fire'?1:0}))]){if(b.state==='trapped')continue;const dist=Math.hypot(p.x+10-b.x,p.y+p.h-b.y);const alarm=b.state==='hunt'?1:b.state==='listen'?.7:b.alert||0;fear=Math.max(fear,clamp(1-dist/300,0,1)*alarm);}
  if(w.giant&&w.owl?.state==='hunt'&&Math.abs(w.owl.x-p.x)<450)fear=Math.max(fear,.75);if(w.pursuit?.active||w.expedition&&w.surge?.active)fear=Math.max(fear,.9);if(w.factory&&w.boss?.hp>0&&Math.abs(w.boss.x-p.x)<850)fear=Math.max(fear,.75);curiosity=Math.max(curiosity,(v.pulse||0)*.85);
  const pupil=clamp(.54+curiosity*.37+fear*.28-(w.flags.lanternOff?0:.06),.43,1.03);
  return {curiosity,fear,pupil,gazeX:target?clamp((target.x-p.x-10)*p.face/180,-.3,.38):.12+Math.min(.15,Math.abs(p.vx)/1300),gazeY:target?clamp((target.y-30-(p.y+p.h-38))/200,-.3,.35):clamp(p.vy/1200,-.25,.35)};
 }
 function updateExpression(g,dt){const v=g.visual,target=expression(g);v.eye=v.eye||{pupil:.54,curiosity:0,fear:0,gazeX:.12,gazeY:0};for(const k of Object.keys(target))v.eye[k]+=(target[k]-v.eye[k])*(1-Math.exp(-dt*(k==='pupil'?3.5:5)));v.lampGlow+=(Number(!g.w.flags.lanternOff)-v.lampGlow)*(1-Math.exp(-dt*4));}
 const previous=Tukloo.art.background;Tukloo.art.background=background;Tukloo.living={flight,leaves,background,foreground};Tukloo.appearance={expression,update:updateExpression};
})();
