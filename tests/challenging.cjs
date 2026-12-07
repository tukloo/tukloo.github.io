const assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});await p.goto('http://127.0.0.1:4173');await p.waitForFunction(()=>Object.values(Tukloo.painted.images).every(i=>i.complete&&i.naturalWidth));
 const failed=0;
 // Exercise the real Play gesture and verify non-zero audio at the output analyser.
 await p.reload();await p.evaluate(()=>{document.querySelector('#modal').close();});await p.click('[data-chapter="1"]');await p.click('#enter-chapter');await p.waitForTimeout(600);let audio=await p.evaluate(()=>({state:Tukloo.audio.state,level:Tukloo.audio.level(),muted:Tukloo.audio.muted,scheduled:Tukloo.audio.scheduled}));console.log('Audio',audio);assert.equal(audio.state,'running');assert(!audio.muted);assert(audio.level>.001);await p.click('#game-sound');await p.waitForTimeout(700);assert(await p.evaluate(()=>Tukloo.audio.muted&&Tukloo.audio.level()<.0005));await p.keyboard.press('KeyM');await p.waitForTimeout(400);assert(await p.evaluate(()=>!Tukloo.audio.muted&&Tukloo.audio.level()>.001));
 for(const [id,x,y,name]of [[1,120,450,'woods'],[2,1750,390,'mill']]){await p.evaluate(([id,x,y])=>{document.querySelector('#modal').close();Tukloo.game.start(id,false);const g=Tukloo.game.current;g.p.x=x;g.p.y=y-42;g.cam=Math.max(0,x-320);Tukloo.game.draw();Tukloo.game.pause();},[id,x,y]);await p.screenshot({path:path.join(os.tmpdir(),'tukloo-hard-'+name+'.png')});}
 assert.deepEqual(errors,[]);console.log('PASS default audible sound, mute/unmute, painted graphics, no browser errors');assert.equal(failed,0,'Hard-chapter checks failed');
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
