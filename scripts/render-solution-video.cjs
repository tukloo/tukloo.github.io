const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const {chromium}=require('playwright');
(async()=>{
 const plan=JSON.parse(fs.readFileSync('output/solution-work/route.json','utf8'));
 if(!plan.final.finished||plan.final.deaths||plan.final.memories!==3)throw Error('A complete clean route is required');
 const output=path.resolve('output/solution-work/gameplay.mp4');
 const ff=spawn('/opt/homebrew/bin/ffmpeg',['-y','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',output]);
 let ffError='';ff.stderr.on('data',b=>ffError+=b.toString());const ffDone=once(ff,'close');
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});page.on('pageerror',e=>{throw e});await page.addInitScript(()=>window.requestAnimationFrame=()=>0);await page.goto('http://127.0.0.1:4173');
  await page.waitForFunction(()=>Object.values(Tukloo.painted.images).every(i=>i.complete&&i.naturalWidth));
  await page.evaluate(plan=>{
   document.querySelector('#modal').close();document.querySelector('#home').classList.add('hidden');document.querySelector('#game-screen').classList.remove('hidden');Tukloo.game.start(1,false);
   const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;const c=canvas.getContext('2d',{alpha:false});
   window.__movie={plan,canvas,c,tick:0,event:0,mark:0,keys:new Set(),frame:0};
   window.__movieFrame=()=>{
    const r=window.__movie,G=Tukloo.game,g=G.current;
    for(let i=0;i<3;i++){
     while(r.event<r.plan.events.length&&r.plan.events[r.event].tick===r.tick){const e=r.plan.events[r.event++];window.dispatchEvent(new KeyboardEvent(e.on?'keydown':'keyup',{code:e.code,bubbles:true}));e.on?r.keys.add(e.code):r.keys.delete(e.code);}
     G.update(1/120);r.tick++;
    }
    if(g.deaths)throw Error('Replay diverged: a death occurred at tick '+r.tick);
    while(r.mark+1<r.plan.marks.length&&r.plan.marks[r.mark+1].tick<=r.tick)r.mark++;
    const mark=r.plan.marks[r.mark],c=r.c;G.draw();c.setTransform(1,0,0,1,0,0);c.drawImage(document.querySelector('#game'),0,0,1280,720);
    const top=c.createLinearGradient(0,0,0,110);top.addColorStop(0,'#041019f2');top.addColorStop(1,'#04101900');c.fillStyle=top;c.fillRect(0,0,1280,110);
    c.textAlign='left';c.fillStyle='#d7bd8b';c.font='700 11px Arial';c.fillText('TUKLOO / CHAPTER ONE',38,27);c.fillStyle='#f0ecdf';c.font='26px Georgia';c.fillText('The Bellkeeper’s Loop',38,63);
    const route=['OFF','WEST LOFT','LOWER CRYPT','CANOPY','OUTER DOOR'][g.w.flags.route||0];const seals=[g.w.flags.sun,g.w.flags.moon,g.w.flags.star].filter(Boolean).length;
    c.textAlign='right';c.fillStyle='#d7bd8b';c.font='700 12px Arial';c.fillText('BELLS '+seals+' / 3    ·    MEMORIES '+g.collected.length+' / 3',1240,28);c.font='11px Arial';c.fillStyle='#b8c9c2';c.fillText('POWER: '+route+'    ·    LANTERN '+(g.w.flags.lanternOff?'COVERED':'LIT'),1240,56);
    const crypt=g.p.x>900&&g.p.x<1300,cy=crypt?108:612;
    c.fillStyle='#07121beb';c.fillRect(38,cy,1204,88);c.fillStyle='#d8be89';c.fillRect(38,cy,3,88);c.textAlign='left';c.font='700 11px Arial';c.fillStyle='#e3cfa5';c.fillText(mark.title,58,cy+24);
    const keyNames={ArrowLeft:'A / ←',ArrowRight:'D / →',KeyE:'E',Space:'SPACE',KeyQ:'Q',KeyL:'L'};const keys=[...r.keys].map(k=>keyNames[k]||k).join(' + ');
    c.textAlign='right';c.font='700 11px Arial';c.fillStyle='#c4d3cc';c.fillText(keys?'INPUT  '+keys:Math.abs(g.p.vx)>35?(g.p.vx>0?'MOVING RIGHT':'MOVING LEFT'):'OBSERVE / WAIT',1220,cy+24);c.textAlign='left';c.font='18px Arial';c.fillStyle='#f2f0e5';
    let line='',y=cy+51;for(const word of mark.text.split(' ')){if(c.measureText(line+' '+word).width>1150){c.fillText(line,58,y);line=word;y+=23;}else line+=(line?' ':'')+word;}if(line)c.fillText(line,58,y);
    if(r.mark===0){c.fillStyle='#041019bb';c.fillRect(0,0,1280,720);c.textAlign='center';c.fillStyle='#e9ddc3';c.font='68px Georgia';c.fillText('TUKLOO',640,253);c.font='italic 31px Georgia';c.fillText('The Bellkeeper’s Loop',640,309);c.font='700 13px Arial';c.fillStyle='#d7bd8b';c.fillText('CHAPTER ONE · COMPLETE SOLUTION',640,365);c.font='18px Arial';c.fillStyle='#c5d1c9';c.fillText('Every bell. Every puzzle. All three memories.',640,414);c.font='12px Arial';c.fillText('Keyboard controls on screen · English narration · Gameplay at 0.75× · Spoilers ahead',640,467);}
    if(mark.title==='CHAPTER COMPLETE'){c.fillStyle='#041019cf';c.fillRect(0,0,1280,720);c.textAlign='center';c.fillStyle='#d7bd8b';c.font='700 13px Arial';c.fillText('THE LIGHT WE FOLLOW',640,240);c.fillStyle='#f0e8d5';c.font='58px Georgia';c.fillText('The way is open.',640,323);c.font='19px Arial';c.fillStyle='#c8d4cb';c.fillText('3 BELLS  /  3 MEMORIES  /  0 RETRIES',640,389);c.font='italic 25px Georgia';c.fillText('Next: The Drowned Mill',640,449);}
    r.frame++;return r.canvas.toDataURL('image/jpeg',.88).split(',')[1];
   };
  },plan);
  const total=Math.ceil(plan.totalTicks/3);let last=0;
  for(let frame=0;frame<total;frame+=45){const amount=Math.min(45,total-frame),images=await page.evaluate(n=>Array.from({length:n},()=>window.__movieFrame()),amount);
   for(const base64 of images)if(!ff.stdin.write(Buffer.from(base64,'base64')))await once(ff.stdin,'drain');
   if((frame+amount)/30-last>=15){last=(frame+amount)/30;console.log('Rendered '+Math.round(last)+' / '+Math.ceil(total/30)+' seconds');}
  }
  const final=await page.evaluate(()=>({finished:Tukloo.game.current.finished,memories:Tukloo.game.current.collected.length,deaths:Tukloo.game.current.deaths}));if(!final.finished||final.memories!==3||final.deaths)throw Error('Replay did not finish cleanly');
  ff.stdin.end();const [code]=await ffDone;if(code)throw Error(ffError);console.log('Video rendered',output,final);
 }catch(e){ff.stdin.destroy();ff.kill();throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
