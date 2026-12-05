/* Audible, gesture-unlocked soundscape. No remote audio or autoplay dependency. */
(() => {
 let ac,master,ambience,fx,analyser,wind,river,musicTimer,scene=1,muted=false,started=false,scheduled=0;
 try{muted=localStorage.getItem('tukloo-audio-v3')==='muted';}catch{}
 function refreshUI(){for(const id of ['sound','game-sound']){const b=document.getElementById(id);if(!b)continue;b.textContent=muted?'♪':'♫';b.setAttribute('aria-label',muted?'Unmute sound':'Mute sound');b.setAttribute('aria-pressed',String(!muted));b.title=muted?'Sound off · click to enable':'Sound on · M to mute';}}
 function tone(f,duration,volume=.15,type='sine',delay=0,to=f,bus=fx){if(!ac||!bus)return;const start=ac.currentTime+delay,o=ac.createOscillator(),v=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(Math.max(10,to),start+duration);v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(volume,start+.015);v.gain.exponentialRampToValueAtTime(.0001,start+duration);o.connect(v);v.connect(bus);o.start(start);o.stop(start+duration+.02);scheduled++;}
 function noiseLoop(low,high,volume){const source=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),data=buf.getChannelData(0);let brown=0;for(let i=0;i<data.length;i++){brown=(brown+(Math.random()*2-1)*.04)/1.02;data[i]=brown*3;}source.buffer=buf;source.loop=true;const hp=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),v=ac.createGain();hp.type='highpass';hp.frequency.value=low;lp.type='lowpass';lp.frequency.value=high;v.gain.value=volume;source.connect(hp);hp.connect(lp);lp.connect(v);v.connect(ambience);source.start();return v;}
 function burst(duration,volume,frequency=700){if(!ac)return;const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*duration),ac.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,2);const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),v=ac.createGain();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=frequency;v.gain.value=volume;source.connect(filter);filter.connect(v);v.connect(fx);source.start();scheduled++;}
 function phrase(){if(!ac||document.hidden||!Tukloo.game?.active||Tukloo.game.paused||muted)return;const notes=scene===2?[146.83,174.61,220,261.63]:[164.81,220,246.94,329.63];const n=Math.floor(ac.currentTime/6)%4;tone(notes[n],2.7,.065,'sine',0,notes[n]*.999,ambience);tone(notes[(n+2)%4]*2,1.8,.025,'sine',.8,notes[(n+2)%4]*2,ambience);if(scene!==2&&n===1){tone(780,.7,.065,'sine',.5,460,ambience);tone(730,.6,.045,'sine',1.3,410,ambience);}}
 async function init(fromPlay=false){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=muted?0:.72;const compressor=ac.createDynamicsCompressor();compressor.threshold.value=-17;compressor.ratio.value=4;ambience=ac.createGain();ambience.gain.value=.7;fx=ac.createGain();fx.gain.value=.8;analyser=ac.createAnalyser();analyser.fftSize=1024;ambience.connect(master);fx.connect(master);master.connect(compressor);compressor.connect(analyser);analyser.connect(ac.destination);wind=noiseLoop(45,650,.33);river=noiseLoop(170,2300,.01);for(const f of [55,82.41,110.07])tone(f,14,.035,'sine',0,f,ambience);musicTimer=setInterval(phrase,5600);}
  await ac.resume();if(fromPlay&&!started){started=true;effect('start');phrase();}setScene(scene);refreshUI();return ac.state==='running';
 }catch(e){console.warn('Audio could not start:',e.message);refreshUI();return false;}}
 function setScene(id){scene=id;if(!ac)return;river.gain.setTargetAtTime(id===2?.4:.012,ac.currentTime,1.5);wind.gain.setTargetAtTime(id===2?.12:.33,ac.currentTime,1.5);}
 function effect(kind){if(!ac||muted||ac.state!=='running')return;
  if(kind==='step'){burst(.065,.12,scene===2?850:420);tone(74,.08,.07,'triangle');}
  else if(kind==='jump'){burst(.11,.1,1100);tone(145,.16,.08,'sine',0,210);}
  else if(kind==='fall'){burst(.65,.25,250);tone(90,.7,.2,'sine',0,28);}
  else if(kind==='rumble'){burst(2,.3,140);tone(48,2,.3,'triangle',0,29);}
  else if(kind==='metal'||kind==='mechanism'){burst(.32,.19,1900);tone(120,.65,.19,'triangle',0,90);tone(760,.25,.08,'sine',.05,680);}
  else if(kind==='valve'){burst(.6,.15,1200);tone(260,.3,.1,'triangle',0,170);}
  else if(kind==='click'){burst(.055,.12,1800);tone(350,.09,.08,'triangle');}
  else{const notes=kind==='memory'?[523.25,659.25,783.99]:kind==='start'?[164.81,246.94,329.63]:[329.63,440,659.25];notes.forEach((f,i)=>tone(f,1.4,.13,'sine',i*.17,f));}
 }
 function toggle(){muted=!muted;init();if(master)master.gain.setTargetAtTime(muted?0:.72,ac.currentTime,.07);try{localStorage.setItem('tukloo-audio-v3',muted?'muted':'on');}catch{}refreshUI();if(!muted)effect('click');}
 function level(){if(!analyser)return 0;const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);return Math.sqrt(data.reduce((a,v)=>a+v*v,0)/data.length);}
 document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(!muted&&Tukloo.game?.active)ac.resume();});
 Tukloo.audio={init,toggle,effect,setScene,refreshUI,get muted(){return muted;},get state(){return ac?.state||'locked';},get scheduled(){return scheduled;},level};
})();
