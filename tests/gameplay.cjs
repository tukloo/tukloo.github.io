const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});await p.goto('http://127.0.0.1:4173');
const results=await p.evaluate(async()=>{
 const G=Tukloo.game,results=[];let pressed=[];
 const key=(code,on)=>{window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));if(on)pressed.push(code);else pressed=pressed.filter(c=>c!==code);};
 const step=secs=>{for(let i=0;i<secs*120;i++)G.update(1/120);};
 const reset=id=>{for(const c of pressed)key(c,false);document.querySelector('#modal').close();G.start(id,false);step(.2);return G.current;};
 const move=(sec,...codes)=>{codes.forEach(c=>key(c,true));step(sec);codes.forEach(c=>key(c,false));};
 const at=(g,x,y)=>{g.p.x=x;g.p.y=y-42;g.p.vx=g.p.vy=0;g.p.on=false;g.p.ground=null;step(.1);};
 let g;g=reset(3);results.push(['factory chapter replaces the old corridor',g.w.factory&&g.w.length===15000&&g.w.cps.length===11]);
 g=reset(4);at(g,700,440);for(let i=0;i<3;i++){move(.03,'KeyE');step(.02);}step(1);results.push(['marsh station reflection',g.w.flags.station===true]);
 g=reset(5);results.push(['layered heartwood adventure',g.w.giant&&g.w.cps.length===14&&g.w.perches.length===9]);
 g=reset(6);results.push(['twelve-trial machine chapter',g.w.works&&g.w.length===15200&&g.w.cps.length===13]);at(g,350,440);move(.03,'KeyE');move(.03,'KeyL');step(.5);results.push(['inertial machine drive',g.w.flags.power&&g.w.flags.run&&g.w.motor>.7]);
 g=reset(7);results.push(['courier transport chapter',g.w.riders&&g.w.cps.length===13&&g.w.vehicles.length===6]);at(g,1400,440);move(.03,'KeyE');results.push(['rover mount has full vehicle collision',g.w.mode==='car'&&g.p.w===76&&g.p.h===62]);
 g=reset(8);results.push(['twelve-trial observatory chapter',g.w.stars&&g.w.cps.length===13]);at(g,400,440);move(.03,'KeyE');move(.03,'KeyL');move(.5,'Space');results.push(['borrowed moon changes actual gravity',g.w.flags.gravity&&g.p.y<290,g.p.y]);
 g=reset(9);results.push(['long shipwreck expedition with physical discoveries',g.w.expedition&&g.w.length===16700&&g.w.cps.length===13&&g.w.items.length===3]);g=reset(10);at(g,810,440);move(.03,'KeyE');results.push(['cooperative lighthouse rejects solo door shortcut',g.w.finale&&!g.w.flags.reunion&&g.w.mira.x<680]);
 g=reset(4);g.cp=1;g.w.flags.station=true;g.collected=[0,1];g.seconds=125;G.save();G.stop();G.start(4,true);g=G.current;step(.2);results.push(['checkpoint restores puzzle, memories and time',g.cp===1&&g.w.flags.station&&g.collected.length===2&&g.seconds>=125&&g.p.on]);
 // All checkpoint spawns must settle on a solid platform, including restored saves.
 for(let id=1;id<=10;id++){g=reset(id);for(let cp=0;cp<g.w.cps.length;cp++){g.cp=cp;const point=g.w.cps[cp];at(g,point.x,point.y);step(.2);results.push(['checkpoint '+id+'.'+cp,g.p.on&&g.deaths===0,g.p.y]);}}
 G.stop();return results;
});for(const r of results)console.log(r[1]?'PASS':'FAIL',...r);assert.equal(results.filter(r=>!r[1]).length,0,'Gameplay checks failed');assert.deepEqual(errors,[]);
// Device save survives a reload, and the stage keeps its aspect ratio.
const persisted=await p.evaluate(()=>JSON.parse(JSON.stringify(Tukloo.progress.chapter(4).snapshot)));await p.reload();assert.deepEqual(await p.evaluate(()=>Tukloo.progress.chapter(4).snapshot),persisted);
for(const [width,height]of[[1440,900],[844,390],[390,844],[768,1024]]){await p.setViewportSize({width,height});const result=await p.evaluate(()=>{document.querySelector('#home').classList.add('hidden');document.querySelector('#game-screen').classList.remove('hidden');const r=document.querySelector('#game-viewport').getBoundingClientRect();return {ratio:r.width/r.height,overflow:document.documentElement.scrollWidth>innerWidth};});assert(Math.abs(result.ratio-16/9)<.001);assert(!result.overflow);console.log('PASS 16:9',width,height);}
await b.close();console.log('All gameplay checks passed.');
})().catch(e=>{console.error(e);process.exit(1);});
