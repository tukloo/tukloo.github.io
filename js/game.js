(() => {
  const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),over=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
  const keys={left:false,right:false,jump:false,interact:false,echo:false,lantern:false,journal:false,bat:false,shoot:false,style:false};let jumpBuffer=0,interactEdge=false;const sources=new Map();let renderScale=2;
  let g=null,raf=0,last=0,acc=0,active=false,paused=false,saveClock=0,hudClock=0;
  const cv=$('game'),ctx=cv.getContext('2d');cv.width=1920;cv.height=1080;
  const rect=(x,y,w,h,kind='stone')=>({x,y,w,h,kind});
  function world(id){
    if(id>=1&&id<=10)return Tukloo.advanced.build(id);
    const w={solids:[],boxes:[],switches:[],bridges:[],rafts:[],lifts:[],hazards:[],orbits:[],memories:[],cps:[{x:100,y:440},{x:1320,y:440},{x:2260,y:440}],exit:{x:2970,y:310},flags:{},water:[]};
    const ground=(x,width,y=440)=>w.solids.push(rect(x,y,width,600-y));
    const box=(x,y=400,kind='crate',width=40)=>w.boxes.push({...rect(x,y,width,40,kind),vx:0,vy:0,mass:kind==='cart'?4:2,on:true});
    const lever=(x,flag,kind='lever',target=1)=>w.switches.push({x,y:440,flag,kind,target});
    const bridge=(x,width,flag,y=440,kind='wood')=>w.bridges.push({...rect(x,y,width,17,kind),flag});
    const lift=(x,flag,top=250)=>w.lifts.push({...rect(x,440,130,17,'lift'),flag,top,base:440,phase:0,dx:0,dy:0});
    const steps=(x,start=440,count=5,width=100,rise=26)=>{for(let i=0;i<count;i++)ground(x+i*width,width,start-i*rise);ground(x+count*width,3100-x-count*width,start-count*rise);w.exit.y=start-count*rise;};
    if(id===1){ground(0,890);ground(1200,450);ground(1970,480);bridge(890,310,'plate');bridge(1650,320,'tree');box(480);w.plate={x:740,y:440,w:70,flag:'plate'};lever(1480,'tree');steps(2450);}
    if(id===2){ground(0,650);ground(1320,420);ground(2340,760);w.cps=[{x:100,y:440},{x:1400,y:440},{x:2420,y:440}];w.exit.y=440;lever(490,'inlet','valve');lever(1510,'sluice','valve');for(const [x,end,flag]of[[640,1190,'inlet'],[1730,2210,'sluice']]){w.water.push({x:x+10,w:end-x+120,flag});w.rafts.push({...rect(x,525,170,20,'raft'),start:x,end,flag,vx:0,vy:0,dx:0,dy:0});}}
    if(id===3){ground(0,2440);ground(2570,530,250);box(430,396,'cart',82);w.barrier=rect(930,310,25,130,'barrier');w.hazards=[{x:1430,y:165,length:233,phase:0},{x:1820,y:165,length:233,phase:1.6}];box(2100);w.plate={x:2310,y:440,w:65,flag:'lift'};lift(2440,'lift');w.exit.y=250;w.cps[2].x=2200;}
    if(id===4){ground(0,850);ground(1200,530);ground(2110,340);lever(650,'mirror1','mirror',2);lever(1470,'mirror2','mirror',3);bridge(850,350,'mirror1',440,'glass');bridge(1730,380,'mirror2',440,'glass');steps(2450);w.cps=[{x:100,y:440},{x:1300,y:440},{x:2240,y:440}];}
    if(id===5){ground(0,920);ground(1260,1040);ground(2440,660,260);box(440,400,'weight');w.plate={x:780,y:440,w:90,flag:'torque'};bridge(920,340,'torque');lever(1700,'counterweight');lift(2300,'counterweight',260);w.exit.y=260;w.cps=[{x:100,y:440},{x:1380,y:440},{x:2160,y:440}];}
    if(id===6){ground(0,540);ground(650,220);ground(990,210);ground(1320,420);ground(2010,270);ground(2390,220);ground(2720,380);w.solids.forEach(s=>s.kind='ice');lever(1510,'brake');bridge(1740,270,'brake',440,'ice');w.cps=[{x:100,y:440},{x:1390,y:440},{x:2070,y:440}];w.exit.y=440;}
    if(id===7){ground(0,650);ground(780,540,280);ground(1470,550,280);ground(2150,950,160);lever(490,'fan1','fan');lift(650,'fan1',280);const f={x:1850,y:280,flag:'fan2',kind:'fan',target:1};w.switches.push(f);const l={...rect(2020,280,130,17,'lift'),flag:'fan2',top:160,base:280,phase:0,dx:0,dy:0};w.lifts.push(l);bridge(1320,150,'always',280);w.flags.always=true;w.exit.y=160;w.cps=[{x:100,y:440},{x:1000,y:280},{x:2250,y:160}];w.wind=true;w.shelters=[{x:1040,y:280},{x:1690,y:280}];}
    if(id===8){ground(0,630);ground(770,420,310);ground(2460,640,270);lever(470,'gravity','moon');w.solids.push(rect(640,320,115,17,'glass'));for(let i=0;i<6;i++)w.orbits.push({...rect(1180+i*215,295,120,15,'orbit'),cx:1220+i*210,cy:285,phase:i*.85,dx:0,dy:0});w.cps=[{x:100,y:440},{x:900,y:310},{x:2580,y:270}];w.exit.y=270;}
    if(id===9){ground(0,870);ground(1230,530);ground(2130,970);box(470,400,'copper',64);box(1430,400,'copper',64);w.contacts=[{x:730,y:440,w:64,flag:'circuit1'},{x:1620,y:440,w:64,flag:'circuit2'}];bridge(870,360,'circuit1',440,'metal');bridge(1760,370,'circuit2',440,'metal');w.cps=[{x:100,y:440},{x:1300,y:440},{x:2240,y:440}];w.exit.y=440;}
    if(id===10){ground(0,550);ground(690,310);ground(1140,640);ground(2110,340);bridge(1780,330,'mirror',440,'metal');lever(1530,'mirror','mirror',2);w.wind=true;w.shelters=[{x:420,y:440},{x:830,y:440},{x:1310,y:440}];steps(2450);w.cps=[{x:100,y:440},{x:1230,y:440},{x:2230,y:440}];w.switches.push({x:2960,y:w.exit.y,flag:'beacon',kind:'beacon',target:1});}
    const positions=id===2?[[340,407],[1450,407],[2530,407]]:id===7?[[340,407],[1130,247],[2450,127]]:id===8?[[320,407],[1050,277],[2680,237]]:[[330,407],[1390,407],[2390,id===3?217:407]];
    if(id===5)positions[2]=[2670,227];if(id===6)positions[2]=[2500,407];if(id===10)positions[2]=[2630,355];
    w.memories=positions.map(([x,y],i)=>({x,y,id:i}));return w;
  }
  function create(id,snapshot){
    const chapter=Tukloo.chapters[id-1],w=world(id),s=snapshot?.version===2&&(!w.layout||snapshot.layout===w.layout)?snapshot:null;
    if(s){Object.assign(w.flags,s.flags);for(let i=0;i<w.boxes.length;i++)if(s.boxes?.[i]){w.boxes[i].x=s.boxes[i].x;w.boxes[i].y=s.boxes[i].y;}}
    const cp=clamp(s?.cp||0,0,w.cps.length-1),point=w.cps[cp];
    return {id,chapter,w,p:{x:point.x,y:point.y-42,w:19,h:42,vx:0,vy:0,on:false,ground:null,coyote:0,face:1,phase:0,lit:!w.flags.lanternOff},cp,seconds:s?.seconds||0,deaths:s?.deaths||0,collected:s?.collected||[],runId:s?.runId||null,t:0,cam:Math.max(0,point.x-260),stage:0,deathFade:0,captionTime:0,checkpointState:null,step:0};
  }
  function snapshot(){return {version:2,layout:g.w.layout||null,cp:g.cp,flags:{...g.w.flags},boxes:g.w.boxes.map(b=>({x:b.x,y:b.y})),seconds:g.seconds,deaths:g.deaths,collected:[...g.collected],runId:g.runId};}
  function save(){if(g&&active&&!g.finished){Tukloo.progress.save(g.id,snapshot());saveClock=0;}}
  function score(){return Tukloo.progress.score({seconds:g.seconds,deaths:g.deaths,memories:g.collected.length});}
  function caption(text,time=4,kind='event'){Tukloo.presentation.caption(g,text,time,kind);}
  function objective(){const {id,p,w}=g;let stage=0;
    if(Tukloo.mastery?.pending(g)){$('game-objective').textContent=Tukloo.mastery.details(g).text;return;}if(w.layout){g.stage=Tukloo.advanced.stage(g);$('game-objective').textContent=g.chapter.objectives[g.stage];return;}
    if([1,4,9,10].includes(id)){stage=p.x>2100?2:p.x>1200?1:0;if(id===10)stage=p.x>2110?2:p.x>1140?1:0;}
    if(id===2)stage=p.x>1740?2:p.x>650?1:0;
    if(id===3)stage=p.x>2040?2:w.flags.barrier?1:0;
    if(id===5)stage=p.x>2050?2:p.x>1260?1:0;
    if(id===6)stage=p.x>2010?2:p.x>1320?1:0;
    if(id===7)stage=p.x>1700?2:p.x>780?1:0;
    if(id===8)stage=p.x>2350?2:p.x>1110?1:0;
    g.stage=stage;$('game-objective').textContent=g.chapter.objectives[stage];
  }
  function collide(body,dx,dy,solids,boxes=[]){
    body.x+=dx;for(const s of [...solids,...boxes]){if(s===body||['lift','raft','orbit'].includes(s.kind)||!over(body,s))continue;const penetration=body.y+body.h-s.y;if(body.vy>=0&&penetration>0&&penetration<=Math.max(6,Math.abs(dy)+1)){body.y=s.y-body.h;body.vy=0;continue;}if(dx>0)body.x=s.x-body.w;else if(dx<0)body.x=s.x+s.w;body.vx=0;}
    const before=body.y+body.h;body.y+=dy;body.on=false;body.ground=null;
    for(const s of [...solids,...boxes]){if(s===body||!over(body,s)||(['lift','raft','orbit'].includes(s.kind)&&dy<0))continue;if(dy>=0&&before<=s.y+Math.max(5,Math.abs(dy)+1)){body.y=s.y-body.h;body.vy=0;body.on=true;body.ground=s;}else if(dy<0){body.y=s.y+s.h;body.vy=0;}}
  }
  function solidList(){const w=g.w;return [...w.solids,...w.bridges.filter(b=>w.flags[b.flag]),...(w.barrier&&!w.flags.barrier?[w.barrier]:[]),...w.rafts,...w.lifts,...w.orbits.filter(o=>!o.flag||w.flags[o.flag]),...(w.layout?Tukloo.advanced.solids(g):[])];}
  function die(reason){g.deaths++;g.deathFade=1;Tukloo.audio?.effect('fall');const point=g.w.cps[g.cp];g.p.x=point.x;g.p.y=point.y-42;g.p.vx=g.p.vy=0;g.p.on=false;g.p.ground=null;jumpBuffer=0;
    // Rafts return to their boarding edge so a missed jump never strands the player.
    for(const r of g.w.rafts){r.x=r.start;r.vx=r.vy=0;r.y=g.w.flags[r.flag]?424:525;}
    for(const l of g.w.lifts){l.phase=0;l.y=l.base;}
    if(g.w.layout)Tukloo.advanced.reset(g);
    save();Tukloo.presentation.init(g);caption(g.w.stars?Tukloo.stars.deathText(reason):g.w.riders?Tukloo.riders.deathText(reason):g.w.works?Tukloo.works.deathText(reason):g.w.giant?Tukloo.giant.deathText(reason):g.w.marsh?Tukloo.marsh.deathText(reason):g.w.factory?Tukloo.factory.deathText(reason):'A little darkness. Then another try.',3,'retry');
  }
  function update(dt){
    if(!g||paused||!active)return;const {p,w,id}=g;g.t+=dt;g.seconds+=dt;saveClock+=dt;hudClock+=dt;g.deathFade=Math.max(0,g.deathFade-dt*1.8);
    Tukloo.presentation.tickStory(g,dt);
    const oldGround=p.ground;
    const grabbingIntent=keys.interact&&(keys.left||keys.right)&&w.boxes.some(b=>Math.abs(p.x+p.w/2-b.x-b.w/2)<b.w/2+35&&Math.abs(p.y+p.h-b.y-b.h)<18);
    const advancedPrompt=w.layout?Tukloo.advanced.before(g,dt,keys,interactEdge&&!grabbingIntent,caption):'';
    for(const raft of w.rafts){const ox=raft.x,oy=raft.y,target=w.flags[raft.flag]?424:525;
      // Upward buoyancy and drag form a damped spring about the waterline.
      raft.vy+=(target-raft.y)*16*dt;raft.vy*=Math.exp(-7*dt);raft.y+=raft.vy*dt;
      const aboard=oldGround===raft;raft.vx+=(aboard&&w.flags[raft.flag]?48:raft.x>raft.start+2?-28:0)-raft.vx;raft.x=clamp(raft.x+raft.vx*dt,raft.start,raft.end);raft.dx=raft.x-ox;raft.dy=raft.y-oy;
    }
    for(const l of w.lifts){const oy=l.y;l.phase+=w.flags[l.flag]?dt:0;const cycle=(1-Math.cos(l.phase*1.1))*.5;l.y=w.flags[l.flag]?l.base-(l.base-l.top)*cycle:l.base;l.dy=l.y-oy;}
    for(const o of w.orbits){if(o.flag&&!w.flags[o.flag]){o.dx=o.dy=0;continue;}const ox=o.x,oy=o.y;o.x=o.cx+Math.cos(g.t*.65+o.phase)*45;o.y=o.cy+Math.sin(g.t*.65+o.phase)*43;o.dx=o.x-ox;o.dy=o.y-oy;}
    const support=(w.giant||w.works||w.stars)&&oldGround?.ground?oldGround.ground:oldGround;if(support&&(support.dx||support.dy)){p.x+=support.dx||0;p.y+=support.dy||0;}
    const solids=solidList(),ix=Number(keys.right)-Number(keys.left),ice=p.ground?.kind==='ice';
    let nearby=null,prompt=advancedPrompt;
    const grabTarget=w.boxes.filter(b=>Math.abs(p.x+p.w/2-b.x-b.w/2)<b.w/2+35&&Math.abs(p.y+p.h-b.y-b.h)<18).sort((a,b)=>Math.abs(p.x+p.w/2-a.x-a.w/2)-Math.abs(p.x+p.w/2-b.x-b.w/2))[0];
    for(const b of w.boxes){if((w.works||w.riders)&&b.held){b.vx=b.vy=0;continue;}if((w.marsh||w.giant||w.stars||w.works&&b.ground?.kind!=='belt')&&b.ground){b.x+=b.ground.dx||0;b.y+=b.ground.dy||0;}if((w.factory||w.works)&&b.ground?.kind==='belt')b.x+=b.ground.dx||0;const inRange=b===grabTarget;
      if(inRange){nearby=b;if(!advancedPrompt||keys.interact&&ix)prompt=b.kind==='cart'?'Hold E + move · build the cart’s momentum':b.kind==='copper'?'Hold E + move · connect the copper contacts':'Hold E + move · push or pull the weight';}
      const pushing=inRange&&keys.interact&&ix&&!(w.shore&&!w.finale&&b.kind==='copper'&&w.flags.power);
      if(pushing){b.vx+=ix*(b.kind==='cart'?240:550)*dt;b.vx=clamp(b.vx,-(b.kind==='cart'?215:95),b.kind==='cart'?215:95);}
      else b.vx*=Math.exp(-(b.kind==='cart'?1.15:9)*dt);
      if(w.barrier&&!w.flags.barrier&&b.kind==='cart'&&b.x+b.w+b.vx*dt>=w.barrier.x){if(b.vx>125){w.flags.barrier=true;caption('Even something heavy can learn to move.');Tukloo.audio?.effect('solve');save();}else b.vx=-10;}
      b.vy+=(w.stars?Tukloo.stars.gravity(g):1100)*dt;if(w.layout&&b.mass<=1){const water=w.water.find(v=>b.x+b.w>v.x&&b.x<v.x+v.w&&b.y+b.h>v.y);if(water){b.vy-=1100*dt;b.vy+=((water.y-b.h*.65)-b.y)*30*dt;b.vy*=Math.exp(-5*dt);}}collide(b,b.vx*dt,b.vy*dt,solids,w.boxes.filter(o=>o!==b));if(b.y>580){b.x=b.x0??(b.kind==='cart'?430:480);b.y=b.y0??400;b.vx=b.vy=0;}
      if(pushing)p.vx=b.vx+(((ix>0&&p.x<b.x)||(ix<0&&p.x>b.x))?ix*10:0);
    }
    if(w.plate){const plate=w.plate;const pressed=id===5?(g.torque=Math.max(0,w.boxes[0].x+w.boxes[0].w/2-460)*w.boxes[0].mass*9.81)>=6000:w.boxes.some(b=>Math.abs(b.x+b.w/2-plate.x-plate.w/2)<plate.w/2&&Math.abs(b.y+b.h-plate.y)<5);if(pressed&&!w.flags[plate.flag]){w.flags[plate.flag]=true;caption(id===5?'Distance turns a small weight into a big idea.':'The weight settles. A way opens.');Tukloo.audio?.effect('solve');save();}}
    for(const contact of w.contacts||[]){const connected=w.boxes.some(b=>b.kind==='copper'&&b.x<=contact.x+12&&b.x+b.w>=contact.x+contact.w-12);if(connected&&!w.flags[contact.flag]){w.flags[contact.flag]=true;caption('The current finds its way across.');Tukloo.audio?.effect('solve');save();}}
    for(const sw of w.switches){if(Math.abs(p.x-sw.x)<65&&Math.abs(p.y+p.h-sw.y)<65){
      prompt=sw.kind==='mirror'?(w.flags[sw.flag]?'Receiver latched · bridge secured':'E · turn mirror ('+((w.flags[sw.flag+'Angle']||0)+1)+' / 4)'):sw.kind==='beacon'?'E · share your light':w.flags[sw.flag]?'The mechanism is working':'E · '+({valve:'turn valve',fan:'start the air pump',moon:'activate the moon field'}[sw.kind]||'pull lever');
      if(interactEdge&&!grabbingIntent){
        if(sw.kind==='mirror'&&w.flags[sw.flag]){caption('The receiver has latched. The path is safe.',2);}
        else if(sw.kind==='beacon'){if(w.flags.mirror){w.flags.beacon=true;finish();return;}}
        else if(sw.kind==='mirror'){const angle=((w.flags[sw.flag+'Angle']||0)+1)%4;w.flags[sw.flag+'Angle']=angle;const lit=angle===sw.target;if(lit&&!w.flags[sw.flag]){w.flags[sw.flag]=true;caption('Light remembers the way.');Tukloo.audio?.effect('solve');}else Tukloo.audio?.effect('click');save();}
        else if(!w.flags[sw.flag]){w.flags[sw.flag]=true;caption(sw.kind==='moon'?'For a moment, the world feels lighter.':'A sleeping machine wakes.');Tukloo.audio?.effect('solve');save();}
      }
    }}
    if(w.wind){const sheltered=p.ground?.kind==='lift'||w.shelters?.some(s=>p.x>s.x&&p.x<s.x+85);g.wind=sheltered?0:(Math.sin(g.t*.9)+.65)*230;if(!sheltered&&g.wind>120)prompt=prompt||'A strong gust · wait in the shelter';}else g.wind=0;
    // Ground acceleration, friction, air control, buffered jumps and coyote time.
    const pushing=nearby&&keys.interact&&ix;const ride=w.riders?Tukloo.riders.movement(g,keys):null;const maxSpeed=ride?.speed??(w.mill&&w.flags.lanternOff?110:w.expedition&&w.flags.lanternOff?170:ice?245:205);
    if(!pushing){if(ix)p.vx+=ix*(p.on?(ride?.accel??(ice?340:1400)):(ride?.air??650))*dt;else p.vx*=Math.exp(-(p.on?(ride?.friction??(ice?.65:13)):.8)*dt);}
    if(ride?.wind)p.vx+=ride.wind*dt;if(ride&&keys.lantern&&w.mode!=='foot')p.vx*=Math.exp(-ride.friction*dt);p.vx=clamp(p.vx-(g.wind||0)*dt,-maxSpeed,maxSpeed);if(ix)p.face=ix;
    if(p.on)p.coyote=.11;else p.coyote=Math.max(0,p.coyote-dt);
    if(jumpBuffer>0){jumpBuffer-=dt;if(p.coyote>0&&(!ride||ride.jump)){p.vy=ride?ride.jump:w.stars?Tukloo.stars.jump(g):id===8&&w.flags.gravity?-390:-435;p.coyote=0;p.on=false;p.ground=null;jumpBuffer=0;Tukloo.audio?.effect('jump');}}
    const gravity=w.stars?Tukloo.stars.gravity(g):id===8&&w.flags.gravity?490:1150;p.vy=Math.min(650,p.vy+gravity*dt);
    if(w.stars)w.impactVy=p.vy;collide(p,p.vx*dt,p.vy*dt,solidList(),w.boxes);p.x=clamp(p.x,0,(w.length||3080)-20);if(p.on&&Math.abs(p.vx)>15){p.phase+=dt*Math.abs(p.vx)*.065;const step=Math.floor(p.phase/Math.PI);if(step!==g.step){g.step=step;if((!w.mill||!w.flags.lanternOff)&&(!w.riders||w.mode==='foot'))Tukloo.audio?.effect('step');}}else p.phase*=.9;
    for(const h of w.hazards){const a=Math.sin(g.t*(h.speed||1.55)+h.phase)*.82;h.bx=h.x+Math.sin(a)*h.length;h.by=h.y+Math.cos(a)*h.length;const x=clamp(h.bx,p.x,p.x+p.w),y=clamp(h.by,p.y,p.y+p.h);if(Math.hypot(h.bx-x,h.by-y)<23){die();return;}}
    if(w.layout){const reason=Tukloo.advanced.after(g,dt);if(reason){die(reason);return;}}
    Tukloo.presentation.update(g,dt,keys);
    if(p.y>570||(!w.layout&&id===2&&w.water.some(v=>p.x+p.w>v.x&&p.x<v.x+v.w)&&p.y+p.h>488)){die();return;}
    for(let i=1;i<w.cps.length;i++){if(i>g.cp&&(w.expedition?Tukloo.storm.checkpointAllowed(g,i):w.giant?Tukloo.giant.checkpointAllowed(g,i):p.x>=w.cps[i].x)&&p.on){g.cp=i;save();$('checkpoint-label').textContent='CHECKPOINT '+(i+1)+' · SAVED';caption('A quiet place to remember.',2,'checkpoint');Tukloo.audio?.effect('save');}}
    for(const m of w.memories){if(!g.collected.includes(m.id)&&Math.hypot(p.x+10-m.x,p.y+20-m.y)<38){g.collected.push(m.id);caption(g.chapter.memories[m.id],5,'memory');Tukloo.audio?.effect('memory');save();}}
    if((id!==10||w.shore)&&(!w.shore||Tukloo.shore.canExit(g))&&Tukloo.mastery.canExit(g)&&(!w.stars||w.flags.constellation)&&p.x>w.exit.x&&(!w.giant||w.flags.heartwood&&p.x<w.exit.x+85)&&Math.abs(p.y+p.h-w.exit.y)<55){finish();return;}
    const pr=$('game-prompt');if(pr.textContent!==prompt)pr.textContent=prompt;pr.classList.toggle('hidden',!prompt);interactEdge=false;
    g.cam+=((clamp(p.x-320,0,(w.length||3080)-560))-g.cam)*(1-Math.exp(-4*dt));
    if(hudClock>.12){hudClock=0;objective();Tukloo.presentation.hud(g);$('game-score').textContent=score().toLocaleString();$('game-memories').textContent='✧ '+g.collected.length+' / 3';}
    if(saveClock>8)save();
  }
  function draw(){
    if(!g)return;const {w,p,chapter}=g,c=ctx;ctx.setTransform(renderScale,0,0,renderScale,0,0);c.clearRect(0,0,960,540);
    Tukloo.art.background(c,960,540,chapter.biome,g.t,g.cam,false);c.save();c.translate(-g.cam,w.stars?Tukloo.starsScenery.viewOffset(g):0);
    // Crumbling masonry, roots, moss and exposed rock strata.
    function platform(s){if(w.layout&&Tukloo.painted){Tukloo.painted.platform(c,s,g);return;}if(s.x+s.w<g.cam-20||s.x>g.cam+980)return;const isIce=s.kind==='ice',wood=['wood','raft','lift'].includes(s.kind);c.fillStyle=isIce?'#8cb5b5':s.kind==='glass'?'#87b4a575':wood?'#263c2c':'#11271f';c.fillRect(s.x,s.y,s.w,s.h);c.fillStyle=isIce?'#d4e5d6a0':'#829b6755';c.fillRect(s.x,s.y,s.w,2);if(wood){c.strokeStyle='#9b9f6c44';c.lineWidth=1;for(let x=s.x+8;x<s.x+s.w;x+=20){c.beginPath();c.moveTo(x,s.y+1);c.lineTo(x,s.y+s.h);c.stroke();}}else if(s.h>30){const r=Tukloo.art.rng(Math.floor(s.x)+71);for(let i=0;i<Math.min(s.w/5,70);i++){let x=s.x+r()*s.w,y=s.y+8+r()*70;c.fillStyle=i%2?'#6b82501c':'#050e1255';c.fillRect(x,y,10+r()*40,1+r()*5);}for(let i=0;i<s.w;i+=12){c.strokeStyle='#667e4755';c.beginPath();c.moveTo(s.x+i,s.y);c.lineTo(s.x+i-4,s.y-3-r()*7);c.stroke();}}}
    for(const s of w.solids)platform(s);
    for(const b of w.bridges){if(w.flags[b.flag]){platform(b);if(g.id===5&&b.flag==='torque'){c.strokeStyle='#a8986666';c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x+b.w/2,b.y+55);c.lineTo(b.x+b.w,b.y);c.stroke();}}else if(g.id===5&&b.flag==='torque'){c.save();c.translate(b.x,b.y);c.rotate(-.58*(1-clamp((g.torque||0)/6000,0,1)));c.fillStyle='#435037';c.fillRect(0,0,b.w,b.h);c.fillStyle='#96a56c';c.fillRect(0,0,b.w,2);c.restore();}else if(!w.marsh&&!w.giant&&!w.riders&&!w.stars){c.strokeStyle='#adba8135';c.setLineDash([3,10]);c.strokeRect(b.x,b.y,b.w,b.h);c.setLineDash([]);}}
    for(const water of w.water){const y=w.layout?water.y:(w.flags[water.flag]?452:518),grad=c.createLinearGradient(0,y,0,540);grad.addColorStop(0,'#8ebcbb50');grad.addColorStop(1,'#12323e');c.fillStyle=grad;c.fillRect(water.x,y,water.w,540-y);c.strokeStyle='#bcd8cc60';c.beginPath();for(let x=water.x;x<water.x+water.w;x+=8)c.lineTo(x,y+Math.sin(x*.05+g.t)*2);c.stroke();}
    for(const b of [...w.rafts,...w.lifts,...w.orbits.filter(o=>!o.flag||w.flags[o.flag])]){platform(b);if(b.kind==='lift'){c.strokeStyle='#b0aa7555';c.lineWidth=1;for(const x of [b.x+5,b.x+b.w-5]){c.beginPath();c.moveTo(x,b.y);c.lineTo(x,70);c.stroke();}}if(b.kind==='orbit'){Tukloo.art.glow(c,b.x+b.w/2,b.y,65,'rgba(143,178,220,');c.strokeStyle='#acc5cf88';c.strokeRect(b.x,b.y,b.w,b.h);}}
    if(w.plate){c.fillStyle=w.flags[w.plate.flag]?'#e1ce8d':'#9c945e';c.fillRect(w.plate.x,w.plate.y-3,w.plate.w,5);if(w.flags[w.plate.flag])Tukloo.art.glow(c,w.plate.x+25,w.plate.y,70);}
    for(const co of w.contacts||[]){c.strokeStyle=w.flags[co.flag]?'#e6cb79':'#a88754';c.lineWidth=3;c.beginPath();c.moveTo(co.x,co.y-8);c.lineTo(co.x,co.y);c.lineTo(co.x+co.w,co.y);c.lineTo(co.x+co.w,co.y-8);c.stroke();if(w.flags[co.flag])Tukloo.art.glow(c,co.x+30,co.y-8,75);}
    for(const b of w.boxes){if(w.layout&&Tukloo.painted){Tukloo.painted.box(c,b,g);continue;}c.fillStyle=b.kind==='copper'?'#8e6d49':b.kind==='weight'?'#4e5940':'#3e4c34';c.fillRect(b.x,b.y,b.w,b.h);c.strokeStyle=b.kind==='copper'?'#d4aa67':'#99a074';c.lineWidth=1;c.strokeRect(b.x+3,b.y+3,b.w-6,b.h-6);if(b.kind==='cart'){for(const x of [b.x+12,b.x+b.w-12]){c.fillStyle='#12251c';c.beginPath();c.arc(x,b.y+b.h,8,0,Math.PI*2);c.fill();c.stroke();}}else{c.beginPath();c.moveTo(b.x+4,b.y+4);c.lineTo(b.x+b.w-4,b.y+b.h-4);c.moveTo(b.x+b.w-4,b.y+4);c.lineTo(b.x+4,b.y+b.h-4);c.stroke();}}
    if(w.barrier&&!w.flags.barrier){platform(w.barrier);for(let y=320;y<440;y+=22){c.fillStyle='#a3875470';c.fillRect(w.barrier.x-4,y,33,5);}}
    for(const s of w.switches){c.save();c.translate(s.x,s.y);const lit=w.flags[s.flag];Tukloo.art.glow(c,0,-28,65,lit?'rgba(234,209,138,':'rgba(143,183,156,');c.fillStyle='#233d2c';c.fillRect(-12,-25,24,25);c.strokeStyle=lit?'#e5ce8e':'#abb985';c.lineWidth=2;
      if(s.kind==='mirror'){const a=w.flags[s.flag+'Angle']||0;c.save();c.translate(0,-40);c.rotate(1.443+(a-s.target)*Math.PI/4);c.fillStyle='#a1bfbab0';c.fillRect(-5,-22,10,44);c.strokeRect(-5,-22,10,44);c.restore();const hit=lit;const rayAngle=-.254+(a-s.target)*Math.PI/2,tx=hit?250:Math.cos(rayAngle)*250,ty=hit?-105:Math.sin(rayAngle)*250-40;c.strokeStyle=hit?'#efd698a0':'#efd69844';c.lineWidth=2;c.beginPath();c.moveTo(-150,-40);c.lineTo(0,-40);c.lineTo(tx,ty);c.stroke();c.fillStyle=hit?'#f6d992':'#52664c';c.beginPath();c.arc(250,-105,10,0,Math.PI*2);c.fill();c.strokeStyle='#81976a66';c.beginPath();c.moveTo(250,-95);c.lineTo(250,0);c.stroke();}
      else if(s.kind==='valve'||s.kind==='fan'){c.beginPath();c.arc(0,-35,13,0,Math.PI*2);c.moveTo(-13,-35);c.lineTo(13,-35);c.moveTo(0,-48);c.lineTo(0,-22);c.stroke();}
      else if(s.kind==='moon'){c.beginPath();c.arc(0,-40,17,0,Math.PI*2);c.stroke();c.fillStyle=lit?'#d1d3cc':'#597789';c.beginPath();c.arc(0,-40,11,0,Math.PI*2);c.fill();}
      else if(s.kind==='beacon'){Tukloo.art.tower(c,30,0,.6,lit);Tukloo.art.person(c,-30,0,1.1,0,-1,false,true);}
      else{c.beginPath();c.moveTo(0,-10);c.lineTo(lit?15:-15,-44);c.stroke();c.beginPath();c.arc(lit?15:-15,-44,4,0,Math.PI*2);c.stroke();}c.restore();}
    for(const h of w.hazards){if(h.bx==null)continue;c.strokeStyle='#a1a086';c.lineWidth=2;c.beginPath();c.moveTo(h.x,h.y);c.lineTo(h.bx,h.by);c.stroke();c.fillStyle='#23372b';c.beginPath();c.arc(h.bx,h.by,27,0,Math.PI*2);c.fill();c.strokeStyle='#b1ab7d';c.stroke();c.beginPath();c.arc(h.bx,h.by,17,0,Math.PI*2);c.stroke();}
    for(const s of w.shelters||[]){c.fillStyle='#142b22';c.fillRect(s.x,s.y-95,14,95);Tukloo.art.path(c,[[s.x-9,s.y-95],[s.x+65,s.y-105],[s.x+70,s.y-94],[s.x-9,s.y-85]],'#20392b');c.fillStyle='#a39670';c.fillRect(s.x+12,s.y-85,23+Math.sin(g.t*5)*6,5);}
    if(w.wind){c.strokeStyle='#d5dfc622';c.lineWidth=1;for(let i=0;i<22;i++){const x=g.cam+((i*97-g.t*(80+(g.wind||0)) )%1000+1000)%1000,y=170+i*13;c.beginPath();c.moveTo(x,y);c.lineTo(x-25,y+1);c.stroke();}}
    if(g.id===8&&!w.stars){c.strokeStyle='#bfd1df12';for(let i=0;i<3;i++){c.beginPath();c.ellipse(1800,280,500+i*60,60+i*25,0,0,Math.PI*2);c.stroke();}}
    for(const m of w.memories){if(g.collected.includes(m.id))continue;const y=m.y+Math.sin(g.t*2+m.id)*4;Tukloo.art.glow(c,m.x,y,45);c.save();c.translate(m.x,y);c.rotate(Math.PI/4);c.fillStyle='#ead19a';c.fillRect(-3,-3,6,6);c.strokeStyle='#ead19a55';c.strokeRect(-6,-6,12,12);c.restore();}
    for(let i=0;i<w.cps.length;i++){const cp=w.cps[i];if(w.riders||w.stars){c.fillStyle=i<=g.cp?'#d9c394':'#55727a';c.fillRect(cp.x-7,cp.y-2,14,2);if(i<=g.cp)Tukloo.art.glow(c,cp.x,cp.y-2,20);continue;}c.fillStyle='#2e4430';c.fillRect(cp.x-4,cp.y-25,8,25);if(i<=g.cp){Tukloo.art.glow(c,cp.x,cp.y-28,45);c.fillStyle='#e9ca87';c.fillRect(cp.x-2,cp.y-30,4,7);}}
    if(g.id!==10){const e=w.exit;Tukloo.art.glow(c,e.x+20,e.y-35,100);c.strokeStyle='#b8b58b88';c.lineWidth=3;c.beginPath();c.moveTo(e.x-10,e.y);c.lineTo(e.x-10,e.y-75);c.quadraticCurveTo(e.x+18,e.y-100,e.x+45,e.y-75);c.lineTo(e.x+45,e.y);c.stroke();c.fillStyle='#bda37a';c.fillRect(e.x+38,e.y-65,6,36);}
    if(w.layout)Tukloo.readability.labels(c,()=>Tukloo.advanced.draw(c,g));Tukloo.readability.edges(c,g);
    Tukloo.presentation.draw(c,g);c.save();c.translate(p.x+p.w/2,p.y+p.h);const squash=g.visual?.squash||0;c.scale(1+squash*.09,1-squash*.11);if(!w.riders||w.mode==='foot')Tukloo.art.person(c,0,0,1,p.phase,p.face,!(w.director||w.mill||w.expedition)||!w.flags.lanternOff);c.restore();if(w.factory)Tukloo.factory.drawPlayer(c,g);if(w.riders)Tukloo.ridersScenery.drawPlayer(c,g);if(w.marsh)Tukloo.marshScenery.drawLantern(c,g);c.restore();
    // Soft edge vignette and a low-cost film texture.
    const vignette=c.createRadialGradient(480,300,210,480,270,620);vignette.addColorStop(0,'#030b0c00');vignette.addColorStop(1,'#020b0cbb');c.fillStyle=vignette;c.fillRect(0,0,960,540);
    c.fillStyle='#bdd5c303';for(let y=0;y<540;y+=3)c.fillRect(0,y,960,1);
    if(g.deathFade){c.fillStyle='rgba(6,13,15,'+g.deathFade*.8+')';c.fillRect(0,0,960,540);}
  }
  function loop(now){if(!active){raf=0;return;}const delta=Math.min(.1,(now-last)/1000||0);last=now;if(!paused){acc+=delta;while(acc>=1/120){update(1/120);acc-=1/120;if(!active||paused)break;}}draw();raf=requestAnimationFrame(loop);}
  async function finish(){if(!active||paused)return;paused=true;g.finished=true;release();const stats={seconds:Math.floor(g.seconds),deaths:g.deaths,memories:g.collected.length},id=g.id,runId=g.runId;Tukloo.audio?.effect('solve');
    // Show the ending immediately; cloud submission may finish in the background.
    const resultPromise=Tukloo.progress.finish(id,stats,runId);Tukloo.ui.ending(g.chapter,stats,Tukloo.progress.score(stats),resultPromise);
  }
  function release(){sources.clear();Object.keys(keys).forEach(k=>keys[k]=false);jumpBuffer=0;interactEdge=false;document.querySelectorAll('[data-control]').forEach(b=>b.classList.remove('pressed'));}
  function control(k,on){if(g?.w.shore&&on&&!keys[k]&&['lantern','echo','bat'].includes(k))Tukloo.shore.action(g,k);if(g?.w.stars&&on&&!keys[k]&&['lantern','echo','bat'].includes(k))Tukloo.stars.action(g,k);if(g?.w.riders&&on&&!keys[k]&&['bat','shoot','style'].includes(k))Tukloo.riders.action(g,k);if(g?.w.works&&on&&!keys[k]&&k==='lantern')Tukloo.works.action(g);if(g?.w.giant&&on&&!keys[k]&&(k==='lantern'||k==='bat'))Tukloo.giant.action(g,k==='lantern'?'song':'nim');if(k==='lantern'&&on&&!keys[k]&&g?.w.marsh)Tukloo.marsh.action(g);if(g?.w.factory&&on&&!keys[k]&&['bat','shoot','style'].includes(k))Tukloo.factory.action(g,k);if(k==='lantern'&&on&&!keys[k]&&g?.w.mill)Tukloo.mill.action(g,k,caption);if(['echo','lantern','journal'].includes(k)&&on&&!keys[k]&&g?.w.director)Tukloo.woods.action(g,k,caption);if(k==='jump'&&on&&!keys.jump)jumpBuffer=.14;if(k==='interact'&&on&&!keys.interact)interactEdge=true;keys[k]=on;}
  const map={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyE:'interact',KeyQ:'echo',KeyL:'lantern',KeyJ:'journal',KeyF:'bat',KeyX:'shoot',KeyV:'style'};
  addEventListener('keydown',e=>{if(!active)return;if(e.code==='Escape'){e.preventDefault();if(!paused)Tukloo.ui.pause();else if($('modal').open&&['pause','journal','hint'].includes($('modal').dataset.kind))Tukloo.ui.resume();return;}if(e.code==='KeyM'){Tukloo.audio?.toggle();return;}if(paused)return;if(e.code==='KeyH'){e.preventDefault();Tukloo.ui.openHint();return;}if(map[e.code]){e.preventDefault();source(map[e.code],true,'key:'+e.code);}});
  addEventListener('keyup',e=>{if(map[e.code])source(map[e.code],false,'key:'+e.code);});addEventListener('blur',()=>{release();if(active&&!paused)Tukloo.ui.pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!paused)Tukloo.ui.pause();});
  function source(k,on,id){let set=sources.get(k);if(!set){set=new Set();sources.set(k,set);}if(on?set.has(id):!set.has(id))return;on?set.add(id):set.delete(id);control(k,set.size>0);if(paused){release();return;}for(const b of document.querySelectorAll('[data-control="'+k+'"]'))b.classList.toggle('pressed',set.size>0);}
  for(const b of document.querySelectorAll('[data-control]')){b.addEventListener('pointerdown',e=>{e.preventDefault();if(paused)return;try{b.setPointerCapture(e.pointerId);}catch{}source(b.dataset.control,true,'pointer:'+e.pointerId);},{passive:false});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>source(b.dataset.control,false,'pointer:'+e.pointerId));b.addEventListener('contextmenu',e=>e.preventDefault());}
  function resizeRender(){const r=cv.getBoundingClientRect();renderScale=navigator.maxTouchPoints>0?Math.max(1,Math.min(2,r.width*(devicePixelRatio||1)/960)):2;const width=Math.round(960*renderScale),height=Math.round(540*renderScale);if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height;}}
  addEventListener('pagehide',save);addEventListener('tukloo-account-changing',()=>{if(active){save();Tukloo.ui.home();}});
  Tukloo.game={
    start(id,resume=true){cancelAnimationFrame(raf);Tukloo.painted.prepareChapter(Tukloo.chapters[id-1].biome);g=create(id,resume?Tukloo.progress.chapter(id).snapshot:null);Tukloo.presentation.init(g);if(g.w.shore||g.w.mill||g.w.factory||g.w.marsh||g.w.giant||g.w.works||g.w.riders||g.w.stars)Tukloo.advanced.reset(g);active=true;paused=false;acc=0;release();$('game-screen').classList.toggle('has-echo-tools',!!g.w.director);$('game-screen').classList.toggle('has-mill-tools',!!g.w.mill);$('game-screen').classList.toggle('has-factory-tools',!!g.w.factory);$('game-screen').classList.toggle('has-marsh-tools',!!g.w.marsh);$('game-screen').classList.toggle('has-giant-tools',!!g.w.giant);$('game-screen').classList.toggle('has-works-tools',!!g.w.works);$('game-screen').classList.toggle('has-riders-tools',!!g.w.riders);$('game-screen').classList.toggle('has-stars-tools',!!g.w.stars);$('game-screen').classList.toggle('has-shore-tools',!!g.w.shore);$('game-screen').classList.toggle('has-finale-tools',!!(g.w.finale||g.w.expedition));$('game-screen').classList.remove('giant-voyage');document.querySelector('[data-control=bat]').setAttribute('aria-label',g.w.stars?'Ask Iri to perch or follow':g.w.riders?'Parry a shot or counter a wrestling grab':g.w.giant?'Call Nim or ask him to perch':'Swing bat or return a rivet');document.querySelector('[data-control=lantern]').setAttribute('aria-label',g.w.stars?'Switch NORMAL or MOON gravity':g.w.riders?'Hold to brake, guard or calm a horse':g.w.works?'Toggle machine RUN or HOLD':g.w.giant?'Play GROW or REST on the leaf flute':g.w.marsh?'Switch amber or cyan filter':'Cover or uncover lantern');document.querySelector('[data-control=echo]').setAttribute('aria-label',g.w.stars?'Hold or release the orbital clock':'Record or release echo');document.querySelector('[data-control=style]').setAttribute('aria-label',g.w.riders?'Switch bicycle LOW or HIGH gear':'Switch drive or loft stroke');document.querySelector('[data-control=lantern]').title='L · '+document.querySelector('[data-control=lantern]').getAttribute('aria-label');$('adventure-status').classList.remove('mill-status');document.querySelector('.keyboard-hint').textContent=g.w.stars?'A D · MOVE   SPACE · JUMP   E · USE / DRAG   L · MOON   Q · CLOCK   F · IRI   H · HINT':g.w.riders?'A D · MOVE / STEER   SPACE · JUMP   E · MOUNT / USE   L · BRAKE   F · COUNTER   X · FIRE   V · GEAR   H · HINT':g.w.works?'A D · MOVE   SPACE · JUMP   E · USE / DRAG   L · RUN / HOLD   H · HINT':g.w.director?'A D · MOVE   SPACE · JUMP   E · USE   Q · ECHO   L · LANTERN   J · JOURNAL   H · HINT':g.w.giant?'A D · MOVE   SPACE · JUMP   E · USE / DRAG   L · GROW / REST   F · NIM   H · HINT':g.w.marsh?'A D · MOVE   SPACE · JUMP   E · USE / DRAG   L · FILTER   H · HINT':g.w.factory?'A D · MOVE   SPACE · JUMP   E · USE   F · BAT / PARRY   X · FIRE   V · STROKE   H · HINT':g.w.mill?'A D · MOVE   SPACE · JUMP   E · USE / HOLD   L · HOOD / SNEAK   H · HINT':'A D / ← → · MOVE   SPACE · JUMP   E · INTERACT   H · HINT   ESC · PAUSE';if(g.w.shore){for(const [key,label]of Object.entries({lantern:g.w.expedition?'Hood or uncover the lantern':g.w.finale?'Switch AMBER or CYAN light':'Isolate or energize the power bus',echo:g.w.expedition?'Hold or release wind machinery':g.w.finale?'Hold or release the lighthouse clock':'Reverse electrical polarity',bat:g.w.expedition?'Rescue, call or perch Pip; listen at the bells':'Call Mira’s carriage to the current relay'})){const button=document.querySelector('[data-control='+key+']');button.setAttribute('aria-label',label);button.title=label;}document.querySelector('.keyboard-hint').textContent=g.w.expedition?'A D · MOVE   SPACE · JUMP   E · USE / DRAG / SAIL   F · PIP   L · HOOD   Q · WIND BRAKE   H · HINT':g.w.finale?'A D · MOVE   SPACE · JUMP   E · USE / DRAG   F · MIRA   L · COLOUR   Q · CLOCK   H · HINT':'A D · MOVE   SPACE · JUMP   E · USE / DRAG   L · POWER   Q · POLARITY   H · HINT';}if(g.w.stars)Tukloo.starsScenery.updateView();saveClock=0;hudClock=1;$('game-title').textContent=g.chapter.title;$('game-chapter').textContent='CHAPTER '+g.chapter.roman+' / X';$('checkpoint-label').textContent=g.cp?'CHECKPOINT '+(g.cp+1)+' · CONTINUED':'THE JOURNEY BEGINS';Tukloo.audio?.setScene(id);$('game-score').textContent=score().toLocaleString();$('game-memories').textContent='✧ '+g.collected.length+' / 3';objective();if(g.w.director)Tukloo.woods.updateHUD(g);caption(g.chapter.summary,4);last=performance.now();raf=requestAnimationFrame(loop);if(!g.runId){const current=g;Tukloo.progress.beginRun(id).then(runId=>{if(current===g&&active&&!g.finished){g.runId=runId;save();}});}Tukloo.device?.layout();resizeRender();cv.focus();},
    retry(){if(active){paused=false;release();die();last=performance.now();cv.focus();}},
    pause(){if(active){paused=true;release();save();}},resume(){if(active){paused=false;last=performance.now();cv.focus();}},stop(){if(active&&!paused)save();active=false;paused=false;cancelAnimationFrame(raf);release();},save,
    releaseControls:release,resizeRender,get active(){return active;},get paused(){return paused;},get current(){return g;},world,update,draw,snapshot
  };
})();
