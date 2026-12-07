/* Rook, the groundskeeper: rounded human silhouette and a continuous bowling pose. */
(() => {
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 function pose(g,x){const r=g.w.round,drill=x===8190&&g.w.drill&&!g.w.flags.relay,active=r?.active&&r.bowler===x||drill,next=drill?g.w.drillTimer:r?.next??4.2,period=drill?3.2:4.2;const wind=active?ease((.95-next)/.95):0,follow=active?1-ease((period-next)/.62):0;const arm=active&&next>period-.7?-3.8-ease((period-next)/.7)*(Math.PI*2-3.8):-3.8*wind;return {active,wind,follow,lean:wind*.06-follow*.22,arm,step:wind*3+follow*6};}
 function draw(c,g,x,y){const q=pose(g,x),breath=Math.sin(g.t*1.7)*.4;c.save();c.translate(x,y);c.scale(-1,1);
  c.strokeStyle='#182837';c.lineWidth=5;c.lineCap='round';for(const [hip,foot]of [[-4,-7-q.step],[4,8+q.step*.5]]){c.beginPath();c.moveTo(hip,-19);c.quadraticCurveTo(hip-3,-10,foot,-2);c.stroke();c.fillStyle='#493c37';c.beginPath();c.ellipse(foot+2,-1,5,2,0,0,Math.PI*2);c.fill();}
  c.translate(0,breath);c.rotate(q.lean);const vest=c.createLinearGradient(-9,-40,10,-18);vest.addColorStop(0,'#556954');vest.addColorStop(1,'#293c3c');c.fillStyle=vest;c.beginPath();c.moveTo(-6,-43);c.quadraticCurveTo(-11,-35,-10,-20);c.quadraticCurveTo(0,-16,10,-20);c.lineTo(7,-43);c.closePath();c.fill();c.strokeStyle='#a9b4a44c';c.lineWidth=.7;c.beginPath();c.moveTo(1,-40);c.lineTo(2,-22);c.stroke();for(let n=0;n<3;n++){c.fillStyle='#d0bf91';c.beginPath();c.arc(2,-35+n*5,.8,0,Math.PI*2);c.fill();}
  c.fillStyle='#ba8f70';c.beginPath();c.ellipse(1,-49,7,9,-.08,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(6,-51);c.lineTo(11,-47);c.lineTo(6,-46);c.fill();c.fillStyle='#d9d3bd';c.beginPath();c.ellipse(6,-45,4,1.6,-.2,0,Math.PI*2);c.fill();c.fillStyle='#e9ead9';c.beginPath();c.ellipse(4,-50,1.8,1.5,0,0,Math.PI*2);c.fill();c.fillStyle='#293e43';c.beginPath();c.arc(4.7,-50,.7,0,Math.PI*2);c.fill();
  c.fillStyle='#394e55';c.beginPath();c.moveTo(-7,-53);c.quadraticCurveTo(-8,-62,3,-60);c.quadraticCurveTo(9,-59,8,-54);c.lineTo(14,-53);c.quadraticCurveTo(8,-50,-7,-53);c.fill();c.strokeStyle='#a9b5a04a';c.lineWidth=.8;c.beginPath();c.moveTo(-6,-54);c.lineTo(10,-53);c.stroke();
  // Rolled sleeves, elbow and wrist: no mechanical box arms or glowing robot eyes.
  for(const side of [-1,1]){c.save();c.translate(side*6,-38);c.rotate(side===1?q.arm:-q.arm*.4);c.strokeStyle='#d2c4a2';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(side*6,8);c.stroke();c.strokeStyle='#ad8064';c.lineWidth=3;c.beginPath();c.moveTo(side*6,8);c.quadraticCurveTo(side*10,12,side===1?12:4,side===1?8:15);c.stroke();c.fillStyle='#bd9473';c.beginPath();c.arc(side===1?12:4,side===1?8:15,2,0,Math.PI*2);c.fill();if(side===1&&q.active&&q.wind>.1){c.fillStyle='#b73a43';c.beginPath();c.arc(13,8,3.6,0,Math.PI*2);c.fill();}c.restore();}
  c.fillStyle='#9d5a48';c.fillRect(-6,-42,12,3);c.restore();
 }
 Tukloo.rook={pose,draw};
})();
