/* The two expanded chapters: puzzle state, hazards and moving machinery.
   Geometry is side-on in world units. Gates are physical; switches are not wins. */
(() => {
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),over=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const R=(x,y,w,h,kind='stone')=>({x,y,w,h,kind});
 function build(id){
  const w={layout:'hard-v3',length:id===1?7900:8200,solids:[],boxes:[],switches:[],bridges:[],rafts:[],lifts:[],hazards:[],orbits:[],memories:[],water:[],flags:{},devices:[],plates:[],gates:[],fragile:[],movers:[],crushers:[],signs:[],timers:{},pressure:25,hold:0,flood:0};
  const floor=(x,width,y=440,kind='stone')=>w.solids.push(R(x,y,width,600-y,kind));
  const box=(x,y=440,mass=2,kind='crate')=>w.boxes.push({...R(x,y-44,44,44,kind),mass,vx:0,vy:0,on:true,x0:x,y0:y-44});
  const device=(x,y,name,type,flag,extra={})=>w.devices.push({x,y,name,type,flag,...extra});
  const gate=(x,y,flag,height=200)=>w.gates.push({...R(x,y-height,22,height,'gate'),flag});
  const bridge=(x,width,flag,y=440)=>w.bridges.push({...R(x,y,width,16,'wood'),flag});
  const plate=(x,y,flag,mass=2)=>w.plates.push({x,y,w:60,flag,mass});
  const pond=(x,width,y)=>w.water.push({x,w:width,y});
  const memory=(x,y,id)=>w.memories.push({x,y,id});
  if(id===1){
   w.cps=[{x:110,y:440},{x:1340,y:440},{x:2630,y:440},{x:3860,y:440},{x:5240,y:440},{x:6440,y:440}];w.exit={x:7780,y:280};
   floor(0,900);floor(1260,290);box(350);box(660,440,3,'weight');plate(520,440,'leftWeight');plate(785,440,'rightWeight',3);gate(880,440,'weights');bridge(900,360,'ropeBridge');device(815,440,'Bridge brake','timed','ropeBridge',{duration:4.2,requires:'weights'});
   w.signs.push({x:225,y:440,text:'A weight for each root. Then release the brake.'});
   for(const [x,y,width]of[[1660,415,100],[1870,390,105],[2090,420,100],[2300,385,110]])w.solids.push(R(x,y,width,160,'root'));
   floor(2490,610);w.hazards.push({x:1810,y:160,length:224,phase:0,speed:1.35},{x:2240,y:135,length:233,phase:1.9,speed:1.6});memory(1915,352,0);
   box(2780,440,3,'weight');plate(3000,440,'counterweight',3);w.lifts.push({...R(3100,440,120,18,'lift'),flag:'counterweight',top:280,base:440,phase:0,dx:0,dy:0});floor(3220,470,280);floor(3690,560);w.signs.push({x:2870,y:440,text:'Leave the stone. Trust the rope.'});
   floor(4355,220);floor(4690,220);floor(5015,525);w.chase={trigger:3980,start:3760,x:3760,y:396,r:43,active:false,done:false,speed:0};
   for(let i=0;i<4;i++)w.fragile.push({...R(5540+i*140,440,i===3?115:90,16,'fragile'),age:0,fall:0});floor(6100,760);memory(6160,403,1);w.signs.push({x:5320,y:440,text:'The wood remembers every footstep. Do not linger.'});
   device(6670,440,'Root clock','toggle','rootClock');for(let i=0;i<3;i++)w.orbits.push({...R(6935+i*210,410-i*55,108,16,'orbit'),cx:6960+i*210,cy:410-i*55,phase:i*1.8,flag:'rootClock',dx:0,dy:0});floor(7550,350,280);memory(7600,243,2);
  }else{
   w.cps=[{x:110,y:440},{x:1370,y:300},{x:2390,y:310},{x:3980,y:310},{x:5160,y:390},{x:6450,y:390}];w.exit={x:8070,y:250};
   floor(0,600);w.solids.push(R(510,385,90,55,'stone'));floor(1160,400,300);device(390,440,'Inlet height','dial','inlet',{count:3});pond(600,560,500);w.water[0].inlet=true;
   w.movers.push({...R(590,480,145,20,'raft'),type:'ferry',start:590,end:1030,dx:0,dy:0,vy:0});w.hazards.push({x:860,y:50,length:245,phase:.8,speed:1.4});w.signs.push({x:180,y:440,text:'The upper pipe feeds the far bank. Set the height first.'});
   w.solids.push(R(1670,390,120,170,'wood'));floor(2210,850,310);pond(1560,650,510);w.wheel={x:1960,y:450,r:185};for(let i=0;i<8;i++)w.movers.push({...R(0,0,82,15,'orbit'),type:'paddle',phase:i*Math.PI/4,dx:0,dy:0});memory(1970,227,0);
   device(2600,310,'Inlet pressure','dial','feed',{count:3});device(2790,310,'Drain pressure','dial','drain',{count:3});gate(3040,310,'pressureLock',205);floor(3060,1280,310);w.signs.push({x:2470,y:310,text:'Hold the needle inside the brass band. Too much is as bad as too little.'});
   for(let i=0;i<3;i++)w.crushers.push({x:3290+i*235,y:180,w:66,h:100,phase:i*1.5});
   floor(4140,200,440);floor(5010,780,390);pond(4340,670,450);w.water[2].tide=true;for(let i=0;i<3;i++)w.movers.push({...R(4360+i*215,430,130,20,'raft'),type:'buoy',phase:i*.8,baseX:4360+i*215,vy:0,dx:0,dy:0});memory(4840,337,1);
   box(5440,390,4,'weight');w.solids.push(R(5580,280,90,15,'wood'));box(5600,280,1);floor(5790,300,490);plate(5800,490,'sunkWeight',4);pond(5790,440,420);w.water[3].drainable=true;bridge(5790,440,'sunkWeight',390);floor(6230,450,390);w.signs.push({x:5310,y:390,text:'Wood will float. Iron will hold the drain below.'});
   device(6560,390,'Emergency pump','timed','escapePump',{duration:18});pond(6680,940,600);w.water[4].flood=true;
   for(let i=0;i<4;i++)w.solids.push(R(6780+i*220,370-i*40,125,170,'wood'));floor(7660,540,250);memory(7800,214,2);gate(8010,250,'escapePump',180);
  }
  return w;
 }
 function stage(g){return Math.min(5,g.w.cps.filter(cp=>g.p.x>=cp.x).length-1);}
 function solids(g){const w=g.w;return [...w.gates.filter(s=>!w.flags[s.flag]),...w.fragile.filter(s=>s.age<.7),...w.movers];}
 function reset(g){const w=g.w;for(const s of w.fragile){s.age=0;s.fall=0;}for(const m of w.movers){if(m.type==='ferry'){m.x=m.start;m.y=480;}m.vy=0;}if(w.chase){w.chase.active=false;w.chase.x=w.chase.start;w.chase.speed=0;}w.flags.escapePump=false;delete w.timers.escapePump;w.flood=0;if(w.water[4])w.water[4].y=600;}
 function before(g,dt,keys,edge,caption){
  const {w,p}=g;let prompt='';
  for(const plate of w.plates){const pressed=w.boxes.some(b=>b.mass>=plate.mass&&Math.abs(b.x+b.w/2-plate.x-plate.w/2)<23&&Math.abs(b.y+b.h-plate.y)<4);const was=w.flags[plate.flag];w.flags[plate.flag]=pressed||plate.flag==='sunkWeight'&&was;if(pressed&&!was)Tukloo.audio?.effect('metal');}
  if(g.id===1)w.flags.weights=!!(w.flags.leftWeight&&w.flags.rightWeight);
  for(const d of w.devices){if(Math.abs(p.x+10-d.x)<53&&Math.abs(p.y+p.h-d.y)<55){
   prompt=d.type==='dial'?'E · '+d.name+' '+(w.flags[d.flag]||0)+' / '+(d.count-1):d.requires&&!w.flags[d.requires]?'Both weights must settle before the brake releases':'E · '+d.name;
   if(edge){if(d.requires&&!w.flags[d.requires]){caption('Two roots. Two weights. The heavier stone belongs on the right.',3);Tukloo.audio?.effect('click');}else{
    if(d.type==='dial')w.flags[d.flag]=((w.flags[d.flag]||0)+1)%d.count;
    else if(d.type==='timed'){w.flags[d.flag]=true;w.timers[d.flag]=d.duration;if(d.flag==='escapePump'){w.flood=0;w.water[4].y=600;}caption(d.flag==='escapePump'?'The flood is coming. Climb, and do not stop.':'The brake is free. Cross before the rope runs out.',3);}
    else w.flags[d.flag]=!w.flags[d.flag];Tukloo.audio?.effect(d.type==='dial'?'valve':'mechanism');
   }}
  }}
  for(const flag of Object.keys(w.timers)){w.timers[flag]=Math.max(0,w.timers[flag]-dt);if(!w.timers[flag])w.flags[flag]=false;}
  if(g.id===1){
   if(g.cp>=1)w.flags.ropeBridge=true;
   if(w.timers.ropeBridge>0)prompt=prompt||'BRIDGE BRAKE · '+w.timers.ropeBridge.toFixed(1)+'s';
   const chase=w.chase;if(p.x>chase.trigger&&p.x<5200&&!chase.done){if(!chase.active){chase.active=true;chase.x=p.x-205;Tukloo.audio?.effect('rumble');caption('Something ancient has started to fall.',3);}chase.speed=Math.min(187,chase.speed+190*dt);chase.x+=chase.speed*dt;chase.y=395-Math.abs(Math.sin(g.t*9))*3;}
   if(p.x>=5200){chase.active=false;chase.done=true;}
   for(const f of w.fragile){if(p.ground===f||f.age>0)f.age+=dt;if(f.age>=.7)f.fall+=dt*250;}
  }else{
   w.water[0].y=[500,420,335][w.flags.inlet||0];
   const target=25+(w.flags.feed||0)*25-(w.flags.drain||0)*15;w.pressure+=(target-w.pressure)*(1-Math.exp(-1.2*dt));const good=w.pressure>=43&&w.pressure<=47;w.hold=good?w.hold+dt:0;
   if(w.hold>1.7&&!w.flags.pressureLock){w.flags.pressureLock=true;caption('The pressure steadies. The iron lock gives way.',4);Tukloo.audio?.effect('solve');}
   if(p.x>2480&&p.x<3060)prompt=prompt||'PRESSURE '+Math.round(w.pressure)+' · HOLD IN GOLD BAND 43–47';
   w.water[2].y=450+Math.sin(g.t*.8)*48;w.water[3].y=w.flags.sunkWeight?550:420;
   if(w.flags.escapePump){w.flood+=dt;w.water[4].y=600-w.flood*20;prompt=prompt||'EMERGENCY PUMP · '+w.timers.escapePump.toFixed(1)+'s';}
   for(const crusher of w.crushers){const cycle=(Math.sin(g.t*1.6+crusher.phase)+1)/2;crusher.y=105+cycle*170;}
  }
  for(const m of w.movers){const ox=m.x,oy=m.y;
   if(m.type==='ferry'){const target=w.water[0].y-18;m.vy+=(target-m.y)*18*dt;m.vy*=Math.exp(-7*dt);m.y+=m.vy*dt;const aboard=p.ground===m;const speed=aboard?55:m.x>m.start?-38:0;m.x=clamp(m.x+speed*dt,m.start,m.end);}
   if(m.type==='paddle'){const a=Math.PI+g.t*.32+m.phase;m.x=w.wheel.x+Math.cos(a)*w.wheel.r-m.w/2;m.y=w.wheel.y+Math.sin(a)*w.wheel.r;}
   if(m.type==='buoy'){const surface=450+Math.sin(g.t*.8+m.phase)*48,target=surface-20;m.vy+=(target-m.y)*19*dt;m.vy*=Math.exp(-6*dt);m.y+=m.vy*dt;m.x=m.baseX+Math.sin(g.t*.45+m.phase)*12;}
   m.dx=m.x-ox;m.dy=m.y-oy;
  }
  return prompt;
 }
 function after(g,dt){const {w,p}=g;
  if(w.chase?.active&&Math.hypot(p.x+10-w.chase.x,p.y+22-w.chase.y)<w.chase.r+12)return 'boulder';
  for(const c of w.crushers)if(over(p,c))return 'crusher';
  for(const water of w.water){if(p.x+p.w>water.x&&p.x<water.x+water.w){let surface=water.y;if(water.tide)surface=450+Math.sin(g.t*.8+Math.round((p.x-4360)/215)*.8)*48;if(p.y+p.h>surface+32)return 'water';}}
  if(g.id===2&&g.w.flood>0&&!g.w.flags.escapePump&&g.p.x>6680&&g.p.x<8060)return 'timeout';
  return null;
 }
 // All mechanics are drawn in the same world coordinate system as collision.
 function draw(c,g){const {w}=g,A=Tukloo.art;const visible=x=>x>g.cam-150&&x<g.cam+1100;
  c.save();
  // Hanging roots and iron support ropes give the playable layer depth.
  for(const s of w.solids){if(!visible(s.x)&&!visible(s.x+s.w))continue;if(s.kind==='root'){c.strokeStyle='#111b20';c.lineWidth=13;c.beginPath();c.moveTo(s.x+s.w/2,s.y+95);c.bezierCurveTo(s.x-12,s.y-20,s.x+70,s.y-55,s.x+s.w+16,s.y-4);c.stroke();}}
  for(const p of w.plates){c.fillStyle=w.flags[p.flag]?'#e4c57a':'#88775a';c.fillRect(p.x,p.y-4,p.w,5);c.strokeStyle='#131c22';for(let x=p.x+5;x<p.x+p.w;x+=9){c.beginPath();c.moveTo(x,p.y-4);c.lineTo(x+4,p.y);c.stroke();}if(w.flags[p.flag])A.glow(c,p.x+30,p.y-4,52);}
  for(const gate of w.gates){if(!visible(gate.x))continue;const open=w.flags[gate.flag],top=gate.y-(open?gate.h-12:0);c.strokeStyle='#797d79';c.lineWidth=3;c.strokeRect(gate.x-7,gate.y-20,gate.w+14,gate.h+20);c.fillStyle='#27323b';c.fillRect(gate.x,top,gate.w,gate.h);c.strokeStyle='#a28e6b';c.lineWidth=2;for(let y=top+8;y<top+gate.h;y+=24){c.beginPath();c.moveTo(gate.x-3,y);c.lineTo(gate.x+gate.w+3,y+6);c.stroke();}}
  for(const d of w.devices){if(w.factory||w.marsh||!visible(d.x))continue;c.save();c.translate(d.x,d.y-34);const lit=w.flags[d.flag];A.glow(c,0,0,50,lit?'rgba(236,188,102,':'rgba(155,188,199,');c.fillStyle='#17222a';c.fillRect(-10,10,20,24);c.strokeStyle='#b3a589';c.lineWidth=2;c.beginPath();c.arc(0,0,14,0,Math.PI*2);c.stroke();c.save();c.rotate(d.type==='dial'?(w.flags[d.flag]||0)*Math.PI*.75:lit?.7:-.7);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(3,0);c.lineTo(13,0);c.stroke();}c.restore();c.fillStyle='#dfcfad';c.font='7px Arial';c.textAlign='center';c.fillText(d.name.toUpperCase(),0,-25);if(d.type==='dial')c.fillText('0    1    2',0,35);c.restore();}
  for(const s of w.signs){if(w.mill||w.director||w.factory||w.marsh)continue;if(!visible(s.x)||Math.abs(g.p.x-s.x)>220)continue;c.font='italic 12px Georgia';c.textAlign='center';c.fillStyle='#c4c4b28f';c.fillText(s.text,s.x+80,s.y-100);}
  for(const f of w.fragile){if(!visible(f.x))continue;c.save();c.translate(f.x,f.y+f.fall);c.rotate(Math.max(0,f.age-.4)*.13);c.fillStyle='#3c3630';c.fillRect(0,0,f.w,f.h);c.strokeStyle=f.age>.35?'#c5a17e':'#9b9380';c.lineWidth=1;c.beginPath();c.moveTo(0,1);c.lineTo(f.w,1);c.moveTo(f.w*.4,0);c.lineTo(f.w*.5,8);c.lineTo(f.w*.45,16);c.stroke();c.restore();}
  for(const m of w.movers){if(!visible(m.x))continue;c.fillStyle=m.type==='paddle'?'#3f4a50':'#4f4a3d';c.fillRect(m.x,m.y,m.w,m.h);c.strokeStyle='#c4b89a';c.lineWidth=1;c.beginPath();c.moveTo(m.x,m.y);c.lineTo(m.x+m.w,m.y);c.stroke();for(let x=m.x+12;x<m.x+m.w;x+=23){c.strokeStyle='#171d23';c.strokeRect(x,m.y+3,3,m.h-5);}}
  if(w.wheel&&visible(w.wheel.x)){const q=w.wheel;c.save();c.translate(q.x,q.y);c.rotate(g.t*.32);c.strokeStyle='#1a2229';c.lineWidth=14;c.beginPath();c.arc(0,0,q.r-8,0,Math.PI*2);c.stroke();c.strokeStyle='#7e8c8c';c.lineWidth=2;c.beginPath();c.arc(0,0,q.r-18,0,Math.PI*2);c.stroke();for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillStyle='#28343b';c.fillRect(-5,0,10,q.r-10);c.strokeStyle='#75807c';c.lineWidth=1;c.strokeRect(-3,0,6,q.r-12);}c.fillStyle='#a59370';c.beginPath();c.arc(0,0,16,0,Math.PI*2);c.fill();c.restore();}
  if(w.chase?.active){const b=w.chase;c.save();c.translate(b.x,b.y);c.rotate(g.t*4);const gr=c.createRadialGradient(-12,-16,1,0,0,b.r);gr.addColorStop(0,'#66716a');gr.addColorStop(1,'#1b2526');c.fillStyle=gr;c.beginPath();for(let i=0;i<18;i++){const a=i*Math.PI/9,r=b.r+(i%3-1)*2;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.strokeStyle='#8a92805f';c.lineWidth=2;c.beginPath();c.moveTo(-20,-30);c.lineTo(1,-9);c.lineTo(-9,5);c.lineTo(22,33);c.stroke();c.restore();}
  for(const q of w.crushers){if(!visible(q.x))continue;c.fillStyle='#27333b';c.fillRect(q.x+q.w/2-6,0,12,q.y);const gr=c.createLinearGradient(q.x,0,q.x+q.w,0);gr.addColorStop(0,'#121d25');gr.addColorStop(.5,'#727975');gr.addColorStop(1,'#17212a');c.fillStyle=gr;c.fillRect(q.x,q.y,q.w,q.h);c.fillStyle='#ad8c56';for(let x=q.x+2;x<q.x+q.w;x+=14){c.beginPath();c.moveTo(x,q.y+q.h);c.lineTo(x+7,q.y+q.h+9);c.lineTo(x+14,q.y+q.h);c.fill();}}
  if(g.id===2&&!w.mill){const x=2880,y=225;c.save();c.translate(x,y);c.fillStyle='#142129';c.strokeStyle='#b3a07d';c.lineWidth=3;c.beginPath();c.arc(0,0,30,0,Math.PI*2);c.fill();c.stroke();c.strokeStyle='#d5bc75';c.lineWidth=6;c.beginPath();c.arc(0,0,24,Math.PI*.75+43/100*Math.PI*1.5,Math.PI*.75+47/100*Math.PI*1.5);c.stroke();c.strokeStyle='#ece0bc';c.lineWidth=2;const a=Math.PI*.75+w.pressure/100*Math.PI*1.5;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*23,Math.sin(a)*23);c.stroke();c.fillStyle='#b7c4bc';c.font='8px Arial';c.textAlign='center';c.fillText('PRESSURE',0,46);c.restore();}
  c.restore();
 }
 Tukloo.advanced={build,stage,solids,before,after,reset,draw};
 Object.assign(Tukloo.chapters[0],{length:7900,edition:'CHALLENGING · REBUILT',tag:'WEIGHT, MOMENTUM & TIMING',summary:'Six trials beneath the old forest. Think quickly. Leave no light behind.',objectives:['Balance both weights, release the brake, then race the closing bridge.','Cross the hanging roots. Watch the pendulums before each jump.','Load the counterweight and ride its lift into the canopy.','Keep ahead of the falling boulder. Jump the broken forest floor.','Cross the rotting timber before it falls. Keep your momentum.','Wake the root clock. Time three moving-platform jumps to the ruins.'],hints:['Hold E to push. The stone weighs more than the wooden crate. Centre one on each brass plate, jump over them, then use the brake. The bridge closes after 4.2 seconds.','Look for a clear swing before committing. Run to the edge, jump, then brake for the narrow landing.','The lift needs the heavy stone centred on its brass plate. It cycles every few seconds; jump off near the top.','The boulder accelerates but is slightly slower than a full sprint. Jump near each broken edge. If caught, this section restarts.','Each board falls 0.7 seconds after you step on it. Use short running jumps, then keep moving.','The clock switch wakes the platforms. Watch their phase and aim for the next platform’s landing point.']});
 Object.assign(Tukloo.chapters[1],{length:8200,edition:'CHALLENGING · REBUILT',tag:'HYDRAULICS, BUOYANCY & PRESSURE',summary:'A drowned labyrinth of moving iron, rising water and borrowed time.',objectives:['Set the inlet height. Raise the raft enough to reach the far bank.','Board the turning waterwheel. Jump off before it carries you under.','Balance the pressure, then pass the three stamping pistons.','Cross the tidal floats. Jump when neighbouring rafts align.','Choose the sinking weight. Hold the underwater drain open.','Start the emergency pump, then climb above the flood before the door closes.'],hints:['Press E to cycle the inlet through three heights. The far bank is high; the highest waterline puts the raft within jumping distance. Watch the hanging weight.','The wheel turns clockwise. Board a rising paddle from the left ledge, ride through the top, then jump from the upper-right side toward the far bank.','Two inlet steps and two drain steps put the pressure in the gold band. Hold it there until the lock opens. Wait for each piston to rise before passing.','Each raft rises and falls on a different phase. Wait for the next to be close in height. Time in the water is very short.','The wooden crate floats; iron sinks. Push the iron off the bank onto the drain’s brass plate. The drained basin opens the bridge.','E starts an 18-second pump cycle. Take the stairs of broken platforms immediately; the flood rises behind you. If you miss the door, return and run the pump again.']});
})();
