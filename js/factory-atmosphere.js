/* Painted zones and parallax architecture. Render-only: no actor or puzzle state. */
(() => {
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
 function zones(cam){return {foundry:smooth((cam-1450)/1150),roof:smooth((cam-8650)/850)};}
 function panorama(c,img,cam,start,span,zoom=1){const scale=Math.max(960/img.naturalWidth,540/img.naturalHeight)*zoom,w=img.naturalWidth*scale,h=img.naturalHeight*scale,travel=w-960;c.drawImage(img,-travel*clamp((cam-start)/span),(540-h)*.36,w,h);}
 function draw(c,width,height,time,cam,menu){const images=Tukloo.painted.images;if(!['yard','foundry','rooftops'].every(k=>images[k]?.complete&&images[k].naturalWidth))return false;
  const z=zones(cam);c.save();c.scale(width/960,height/540);c.fillStyle='#142b3b';c.fillRect(0,0,960,540);if(z.foundry<1)panorama(c,images.yard,cam,0,3200,1.025);
  if(z.foundry&&z.roof<1){c.globalAlpha=z.foundry;panorama(c,images.foundry,cam,1600,8800,1.025);c.globalAlpha=1;}
  if(z.roof){c.globalAlpha=z.roof;panorama(c,images.rooftops,cam,9900,4450,1.025);c.globalAlpha=1;}
  // Light haze separates the distant architecture from the collision layer.
  const haze=c.createLinearGradient(0,150,0,480);haze.addColorStop(0,'#7aa1b100');haze.addColorStop(.65,'#7795a316');haze.addColorStop(1,'#122c3e32');c.fillStyle=haze;c.fillRect(0,120,960,420);
  const interior=z.foundry*(1-z.roof);
  if(interior>.01){c.save();c.globalAlpha=interior;
   // Slower columns behind the nearer hanging hardware make camera travel legible.
   const shift=((cam*.24)%520+520)%520;
   for(let i=-1;i<3;i++){const x=i*520-shift+340,steel=c.createLinearGradient(x,0,x+21,0);steel.addColorStop(0,'#10212ab3');steel.addColorStop(.45,'#607b7a90');steel.addColorStop(.55,'#182e39bb');steel.addColorStop(1,'#0b1c25bb');c.fillStyle=steel;c.fillRect(x,0,21,410);c.strokeStyle='#b6bd9e36';c.lineWidth=1;c.strokeRect(x+3,0,15,410);for(let y=15;y<405;y+=42){c.fillStyle='#c2b68c66';c.fillRect(x+5,y,2,2);c.fillRect(x+15,y,2,2);}c.fillStyle='#162c36bb';c.fillRect(x-9,402,39,10);
    c.save();c.translate(x+110,105);c.strokeStyle='#738e8c44';c.lineWidth=3;c.beginPath();c.arc(0,0,31,0,Math.PI*2);c.stroke();c.rotate(time*.7+i);for(let b=0;b<5;b++){c.rotate(Math.PI*2/5);c.fillStyle='#12303b70';c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(17,-14,27,-8);c.lineTo(24,4);c.quadraticCurveTo(9,10,2,4);c.fill();}c.restore();
   }
   // Restrained steam: soft expanding plumes from pipes, with upward drift.
   for(let i=0;i<9;i++){const age=(time*.17+i*.31)%1,x=((i*223-cam*.32+Math.sin(time*.3+i)*18)%1300+1300)%1300-170,y=395-age*155;c.save();c.translate(x,y);c.scale(1,.43);const fog=c.createRadialGradient(0,0,0,0,0,30+age*65);fog.addColorStop(0,'rgba(177,202,207,'+Math.sin(age*Math.PI)*.1+')');fog.addColorStop(1,'#b1cacf00');c.fillStyle=fog;c.fillRect(-100,-100,200,200);c.restore();}
   c.restore();
  }
  // Close cables sway separately from the distant painting, safely above the actor.
  const cableShift=((cam*.52)%390+390)%390;c.strokeStyle='#0d202bb3';c.lineWidth=2;for(let i=0;i<4;i++){const x=i*390-cableShift+65,sway=Math.sin(time*.8+i)*3;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+sway,36,x+8+sway,64+i%2*18);c.stroke();c.fillStyle='#273d44';c.fillRect(x+4+sway,63+i%2*18,8,9);}
  // Sky mist and dust drift at different depths, using game time so pause freezes them.
  for(let i=0;i<27;i++){const x=((i*83+time*(2+i%3)-cam*.17)%1070+1070)%1070-50,y=100+(i*71)%310+Math.sin(time*.4+i)*9;c.fillStyle=i%4?'#c5dfdf40':'#e6c48b77';c.beginPath();c.arc(x,y,i%4?.45:.8,0,Math.PI*2);c.fill();}
  const lower=c.createLinearGradient(0,385,0,540);lower.addColorStop(0,'#081b2600');lower.addColorStop(1,'#06141e70');c.fillStyle=lower;c.fillRect(0,385,960,155);c.restore();return true;
 }
 const vents=[[950,440],[2690,440],[4160,440],[5760,440],[7460,300],[9560,300],[11180,300],[13030,300]];
 function ventPhase(time,i){return ((time+i*.79)%6+6)%6;}
 function drawVents(c,g){for(let i=0;i<vents.length;i++){const [x,y]=vents[i];if(x<g.cam-160||x>g.cam+1100)continue;const phase=ventPhase(g.t,i),active=phase<2.65;c.save();c.translate(x,y);const steel=c.createLinearGradient(-7,0,7,0);steel.addColorStop(0,'#1c3039');steel.addColorStop(.5,'#7d918a');steel.addColorStop(1,'#263d47');c.fillStyle=steel;c.fillRect(-7,-33,14,33);c.fillRect(-7,-38,25,12);c.strokeStyle='#9fb1a17a';c.lineWidth=1;c.strokeRect(-7,-33,14,33);c.fillStyle='#11262e';c.fillRect(14,-38,5,12);c.fillStyle=active?'#bcbd88':'#5d716b';c.fillRect(-4,-17,3,4);
   for(let n=0;n<17;n++){const age=phase-n*.11;if(age<0||age>2.15)continue;const u=age/2.15,px=19+age*48+Math.sin(n*2.7+age*3)*age*10,py=-32-age*42+Math.cos(n+age*2)*age*8,r=8+age*27;const fog=c.createRadialGradient(px,py,0,px,py,r);fog.addColorStop(0,'rgba(180,204,192,'+((1-u)*.24)+')');fog.addColorStop(.5,'rgba(155,183,176,'+((1-u)*.1)+')');fog.addColorStop(1,'#aac5bb00');c.fillStyle=fog;c.fillRect(px-r,py-r,r*2,r*2);}c.restore();}}
 Tukloo.factoryAtmosphere={draw,zones,drawVents,ventPhase,vents};
})();
