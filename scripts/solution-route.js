/* A deterministic keyboard-only route for recording the Chapter I solution.
   No actor teleports, puzzle-flag edits, inventory injection, or altered physics. */
window.planTuklooSolution=()=>{
 const G=Tukloo.game;document.querySelector('#modal').close();document.querySelector('#home').classList.add('hidden');document.querySelector('#game-screen').classList.remove('hidden');G.start(1,false);
 const g=G.current,events=[],marks=[],proof=[],held=new Set();let tick=0,lastJump=-1000;
 const key=(code,on)=>{if(held.has(code)===on)return;window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));on?held.add(code):held.delete(code);events.push({tick,code,on});};
 const stop=()=>{key('ArrowLeft',false);key('ArrowRight',false);};
 const step=n=>{for(let i=0;i<n;i++){const prior={p:{...g.p,ground:g.p.ground?.kind},boxes:g.w.boxes.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy})),light:g.w.flags.lanternOff};G.update(1/120);tick++;if(g.deaths)throw new Error('Death in '+marks.at(-1)?.title+' at tick '+tick+' '+JSON.stringify(prior));}};
 const hold=seconds=>step(Math.round(seconds*120));
 const tap=code=>{key(code,true);step(6);key(code,false);step(4);};
 const mark=(title,text,voice=null)=>marks.push({tick,title,text,voice});
 const need=(condition,label)=>{if(!condition)throw new Error(label+' '+JSON.stringify({tick,p:g.p,flags:g.w.flags,boxes:g.w.boxes.map(b=>({x:b.x,y:b.y,vx:b.vx}))}));proof.push({tick,label});};
 const until=(condition,seconds,label)=>{for(let i=0;i<seconds*120;i++){if(condition())return;step(1);}need(condition(),label);};
 function walkTo(target,timeout=25){
  for(let i=0;i<timeout*120;i++){
   if(g.finished){stop();return;}const p=g.p,d=target-p.x;if(Math.abs(d)<2.6&&Math.abs(p.vx)<13&&p.on){stop();hold(.12);return;}
   const desired=Math.max(-205,Math.min(205,d*6));
   key('ArrowRight',p.vx<desired-7);key('ArrowLeft',p.vx>desired+7);
   if(p.on&&tick-lastJump>35){const dir=Math.sign(d),foot=p.y+p.h;
    const obstacle=[...g.w.solids,...g.w.boxes].find(s=>{const rise=foot-s.y,gap=dir>0?s.x-p.x-p.w:p.x-s.x-s.w;return rise>4&&rise<81&&gap>=-1&&gap<46;});
    if(obstacle){key('Space',true);step(1);key('Space',false);lastJump=tick;}
   }
   step(1);
  }
  need(false,'walkTo '+target+' timed out');
 }
 function jump(direction,seconds=.82){key(direction,true);key('Space',true);hold(seconds);key('Space',false);key(direction,false);hold(.12);}
 function pushBox(index,target){const b=g.w.boxes[index];walkTo(b.x-17);if(Math.abs(g.p.y+g.p.h-b.y-b.h)>8)walkTo(b.x-26);need(Math.abs(g.p.y+g.p.h-b.y-b.h)<8,'Stand beside box '+index);key('KeyE',true);key('ArrowRight',true);
  for(let i=0;i<30*120&&b.x+b.w/2<target-10;i++){
   if(g.p.ground===b){key('KeyE',false);key('ArrowRight',false);walkTo(b.x-26);key('KeyE',true);key('ArrowRight',true);}
   step(1);
  }
  key('ArrowRight',false);key('KeyE',false);hold(.6);need(Math.abs(b.x+b.w/2-target)<17,'Box '+index+' reaches pan');
 }
 mark('TUKLOO · CHAPTER ONE','The Bellkeeper’s Loop — complete solution. Spoilers ahead.','This is the complete solution for Tukloo, Chapter One, The Bellkeeper’s Loop.');hold(3.8);
 walkTo(130);tap('KeyE');walkTo(390);tap('KeyE');walkTo(570);for(let i=0;i<4;i++)tap('KeyE');need(g.w.flags.masterDone,'Coupled bell relay');
 mark('CONTROLS','A / D: move · Space: jump · E: use or hold to push · Q: echo · L: lantern');walkTo(260);tap('KeyE');hold(2);
 mark('01 · THE WESTERN BELL','At the distributor, press E once: WEST LOFT. Only one destination gets power.','First, send power to the west loft. Cover your lantern to avoid the watcher, then ride the lift to the sleeping bell.');walkTo(680);tap('KeyE');need(g.w.flags.route===1,'West power selected');hold(1.5);
 mark('01 · RIDE THE LIFT','Press L to cover your lantern. Stand on the western lift and wait for the top.');tap('KeyL');walkTo(535);until(()=>g.p.ground===g.w.movers[0]&&g.p.y+g.p.h<297,15,'West lift reaches the loft');
 mark('01 · KEEP THE FLAME COVERED','Jump left onto the loft. Press E at the bell to earn the echo ability.');jump('ArrowLeft');walkTo(235);hold(.7);tap('KeyE');need(g.w.flags.sun,'Sun bell earned');hold(2.5);walkTo(195);hold(.8);
 mark('02 · READ THE RING PATTERN','Examine the bark with E. Remember: crescent · diamond · crescent.','Before leaving the loft, read the marks in the bark. The canopy rings must show crescent, diamond, crescent.');walkTo(395);tap('KeyE');need(g.w.flags.note_rings,'Ring clue read');hold(3);
 mark('03 · THE CRYPT BALANCE','Return to the distributor. Press E once to send power to LOWER CRYPT.','For the crypt, route power to the lower house. Move the iron weight first, then the wooden crate.');walkTo(680);tap('KeyE');need(g.w.flags.route===2,'Crypt power selected');hold(1);
 mark('03 · MOVE THE IRON FIRST','Jump over the wooden crate. Hold E + D to push the iron onto the right pan.');pushBox(1,1150);hold(1.3);
 mark('03 · MOVE THE WOOD','Push the wooden crate onto the left pan. Wood weighs 2; iron weighs 3.');pushBox(0,1025);need(g.w.flags.route===2,'Crypt power stays selected');hold(1.5);
 mark('03 · LEAVE YOUR WEIGHT BEHIND','Stand on the left pan with the wood: 2 + you = 3. Press Q, wait, then Q.','The balance needs three units on each side. Add your weight to the wooden crate, record yourself standing still, and release the echo.');
 walkTo(980);until(()=>g.w.leftLoad===3&&g.w.rightLoad===3,3,'Both balance arms read three');tap('KeyQ');hold(1.25);tap('KeyQ');need(g.w.echo.mode==='playing','Balance echo playing');hold(.6);
 mark('03 · TOUCH THE BALANCE BELL','Your echo holds the pan. Jump past the weights, then press E at the bell.');walkTo(1250);tap('KeyE');need(g.w.flags.moon,'Moon bell earned');hold(2.5);
 mark('04 · THE CANOPY RINGS','Return to the distributor. Press E once to send power to CANOPY.','Next, power the canopy and ride its lift. Each ring turns itself and its next neighbour.');walkTo(680);tap('KeyE');need(g.w.flags.route===3,'Canopy power selected');walkTo(1420);until(()=>g.p.ground===g.w.movers[1]&&g.p.y+g.p.h<227,18,'Canopy lift reaches top');jump('ArrowLeft');walkTo(1020);
 mark('04 · THE FOUR-TURN SOLUTION','Starting from three circles: LEFT once → MIDDLE once → RIGHT twice.','From the untouched starting position, turn the left ring once, the middle ring once, and the right ring twice.');tap('KeyE');hold(1);walkTo(1150);tap('KeyE');hold(1);walkTo(1280);tap('KeyE');hold(.65);tap('KeyE');need(Tukloo.woods.clockSolved(g.w.flags),'Rings match the bark');hold(2);
 mark('04 · CLAIM THE THIRD BELL','The rings now read crescent · diamond · crescent. Touch the canopy bell with E.');walkTo(1330);tap('KeyE');need(g.w.flags.star,'Star bell earned');hold(2.5);
 mark('05 · OPEN THE OUTER DOOR','All three bells are remembered. Return to the distributor and select OUTER DOOR.','With all three bells earned, send the current to the outer door. The earlier rooms do not need to stay powered.');walkTo(680);tap('KeyE');need(g.w.flags.route===4,'Outer door power selected');walkTo(1770);need(g.cp>=1,'Watcher checkpoint reached');hold(1.2);
 mark('06 · LEAVE A LIGHT AT THE GLASS EYE','Stand at the glass eye. Press L to uncover the lantern, then Q to record.','At the glass eye, record a stationary echo with the lantern lit. Then cover your own flame. The echo powers the bridge while you pass the watcher.');walkTo(1890);if(g.w.flags.lanternOff)tap('KeyL');tap('KeyQ');hold(1.3);tap('KeyQ');hold(.5);
 mark('06 · CROSS AS A SHADOW','Press L to cover your lantern. Walk across while your lit echo holds the bridge.');tap('KeyL');walkTo(2545);need(g.cp===2,'Loom checkpoint reached');tap('KeyE');hold(3);
 mark('07 · THE MOVING ECHO','The final loom needs a recent lit step, a remembered dark step, and your living flame.','The final puzzle needs a moving echo. Record a lit step on the first pad, then walk to the second pad with your lantern covered. Pause there before releasing the recording.');walkTo(2620);if(g.w.flags.lanternOff)tap('KeyL');hold(1.2);
 mark('07 · RECORD THE FIRST PAD','Press Q on the left pad with the lantern LIT. Pause briefly, then walk right.');tap('KeyQ');hold(.3);key('ArrowRight',true);until(()=>g.p.x>=2840,3,'Pass first memory gate');
 mark('07 · RECORD THE SECOND PAD','Keep walking. Press L to COVER the lantern before the right pad.');tap('KeyL');until(()=>g.p.x>=2925,3,'Reach shadow pad');key('ArrowRight',false);hold(.4);hold(1.05);
 mark('07 · RELEASE AND GO TO THE LOOM','Press Q to release the route. Walk through the gate to the loom.');tap('KeyQ');need(g.w.echo.mode==='playing','Moving finale echo playing');walkTo(3300,8);
 mark('07 · THREE INPUTS, ONE MOMENT','Uncover your lantern with L. Press E when all three lamps at the loom are awake.');if(g.w.flags.lanternOff)tap('KeyL');until(()=>g.w.loomReady,10,'Final loom window');tap('KeyE');need(g.w.flags.loomSolved,'Memory loom solved');hold(3);
 mark('08 · THE WAY OUT','Ride the final lift. Jump right onto the ledge and follow Mira’s scarf.','The loom is solved. Ride the final lift, jump onto the right ledge, and follow the scarf to finish the chapter.');walkTo(3410);mark('08 · WAIT AT THE LEDGE','Wait for the lift to come down. Step aboard when it is level with the ground.');until(()=>g.w.movers[2].y>447&&g.w.movers[2].dy>0,12,'Exit lift returns to boarding height');walkTo(3490);until(()=>g.p.ground===g.w.movers[2]&&g.p.y+g.p.h<327,18,'Exit lift reaches top');jump('ArrowRight');walkTo(3775,8);need(g.finished,'Chapter completed');
 mark('CHAPTER COMPLETE','Three bells. Three memories. One brother a little closer to home.','Chapter complete. You have found all three memories and opened the way to the drowned mill.');hold(5);
 stop();for(const code of [...held])key(code,false);
 return {events,marks,totalTicks:tick,proof,final:{finished:g.finished,deaths:g.deaths,memories:g.collected.length,seconds:g.seconds,flags:g.w.flags}};
};
