/* Accelerated drops collide only with decorative surface queries. Impacts and
   droplets are transient visual state; they never damage actors or change puzzles. */
(() => {
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function surface(g,x,from,to){const options=[];const w=g.w;
  for(const s of [...w.solids,...w.boxes,...(w.movers||[]),...w.bridges.filter(b=>w.flags[b.flag])])if(x>=s.x&&x<=s.x+s.w&&s.y>=from&&s.y<=to)options.push({y:s.y,water:-1});
  w.water.forEach((s,i)=>{if(x>=s.x&&x<=s.x+s.w&&s.y>=from&&s.y<=to)options.push({y:s.y,water:i});});return options.sort((a,b)=>a.y-b.y)[0]||null;
 }
 function update(g,dt){if(!['water','factory','copper'].includes(g.chapter.biome))return;const state=g.visual.weather||(g.visual.weather={clock:0,serial:0,drops:[],spray:[],impacts:[]});state.clock+=dt;
  while(state.clock>=.105){state.clock-=.105;const n=state.serial++,r=Tukloo.art.rng(8137+n*31),x=Math.floor(g.cam/140)*140+(n%8)*140+r()*70-40;state.drops.push({x,y:30+r()*85,vy:15+r()*35,r:.55+r()*.6,alpha:.3+r()*.35});}
  for(const d of state.drops){const y=d.y;d.vy=Math.min(690,d.vy+920*dt);d.y+=d.vy*dt;const hit=surface(g,d.x,y,d.y);if(hit){d.dead=true;const r=Tukloo.art.rng(Math.floor(d.x*7+g.t*120));state.impacts.push({x:d.x,y:hit.y,water:hit.water,age:0,life:hit.water>=0?1.1:.25,size:12+d.vy*.025});for(let i=0;i<(hit.water>=0?5:4);i++){const vx=(r()-.5)*(45+d.vy*.08),vy=-18-r()*(25+d.vy*.07);state.spray.push({x:d.x,y:hit.y-1,vx,vy,age:0,life:.18+r()*.2});}}if(d.y>565||d.x<g.cam-100||d.x>g.cam+1100)d.dead=true;}
  state.drops=state.drops.filter(d=>!d.dead).slice(-48);for(const s of state.spray){s.age+=dt;s.vy+=dt*650;s.x+=s.vx*dt;s.y+=s.vy*dt;}state.spray=state.spray.filter(s=>s.age<s.life).slice(-100);for(const r of state.impacts)r.age+=dt;state.impacts=state.impacts.filter(r=>r.age<r.life).slice(-32);
 }
 function draw(c,g){const w=g.visual?.weather;if(!w)return;c.save();c.lineCap='round';
  for(const d of w.drops){const tail=clamp(d.vy*.018,2,12);c.strokeStyle='rgba(190,222,237,'+d.alpha*.65+')';c.lineWidth=d.r*.7;c.beginPath();c.moveTo(d.x,d.y-tail);c.lineTo(d.x,d.y-1);c.stroke();c.fillStyle='rgba(223,241,246,'+d.alpha+')';c.beginPath();c.ellipse(d.x,d.y,d.r,d.r*1.35,0,0,Math.PI*2);c.fill();}
  for(const r of w.impacts){const t=r.age/r.life,y=r.water>=0?(g.w.water[r.water]?.y??r.y):r.y;c.strokeStyle='rgba(187,221,229,'+(1-t)*.4+')';c.lineWidth=.7;if(r.water>=0){c.beginPath();c.ellipse(r.x,y+1,2+t*r.size,.5+t*r.size*.15,0,0,Math.PI*2);c.stroke();if(t<.25){c.beginPath();c.moveTo(r.x-3,y);c.quadraticCurveTo(r.x-1,y-4*(1-t*4),r.x+1,y);c.quadraticCurveTo(r.x+3,y-3*(1-t*4),r.x+4,y);c.stroke();}}else{c.beginPath();c.ellipse(r.x,y,1+t*6,.4+t,0,0,Math.PI*2);c.stroke();}}
  for(const s of w.spray){c.strokeStyle='rgba(207,234,242,'+(1-s.age/s.life)*.45+')';c.lineWidth=.7;c.beginPath();c.moveTo(s.x-s.vx*.018,s.y-s.vy*.018);c.lineTo(s.x,s.y);c.stroke();}c.restore();
 }
 Tukloo.weather={surface,update,draw};
})();
