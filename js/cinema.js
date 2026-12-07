/* Restrained material effects respond to play. No flashing screen overlays;
   counts are bounded, simulation pauses with the game, reduced motion respected. */
(() => {
 const P=Tukloo.presentation,update=P.update,draw=P.draw,reduced=matchMedia('(prefers-reduced-motion: reduce)'),max=48;
 P.update=(g,dt,keys)=>{const previous=g.visual?.cinema?.on;update(g,dt,keys);const v=g.visual;if(!v)return;const fx=v.cinema||(v.cinema={on:g.p.on,vy:0,items:[],flags:{...g.w.flags}}),p=g.p,w=g.w;const burst=(x,y,n,kind)=>{if(reduced.matches)return;const rng=Tukloo.art.rng(Math.floor(g.t*120)+x);for(let i=0;i<n;i++)fx.items.push({x,y,vx:(rng()-.5)*90,vy:-15-rng()*65,age:0,life:.35+rng()*.6,kind});};
  if(p.on&&!previous&&fx.vy>210)burst(p.x+10,p.y+p.h,7,w.water.some(q=>p.x>q.x&&p.x<q.x+q.w)?'water':'chip');
  for(const gate of w.gates||[])if(w.flags[gate.flag]&&!fx.flags[gate.flag])burst(gate.x,Math.min(410,gate.y+gate.h-60),9,'spark');fx.flags={...w.flags};fx.on=p.on;fx.vy=p.vy;
  for(const q of fx.items){q.age+=dt;q.vy+=(q.kind==='water'?170:100)*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;}fx.items=fx.items.filter(q=>q.age<q.life).slice(-max);
 };
 P.draw=(c,g)=>{draw(c,g);const fx=g.visual?.cinema;if(!fx)return;c.save();for(const q of fx.items){c.globalAlpha=(1-q.age/q.life)*.65;c.fillStyle=q.kind==='water'?'#bad8dc':q.kind==='spark'?'#f2d19a':'#b1bba6';if(q.kind==='water'){c.beginPath();c.ellipse(q.x,q.y,1,2,0,0,Math.PI*2);c.fill();}else c.fillRect(q.x,q.y,q.kind==='spark'?2:1.4,1.3);}c.restore();};
})();
