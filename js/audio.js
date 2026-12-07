/* Local original instrumental + short physical Foley. Separate music and FX buses. */
(() => {
 let ac,master,music,fx,analyser,source,muted=false,scheduled=0,scene=1,loading;
 const buffers={},lastEffect={},levels={music:.34,effects:.72};
 try{muted=localStorage.getItem('tukloo-audio-v3')==='muted';const saved=JSON.parse(localStorage.getItem('tukloo-mix-v1')||'null');if(saved)for(const k of Object.keys(levels))if(Number.isFinite(saved[k]))levels[k]=Math.max(0,Math.min(1,saved[k]));}catch{}
 function refreshUI(){for(const id of ['sound','game-sound']){const b=document.getElementById(id);if(!b)continue;b.textContent=muted?'♪':'♫';b.setAttribute('aria-label',muted?'Unmute sound':'Mute sound');b.setAttribute('aria-pressed',String(!muted));b.title=muted?'Sound off · click to enable':'Music and effects on · M to mute';}}
 function sample(name,volume=1,rate=1){if(!buffers[name]||!ac||muted)return false;const s=ac.createBufferSource(),v=ac.createGain();s.buffer=buffers[name];s.playbackRate.value=rate;v.gain.value=volume;s.connect(v);v.connect(fx);s.onended=()=>{s.disconnect();v.disconnect();};s.start();scheduled++;return true;}
 function tone(f,duration,volume=.04,type='sine',delay=0,to=f){if(!ac||!fx)return;const start=ac.currentTime+delay,o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(Math.max(10,to),start+duration);v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(volume,start+.006);v.gain.exponentialRampToValueAtTime(.0001,start+duration);o.connect(v);v.connect(fx);o.start(start);o.stop(start+duration+.02);o.onended=()=>{o.disconnect();v.disconnect();};scheduled++;}
 function burst(duration,volume,frequency=700){if(!ac)return;const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*duration),ac.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,3);const s=ac.createBufferSource(),filter=ac.createBiquadFilter(),v=ac.createGain();s.buffer=buffer;filter.type='lowpass';filter.frequency.value=frequency;v.gain.value=volume;s.connect(filter);filter.connect(v);v.connect(fx);s.onended=()=>{s.disconnect();filter.disconnect();v.disconnect();};s.start();scheduled++;}
 function mix(){if(!ac)return;master.gain.setTargetAtTime(muted?0:.78,ac.currentTime,.05);fx.gain.setTargetAtTime(levels.effects,ac.currentTime,.08);music.gain.cancelScheduledValues(ac.currentTime);music.gain.setTargetAtTime(levels.music*(Tukloo.game?.active?1:.45),ac.currentTime,.25);}
 function setLevel(kind,value){if(!(kind in levels))return;levels[kind]=Math.max(0,Math.min(1,Number(value)||0));try{localStorage.setItem('tukloo-mix-v1',JSON.stringify(levels));}catch{}mix();}
 function duck(){if(!music||muted)return;const now=ac.currentTime;music.gain.cancelScheduledValues(now);music.gain.setTargetAtTime(levels.music*.52,now,.012);music.gain.setTargetAtTime(levels.music,now+.12,.2);}
 function startMusic(){if(source||!buffers.score)return;source=ac.createBufferSource();source.buffer=buffers.score;source.loop=true;source.loopEnd=64*60/76;source.connect(music);source.start();scheduled++;mix();}
 async function load(){const files={score:'last-over-instrumental.m4a',bat:'bat-contact.wav',bounce:'ball-bounce.wav',wicket:'wicket.wav'};await Promise.all(Object.entries(files).map(async([k,file])=>{try{const response=await fetch('assets/audio/'+file);if(!response.ok)throw Error(response.status);buffers[k]=await ac.decodeAudioData(await response.arrayBuffer());}catch(e){console.warn('Audio asset unavailable:',file,e.message);}}));startMusic();}
 async function init(fromPlay=false){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=muted?0:.78;music=ac.createGain();music.gain.value=levels.music;fx=ac.createGain();fx.gain.value=levels.effects;const compressor=ac.createDynamicsCompressor();compressor.threshold.value=-12;compressor.ratio.value=3;analyser=ac.createAnalyser();analyser.fftSize=2048;music.connect(master);fx.connect(master);master.connect(compressor);compressor.connect(analyser);analyser.connect(ac.destination);loading=load();}
  await ac.resume();mix();refreshUI();if(fromPlay)await loading;return ac.state==='running';
 }catch(e){console.warn('Audio could not start:',e.message);refreshUI();return false;}}
 function setScene(id){scene=id;mix();}
 function effect(kind,detail={}){if(!ac||muted||ac.state!=='running')return;const now=ac.currentTime,min=kind==='step'?.15:kind==='bounce'?.075:kind==='impact'?.065:.025;if(now-(lastEffect[kind]??-100)<min)return;lastEffect[kind]=now;
  if(kind==='shipBell'){const f=[261.63,329.63,440][Math.max(0,Math.min(2,detail.note||0))];tone(f,.65,.034,'sine');tone(f*2.76,.36,.007,'sine',.005);tone(f*4.1,.16,.003,'sine',.002);}
  else if(kind==='bat'){duck();if(!sample('bat',.88,detail.edge?1.12:.98))burst(.07,.15,2400);}
  else if(kind==='bounce'){sample('bounce',Math.max(.12,Math.min(.55,(detail.speed||170)/600)),detail.material==='metal'?1.2:1);}
  else if(kind==='wicket'){duck();if(!sample('wicket',.65))burst(.15,.1,1700);}
  else if(kind==='parry'||kind==='impact'){burst(.07,.09,1700);tone(640,.08,.025,'sine',0,380);}
  else if(kind==='step'){burst(.045,.025,scene===3?780:430);}
  else if(kind==='land'||kind==='softLand'){burst(.085,kind==='softLand'?.012:.045,500);tone(76,.08,.025,'sine',0,54);}
  else if(kind==='coil'){burst(.055,.055,1200);tone(220,.07,.025,'triangle',0,140);}
  else if(kind==='rivet'){burst(.06,.04,1500);}
  else if(kind==='swing'){burst(.1,.022,800);}
  else if(kind==='bowl'){burst(.05,.018,420);}
  else if(kind==='hurt'){burst(.15,.07,500);}
  else if(kind==='boundary'){burst(.055,.022,600);}
  else if(kind==='jump'){burst(.07,.015,450);}
  else if(kind==='fall'){burst(.4,.075,200);}
  else if(kind==='rumble'){burst(.65,.055,160);}
  else if(kind==='metal'||kind==='mechanism'||kind==='valve'){burst(.18,.055,950);tone(180,.14,.022,'triangle',0,135);}
  else if(kind==='lure'){tone(440,1.6,.07);tone(659,1.2,.026,'sine',.04,655);}
  else if(kind==='creature'){burst(.65,.045,190);}
  else if(kind==='leafGrow'||kind==='leafRest'){tone(kind==='leafGrow'?293.66:329.63,.24,.025,'sine');tone(kind==='leafGrow'?392:261.63,.3,.022,'sine',.12);burst(.12,.008,750);}
  else if(kind==='nim'){tone(523.25,.13,.018,'sine');tone(659.25,.16,.012,'sine',.09);}
  else if(kind==='hoof'){burst(.045,.016,260);tone(94,.055,.008,'sine',0,65);}
  else if(kind==='chain'){burst(.025,.008,1100);}
  else if(kind==='engineStart'){burst(.22,.018,170);tone(65,.2,.008,'sine',0,85);}
  else if(kind==='click'){burst(.025,.035,1300);}
  else if(kind!=='start'){[261.63,329.63,392].forEach((f,i)=>tone(f,.55,.025,'sine',i*.12,f));}
 }
 function toggle(){muted=!muted;init();mix();try{localStorage.setItem('tukloo-audio-v3',muted?'muted':'on');}catch{}refreshUI();}
 function level(){if(!analyser)return 0;const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);return Math.sqrt(data.reduce((a,v)=>a+v*v,0)/data.length);}
 function settings(){return '<fieldset class="audio-mix"><legend>Sound balance</legend>'+[['music','Instrumental music'],['effects','Game & cricket sounds']].map(([key,label])=>'<label>'+label+'<input type="range" min="0" max="100" value="'+Math.round(levels[key]*100)+'" data-audio-level="'+key+'" aria-label="'+label+' volume"><output>'+Math.round(levels[key]*100)+'%</output></label>').join('')+'</fieldset>';}
 document.addEventListener('input',e=>{const key=e.target.dataset.audioLevel;if(!key)return;setLevel(key,e.target.value/100);e.target.nextElementSibling.textContent=Math.round(levels[key]*100)+'%';});
 document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(!muted&&Tukloo.game?.active)ac.resume();});
 Tukloo.audio={init,toggle,effect,setScene,refreshUI,setLevel,settings,get muted(){return muted;},get state(){return ac?.state||'locked';},get scheduled(){return scheduled;},get mix(){return {...levels};},get musicReady(){return !!source;},level};
})();
