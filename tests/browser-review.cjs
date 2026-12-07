const assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4173');await page.waitForTimeout(500);
  assert.equal(await page.locator('.chapter-card').count(),10);
  await page.screenshot({path:path.join(os.tmpdir(),'tukloo-home.png'),fullPage:true});
  await page.click('#account');assert.match(await page.locator('#modal-content').innerText(),/cloud can wait/);await page.click('#modal-close');
  await page.click('#begin');await page.click('#enter-chapter');await page.waitForTimeout(300);
  assert(await page.evaluate(()=>!!document.fullscreenElement),'Chapter entry should request fullscreen');
  const stage=await page.evaluate(()=>{const r=document.querySelector('#game-viewport').getBoundingClientRect();return r.width/r.height;});assert(Math.abs(stage-16/9)<.001);
  await page.screenshot({path:path.join(os.tmpdir(),'tukloo-game.png')});
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(1300);await page.keyboard.up('ArrowRight');
  assert(await page.evaluate(()=>Tukloo.game.current.p.x>300),'Keyboard movement');
  await page.keyboard.press('Escape');assert.equal(await page.locator('#modal').getAttribute('data-kind'),'pause');
  const time=await page.evaluate(()=>Tukloo.game.current.seconds);await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>Tukloo.game.current.seconds),time,'Pause freezes active time');
  await page.screenshot({path:path.join(os.tmpdir(),'tukloo-pause.png')});await page.click('#resume');
  // Force only the final trigger to inspect ending navigation; physics is covered separately.
  await page.evaluate(()=>{const g=Tukloo.game.current;g.w.flags.masterDone=true;g.w.flags.loomSolved=true;g.p.x=g.w.exit.x+5;g.p.y=g.w.exit.y-42;g.p.vx=g.p.vy=0;});await page.waitForTimeout(200);
  assert.equal(await page.locator('#modal').getAttribute('data-kind'),'ending');await page.click('#next');assert.equal(await page.locator('#modal').getAttribute('data-kind'),'intro');await page.click('#modal-close');
  assert(await page.locator('#game-screen').evaluate(e=>e.classList.contains('hidden')),'Closing next-chapter intro returns safely to home');
  await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:path.join(os.tmpdir(),'tukloo-mobile.png'),fullPage:true});
  const mobile=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});const phone=await mobile.newPage();phone.on('pageerror',e=>errors.push(e.message));await phone.goto('http://127.0.0.1:4173/?chapter=7');await phone.click('#enter-chapter');await phone.waitForTimeout(150);
  assert(await phone.locator('#touch-controls').isVisible());const touch=await mobile.newCDPSession(phone),button=await phone.locator('[data-control="right"]').boundingBox();await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:button.x+button.width/2,y:button.y+button.height/2}]});await phone.waitForTimeout(500);await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert(await phone.evaluate(()=>Tukloo.game.current.p.x>130),'Touch movement');await phone.screenshot({path:path.join(os.tmpdir(),'tukloo-mobile-game.png')});
  await phone.goto('http://127.0.0.1:4173/?chapter=1');await phone.click('#enter-chapter');await phone.waitForTimeout(150);
  const tapControl=async name=>{const box=await phone.locator('[data-control="'+name+'"]').boundingBox();await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
  await tapControl('lantern');assert(await phone.evaluate(()=>Tukloo.game.current.w.flags.lanternOff),'Touch lantern covers flame');
  await phone.evaluate(()=>Tukloo.game.current.w.flags.sun=true);await tapControl('echo');await phone.waitForTimeout(650);await tapControl('echo');assert(await phone.evaluate(()=>Tukloo.game.current.w.echo.mode==='playing'),'Touch records and releases echo');
  await tapControl('journal');assert.equal(await phone.locator('#modal').getAttribute('data-kind'),'journal');await phone.click('#journal-return');
  const bounds=await phone.evaluate(()=>{const v=document.querySelector('#game-viewport').getBoundingClientRect();return [...document.querySelectorAll('[data-control]')].every(b=>{const r=b.getBoundingClientRect();return !r.width||!r.height||(r.left>=v.left&&r.right<=v.right&&r.top>=v.top&&r.bottom<=v.bottom);});});assert(bounds,'All visible echo controls fit within the stage');
  await phone.screenshot({path:path.join(os.tmpdir(),'tukloo-echo-touch.png')});
  assert.deepEqual(errors,[]);console.log('PASS menu, Google-later state, fullscreen entry, keyboard and touch movement, echo/lantern/journal touch controls, pause timing, chapter transitions, mobile layout; no browser errors.');console.log('Screenshots:',os.tmpdir());
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
