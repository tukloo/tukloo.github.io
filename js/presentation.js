/* Presentation never changes puzzle state or collision. All reading slots are
   screen-anchored; only physical labels and highlights belong to world space. */
(() => {
 const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const text=(id,value)=>{const e=$(id);if(e&&e.textContent!==value)e.textContent=value;};
 const achievements=['sun','moon','star','loomSolved','intakeOpen','pressureLock','cageCaught','cageRaised','basinDrained','basinKey','archiveOpen','ratchet','boilerKey','yardOver','loading','forge','crossfire','crane','relay','generator','roofOver','umpire'];
 function log(g,copy){g.messageLog=g.messageLog||[];if(g.messageLog.at(-1)!==copy)g.messageLog.push(copy);g.messageLog=g.messageLog.slice(-6);}
 function init(g){g.messageLog=g.messageLog||[];g.visual={particles:[],on:g.p.on,vy:0,squash:0,step:g.step,flags:{...g.w.flags},noteKey:'',noteAge:0,noteText:'',noteUntil:0,focus:null,pulse:0,interestKey:'',interestAge:0,lampGlow:Number(!g.w.flags.lanternOff),eye:{pupil:.54,curiosity:0,fear:0,gazeX:.12,gazeY:0}};g.storyText='';g.storyKind='';g.storyQueue=[];text('story-caption','');$('story-caption').classList.add('hidden');$('game-viewport').classList.remove('has-caption');text('adventure-status','');$('adventure-status').dataset.recording='false';text('game-prompt','');$('game-prompt').classList.add('hidden');hud(g);}
 function renderStory(g){const v=g.visual,copy=g.captionTime>0?g.storyText:g.t<(v?.noteUntil||0)?v.noteText:'';const visible=Tukloo.hud?Tukloo.hud.caption(copy,g):copy;text('story-caption',visible);$('story-caption').classList.toggle('hidden',!visible);$('game-viewport').classList.toggle('has-caption',!!visible);}
 function caption(g,copy,duration=4,kind='event'){
  if(!copy)return;
  if(kind==='checkpoint'&&g.captionTime>0)return; // The checkpoint has its own persistent indicator.
  if(kind!=='retry'&&g.captionTime>0&&g.storyKind==='memory'&&kind!=='memory'){
   if(!g.storyQueue.some(n=>n.copy===copy))g.storyQueue.push({copy,duration,kind});g.storyQueue=g.storyQueue.slice(-3);return;
  }
  if(kind==='retry')g.storyQueue=[];
  log(g,copy);g.storyText=copy;g.storyKind=kind;g.captionTime=Math.max(duration,Math.min(8,copy.split(/\s+/).length*.17+1.2));renderStory(g);
 }
 function tickStory(g,dt){if(g.captionTime>0){g.captionTime=Math.max(0,g.captionTime-dt);if(!g.captionTime&&g.storyQueue.length){const next=g.storyQueue.shift();caption(g,next.copy,next.duration,next.kind);}}
  const v=g.visual;if(!v)return;
  const sign=(g.w.signs||[]).filter(s=>Math.abs(g.p.x+10-(s.x+80))<175&&Math.abs(g.p.y+g.p.h-s.y)<85).sort((a,b)=>Math.abs(g.p.x-a.x-80)-Math.abs(g.p.x-b.x-80))[0];
  const key=sign?.text||'';if(key!==v.noteKey){v.noteKey=key;v.noteAge=0;}else v.noteAge+=dt;
  if(key&&v.noteAge>.45){if(v.noteText!==key)log(g,key);v.noteText=key;v.noteUntil=g.t+3.5;}renderStory(g);
 }
 function particles(g,x,y,count,kind='dust'){
  const v=g.visual;if(!v)return;const rand=Tukloo.art.rng(Math.floor(g.t*120)*73+g.step+count);for(let i=0;i<count;i++){const angle=rand()*Math.PI*2,speed=kind==='solve'?18+rand()*38:10+rand()*22;v.particles.push({x,y,vx:Math.cos(angle)*speed,vy:kind==='solve'?Math.sin(angle)*speed-20:-8-rand()*20,age:0,life:kind==='solve'?.8+rand()*.5:.3+rand()*.35,r:kind==='solve'?1+rand():.7+rand()*1.2,kind});}if(v.particles.length>100)v.particles.splice(0,v.particles.length-100);
 }
 function nearest(g,keys={}){const p=g.p,candidates=g.w.relics||g.w.devices||[];const box=g.w.boxes.filter(b=>Math.abs(p.x+p.w/2-b.x-b.w/2)<b.w/2+35&&Math.abs(p.y+p.h-b.y-b.h)<18).sort((a,b)=>Math.abs(p.x+p.w/2-a.x-a.w/2)-Math.abs(p.x+p.w/2-b.x-b.w/2))[0];const weight=box?{x:box.x+box.w/2,y:box.y+box.h,box}:null;if(weight&&keys.interact&&(keys.left||keys.right))return weight;return candidates.filter(d=>Math.abs(p.x+p.w/2-d.x)<50&&Math.abs(p.y+p.h-d.y)<55).sort((a,b)=>Math.abs(p.x+p.w/2-a.x)-Math.abs(p.x+p.w/2-b.x))[0]||weight;}
 function update(g,dt,keys={}){const v=g.visual;if(!v)return;const {p,w}=g;
  v.squash=Math.max(0,v.squash-dt*4);v.pulse=Math.max(0,v.pulse-dt);
  if(p.on&&!v.on&&v.vy>180){v.squash=clamp(v.vy/650,.25,.8);particles(g,p.x+p.w/2,p.y+p.h,8);Tukloo.audio?.effect(w.mill&&w.flags.lanternOff?'softLand':'land');}
  if(p.on&&g.step!==v.step&&Math.abs(p.vx)>65)particles(g,p.x+p.w/2-p.face*5,p.y+p.h,2);
  v.on=p.on;v.vy=p.vy;v.step=g.step;v.focus=nearest(g,keys);const interestKey=v.focus?(v.focus.id||v.focus.flag||v.focus.box?.kind||'object')+':'+Math.round(v.focus.x):'';if(interestKey!==v.interestKey){v.interestKey=interestKey;v.interestAge=0;}else v.interestAge+=dt;
  for(const key of achievements){if(w.flags[key]&&!v.flags[key]){const item=(w.relics||w.devices||[]).find(d=>(d.id||d.flag)===key);particles(g,item?.x??p.x+10,(item?.y??p.y+p.h)-30,14,'solve');v.pulse=1;}}
  Tukloo.motion.update(g,dt);Tukloo.weather.update(g,dt);Tukloo.appearance.update(g,dt);v.flags={...w.flags};for(const a of v.particles){a.age+=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=dt*(a.kind==='solve'?-4:55);}v.particles=v.particles.filter(a=>a.age<a.life);
 }
 function hud(g){const f=g.w.flags;let done=[],label='JOURNEY';if(g.w.director){done=[f.sun,f.moon,f.star,g.cp>=1,g.cp>=2,f.loomSolved];label='DISCOVERIES';}else if(g.w.mill){done=[f.intakeOpen,f.pressureLock,g.cp>=3,f.cageRaised,g.cp>=5,g.cp>=6,g.cp>=7,f.ratchet,f.boilerKey,g.finished];label='TRIALS';}else if(g.w.shore){done=(g.w.finale?Tukloo.shore.finalStages:Tukloo.shore.stages).map(k=>f[k]);label='TRIALS';}else if(g.w.stars){done=Tukloo.stars.stages.map(k=>f[k]);label='TRIALS';}else if(g.w.riders){done=Tukloo.riders.stages.map(k=>f[k]);label='TRIALS';}else if(g.w.works){done=Tukloo.works.stages.map(k=>f[k]);label='TRIALS';}else if(g.w.giant){done=Tukloo.giant.stages.map(k=>f[k]);label='TRIALS';}else if(g.w.marsh){done=Tukloo.marsh.stages.map(k=>f[k]);label='TRIALS';}else if(g.w.factory){done=[f.yardOver,f.loading,f.forge,f.crossfire,f.crane,f.relay,f.generator,f.roofOver,f.umpire,g.finished];label='TRIALS';}else{done=g.w.cps.map((_,i)=>i<=g.cp);label='WAYPOINTS';}
  if(g.w.challenge)done.push(!!f.masterDone);const n=done.filter(Boolean).length,max=done.length;text('chapter-progress',n+' / '+max+' '+label+' · CP '+(g.cp+1)+' / '+g.w.cps.length);const meter=$('chapter-progress-meter');if(meter){meter.setAttribute('aria-valuemax',String(max));meter.setAttribute('aria-valuenow',String(n));$('chapter-progress-fill').style.width=(n/max*100)+'%';}
 }
 function draw(c,g){const v=g.visual;if(!v)return;const {p,w}=g;
  // A reflection is clipped to actual water; it has no collision or saved state.
  for(const water of w.water){if(p.x+40<water.x||p.x-40>water.x+water.w||Math.abs(water.y-p.y-p.h)>140||water.y>=535)continue;c.save();c.beginPath();c.rect(water.x,water.y+3,water.w,540-water.y);c.clip();c.globalAlpha=.12;c.translate(Math.sin(g.t*2)*1.4,water.y*2+5);c.scale(1,-1);Tukloo.art.person(c,p.x+p.w/2,p.y+p.h,1,p.phase,p.face,!w.flags.lanternOff);c.restore();}
  if(p.on){c.save();c.fillStyle='#02080f70';c.beginPath();c.ellipse(p.x+p.w/2,p.y+p.h+1,13,2.5,0,0,Math.PI*2);c.fill();c.restore();}
  for(const a of v.particles){c.save();c.globalAlpha=(1-a.age/a.life)*(a.kind==='solve'?.8:.4);c.fillStyle=a.kind==='solve'?'#efd8a1':g.id===1?'#a1ad8c':'#b1cace';c.beginPath();c.arc(a.x,a.y,a.r,0,Math.PI*2);c.fill();c.restore();}
  Tukloo.living.foreground(c,g);Tukloo.weather.draw(c,g);
 }
 Tukloo.presentation={init,caption,tickStory,update,hud,draw,nearest};
})();
