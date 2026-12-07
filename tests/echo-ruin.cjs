const assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>window.requestAnimationFrame=()=>0);await page.goto('http://127.0.0.1:4173');await page.waitForFunction(()=>!!Tukloo.woods);
 const results=await page.evaluate(()=>{
  const G=Tukloo.game,W=Tukloo.woods,out=[];let held=new Set();
  const key=(code,on)=>{window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));on?held.add(code):held.delete(code);};
  const step=s=>{for(let i=0;i<Math.ceil(s*120);i++)G.update(1/120);};
  const tap=code=>{key(code,true);step(1/60);key(code,false);};
  const move=(s,...codes)=>{codes.forEach(c=>key(c,true));step(s);codes.forEach(c=>key(c,false));};
  const reset=()=>{for(const c of held)key(c,false);document.querySelector('#modal').close();G.start(1,false);step(.1);return G.current;};
  const at=(g,x,foot)=>{g.p.x=x;g.p.y=foot-42;g.p.vx=g.p.vy=0;g.p.on=false;g.p.ground=null;step(.1);};
  const walk=(g,x,max=10)=>{const dir=x>g.p.x?'ArrowRight':'ArrowLeft',d=g.deaths;key(dir,true);for(let i=0;i<max*120&&g.deaths===d&&(dir==='ArrowRight'?g.p.x<x:g.p.x>x);i++)step(1/120);key(dir,false);return g.deaths===d&&Math.abs(g.p.x-x)<5;};
  const check=(name,ok,...detail)=>out.push({name,ok:!!ok,detail});
  let g=reset();at(g,816,450);move(.12,'KeyE','ArrowRight');check('grabbing selects one nearby box',Math.abs(g.w.boxes[0].x-750)<.01&&g.w.boxes[1].x>835);g=reset();at(g,730,450);move(.3,'KeyE','ArrowRight');check('dragging beside the distributor does not change its route',g.w.flags.route===0&&g.w.boxes[0].x>750);g=reset();check('branching world replaces the corridor',g.w.layout===W.LAYOUT&&g.w.cps.length===3&&g.w.relics.length===14);
  tap('KeyQ');check('echo is earned through discovery',g.w.echo.mode==='idle');
  at(g,680,450);tap('KeyE');step(.05);check('power has one active destination',g.w.flags.route===1&&g.w.flags.westPower&&!g.w.flags.cryptPower&&!g.w.flags.northPower);
  const lift=g.w.movers[0];lift.phase=0;lift.y=450;at(g,530,450);step(3.4);check('western lift physically carries the player',g.p.ground===lift&&g.p.y+42<300,g.p.y+42);
  tap('KeyL');move(.8,'ArrowLeft','Space');step(.2);check('western loft can be reached by jumping off',g.p.on&&g.p.x<490&&Math.abs(g.p.y+42-290)<1,g.p.x,g.p.y);
  at(g,245,290);g.w.flags.lanternOff=false;step(.02);tap('KeyE');check('sun bell does not accept a lit lantern',!g.w.flags.sun);
  tap('KeyL');step(.7);tap('KeyE');check('shadow discovery earns first seal and echo ability',g.w.flags.sun);
  at(g,405,290);tap('KeyE');check('journal records a discovered clue',W.journal(g).notes.some(([title])=>title==='The marks in the bark'));
  g.w.flags.route=3;at(g,1030,220);tap('KeyE');check('a ring rotates its neighbour',g.w.flags.gear0===1&&g.w.flags.gear1===1&&!g.w.flags.gear2);
  at(g,1160,220);tap('KeyE');at(g,1290,220);tap('KeyE');tap('KeyE');check('coupled-ring target is attainable',W.clockSolved(g.w.flags));at(g,1340,220);tap('KeyE');check('canopy can be completed before crypt',g.w.flags.star&&!g.w.flags.moon);
  // Exhaustively enumerate the small state graph; the advertised clue is reachable.
  const seen=new Set(['0,0,0']),queue=[[0,0,0]];while(queue.length){const state=queue.shift();for(let i=0;i<3;i++){const n=W.gearTurn(state,i),k=n.join(',');if(!seen.has(k)){seen.add(k);queue.push(n);}}}check('gear graph contains target and is not one-button cycling',seen.has('3,2,3')&&seen.size===32,seen.size);
  g.w.flags.route=2;const [wood,iron]=g.w.boxes;Object.assign(wood,{x:1000,y:471,vx:0,vy:0});Object.assign(iron,{x:1130,y:471,vx:0,vy:0});at(g,1055,515);check('live weight balances the two arms',g.w.leftLoad===3&&g.w.rightLoad===3&&g.w.flags.cryptDoor,g.w.leftLoad,g.w.rightLoad);
  at(g,1250,515);tap('KeyE');check('leaving the plate cannot claim the crypt bell',!g.w.flags.moon&&!g.w.flags.cryptDoor);
  at(g,1325,450);tap('KeyE');step(.02);at(g,1250,515);tap('KeyE');check('crypt return release gives egress without a free bell',g.w.flags.cryptDoor&&!g.w.flags.moon);
  at(g,1055,515);tap('KeyQ');step(.8);tap('KeyQ');check('echo recording produces a playing actor',g.w.echo.mode==='playing'&&g.w.echo.frames.length>=24);
  // Fixture only relocates the live actor; the recording remains the real sampled trace.
  at(g,1250,515);tap('KeyE');check('remembered weight solves remote balance',g.w.flags.moon&&g.w.leftLoad===3&&g.w.rightLoad===3);
  W.resetEcho(g.w);g.w.flags.route=0;step(.1);check('earned seals survive loss of power',g.w.flags.moon&&g.w.flags.sun&&g.w.flags.star&&g.w.flags.cryptDoor);
  at(g,680,450);for(let i=0;i<4;i++)tap('KeyE');step(.1);check('outer door requires all three seals and allocated power',g.w.flags.outerDoor);
  for(let mask=0;mask<7;mask++){const f={sun:!!(mask&1),moon:!!(mask&2),star:!!(mask&4)};check('incomplete seal set '+mask+' is rejected',!W.allSeals(f));}
  g.cp=1;at(g,1900,450);g.w.flags.lanternOff=false;step(.8);tap('KeyL');step(.6);check('a brief flash cannot sustain the crossing',!g.w.flags.echoBridge);
  tap('KeyL');tap('KeyQ');step(.8);tap('KeyQ');tap('KeyL');const d=g.deaths;walk(g,2545,5);check('lit echo and covered player can cross the watcher bridge',g.p.x>=2520&&g.deaths===d&&g.cp===2,g.p.x,g.deaths);
  check('echo keeps its own lantern state',g.w.echo.actor?.lit===true&&!g.p.lit);
  // A stationary echo cannot satisfy the finale's time-dependent two-pad dependency.
  W.resetEcho(g.w);at(g,2940,450);g.w.flags.lanternOff=true;step(.02);tap('KeyQ');step(.8);tap('KeyQ');at(g,3300,450);tap('KeyL');tap('KeyE');check('stationary shadow cannot bypass the moving-echo finale',!g.w.flags.loomSolved);
  at(g,3200,450);tap('KeyE');step(.02);check('loom return opens passage without satisfying the puzzle',g.w.flags.pulseDoor&&g.w.flags.shadowDoor&&!g.w.loomReady&&!g.w.flags.loomSolved);
  // Record a real traversal A -> B, including the lamp transition and pause.
  W.resetEcho(g.w);at(g,2620,450);g.w.flags.lanternOff=false;step(.02);tap('KeyQ');key('ArrowRight',true);while(g.p.x<2840&&g.deaths===d)step(1/120);key('KeyL',true);step(1/120);key('KeyL',false);while(g.p.x<2940&&g.deaths===d)step(1/120);key('ArrowRight',false);step(.2);step(1.2);tap('KeyQ');
  check('moving echo contains both light states and a route',g.w.echo.frames.some(f=>f.lit)&&g.w.echo.frames.some(f=>!f.lit)&&g.w.echo.frames.at(-1).x-g.w.echo.frames[0].x>290);
  walk(g,3300,5);if(g.w.flags.lanternOff)tap('KeyL');let ready=false;for(let i=0;i<1200;i++){if(g.w.loomReady){ready=true;tap('KeyE');break;}step(1/120);}check('moving echo and living flame solve the final loom',ready&&g.w.flags.loomSolved,g.p.x,g.w.echo.mode,g.w.loomReady);
  // Every supported checkpoint is safe and every reset drops transient recordings.
  G.save();G.stop();G.start(1,true);g=G.current;check('new-layout save restores seals and final solve',g.cp===2&&g.w.flags.sun&&g.w.flags.moon&&g.w.flags.star&&g.w.flags.loomSolved);
  check('reload does not resurrect a transient echo',g.w.echo.mode==='idle');
  for(let i=0;i<g.w.cps.length;i++){g.cp=i;const cp=g.w.cps[i];at(g,cp.x,cp.y);check('checkpoint '+i+' has valid support',g.p.on);}
  g=reset();g.w.flags.sun=true;g.w.flags.route=3;g.w.movers[1].phase=Math.PI/.9-.1;g.w.movers[1].y=220;at(g,1420,220);move(1.25,'ArrowRight','Space');check('canopy cannot jump over the outer seal gate',g.p.x<1640,g.p.x);
  const rendered=JSON.stringify(g.w);for(const cam of [0,700,1450,2400,2940]){g.cam=cam;G.draw();}check('every room renders without mutating puzzle state',JSON.stringify(g.w)===rendered);
  G.stop();return out;
 });
 for(const r of results)console.log(r.ok?'PASS':'FAIL',r.name,...r.detail);assert.equal(results.filter(r=>!r.ok).length,0);assert.deepEqual(errors,[]);
 await page.reload();await page.click('[data-chapter="1"]');await page.click('#enter-chapter');await page.waitForTimeout(200);await page.keyboard.press('KeyJ');assert.equal(await page.locator('#modal').getAttribute('data-kind'),'journal');const time=await page.evaluate(()=>Tukloo.game.current.seconds);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>Tukloo.game.current.seconds),time);await page.keyboard.press('Escape');assert(!await page.locator('#modal').evaluate(e=>e.open));
 await page.keyboard.press('Escape');assert(!/WEST, ride|balance 3|record a lit/i.test(await page.locator('#pause-nudge').innerText()));await page.click('#hint-request');assert((await page.locator('#pause-nudge').innerText()).length>20);await page.click('#resume');
 await page.evaluate(()=>{Tukloo.game.current.cam=0;Tukloo.game.draw();Tukloo.game.pause();});await page.screenshot({path:path.join(os.tmpdir(),'tukloo-echo-hub.png')});
 assert.deepEqual(errors,[]);console.log('PASS discovery journal, optional hints, pause/resume and no browser errors');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
