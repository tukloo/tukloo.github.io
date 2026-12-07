/* Chapter II: sound is a physical clue. Creatures follow remembered noise,
   never the camera. Puzzle latches persist; threats and the flood reset safely. */
(() => {
 const A=Tukloo.advanced,old={...A},LAYOUT='mill-depths-v2';
 const R=(x,y,w,h,kind='stone')=>({x,y,w,h,kind}),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const near=(p,x,y,r=48)=>Math.abs(p.x+p.w/2-x)<r&&Math.abs(p.y+p.h-y)<52;
 const rooms=['The listening hall','The pressure choir','The drowned wheel','A cage for the hungry','The last breath','Above the flood'];
 function build(){
  const w={layout:LAYOUT,mill:true,length:12400,solids:[],boxes:[],switches:[],bridges:[],rafts:[],lifts:[],hazards:[],orbits:[],memories:[],water:[],flags:{},devices:[],plates:[],gates:[],fragile:[],movers:[],crushers:[],signs:[],timers:{},pressure:25,hold:0,flood:0,noise:null,winch:0,trapHold:0};
  const floor=(x,width,y=440)=>w.solids.push(R(x,y,width,600-y));
  floor(0,2460);floor(2570,120,390);floor(3110,1890,310);
  floor(5000,700,500);floor(5820,1720,310);w.solids.push(R(6410,150,720,18,'wood'));
  floor(8210,370,310);for(const [x,y]of [[8660,290],[8830,310],[9000,270]])floor(x,90,y);
  floor(9170,2130,310);for(const [x,y]of [[11400,290],[11610,250],[11820,210],[12030,170]])floor(x,130,y);floor(12230,170,150);
  w.exit={x:12330,y:150};
  w.cps=[{x:110,y:440},{x:1530,y:440},{x:2400,y:440},{x:3220,y:310},{x:4420,y:310},{x:5920,y:310},{x:7330,y:310},{x:8380,y:310},{x:9600,y:310},{x:12260,y:150}];
  w.devices=[{x:360,y:440,type:'bell',name:'Decoy bell',flag:'bell'},{x:1320,y:440,type:'dial',name:'Inlet selector',flag:'intake',count:3},{x:1700,y:440,type:'dial',name:'Feed',flag:'feed',count:3},{x:1900,y:440,type:'dial',name:'Drain',flag:'drain',count:3},{x:2000,y:440,type:'isolate',name:'Pressure isolation latch',flag:'pressureLock'},{x:3300,y:310,type:'winch',name:'Cage winch · hold E',flag:'cageRaised'},{x:3400,y:310,type:'bait',name:'Resonance pipe',flag:'bait'},{x:5340,y:500,type:'key',name:'Mira’s brass cog',flag:'basinKey'},{x:6090,y:310,type:'power',name:'Archive distributor',flag:'archiveRoute',count:4},{x:6440,y:150,type:'power',name:'Upper distributor',flag:'archiveRoute',count:4},{x:6570,y:150,type:'gear',name:'Left clock',flag:'clock0',index:0},{x:6780,y:150,type:'gear',name:'Middle clock',flag:'clock1',index:1},{x:6990,y:150,type:'gear',name:'Right clock',flag:'clock2',index:2},{x:8390,y:310,type:'brake',name:'Spring brake · hold E',flag:'brake'},{x:9390,y:310,type:'latch',name:'Far-side ratchet',flag:'ratchet'},{x:9760,y:310,type:'pump',name:'Boiler ignition',flag:'escapePump'},{x:9880,y:310,type:'nestBell',name:'Western speaking tube',flag:'nestWest',target:9750},{x:11050,y:310,type:'nestBell',name:'Eastern speaking tube',flag:'nestEast',target:11190},{x:11140,y:310,type:'key',name:'Mira’s boiler key',flag:'boilerKey'}];
  const gate=(x,y,flag,h=360)=>w.gates.push({...R(x,y-h,22,h,'gate'),flag});
  gate(1470,440,'intakeOpen',440);gate(2060,440,'pressureLock',440);gate(4290,310,'cageRaised');gate(7190,310,'archiveOpen');gate(9480,310,'ratchet');gate(12300,150,'escapePump',240);
  w.wheel={x:2860,y:450,r:185};for(let i=0;i<8;i++)w.movers.push({...R(0,0,82,15,'orbit'),type:'paddle',phase:i*Math.PI/4,dx:0,dy:0});
  w.movers.push({...R(5700,500,120,18,'lift'),type:'relay',base:500,top:310,phase:0,flag:'reservoirLift',dx:0,dy:0},{...R(6290,310,120,18,'lift'),type:'relay',base:310,top:150,phase:0,flag:'archiveLift',dx:0,dy:0});
  for(let i=0;i<3;i++)w.movers.push({...R(7630+i*205,365,125,18,'raft'),type:'tide',baseX:7630+i*205,phase:i*1.6,dx:0,dy:0});
  w.water=[{x:2460,w:650,y:510},{x:5000,w:820,y:365},{x:7540,w:670,y:445},{x:11300,w:930,y:600}];
  w.crushers=[{x:2160,y:100,w:56,h:90,phase:0},{x:2340,y:100,w:56,h:90,phase:2.2},{x:8700,y:40,w:42,h:90,phase:.8,furnace:true},{x:8870,y:40,w:42,h:90,phase:1.7,furnace:true},{x:9030,y:40,w:42,h:90,phase:2.8,furnace:true}];
  for(const [x,y,mass,kind]of [[3360,310,4,'weight'],[4770,310,4,'weight'],[5390,500,1,'crate']])w.boxes.push({...R(x,y-44,44,44,kind),mass,vx:0,vy:0,on:true,x0:x,y0:y-44});
  w.plates=[{x:3435,y:310,w:70,flag:'trapArmed',mass:4},{x:5010,y:500,w:125,flag:'basinDrained',mass:4},{x:5605,y:500,w:75,flag:'woodBrake',mass:1}];
  w.sanctuaries=[{x:550,y:440},{x:860,y:440},{x:1150,y:440},{x:3390,y:310},{x:4100,y:310},{x:9950,y:310},{x:10300,y:310},{x:10700,y:310},{x:11000,y:310}];
  const beast=(id,x,y,min,max)=>({x,y,start:x,min,max,homeMin:min,homeMax:max,face:-1,alert:0,state:'patrol',id,heardUntil:0,target:0});
  w.creatures=[beast('listener',1060,440,620,1250),beast('caged',4000,310,3570,4180),beast('broodA',10300,310,10080,11200),beast('broodB',10820,310,10140,11200)];
  w.memories=[{x:870,y:404,id:0},{x:2860,y:227,id:1},{x:11140,y:272,id:2}];
  w.signs=[{x:170,y:440,text:'Small teeth. Long memories. It hears what it cannot see.'},{x:620,y:440,text:'L · hood the flame. Stand still beneath a blue ward.'},{x:1230,y:440,text:'The highest pipe. Two cuts in the brass.'},{x:1730,y:440,text:'25 + 25 × FEED − 15 × DRAIN. Isolate the steady 45.'},{x:3170,y:310,text:'Iron arms the jaw. A voice fills it. Hoist it away.'},{x:4550,y:310,text:'Iron sinks to open the drain. The light wood holds the lift brake.'},{x:5290,y:500,text:'Bring the cog. Leave the wood on the small plate.'},{x:5960,y:310,text:'One current: LIFT / CLOCKS / EXIT. Keep what the clocks remember.'},{x:6860,y:150,text:'III · II · III. Each turn moves its neighbour too.'},{x:7360,y:310,text:'The next raft is safest as it starts to rise.'},{x:8290,y:310,text:'Wind the spring. The far ratchet must catch before it unwinds.'},{x:9640,y:310,text:'The boiler is locked. Mira took its key into the nursery.'},{x:10600,y:310,text:'The western voice calls them west. The eastern voice calls them east.'},{x:11110,y:310,text:'Three knots in the ribbon. Take the key back to the boiler.'}];
  w.brakeCharge=0;w.brakeTime=0;
  return w;
 }
 const clockTarget=[2,1,2];
 function clockTurn(state,i){const n=[...state];n[i]=(n[i]+1)%3;n[(i+1)%3]=(n[(i+1)%3]+1)%3;return n;}
 function clockSolved(f){return clockTarget.every((n,i)=>(f['clock'+i]||0)===n);}
 function solveClock(start){const queue=[[start,[]]],seen=new Set([start.join(',')]);for(let at=0;at<queue.length;at++){const [state,path]=queue[at];if(state.every((v,i)=>v===clockTarget[i]))return path;for(let i=0;i<3;i++){const next=clockTurn(state,i),k=next.join(',');if(!seen.has(k)){seen.add(k);queue.push([next,[...path,i]]);}}}return [];}
 function stage(g){const x=g.p.x;return x<1500?0:x<2400?1:x<3160?2:x<4350?3:x<5850?4:x<7270?5:x<8300?6:x<9550?7:x<11300?8:9;}
 function sheltered(g){return !!g.w.flags.lanternOff&&Math.abs(g.p.vx)<14&&g.p.on&&g.w.sanctuaries.some(s=>near(g.p,s.x,s.y,31));}
 function noise(g,x,duration=7,nestOnly=false){const w=g.w;w.noise={x,until:g.t+duration};for(const b of w.creatures){if(b.state==='trapped'||b.id==='caged'&&w.flags.cageRaised)continue;if((!nestOnly&&Math.abs(x-b.x)<1100)||(nestOnly&&b.id.startsWith('brood'))){b.target=x;b.heardUntil=g.t+duration;b.state='investigate';}}Tukloo.audio?.effect('lure');}
 function action(g,key,caption){if(key!=='lantern')return;g.w.flags.lanternOff=!g.w.flags.lanternOff;g.p.lit=!g.w.flags.lanternOff;caption(g.p.lit?'The flame is uncovered. Your steps carry.':'The flame is hooded. Move softly; stay still beneath the blue wards.',2.5);}
 function reset(g){const w=g.w;w.noise=null;w.winch=0;w.trapHold=0;w.flood=0;w.flags.escapePump=g.cp===9;w.water[3].y=600;w.pursuit=null;w.brakeCharge=0;w.brakeTime=0;w.noise=null;
  for(const b of w.creatures){b.x=b.start;b.alert=0;b.heardUntil=0;b.min=b.homeMin;b.max=b.homeMax;b.hop=0;b.state=b.id==='caged'&&(w.flags.cageCaught||w.flags.cageRaised)?'trapped':'patrol';}
 }
 function before(g,dt,keys,edge,caption){const {w,p}=g,f=w.flags;p.lit=!f.lanternOff;let prompt='';
  f.intakeOpen=f.intake===2;
  const target=25+(f.feed||0)*25-(f.drain||0)*15;w.pressure+=(target-w.pressure)*(1-Math.exp(-1.2*dt));w.hold=w.pressure>=43&&w.pressure<=47?w.hold+dt:0;
  f.pressureReady=w.hold>=2;
  f.trapArmed=w.boxes.some(b=>Math.abs(b.x+22-3470)<25&&Math.abs(b.y+44-310)<5);
  if(f.cageCaught)w.creatures[1].state='trapped';
  const iron=w.boxes[1],wood=w.boxes[2];if(Math.abs(iron.x+22-5072)<63&&Math.abs(iron.y+44-500)<5)f.basinDrained=true;w.water[1].y=f.basinDrained?550:365;f.woodBrake=Math.abs(wood.x+22-5642)<27&&Math.abs(wood.y+44-500)<5;f.reservoirLift=!!(f.basinKey&&f.woodBrake);f.archiveLift=f.archiveRoute===1;f.archiveOpen=!!(f.basinKey&&clockSolved(f)&&f.archiveRoute===3);w.brakeTime=Math.max(0,w.brakeTime-dt);
  const focused=w.devices.filter(d=>near(p,d.x,d.y)).sort((a,b)=>Math.abs(p.x+p.w/2-a.x)-Math.abs(p.x+p.w/2-b.x))[0];for(const d of focused?[focused]:[]){
   prompt=d.type==='dial'?'E · '+d.name+' '+(f[d.flag]||0)+' / '+(d.count-1):d.type==='winch'?(f.cageRaised?'The cage is suspended':f.cageCaught?'Hold E · hoist the demon · '+Math.round(w.winch/2.4*100)+'%':'The cage must hold something first'):'E · '+d.name;
   if(edge){
    if(d.type==='isolate'){if(f.pressureReady){f.pressureLock=true;caption('The isolation latch catches the steady pressure.',3);Tukloo.audio?.effect('solve');}else caption('The needle must hold in the brass band before the isolation latch can catch.',3);}
    if(d.type==='key'){if(d.flag!=='basinKey'||f.basinDrained){f[d.flag]=true;caption(d.flag==='basinKey'?'Mira’s cog fits the archive. The wooden brake still waits below.':'Her boiler key. Now return through the nursery to the ignition.',4);Tukloo.audio?.effect('memory');}}
    if(d.type==='power'){f.archiveRoute=((f.archiveRoute||0)+1)%4;Tukloo.audio?.effect('mechanism');}
    if(d.type==='gear'){if(f.archiveRoute===2){const state=clockTurn([f.clock0||0,f.clock1||0,f.clock2||0],d.index);state.forEach((v,i)=>f['clock'+i]=v);Tukloo.audio?.effect('metal');}else caption('The clocks need the distributor’s second current.',3);}
    if(d.type==='nestBell'){noise(g,d.target,27,true);caption('The speaking tube calls both small listeners. Wait in a ward until both pass.',4);}
    if(d.type==='latch'){if(w.brakeTime>0){f.ratchet=true;caption('The far ratchet catches. The spring no longer matters.',3);Tukloo.audio?.effect('solve');}else caption('The spring has unwound. Return to the brake and wind it fully.',3);}
    if(d.type==='dial'){f[d.flag]=((f[d.flag]||0)+1)%3;Tukloo.audio?.effect('valve');}
    if(d.type==='bell'&&(!w.challenge||f.masterDone)){f.listenerAwake=true;noise(g,360,11);caption('A bell speaks louder than footsteps. Find a ward and let it pass.',4);}
    if(d.type==='bait'){noise(g,3700,10);caption(f.trapArmed?'The iron jaw is armed. The pipe calls into the cage.':'The pipe calls, but the cage has no counterweight.',4);}
    if(d.type==='pump'&&!f.boilerKey)caption('Mira’s key is still in the nursery. You must return with it.',3);
    if(d.type==='pump'&&f.boilerKey&&f.ratchet&&f.archiveOpen&&f.cageRaised&&!f.escapePump){f.escapePump=true;w.flood=0;w.pursuit={x:9470,y:310,active:false};for(const b of w.creatures)if(b.id.startsWith('brood'))b.state='trapped';Tukloo.audio?.effect('rumble');caption('The bars break behind you. Run. Jump late. Do not look back.',4);}
   }
   if(d.type==='brake'&&keys.interact){w.brakeCharge=Math.min(3,w.brakeCharge+dt);w.brakeTime=w.brakeCharge/3*6.4;prompt='HOLD E · WIND SPRING '+Math.round(w.brakeCharge/3*100)+'%';}
   if(d.type==='winch'&&keys.interact&&f.cageCaught&&!f.cageRaised){w.winch+=dt;if(w.winch>=2.4){f.cageRaised=true;caption('The mill swallows the cage. Something below answers.',4);Tukloo.audio?.effect('mechanism');}}
  }
  if(!keys.interact)w.brakeCharge=0;
  if(!keys.interact)w.winch=Math.max(0,w.winch-dt*.4);
  for(const b of w.creatures){
   if(w.challenge&&b.id==='listener'&&!f.listenerAwake){if(p.x<600){b.state='sleep';b.alert=0;continue;}f.listenerAwake=true;}
   if(b.state==='trapped'||f.escapePump&&b.id.startsWith('brood'))continue;
   const was=b.state;const sameFloor=Math.abs(p.y+p.h-b.y)<110,inRoom=p.x>b.homeMin-220&&p.x<b.homeMax+130;
   const loud=!sheltered(g)&&inRoom&&sameFloor&&((Math.abs(p.vx)>120)||(!f.lanternOff&&Math.abs(p.vx)>35)||keys.jump);
   const hearing=loud&&Math.abs(p.x-b.x)<420;
   b.alert=clamp(b.alert+(hearing?dt*1.5:-dt*.45),0,1);
   if(hearing&&g.t>b.heardUntil){b.target=p.x+10;b.state=b.alert>.65?'hunt':'listen';}
   let target=b.target,speed=0;
   if(g.t<b.heardUntil){b.state='investigate';speed=Math.abs(target-b.x)>8?110:0;b.alert=Math.max(.25,b.alert-dt*.25);}
   else if(b.alert>.15&&inRoom&&!sheltered(g)){b.state=b.alert>.65?'hunt':'listen';target=b.target;speed=b.state==='hunt'?232:70;}
   else {b.state='patrol';speed=38;target=b.face>0?b.max:b.min;if(Math.abs(target-b.x)<3){b.face*=-1;target=b.face>0?b.max:b.min;}}
   if(speed&&Math.abs(target-b.x)>3){b.face=Math.sign(target-b.x);b.x+=b.face*Math.min(Math.abs(target-b.x),speed*dt);}
   b.hop=b.state==='hunt'?Math.max(0,Math.sin((g.t%1.25)/1.25*Math.PI*2))*44:0;
   if(b.state==='hunt'&&was!=='hunt')Tukloo.audio?.effect('creature');
   if(b.id==='caged'&&f.trapArmed&&Math.abs(b.x-3700)<46){w.trapHold+=dt;if(w.trapHold>.32){f.cageCaught=true;b.state='trapped';Tukloo.audio?.effect('metal');caption('The iron jaw closes. Return to the winch. Hold E to lift it.',4);}}else if(b.id==='caged')w.trapHold=0;
  }
  for(const m of w.movers){const ox=m.x,oy=m.y;if(m.type==='paddle'){const a=Math.PI+g.t*.32+m.phase;m.x=w.wheel.x+Math.cos(a)*185-m.w/2;m.y=w.wheel.y+Math.sin(a)*185;}else if(m.type==='relay'){if(f[m.flag])m.phase+=dt;const cycle=(1-Math.cos(m.phase*.9))*.5;m.y=f[m.flag]?m.base-(m.base-m.top)*cycle:m.base;}else if(m.type==='tide'){m.x=m.baseX+Math.sin(g.t*.55+m.phase)*12;m.y=355+Math.sin(g.t*.85+m.phase)*34;}m.dx=m.x-ox;m.dy=m.y-oy;}
  for(const c of w.crushers){const phase=(g.t*.24+c.phase)%1;c.tell=phase>.42&&phase<.64;const top=c.furnace?75:180,stroke=c.furnace?105:170;c.y=c.furnace&&w.brakeTime>0?top:phase<.64?top:phase<.77?top+(phase-.64)/.13*stroke:top+stroke-(phase-.77)/.23*stroke;}
  if(f.escapePump&&g.cp<9){w.flood+=dt;w.water[3].y=600-w.flood*12;
   if(w.pursuit&&p.x>9900)w.pursuit.active=true;
   if(w.pursuit?.active){w.pursuit.x+=192*dt;w.pursuit.y=clamp(310-(w.pursuit.x-11300)*.145,150,310);}
  }
  if(g.cp===9){w.water[3].y=600;if(w.pursuit)w.pursuit.active=false;}
  const local=w.creatures.find(b=>Math.abs(b.x-p.x)<620&&Math.abs(b.y-(p.y+p.h))<130&&b.state!=='trapped');
  const state=w.pursuit?.active?'PURSUED':local?(sheltered(g)?'HIDDEN':local.state==='hunt'?'HUNTING':local.state==='investigate'?'AT THE BELL':local.state==='listen'?'ALERT':'LISTENING'):f.cageRaised?'CAGE SEALED':'LISTENING';
  const detail=stage(g)===5?'CURRENT: '+['OFF','LIFT','CLOCKS','EXIT'][f.archiveRoute||0]:stage(g)===7?'SPRING: '+w.brakeTime.toFixed(1)+'s':stage(g)===8?(f.boilerKey?'KEY: RETURN TO BOILER':'KEY: SEARCH THE NURSERY'):stage(g)===1?'PRESSURE: '+Math.round(w.pressure)+' / 43–47':f.escapePump&&g.cp<9?'FLOOD: '+Math.round(w.flood)+'s':w.noise?.until>g.t?'SOUND: '+Math.ceil(w.noise.until-g.t)+'s':'';
  const status=document.getElementById('adventure-status');status.classList.add('mill-status');const copy=(f.lanternOff?'HOODED · QUIET':'LIT · FULL SPEED')+' · '+state+'\n'+detail;if(status.textContent!==copy)status.textContent=copy;

  return prompt;
 }
 function after(g){const {w,p}=g;
  if(!sheltered(g))for(const b of w.creatures){if(b.state!=='trapped'&&Math.abs(p.x+9-b.x)<16&&p.y+p.h>b.y-(b.hop||0)-31&&p.y<b.y-(b.hop||0))return 'creature';}
  for(const c of w.crushers)if(p.x+p.w>c.x&&p.x<c.x+c.w&&p.y+p.h>c.y&&p.y<c.y+c.h)return 'piston';
  for(const water of w.water)if(p.x+p.w>water.x&&p.x<water.x+water.w&&p.y+p.h>water.y+30)return 'water';
  if(w.pursuit?.active&&p.x<w.pursuit.x+18&&p.x>9900&&p.y+p.h>w.pursuit.y-31&&p.y<w.pursuit.y)return 'pursuit';return null;
 }
 const help=[
  ['The listening hall','The demon follows sound, and the blue wards conceal a still, hooded traveller.','Ring the entrance bell. Hood your lantern with L, wait in the first ward while the demon walks left, then slip behind it.','At x360 ring the bell, press L, and move to the first blue ward. Wait until the demon has passed left. Keep the lantern covered and walk right without jumping. Set the inlet selector to 2 to open the door.'],
  ['The pressure choir','Two valves change the same pressure. The lock needs a steady note, then the isolation latch.','The wall gives the equation: 25 + 25 × feed − 15 × drain. You need 45 for two seconds.','Set Feed to 2 and Drain to 2. Wait for the brass pressure ring to fill, then press E at the isolation latch to the right. For each piston, wait until it has just lifted, then cross before its red warning becomes a drop.'],
  ['The drowned wheel','Uncover your lantern with L to regain full running speed. Watch a paddle complete its turn.','With your lantern uncovered, running-jump onto the stone pier, then board a rising paddle from its right edge. Ride over the top; the far bank is on the upper right.','Uncover the lantern with L. From the bank, running-jump to the small pier. Stand at its right edge and let a rising paddle collect you. Ride to the upper-right side, then running-jump toward the far bank. The high memory is optional.'],
  ['A cage for the hungry','The trap has three dependencies: a counterweight, a voice, and a winch.','Hood your lantern and push the iron onto the brass plate. Ring the resonance pipe to draw the demon into the empty cage. Return to the winch once the bars fall.','Hood the lantern with L. Hold E and push the iron until its centre is on the brass plate. Release E, stand still, then press E at the pipe to your left. Stay outside the cage while the demon enters it. Return to the winch on the left and hold E for 2.4 seconds. Only a filled, raised cage opens the far door.'],
  ['The drowned counterweights','Heavy iron and light wood belong to different parts of the mechanism.','Push the iron off the upper bank onto the submerged drain. Descend after the water falls, take the cog, then push the wooden crate onto the small brake plate.','Push the iron from the upper bank until it falls onto the large drain plate. With the basin drained, drop down and press E at Mira’s brass cog. Hold E to push the wooden crate right onto its small plate, then ride the right-hand lift up to the far bank. Leave both weights in place.'],
  ['The three-current archive','One current must be borrowed, moved, and returned. The clocks retain their positions without power.','Select LIFT downstairs. Ride up, then use the upper distributor to select CLOCKS. Each clock rotates itself and its right-hand neighbour; the right clock also turns the left. The carved target is III, II, III.','Set current 1 downstairs and ride the lift up. Set current 2 at the upper console. Starting from I I I, turn LEFT twice and MIDDLE twice. Set current 3 at the upper console, then drop to the lower passage and go right. If you changed the clocks, ask for the solution again for a route from your current positions.'],
  ['The counter-tide','Three rafts move out of step. A jump must account for where the next one will be.','Wait for the next raft to approach a similar height. Uncover the lantern for running jumps and brake early over each narrow deck.','Jump from the bank onto the first raft as it rises. Move to its right edge, observe the second raft, then jump when the height difference is less than about 30. Repeat for the third and the far bank. You can wait safely on a raft.'],
  ['The furnace ratchet','The spring can hold the teeth apart, but only while it still has energy.','Hold E at the brake until fully wound. Release, run and jump the three broken decks, then catch the far-side ratchet with E.','Hold E at the brake for three seconds, until 100%. Uncover the lantern, run right and jump near each broken edge. You have 6.4 seconds to reach and use the far ratchet. The latch remains open permanently once caught. If the spring runs out, return and wind it again.'],
  ['The nursery return','The boiler’s key is on the far side. You will need a way through the nursery in both directions.','Hood the lantern. Call both creatures west, wait in the first ward until both pass, then move behind them. Take Mira’s key, call them east, wait in the last ward, and return behind them.','Ring the western speaking tube, hood the lantern and hide at the first ward. Wait until BOTH small listeners have passed left before crossing quietly to Mira’s key at the far right. Press E to take it. Ring the eastern tube, hide in the last ward until BOTH pass right, then return quietly to the boiler near the room’s entrance. Uncover the lantern and press E to ignite it. The nursery changes when the boiler wakes.'],
  ['The last breath','The nursery is behind you. Water and the last small hunter are not.','Run with your lantern uncovered. Commit to the broken staircase while the flood is still low.','Run right after ignition. Jump late from the final bank, then from each of the four rising steps. Keep moving until the high landing saves your progress. Walk to the arch; the high bank is safe.']
 ];
 function hintDetails(g){const s=stage(g),level=g.w.flags['millHint'+s]||0,h=help[s];let text=h[Math.max(1,level)];if(s===5&&level===3){const plan=solveClock([g.w.flags.clock0||0,g.w.flags.clock1||0,g.w.flags.clock2||0]);text='Use current 1 for the lift, current 2 for the clocks. From the current clock positions: '+(plan.length?plan.map(i=>['LEFT','MIDDLE','RIGHT'][i]).join(', '):'the target is already aligned')+'. Then set current 3 at the upper console and return to the lower passage.';}return {title:h[0],level,total:3,text};}
 function hint(g){const s=stage(g),k='millHint'+s;g.w.flags[k]=Math.min(3,(g.w.flags[k]||0)+1);return hintDetails(g).text;}
 function creature(c,g,b,pursuit=false){
  const trapped=b.state==='trapped',lift=trapped&&g.w.flags.cageRaised?190:0,feet=b.y-lift-(b.hop||0),ang=g.t*(b.state==='hunt'?11:3),breath=Math.sin(g.t*1.7)*2,red=b.state==='hunt';
  c.save();c.translate(b.x,feet);c.scale((b.face||1)*.29,.29);const glow=red?'rgba(225,91,68,':'rgba(127,205,211,';
  Tukloo.art.glow(c,1,-76,95,glow);c.fillStyle='#050b12';c.strokeStyle='#75959b99';c.lineWidth=1;
  // Crooked spine, sunken ribcage, split jaw and independently moving limbs.
  c.beginPath();c.moveTo(-33,-18);c.bezierCurveTo(-46,-68,-23,-104,7,-101+breath);c.bezierCurveTo(24,-91,27,-56,13,-35);c.lineTo(26,-11);c.lineTo(10,-4);c.lineTo(-3,-31);c.closePath();c.fill();c.stroke();
  c.lineWidth=5;c.lineCap='round';for(const side of [-1,1]){const swing=Math.sin(ang+side*1.8)*10;c.beginPath();c.moveTo(-13+side*9,-39);c.lineTo(-28+side*18+swing,-20);c.lineTo(-31+side*25-swing,0);c.strokeStyle='#07111a';c.stroke();c.strokeStyle='#829c9b77';c.lineWidth=1;c.stroke();c.lineWidth=5;}
  c.strokeStyle='#101d27';c.lineWidth=6;c.beginPath();c.moveTo(12,-72);c.lineTo(35,-44+breath);c.lineTo(47,-9+Math.sin(ang)*5);c.stroke();c.strokeStyle='#c2c8b177';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(45+i,-14);c.lineTo(48+i*2,1+i*2);c.stroke();}
  c.fillStyle='#122029';c.beginPath();c.moveTo(-4,-103);c.lineTo(25,-111);c.lineTo(39,-92);c.lineTo(23,-80);c.lineTo(9,-91);c.closePath();c.fill();c.strokeStyle='#8ca9a5';c.lineWidth=2;
  for(const side of [-1,1]){c.beginPath();c.moveTo(5+side*11,-105);c.lineTo(-5+side*23,-128);c.lineTo(4+side*27,-150);c.moveTo(-3+side*21,-125);c.lineTo(-14+side*33,-131);c.stroke();}
  c.strokeStyle=red?'#f0a17e':'#bfd4c3';c.lineWidth=1;c.beginPath();c.moveTo(23,-95);c.lineTo(36,-92);c.lineTo(25,-86);c.stroke();for(let i=0;i<4;i++){c.beginPath();c.moveTo(25+i*2,-94);c.lineTo(26+i*2,-88);c.stroke();}
  c.strokeStyle='#a6b5a64f';for(let i=0;i<6;i++){c.beginPath();c.ellipse(-13,-77+i*5,14-i,4,0,.2,2.5);c.stroke();}
  if(!trapped){c.fillStyle='#101c24';c.fillRect(-28,-164,56,4);c.fillStyle=red?'#ee9478':'#a5cbd1';c.fillRect(-28,-164,56*b.alert,4);}
  c.restore();
 }
 function draw(c,g){const {w,p}=g,f=w.flags;old.draw(c,g);c.save();
  // Damp archways, roots under tension, copper speaking pipes, and warded niches.
  for(const s of w.sanctuaries){c.fillStyle='#07121bd9';c.beginPath();c.moveTo(s.x-34,s.y);c.lineTo(s.x-34,s.y-85);c.quadraticCurveTo(s.x,s.y-132,s.x+34,s.y-85);c.lineTo(s.x+34,s.y);c.closePath();c.fill();c.strokeStyle='#7faab0aa';c.lineWidth=2;c.stroke();Tukloo.art.glow(c,s.x,s.y-62,52,'rgba(100,193,214,');c.strokeStyle='#b7d4cd';c.lineWidth=1;c.beginPath();c.moveTo(s.x-11,s.y-82);c.lineTo(s.x,s.y-99);c.lineTo(s.x+11,s.y-82);c.lineTo(s.x,s.y-87);c.closePath();c.stroke();c.fillStyle='#aacdc8';c.font='8px Arial';c.textAlign='center';c.fillText('STILL + HOODED',s.x,s.y+15);}
  c.strokeStyle='#9e875e66';c.lineWidth=4;c.beginPath();c.moveTo(3400,272);c.lineTo(3400,150);c.lineTo(3700,150);c.lineTo(3700,205);c.stroke();
  const cageY=f.cageRaised?120:310;c.strokeStyle=f.trapArmed?'#d8c18a':'#78928f';c.lineWidth=2;c.strokeRect(3645,cageY-162,110,162);for(let x=3650;x<3755;x+=15){c.beginPath();c.moveTo(x,cageY-162);c.lineTo(x,f.cageCaught?cageY:cageY-130);c.stroke();}c.lineWidth=4;c.beginPath();c.moveTo(3700,cageY-163);c.lineTo(3700,24);c.stroke();
  c.font='10px Georgia';c.fillStyle='#d7c79b';c.textAlign='center';c.fillText(f.cageRaised?'THE HUNGER IS SUSPENDED':f.cageCaught?'RETURN TO THE WINCH':f.trapArmed?'ARMED · CALL IT INSIDE':'COUNTERWEIGHT REQUIRED',3700,cageY-180);
  // Exact calibration is shown in the playable pump room, not an invisible timer.
  c.save();c.translate(1975,340);c.fillStyle='#0b1b25';c.strokeStyle='#bba478';c.lineWidth=2;c.beginPath();c.arc(0,0,34,0,Math.PI*2);c.fill();c.stroke();c.strokeStyle='#d6c487';c.lineWidth=6;c.beginPath();c.arc(0,0,27,2.35+43/100*4.72,2.35+47/100*4.72);c.stroke();const an=2.35+w.pressure/100*4.72;c.strokeStyle='#e3e4cc';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(an)*27,Math.sin(an)*27);c.stroke();c.strokeStyle='#9fd9c0';c.lineWidth=2;c.beginPath();c.arc(0,0,39,-Math.PI/2,-Math.PI/2+Math.min(1,w.hold/2)*Math.PI*2);c.stroke();c.fillStyle='#d3cfab';c.font='10px Arial';c.fillText('43–47 · HOLD',0,58);c.restore();
  for(const q of w.crushers){c.fillStyle=q.tell?'#edb184':'#798b8988';c.fillRect(q.x-6,q.furnace?307:437,q.w+12,3);if(q.tell)Tukloo.art.glow(c,q.x+q.w/2,q.furnace?292:420,55,'rgba(223,131,83,');}
  if(w.noise&&w.noise.until>g.t){const a=(g.t*1.1)%1;c.strokeStyle='rgba(221,198,149,'+(1-a)*.6+')';c.lineWidth=1;c.beginPath();c.ellipse(w.noise.x,w.noise.x===360?404:270,20+a*90,10+a*45,0,0,Math.PI*2);c.stroke();}
  // Carved copper wiring, live clock faces and lift rails reveal dependencies.
  for(const [x,y,label,on]of [[5072,500,'IRON / DRAIN',f.basinDrained],[5642,500,'WOOD / BRAKE',f.woodBrake]]){c.fillStyle=on?'#dec68f':'#91b2ad';c.font='9px Georgia';c.textAlign='center';c.fillText(label,x,y-14);}
  for(const m of w.movers.filter(m=>m.type==='relay')){c.strokeStyle='#748f8c88';c.lineWidth=1;for(const x of [m.x+5,m.x+m.w-5]){c.beginPath();c.moveTo(x,m.base+16);c.lineTo(x,m.top-60);c.stroke();}c.fillStyle=f[m.flag]?'#e7cb91':'#657e81';c.beginPath();c.arc(m.x+m.w/2,m.top-35,10,0,Math.PI*2);c.fill();}
  for(const d of w.devices.filter(d=>d.type==='gear')){c.save();c.translate(d.x,d.y-42);c.fillStyle='#101f27';c.strokeStyle=clockSolved(f)?'#e3cc94':'#9ab5b0';c.lineWidth=2;c.beginPath();c.arc(0,0,26,0,Math.PI*2);c.fill();c.stroke();for(let j=0;j<12;j++){const a=j*Math.PI/6;c.beginPath();c.moveTo(Math.cos(a)*26,Math.sin(a)*26);c.lineTo(Math.cos(a)*30,Math.sin(a)*30);c.stroke();}c.font='18px Georgia';c.textAlign='center';c.fillStyle='#ede4c5';c.fillText(['I','II','III'][f[d.flag]||0],0,6);c.restore();}
  for(const d of w.devices.filter(d=>d.type==='power')){c.save();c.translate(d.x,d.y-70);c.fillStyle='#081722';c.strokeStyle='#a89c78';c.lineWidth=1;c.fillRect(-35,-19,70,35);c.strokeRect(-35,-19,70,35);c.font='9px Arial';c.textAlign='center';c.fillStyle='#e0cc98';c.fillText(['OFF','LIFT','CLOCKS','EXIT'][f.archiveRoute||0],0,2);c.restore();}
  c.strokeStyle=f.archiveRoute===2?'#cbb782a0':'#6c8a8d55';c.lineWidth=1;c.beginPath();c.moveTo(6440,120);c.bezierCurveTo(6500,30,6800,32,6990,107);c.stroke();
  c.font='13px Georgia';c.fillStyle='#dfcba2';c.textAlign='center';c.fillText('III · II · III',6800,60);
  if(stage(g)===7){c.strokeStyle='#e6ba78';c.lineWidth=3;c.beginPath();c.arc(8390,250,26,-Math.PI/2,-Math.PI/2+w.brakeTime/6.4*Math.PI*2);c.stroke();}
  for(const b of w.creatures)creature(c,g,b);if(w.pursuit?.active)creature(c,g,{...w.pursuit,state:'hunt',face:1,alert:1},true);
  c.restore();
 }
 A.build=id=>id===2?build():old.build(id);A.before=(g,...args)=>g.w.mill?before(g,...args):old.before(g,...args);A.after=(g,...args)=>g.w.mill?after(g,...args):old.after(g,...args);A.stage=g=>g.w.mill?stage(g):old.stage(g);A.reset=g=>g.w.mill?reset(g):old.reset(g);A.draw=(c,g)=>g.w.mill?draw(c,g):old.draw(c,g);
 Tukloo.mill={LAYOUT,build,stage,action,hint,hintDetails,sheltered,noise,clockTurn,clockSolved,solveClock};
 Object.assign(Tukloo.chapters[1],{title:'The Hunger Below',length:12400,edition:'TEN TRIALS · THE DEEP MILL',tag:'SOUND, PRESSURE & SURVIVAL',summary:'Ten linked trials beneath the mill. Small hungry things listen; iron, light and water keep their own secrets.',intro:'Beyond the forest, the waterwheel still turns. Mira’s paper boat circles in its black water.\n\nOn the mill door, she has written: “It has no eyes. Hood the flame. Quiet feet.”\n\nInside, something unfolds its antlers. A bell swings without wind. Tukloo keeps one hand around his lantern.',outro:'The flood fills the hall below. Above it, Tukloo finds a red ribbon tied to a warm pipe. Mira has knotted it three times: their old sign for “I am still here.”\n\nBehind the iron, the hunger falls quiet. Ahead, a railway disappears into the hill.\n\nTukloo takes the ribbon. Somewhere beyond the tracks, his sister is waiting.',objectives:['Distract the small listener. Hide in the blue wards. Find the highest inlet.','Tune both valves, isolate the steady pressure, then cross the pistons.','Uncover the lantern. Ride the drowned wheel over the black water.','Arm the cage, lure the small creature inside, then hoist it away.','Sink the iron, retrieve Mira’s cog, load the wooden brake, and ride the lift.','Borrow the current: lift, coupled clocks, then the exit.','Cross three rafts that rise and fall out of step.','Wind the spring, race the broken decks, and catch the far ratchet.','Find Mira’s key in the nursery and bring it back to the boiler.','Ignite the boiler. Escape the last hunter and the rising flood.'],hints:help.map(h=>h[1]),ending:'Some hungers can be left behind.',memories:['She made us tiptoe past the sleeping dog. We laughed without a sound.','She folded boats from every letter she never sent.','Three knots. I am still here. I am still here.']});
})();
