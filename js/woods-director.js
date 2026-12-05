/* Chapter I: The Bellkeeper's Loop.
   One power source, three connected wings, and a past self with consistent rules.
   Puzzle predicates are exported so the dependency graph can be checked separately
   from collision and traversal. Transient echoes are never persisted as solved state. */
(() => {
  const A=Tukloo.advanced, previous={...A}, LAYOUT='woods-v4';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const routes=['OFF','WEST LOFT','LOWER CRYPT','CANOPY','OUTER DOOR'];
  const glyphs=['○','△','◇','☽'];
  const rect=(x,y,w,h,kind='stone')=>({x,y,w,h,kind});
  const near=(p,d,r=50)=>Math.abs(p.x+p.w/2-d.x)<r&&Math.abs(p.y+p.h-d.y)<55;
  function build(){
    const w={layout:LAYOUT,director:true,length:3900,solids:[],boxes:[],switches:[],bridges:[],rafts:[],lifts:[],hazards:[],orbits:[],memories:[],water:[],flags:{route:0},devices:[],plates:[],gates:[],fragile:[],movers:[],crushers:[],signs:[],timers:{},watchers:[],echo:null,lightCharge:0,pulseA:-100,gateBGrace:0};
    w.cps=[{x:110,y:450},{x:1760,y:450},{x:2540,y:450}];w.exit={x:3770,y:320};
    const floor=(x,width,y=450)=>w.solids.push(rect(x,y,width,600-y));
    floor(0,940);floor(940,340,515);floor(1280,840);floor(2480,970);floor(3570,330,320);
    w.solids.push(rect(190,290,300,18,'wood'),rect(950,220,430,18,'wood'));
    const lift=(x,top,flag)=>w.movers.push({...rect(x,450,115,18,'lift'),type:'relayLift',base:450,top,phase:0,flag,dx:0,dy:0});
    lift(490,290,'westPower');lift(1380,220,'northPower');lift(3450,320,'loomSolved');
    for(const [x,mass,kind]of[[750,2,'crate'],[835,3,'weight']])w.boxes.push({...rect(x,406,44,44,kind),mass,vx:0,vy:0,on:true,x0:x,y0:406});
    w.plates=[{x:975,y:515,w:100,flag:'panLeft',mass:1},{x:1100,y:515,w:100,flag:'panRight',mass:1},{x:2600,y:450,w:64,flag:'pulsePad',mass:1},{x:2910,y:450,w:64,flag:'shadowPad',mass:1}];
    const gate=(x,y,flag,h=175)=>w.gates.push({...rect(x,y-h,20,h,'gate'),flag});
    gate(1205,515,'cryptDoor',155);gate(1640,450,'outerDoor',350);gate(2810,450,'pulseDoor');gate(3120,450,'shadowDoor');gate(3440,450,'loomSolved');
    w.bridges.push({...rect(2120,450,360,18,'wood'),flag:'echoBridge'});
    w.relics=[
      {id:'router',x:690,y:450,name:'The distributor'},
      {id:'primer',x:270,y:450,name:'A weathered inscription'},
      {id:'sun',x:245,y:290,name:'The sleeping bell'},
      {id:'rings',x:405,y:290,name:'Marks in the bark'},
      {id:'moon',x:1260,y:515,name:'The balance bell'},
      {id:'cryptReturn',x:1325,y:450,name:'Crypt return release'},
      {id:'gear0',x:1030,y:220,name:'Left ring'},
      {id:'gear1',x:1160,y:220,name:'Middle ring'},
      {id:'gear2',x:1290,y:220,name:'Right ring'},
      {id:'star',x:1340,y:220,name:'The canopy bell'},
      {id:'receiver',x:1900,y:450,name:'The glass eye'},
      {id:'loomNote',x:2545,y:450,name:'Mira’s last drawing'},
      {id:'return',x:3200,y:450,name:'Return release'},
      {id:'loom',x:3310,y:450,name:'The memory loom'}
    ];
    w.signs=[{x:500,y:450,text:'One current. Three sleeping houses.'},{x:2640,y:450,text:'The past must move, so the present can stay.'}];
    w.watchers=[{lo:290,hi:450,x:370,y:290,face:1,alert:0,phase:0},{lo:2020,hi:2350,x:2220,y:450,face:-1,alert:0,phase:1.7}];
    w.memories=[{id:0,x:195,y:255},{id:1,x:1250,y:478},{id:2,x:3370,y:412}];
    resetEcho(w);return w;
  }
  function resetEcho(w){w.echo={mode:'idle',frames:[],elapsed:0,sample:0,age:0,actor:null};}
  function gearTurn(values,index){const out=[...values];out[index]=(out[index]+1)%4;out[(index+1)%3]=(out[(index+1)%3]+1)%4;return out;}
  function gears(flags){return [flags.gear0||0,flags.gear1||0,flags.gear2||0];}
  function clockSolved(flags){return gears(flags).every((n,i)=>n===[3,2,3][i]);}
  function allSeals(f){return !!(f.sun&&f.moon&&f.star);}
  function actorOn(a,p){return !!a&&a.x+a.w>p.x+3&&a.x<p.x+p.w-3&&Math.abs(a.y+a.h-p.y)<5;}
  function loadOn(plate,boxes,actors){
    const supporting=boxes.filter(b=>b.x+b.w/2>plate.x&&b.x+b.w/2<plate.x+plate.w&&Math.abs(b.y+b.h-plate.y)<5);
    let load=supporting.reduce((sum,b)=>sum+b.mass,0);
    for(const a of actors.filter(Boolean))if(actorOn(a,plate)||supporting.some(b=>actorOn(a,b)))load++;
    return load;
  }
  function balanced(left,right){return left===3&&right===3;}
  function addNote(w,id){w.flags['note_'+id]=true;}
  function seal(g,id,caption){if(g.w.flags[id])return;g.w.flags[id]=true;addNote(g.w,id);Tukloo.audio?.effect('memory');caption({sun:'The lantern remembers. Q records your steps; Q again releases an echo.',moon:'The balance holds. The bell remembers the weight you left behind.',star:'Three rings agree. The third bell answers from the canopy.'}[id],5);Tukloo.game?.save();}
  function finishRecording(g,caption){const e=g.w.echo;if(e.frames.length<12){resetEcho(g.w);caption('An echo needs a moment to remember.',2);return;}e.mode='playing';e.elapsed=e.frames.length/30;e.age=0;e.actor={...e.frames[0]};Tukloo.audio?.effect('save');caption('Your past steps return. The echo lasts eighteen seconds.',3);}
  function action(g,kind,caption){if(!g?.w.director||Tukloo.game.paused)return;const w=g.w;
    if(kind==='lantern'){w.flags.lanternOff=!w.flags.lanternOff;Tukloo.audio?.effect('click');return;}
    if(kind==='journal'){Tukloo.ui?.openJournal();return;}
    if(kind==='echo'){
      if(!w.flags.sun){caption('The lantern has not learned to remember yet.',2);return;}
      if(w.echo.mode==='recording'){finishRecording(g,caption);return;}
      resetEcho(w);w.echo.mode='recording';Tukloo.audio?.effect('click');caption('Recording your movement and light. Q releases it. Six seconds at most.',3);
    }
  }
  function echoTick(g,dt,caption){const {w,p}=g,e=w.echo;
    if(e.mode==='recording'){e.elapsed+=dt;e.sample+=dt;
      while(e.sample>=1/30){e.frames.push({x:p.x,y:p.y,w:p.w,h:p.h,face:p.face,phase:p.phase,lit:!w.flags.lanternOff});e.sample-=1/30;}
      if(e.elapsed>=6)finishRecording(g,caption);
    }else if(e.mode==='playing'){e.age+=dt;if(e.age>=18){resetEcho(w);return;}
      const frame=Math.floor((e.age%e.elapsed)*30);e.actor={...e.frames[Math.min(frame,e.frames.length-1)]};
    }
  }
  function before(g,dt,keys,edge,caption){const {w,p}=g,f=w.flags;let prompt='';echoTick(g,dt,caption);
    const ghost=w.echo.actor,actors=[p,ghost];p.lit=!f.lanternOff;
    f.westPower=f.route===1;f.cryptPower=f.route===2;f.northPower=f.route===3;f.outerDoor=allSeals(f)&&f.route===4;
    w.leftLoad=loadOn(w.plates[0],w.boxes,actors);w.rightLoad=loadOn(w.plates[1],w.boxes,actors);
    f.panLeft=w.leftLoad>0;f.panRight=w.rightLoad>0;w.cryptBalanced=!!(f.cryptPower&&balanced(w.leftLoad,w.rightLoad));f.cryptDoor=!!f.moon||w.cryptBalanced||g.t<(w.cryptReturnUntil||0);
    const luminous=actors.filter(a=>a&&a.lit!==false);
    const receiver={x:1900,y:450};const receiving=luminous.some(a=>near(a,receiver,65));
    w.lightCharge=clamp(w.lightCharge+(receiving?dt*2:-dt*2.5),0,1);f.echoBridge=g.cp>=2||w.lightCharge>.15;
    const padA=w.plates[2],padB=w.plates[3];
    if(luminous.some(a=>actorOn(a,padA)))w.pulseA=g.t;
    f.pulsePad=g.t-w.pulseA<2.4;f.pulseDoor=f.pulsePad||g.t<(w.returnUntil||0);
    const shadowActor=actors.find(a=>a&&!a.lit&&actorOn(a,padB));
    if(shadowActor)w.gateBGrace=1.2;else w.gateBGrace=Math.max(0,w.gateBGrace-dt);
    f.shadowPad=!!shadowActor;f.shadowDoor=w.gateBGrace>0||g.t<(w.returnUntil||0);
    w.loomReady=!!(ghost&&!ghost.lit&&actorOn(ghost,padB)&&f.pulsePad&&p.lit&&near(p,{x:3310,y:450},55));
    for(const m of w.movers){const oy=m.y;if(f[m.flag]){m.phase+=dt;m.y=m.base-(m.base-m.top)*(1-Math.cos(m.phase*.9))/2;}else{m.phase=0;m.y+=clamp(m.base-m.y,-80*dt,80*dt);}m.dx=0;m.dy=m.y-oy;}
    // The swarm follows visible light, including an echo's light. Darkness has the
    // same meaning for the player, the recording, the plates and the receivers.
    for(const watcher of w.watchers){
      const candidates=luminous.filter(a=>Math.abs(a.y+a.h-watcher.y)<65&&Math.abs(a.x+10-watcher.x)<180);
      const target=candidates.sort((a,b)=>Math.abs(a.x-watcher.x)-Math.abs(b.x-watcher.x))[0];
      watcher.alert=clamp(watcher.alert+(target?dt*.8:-dt*1.7),0,1);
      if(target&&watcher.alert>.32){watcher.face=target.x>watcher.x?1:-1;watcher.x=clamp(watcher.x+watcher.face*(45+watcher.alert*135)*dt,watcher.lo,watcher.hi);}
      else{const nx=(watcher.lo+watcher.hi)/2+Math.sin(g.t*.45+watcher.phase)*(watcher.hi-watcher.lo)*.4;watcher.face=nx>watcher.x?1:-1;watcher.x=nx;}
    }
    const nearest=w.relics.filter(d=>near(p,d)).sort((a,b)=>Math.abs(a.x-p.x-p.w/2)-Math.abs(b.x-p.x-p.w/2))[0];
    for(const d of nearest?[nearest]:[]){
      prompt='E · '+d.name;
      if(d.id==='router')prompt+=' · '+routes[f.route||0];
      if(d.id.startsWith('gear'))prompt+=' · '+glyphs[f[d.id]||0];
      if(d.id==='loom'&&w.loomReady)prompt='E · turn the loom · all three rings are awake';
      if(!edge)continue;
      if(d.id==='router'){f.route=((f.route||0)+1)%5;addNote(w,'power');Tukloo.audio?.effect('mechanism');}
      else if(d.id==='primer'){addNote(w,'primer');caption('“The watcher drinks the flame. The bells remember what the current forgets.”',5);}
      else if(d.id==='sun'){
        if(f.sun){caption('The first bell is quiet. Its gift remains in your lantern.',3);}
        else if(f.westPower&&!p.lit&&w.watchers[0].alert<.4)seal(g,'sun',caption);
        else{caption('The bell will not wake while the watcher is listening.',3);Tukloo.audio?.effect('click');}
      }
      else if(d.id==='rings'){addNote(w,'rings');caption('Three marks in the bark: '+glyphs[3]+'  '+glyphs[2]+'  '+glyphs[3]+'. A scratch joins each ring to its neighbour.',5);}
      else if(d.id==='moon'){
        if(w.cryptBalanced)seal(g,'moon',caption);else caption('The chain is taut. Both arms must agree while the bell is touched.',4);
      }
      else if(d.id==='return'||d.id==='cryptReturn'){w[d.id==='return'?'returnUntil':'cryptReturnUntil']=g.t+5;caption('The return path opens. The mechanism keeps its question.',3);Tukloo.audio?.effect('mechanism');}
      else if(d.id.startsWith('gear')){
        if(!f.northPower){caption('The rings have no current.',2);continue;}
        const values=gearTurn(gears(f),Number(d.id.slice(-1)));values.forEach((v,i)=>f['gear'+i]=v);Tukloo.audio?.effect('metal');
      }
      else if(d.id==='star'){if(f.northPower&&clockSolved(f))seal(g,'star',caption);else caption('The canopy repeats a pattern from somewhere below.',3);}
      else if(d.id==='receiver'){addNote(w,'light');caption('“Light can be left behind. So can a shadow.”',4);}
      else if(d.id==='loomNote'){addNote(w,'loom');caption('Mira drew a lit footstep, a dark footstep, and a hand at the loom. Beneath them: “Go on without me.”',6);}
      else if(d.id==='loom'){
        if(w.loomReady){f.loomSolved=true;Tukloo.audio?.effect('solve');caption('The past and present turn together. Somewhere ahead, Mira’s bell answers.',5);Tukloo.game.save();}
        else caption('The loom needs a recent light, a remembered shadow, and your living flame.',4);
      }
      edge=false;
    }
    updateHUD(g);return prompt;
  }
  function after(g){const {w,p}=g;return w.watchers.some(a=>a.alert>.65&&p.lit&&Math.abs(p.y+p.h-a.y)<55&&Math.abs(p.x+p.w/2-a.x)<22)?'watcher':null;}
  function reset(g){const w=g.w;resetEcho(w);w.lightCharge=0;w.pulseA=-100;w.gateBGrace=0;w.returnUntil=w.cryptReturnUntil=0;w.flags.lanternOff=false;
    for(const b of w.boxes){b.x=b.x0;b.y=b.y0;b.vx=b.vy=0;}
    for(const a of w.watchers)a.alert=0;
    for(const m of w.movers){m.y=m.base;m.phase=0;m.dx=m.dy=0;}
  }
  function stage(g){if(g.p.x>=2520)return 4;if(g.p.x>=1760)return 3;if(!g.w.flags.sun)return 0;if(!g.w.flags.moon||!g.w.flags.star)return 1;return 2;}
  const nudges=[
    ['Watch what changes when the lantern is covered.','The western bell sleeps beside something that follows light.','Route power WEST, ride the lift, cover the lantern with L, then touch the bell.'],
    ['The current can feed only one house. The bells remember their discoveries.','A balanced arm counts everything resting on it, including you and an echo. The rings share their turns.','CRYPT: balance 3 against 3 using the two boxes and an echo. CANOPY: the bark shows the target; each ring also turns its neighbour.'],
    ['The distributor has one more destination.','Three bells must remain remembered while the outer door receives the current.','Set the distributor to OUTER DOOR after collecting all three seals.'],
    ['The glass eye needs light; the watcher needs a distraction.','Your echo remembers the lantern as well as your feet.','Record a lit echo at the glass eye, release it, cover your own lantern and cross the bridge.'],
    ['The past must move while you stay at the loom.','A remembered lit step must come shortly before a remembered dark step. Your own flame is the third input.','Record a short route from the lit pad to the shadow pad, switching L off on the way and pausing at the dark pad. Release the echo, pass the gate, light your lantern and use the loom during its green window.']
  ];
  function solveRings(start){
    const queue=[{values:[...start],turns:[]}],seen=new Set([start.join(',')]);
    for(let head=0;head<queue.length;head++){
      const {values,turns}=queue[head];if(values.join(',')==='3,2,3')return turns;
      for(let i=0;i<3;i++){const next=gearTurn(values,i),key=next.join(',');if(!seen.has(key)){seen.add(key);queue.push({values:next,turns:[...turns,i]});}}
    }
    return null;
  }
  function hintContext(g){
    const {w,p}=g,f=w.flags,foot=p.y+p.h;
    if(p.x>=2520)return {key:'loom',title:'The memory loom',steps:nudges[4]};
    if(p.x>=1760)return {key:'watcher',title:'The watcher’s walk',steps:nudges[3]};
    if(allSeals(f))return {key:'outer',title:'The outer door',steps:nudges[2]};
    if(!f.sun)return {key:'west',title:'The sleeping bell',steps:nudges[0]};
    const crypt=!f.moon&&(f.star||f.route===2||(p.x>940&&p.x<1280&&foot>460));
    if(crypt)return {key:'crypt',title:'The crypt balance',steps:[
      'Watch the numbers on the two balance arms as you and the boxes move. The bell needs the balance to hold while you reach it.',
      'The wooden crate weighs two, the iron weighs three, and a person adds one. An echo can leave your weight behind.',
      'Put the wooden crate on one pan and the iron on the other. Stand beside or on the wooden crate so both arms read 3. Press Q, stay still for a second, then Q again. With the echo holding your place and power routed to CRYPT, walk to the balance bell and press E.'
    ]};
    const canopy=!f.star&&(f.moon||f.route===3||(p.x>=950&&foot<300));
    if(canopy){const plan=solveRings(gears(f)),names=['LEFT','MIDDLE','RIGHT'];return {key:'canopy',title:'The coupled rings',steps:[
      'Read the marks in the western loft, then watch what changes when you turn a canopy ring.',
      'Each ring turns itself and its next neighbour. The target, from left to right, is ☽  ◇  ☽.',
      plan===null?'Route current to CANOPY. Each ring affects its neighbour; match ☽  ◇  ☽, then touch the canopy bell.':plan.length?'Route current to CANOPY. From the rings’ current positions, turn: '+plan.map(i=>names[i]).join(' → ')+'. Then move to the canopy bell and press E.':'The rings already match. Keep power routed to CANOPY, move to the canopy bell, and press E.'
    ]};}
    return {key:'houses',title:'The three houses',steps:nudges[1]};
  }
  function hintDetails(g){const context=hintContext(g),level=Math.min(3,g.w.flags['hint_'+context.key]||0);return {...context,level,total:context.steps.length,text:context.steps[Math.max(0,level-1)]};}
  function hint(g){const context=hintContext(g),key='hint_'+context.key,level=Math.min(context.steps.length,(g.w.flags[key]||0)+1);g.w.flags[key]=level;return context.steps[level-1];}
  function journal(g){const f=g.w.flags,notes=[];
    if(f.note_primer)notes.push(['The watcher','“The watcher drinks the flame. The bells remember what the current forgets.”']);
    if(f.note_power)notes.push(['The distributor','One current can feed WEST LOFT, LOWER CRYPT, CANOPY or OUTER DOOR. A bell, once found, does not need to stay powered.']);
    if(f.sun)notes.push(['The lantern’s memory','Q starts a recording of your movement and lantern. Q again releases it. At most six seconds are recorded; the echo repeats for eighteen seconds. A remembered person has weight. Pauses matter.']);
    if(f.note_rings)notes.push(['The marks in the bark',glyphs[3]+'  '+glyphs[2]+'  '+glyphs[3]+'. Each ring turns with its next neighbour.']);
    if(f.moon)notes.push(['The crypt balance','Both arms held 3. The remembered weight was as real as my own.']);
    if(f.note_light)notes.push(['The glass eye','“Light can be left behind. So can a shadow.”']);
    if(f.note_loom)notes.push(['Mira’s drawing','A lit footstep → a dark footstep → a living flame at the loom. “Go on without me.”']);
    return {notes,seals:[!!f.sun,!!f.moon,!!f.star],route:routes[f.route||0],place:g.p.x>=2520?'THE MEMORY LOOM':g.p.x>=1760?'THE WATCHER’S WALK':'THE THREE HOUSES'};
  }
  function updateHUD(g){const w=g.w,f=w.flags,e=w.echo,el=document.getElementById('adventure-status');if(!el)return;
    const seals=[f.sun?'☀':'○',f.moon?'☽':'○',f.star?'✧':'○'].join('  ');
    const echo=e.mode==='recording'?'● RECORDING '+e.elapsed.toFixed(1)+' / 6s':e.mode==='playing'?'ECHO '+Math.ceil(18-e.age)+'s':f.sun?'Q · ECHO READY':'ECHO DORMANT';
    const status=seals+'  ·  '+routes[f.route||0]+'  ·  '+echo+'  ·  '+(f.lanternOff?'LANTERN COVERED':'LANTERN LIT');if(el.textContent!==status)el.textContent=status;
    if(el.dataset.recording!==String(e.mode==='recording'))el.dataset.recording=String(e.mode==='recording');
    const eb=document.querySelector('[data-control="echo"]');if(eb){eb.classList.toggle('recording',e.mode==='recording');const label=e.mode==='recording'?'Release echo':'Record echo';if(eb.getAttribute('aria-label')!==label)eb.setAttribute('aria-label',label);}
  }
  function draw(c,g){previous.draw(c,g);const {w,p}=g,f=w.flags,art=Tukloo.art;
    c.save();c.font='9px Georgia';c.textAlign='center';
    // Visible wiring makes power dependencies readable before they are solved.
    const endpoints=[[490,290,1],[1040,515,2],[1380,220,3],[1640,450,4]];
    for(const [x,y,route]of endpoints){c.strokeStyle=f.route===route?'#d0b67788':'#71867d35';c.lineWidth=f.route===route?2:1;c.beginPath();c.moveTo(690,420);c.bezierCurveTo(690,110,x,120,x,y-20);c.stroke();}
    for(const m of w.movers){c.strokeStyle='#a7aa8c66';c.lineWidth=1;for(const x of [m.x+6,m.x+m.w-6]){c.beginPath();c.moveTo(x,m.y);c.lineTo(x,90);c.stroke();}c.fillStyle=f[m.flag]?'#e6ce8f':'#5c746e';c.beginPath();c.arc(m.x+m.w/2,96,9,0,Math.PI*2);c.fill();}
    for(const d of w.relics){if(d.x<g.cam-60||d.x>g.cam+1020)continue;c.save();c.translate(d.x,d.y);
      if(d.id==='router'){c.fillStyle='#17222b';c.fillRect(-26,-72,52,72);c.strokeStyle='#ae9b75';c.lineWidth=2;c.strokeRect(-26,-72,52,72);c.beginPath();c.arc(0,-47,16,0,Math.PI*2);c.stroke();const a=(f.route||0)*Math.PI*.4-Math.PI/2;c.beginPath();c.moveTo(0,-47);c.lineTo(Math.cos(a)*13,-47+Math.sin(a)*13);c.stroke();c.fillStyle='#e1c68d';c.font='7px Arial';c.fillText(routes[f.route||0],0,-86);}
      else if(['sun','moon','star'].includes(d.id)){art.glow(c,0,-24,62,f[d.id]?'rgba(238,205,133,':'rgba(167,192,185,');c.strokeStyle=f[d.id]?'#efd7a1':'#8faba2';c.lineWidth=1.5;c.beginPath();c.moveTo(-13,-14);c.quadraticCurveTo(-10,-47,0,-49);c.quadraticCurveTo(10,-47,13,-14);c.closePath();c.stroke();c.beginPath();c.moveTo(0,-49);c.lineTo(0,-63);c.stroke();c.fillStyle=f[d.id]?'#e6cc91':'#74958e';c.font='16px Georgia';c.fillText({sun:'☀',moon:'☽',star:'✧'}[d.id],0,-24);}
      else if(d.id.startsWith('gear')){const i=Number(d.id.slice(-1));c.strokeStyle='#b3a77e';c.lineWidth=3;c.beginPath();c.arc(0,-28,20,0,Math.PI*2);c.stroke();c.fillStyle=clockSolved(f)?'#e6d09a':'#bbc8b7';c.font='22px Georgia';c.fillText(glyphs[f[d.id]||0],0,-20);c.strokeStyle='#9cae8055';c.lineWidth=1;c.beginPath();c.moveTo(-60,-28);c.lineTo(-21,-28);c.moveTo(21,-28);c.lineTo(60,-28);c.stroke();}
      else if(d.id==='receiver'){art.glow(c,0,-32,70,'rgba(172,201,216,');c.strokeStyle=w.lightCharge>.15?'#dfce9a':'#6f9caa';c.lineWidth=2;c.beginPath();c.ellipse(0,-32,18,27,0,0,Math.PI*2);c.stroke();c.fillStyle='#b2d2d3';c.globalAlpha=.25+w.lightCharge*.65;c.beginPath();c.arc(0,-32,10,0,Math.PI*2);c.fill();c.globalAlpha=1;}
      else if(d.id==='return'||d.id==='cryptReturn'){c.strokeStyle='#97b8ad';c.lineWidth=2;c.beginPath();c.moveTo(-13,-2);c.lineTo(13,-2);c.moveTo(0,-2);c.lineTo(-12,-34);c.stroke();c.fillStyle='#cabd8f';c.beginPath();c.arc(-12,-34,4,0,Math.PI*2);c.fill();c.font='8px Georgia';c.fillText('↶',0,-48);}
      else if(d.id==='loom'){c.strokeStyle='#a7a27b';c.lineWidth=3;c.strokeRect(-29,-70,58,70);for(let i=0;i<3;i++){c.fillStyle=[f.pulsePad,f.shadowPad,p.lit&&near(p,d)][i]?'#e5d09b':'#334747';c.beginPath();c.arc(-17+i*17,-53,5,0,Math.PI*2);c.fill();}c.strokeStyle=w.loomReady?'#f1d391':'#84998e';c.lineWidth=2;c.beginPath();c.arc(0,-24,15,0,Math.PI*2);c.moveTo(0,-39);c.lineTo(0,-9);c.moveTo(-15,-24);c.lineTo(15,-24);c.stroke();}
      else{c.fillStyle='#4b554a';c.fillRect(-19,-30,38,30);c.strokeStyle='#c5bd8b99';c.lineWidth=1;for(let y=-25;y<-5;y+=6){c.beginPath();c.moveTo(-13,y);c.lineTo(12,y-1);c.stroke();}if(d.id==='rings'){c.fillStyle='#d3c99a';c.font='13px Georgia';c.fillText('☽ ◇ ☽',0,-42);}}
      if(near(p,d)){c.fillStyle='#d4d4b799';c.font='italic 10px Georgia';c.fillText(d.name,0,-97);}c.restore();
    }
    // Balance cables, weights and needle expose the exact load, including echoes.
    const mx=1087,my=396;c.strokeStyle='#b1b89588';c.lineWidth=1;c.beginPath();c.moveTo(1025,510);c.lineTo(1025,my);c.lineTo(1150,my);c.lineTo(1150,510);c.stroke();c.fillStyle='#c1c7a4';c.font='11px Georgia';c.fillText(String(w.leftLoad||0),1025,491);c.fillText(String(w.rightLoad||0),1150,491);c.fillStyle=balanced(w.leftLoad,w.rightLoad)?'#e7ce91':'#718b84';c.fillText('⚖  III : III',mx,my-8);
    for(const a of w.watchers){if(a.x<g.cam-120||a.x>g.cam+1080)continue;const y=a.y-29;
      if(a.alert>.1){const gr=c.createLinearGradient(a.x,0,a.x+a.face*165,0);gr.addColorStop(0,'rgba(220,169,94,'+a.alert*.13+')');gr.addColorStop(1,'rgba(220,169,94,0)');art.path(c,[[a.x,y-8],[a.x+a.face*165,y-65],[a.x+a.face*165,y+25],[a.x,y+8]],gr);}
      c.fillStyle=a.alert>.5?'#e6bc73':'#a3b8b1';for(let i=0;i<14;i++){const an=g.t*(1+i*.03)+i*2.1,x=a.x+Math.cos(an)*16,y0=y+Math.sin(an*1.7)*12;c.beginPath();c.ellipse(x,y0,3,1.1,Math.sin(an)*1.2,0,Math.PI*2);c.fill();}
      c.fillStyle='#cad6c6';c.beginPath();c.arc(a.x-3,y-2,1.7,0,Math.PI*2);c.arc(a.x+3,y-2,1.7,0,Math.PI*2);c.fill();
      if(a.alert>.05){c.fillStyle='#172a2a';c.fillRect(a.x-19,y-29,38,3);c.fillStyle='#dec08b';c.fillRect(a.x-19,y-29,38*a.alert,3);}
    }
    const ghost=w.echo.actor;if(ghost){c.save();c.globalAlpha=.46;c.shadowBlur=12;c.shadowColor='#9bd6e2';art.person(c,ghost.x+ghost.w/2,ghost.y+ghost.h,1,ghost.phase,ghost.face,ghost.lit);c.restore();c.strokeStyle='#afd4dd55';c.lineWidth=1;c.beginPath();c.ellipse(ghost.x+10,ghost.y+44,17,3,0,0,Math.PI*2);c.stroke();}
    if(w.echo.mode==='recording'){c.strokeStyle='#d8bc7b35';c.setLineDash([2,5]);c.beginPath();w.echo.frames.forEach((pt,i)=>i?c.lineTo(pt.x+10,pt.y+42):c.moveTo(pt.x+10,pt.y+42));c.stroke();c.setLineDash([]);}
    c.restore();
  }
  A.build=id=>id===1?build():previous.build(id);
  A.before=(g,...args)=>g.w.director?before(g,...args):previous.before(g,...args);
  A.after=(g,...args)=>g.w.director?after(g,...args):previous.after(g,...args);
  A.reset=g=>g.w.director?reset(g):previous.reset(g);
  A.stage=g=>g.w.director?stage(g):previous.stage(g);
  A.draw=(c,g)=>g.w.director?draw(c,g):previous.draw(c,g);
  Tukloo.woods={LAYOUT,build,gearTurn,clockSolved,balanced,allSeals,loadOn,actorOn,action,hint,hintDetails,solveRings,journal,resetEcho,stage,updateHUD};
  Object.assign(Tukloo.chapters[0],{title:'The Bellkeeper’s Loop',length:3900,edition:'EXPLORATION · ECHO PUZZLES',tag:'LIGHT, MEMORY & CAUSE',summary:'Three sleeping houses. One stolen current. A past self waiting to return.',outro:'The loom draws a strip of red cloth out of the dark. Mira’s scarf. Inside its knot is a folded paper boat, marked with her crooked star.\n\nThe three bells fall silent. From the valley comes the sound of a waterwheel.\n\nShe came this way. She left him a way to follow.',intro:'Mira’s scarf leads into a ruin with three sleeping bells. Copper roots run from one old distributor into three different houses.\n\nSomeone has scratched a warning into its stone: “The watcher drinks the flame.”\n\nTukloo lifts his lantern. For a moment, the light seems to remember where he was.',objectives:['The ruin is listening. Discover what the light changes.','Three houses share one current. The bells keep what you discover.','The three bells remember. The outer door is still waiting.','Something watches the path beyond the glass eye.','Mira’s drawing has three parts. The loom needs all of them.'],hints:['Observe the western house and the lantern.','Explore the crypt and the canopy in either order.','The distributor remembers one destination at a time.','A remembered light may draw another pair of eyes.','The past must move while the present stays.']});
})();
