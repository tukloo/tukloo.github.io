/* Articulated poses are visual only. Collision and input windows stay in game physics. */
(() => {
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
 function update(g,dt){const v=g.visual,p=g.p;v.motion=v.motion||{speed:0,phase:0};v.motion.speed+=(Math.abs(p.vx)-v.motion.speed)*(1-Math.exp(-dt*11));if(p.on)v.motion.phase+=dt*v.motion.speed*.065;}
 function bat(g){const t=g.t-(g.visual?.batAt??-100),ready=g.w.flags.gun?-.35:.2,restX=g.w.flags.gun?-12:12;if(t<0||t>.43)return {active:false,angle:ready,x:restX,y:-24,progress:0};const strike=ease((t-.03)/.13),recovery=ease((t-.27)/.16);return {active:true,angle:(-1.18+strike*3.03)*(1-recovery)+ready*recovery,x:14*(1-recovery)+restX*recovery,y:-24+Math.sin(strike*Math.PI)*2,progress:clamp(t/.43)};}
 function pose(g,phase=0){const p=g?.p,run=clamp((g?.visual?.motion?.speed??Math.abs(p?.vx||0))/205),cycle=g?.visual?.motion?.phase??phase,time=g?.t||0,air=p&&!p.on&&Math.abs(p.vy)>25,b= g?.w.factory?bat(g):null;
  const feet=[-1,1].map((side,i)=>{const t=(((cycle+i*Math.PI)%(Math.PI*2))+Math.PI*2)%(Math.PI*2),u=(t%Math.PI)/Math.PI;let x=t<Math.PI?8-16*u:-8+16*u,y=t<Math.PI?-1:-1-Math.sin(u*Math.PI)*6;x=x*run+side*4*(1-run);if(air){x=side*(p.vy<0?6:5);y=p.vy<0?(i? -5:-9):-2;}return {x,y,side};});
  return {feet,bob:air?0:run*(1-Math.cos(cycle*2))*.5+Math.sin(time*1.9)*.25*(1-run),lean:clamp((p?.vx||0)/205,-1,1)*.065,run,air,bat:b};
 }
 function leg(c,hip,foot,amount=1){const dx=foot.x-hip.x,dy=foot.y-hip.y,d=Math.max(.01,Math.hypot(dx,dy)),bend=Math.sqrt(Math.max(0,8.8*8.8-d*d/4))*amount,kx=(hip.x+foot.x)/2-dy/d*bend*.72,ky=(hip.y+foot.y)/2+dx/d*bend*.72;c.beginPath();c.moveTo(hip.x,hip.y);c.lineTo(kx,ky);c.lineTo(foot.x,foot.y);c.stroke();}
 Tukloo.motion={update,pose,bat,leg};
})();
