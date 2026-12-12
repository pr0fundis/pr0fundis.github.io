(() => {
  const cover=document.querySelector('#home');
  const canvas=cover.querySelector('.cover-eye');
  const button=cover.querySelector('.eye-blink');
  const context=canvas.getContext('2d');
  if(!context)return;

  const width=canvas.width, height=canvas.height;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const dialog=document.querySelector('#project');
  const centerX=width*.503, centerY=height*.49;
  const tilt=.091, cosine=Math.cos(tilt), sine=Math.sin(tilt);
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n);};
  let seed=8899;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function layer(w=width,h=height){
    const surface=document.createElement('canvas');
    surface.width=w;surface.height=h;
    return surface.getContext('2d');
  }
  function radial(ctx,x,y,size,stops){
    const fill=ctx.createRadialGradient(x,y,0,x,y,size);
    for(const [position,color] of stops)fill.addColorStop(position,color);
    return fill;
  }

  // Couched gold thread, radiating away from the lids. Cache the fixed embroidery.
  const cloth=layer();
  const tau=Math.PI*2;
  function stitch(ctx,x,y,u,v,color,weight=1){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
    ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();
  }
  function knot(ctx,x,y,r,color){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill();
  }
  function fleuron(x,y,r){
    cloth.save();cloth.translate(x,y);
    for(let i=0;i<8;i++){
      cloth.rotate(Math.PI/4);
      const length=i%2?r:r*.48;
      cloth.beginPath();cloth.moveTo(-r*.12,0);cloth.lineTo(0,length);
      cloth.lineTo(r*.12,0);cloth.fillStyle=i%2?'#f3c58b':'#ce7e54';cloth.fill();
    }
    knot(cloth,0,0,r*.15,'#fff0c5');
    cloth.restore();
  }
  cloth.lineCap='round';
  cloth.save();
  cloth.translate(centerX,centerY);cloth.rotate(tilt);
  for(const side of [-1,1]){
    for(let i=-53;i<=53;i++){
      const a=i*Math.PI/110, u=Math.sin(a), v=Math.cos(a);
      const x=u*347, y=side*(v**1.55)*143;
      const length=(i%5===0?80:i%2?32:56)*(.63+random()*.43);
      const dx=u*length*.72, dy=side*v*length;
      const gold=i%5===0;
      stitch(cloth,x,y,x+dx,y+dy,gold?'#ce8a5e':i%2?'#793935':'#aa5b43',gold?1.6:1);
      stitch(cloth,x+dx*.38,y+dy*.38,x+dx*.73,y+dy*.73,gold?'#ffe2a4':'#c87b5877',1.05);
      if(gold)knot(cloth,x+dx*1.09,y+dy*1.09,2.25,'#edba7f');
      for(let j=0;j<18;j++){
        const t=random()*1.7-.25;
        const px=x+t*dx+(random()-.5)*17, py=y+t*dy+(random()-.5)*18;
        cloth.fillStyle=random()<.8?'#b263444a':'#ffc48566';
        cloth.fillRect(px,py,random()*3+.6,1.1);
      }
    }
    cloth.beginPath();cloth.moveTo(-365,0);
    cloth.bezierCurveTo(-196,side*224,135,side*202,358,6);
    cloth.strokeStyle='#b47a56';cloth.lineWidth=1.3;cloth.setLineDash([1,6]);cloth.stroke();cloth.setLineDash([]);
  }
  cloth.restore();
  for(const [x,y,r] of [[171,92,13],[604,61,9],[732,128,15],[109,345,9],[240,431,16],[671,438,11],[547,488,6]])fleuron(x,y,r);
  // Two hairline stems carry paired satin-stitch leaves along the bias.
  function sprig(x,y,angle,length){
    cloth.save();cloth.translate(x,y);cloth.rotate(angle);
    cloth.beginPath();cloth.moveTo(0,0);cloth.quadraticCurveTo(length*.52,-29,length,0);
    cloth.strokeStyle='#d49c67';cloth.lineWidth=1.6;cloth.stroke();
    for(let i=0;i<11;i++){
      const t=i/12, dir=i%2?1:-1;
      cloth.save();cloth.translate(length*t,-58*t*(1-t));cloth.rotate(dir*(.79-t*.32)+(.45*t-.21));
      const len=(.75+random()*.39)*(49-21*t);
      for(let j=0;j<31;j++){
        const p=j/31, size=Math.sin(Math.PI*p)**.85*len*.19;
        const vein=len*.11*Math.sin(p*3.8);
        for(const s of [-1,1]){
          const light=33+random()*15+10*Math.sin(p*6)+s*9;
          stitch(cloth,len*p,vein,len*p+size*.88,vein+s*size,'hsl('+(34+p*8)+' 40% '+light+'%)',1.45);
        }
      }
      cloth.restore();
    }
    knot(cloth,length,0,4,'#e75a41');
    cloth.restore();
  }
  sprig(61,226,-.97,138);
  sprig(784,305,2.21,133);

  // Multiple lobes of satin stitches, a dark frilled throat and individual pollen knots.
  const irisRadius=174, iris=layer(irisRadius*2,irisRadius*2);
  iris.translate(irisRadius,irisRadius);
  knot(iris,0,0,irisRadius,'#240c12');
  iris.lineCap='round';
  for(let i=0;i<1500;i++){
    const a=tau*i/1500, x=Math.cos(a), y=Math.sin(a);
    const fold=Math.sin(8*a+.64*Math.cos(3*a));
    const outer=156+7*fold+3*Math.sin(31*a)+random()*6;
    const inner=78+5*Math.cos(14*a)+random()*12;
    const curl=.083*Math.sin(4*a)+.03*random();
    const shine=9*fold+4*Math.sin(a*27)+random()*11+4*Math.cos(75*a);
    const dye=iris.createLinearGradient(inner*x,inner*y,outer*x,outer*y);
    for(const [t,h,l] of [[0,344,11],[.22,353,25],[.49,4,44],[.64,8,49],[.87,1,34],[1,13,57]])
      dye.addColorStop(t,'hsl('+h+' 78% '+(l+shine)+'%)');
    iris.beginPath();iris.moveTo(inner*x,inner*y);
    iris.quadraticCurveTo(124*Math.cos(a+curl),124*Math.sin(a+curl),outer*x,outer*y);
    iris.strokeStyle=dye;iris.lineWidth=1.6;iris.stroke();
    if(i%5===0){iris.strokeStyle='#ffe7b567';iris.lineWidth=.69;iris.stroke()}
  }
  for(let i=0;i<134;i++){
    const a=i*2.39996,x=Math.cos(a),y=Math.sin(a),r=76+random()*26;
    stitch(iris,52*x,52*y,r*x,r*y,i%3?'#ba6237':'#f3af4e',1.1);
    knot(iris,r*x,r*y,1.3+random()*2.2,i%4?'#efac4a':'#ffe9ae');
    knot(iris,r*x-.55,r*y-.85,1,'#ffecbf');
  }

  // Build one small type tile and repeat it instead of rasterizing 23,000 glyphs.
  const screen=layer(120,120);
  screen.fillStyle='#160a0e';
  screen.fillRect(0,0,120,120);
  screen.globalCompositeOperation='destination-out';
  screen.font='7px monospace';screen.textBaseline='top';
  const glyphs='.:;+xY#I-=*';
  for(let y=0;y<120;y+=6)for(let x=0;x<120;x+=5)
    screen.fillText(glyphs[Math.floor(random()*glyphs.length)],x,y);
  const weave=context.createPattern(screen.canvas,'repeat');
  const scene=layer(), tear=layer();
  let gazeX=0,gazeY=0,pupil=1,aimX=0,aimY=0,aimPupil=1;
  let lastTime=0,frame=0,pendingPoint=null,introTimer=0,blinkAt=-Infinity,tearAt=-Infinity;

  function lid(top,bottom){
    scene.beginPath();scene.moveTo(-340,1);
    scene.bezierCurveTo(-241,-top*.91,-110,-top*1.27,12,-top);
    scene.bezierCurveTo(171,-top*.85,270,-top*.32,337,12);
    scene.bezierCurveTo(239,bottom*.39,150,bottom*1.24,6,bottom);
    scene.bezierCurveTo(-156,bottom*.89,-271,bottom*.58,-340,1);
    scene.closePath();
  }

  function draw(open,glitch){
    scene.clearRect(0,0,width,height);
    scene.drawImage(cloth.canvas,0,0);
    scene.save();scene.translate(centerX,centerY);scene.rotate(tilt);
    const top=126*open-4*(1-open), bottom=113*open+6*(1-open);
    lid(top,bottom);
    scene.strokeStyle='#201013';scene.lineWidth=19;scene.stroke();
    scene.save();scene.clip();
    const whites=scene.createLinearGradient(0,-126,0,126);
    for(const [at,color] of [[0,'#704139'],[.23,'#e4b48a'],[.49,'#ffedcf'],[.77,'#f3d1a5'],[1,'#8a5056']])whites.addColorStop(at,color);
    scene.fillStyle=whites;scene.fillRect(-345,-130,690,260);
    scene.fillStyle=radial(scene,12,0,335,[[0,'#f4c9ad00'],[.58,'#f4c9ad00'],[.84,'#54232c60'],[1,'#291115c9']]);
    scene.fillRect(-345,-130,690,260);
    if(glitch>0){
      scene.globalAlpha=glitch*.68;
      scene.beginPath();scene.arc(gazeX+8,-4+gazeY,irisRadius+3,0,Math.PI*2);
      scene.strokeStyle='#63a49c';scene.lineWidth=6;scene.stroke();
      scene.beginPath();scene.arc(gazeX-7,-4+gazeY,irisRadius+1,0,Math.PI*2);
      scene.strokeStyle='#e86058';scene.stroke();scene.globalAlpha=1;
    }
    scene.drawImage(iris.canvas,gazeX-irisRadius,gazeY-irisRadius-4);
    const radius=64*pupil;
    scene.save();scene.translate(gazeX,gazeY-4);
    scene.beginPath();scene.arc(0,0,radius,0,Math.PI*2);
    scene.fillStyle=radial(scene,0,0,radius,[[0,'#09070a'],[.87,'#0c080b'],[1,'#241218']]);
    scene.fill();
    const glintX=-radius*.34-gazeX*.052, glintY=-radius*.39-gazeY*.043;
    knot(scene,glintX,glintY,7.4,'#fdf0cf');
    knot(scene,glintX+12,glintY-6,3,'#ffe1b8');
    knot(scene,-glintX*.93,-glintY,2,'#e38c58');
    scene.restore();
    const shadow=scene.createLinearGradient(0,-top,0,Math.max(-top+1,7));
    shadow.addColorStop(0,'#180b0ed9');shadow.addColorStop(.37,'#240a1b2e');shadow.addColorStop(1,'#240a1b00');
    scene.fillStyle=shadow;scene.fillRect(-345,-133,690,255);
    scene.restore();

    lid(top,bottom);
    scene.strokeStyle='#3a1317';scene.lineWidth=9;scene.stroke();
    scene.strokeStyle='#da7645';scene.lineWidth=3;scene.stroke();
    scene.strokeStyle='#ffe2a8';scene.lineWidth=1.4;scene.setLineDash([2.7,4.65]);scene.stroke();scene.setLineDash([]);
    scene.restore();

    // Bounded analog slip. The field keeps its brightness and only a few rows move.
    if(glitch>0){
      tear.clearRect(0,0,width,height);
      tear.drawImage(scene.canvas,0,0);
      const strips=[[136,4,-10],[209,8,18],[280,5,-25],[338,4,23],[417,6,-13]];
      scene.globalAlpha=glitch*.83;
      for(const [y,h,offset] of strips)
        scene.drawImage(tear.canvas,0,y,width,h,offset*glitch,y,width,h);
      scene.globalAlpha=glitch*.42;
      for(const [x,y,w] of [[54,92,5],[68,88,7],[193,102,3],[655,414,6],[702,428,4],[770,415,8]])
        scene.drawImage(tear.canvas,x,y,w,2,x,y,w,22*glitch);
      scene.globalAlpha=1;
    }
    context.clearRect(0,0,width,height);
    context.drawImage(scene.canvas,0,0);
    context.globalCompositeOperation='source-atop';
    context.globalAlpha=.23;
    context.fillStyle=weave;context.fillRect(0,0,width,height);
    context.globalAlpha=1;
    context.globalCompositeOperation='source-over';
  }

  function available(){
    return !motion.matches&&!document.hidden&&!dialog.open
      && !('returning' in document.documentElement.dataset)
      && scrollY<cover.offsetHeight*.78;
  }
  function updateAim(now){
    const bounds=canvas.getBoundingClientRect();
    const x=(pendingPoint.x-bounds.left)*width/bounds.width-centerX;
    const y=(pendingPoint.y-bounds.top)*height/bounds.height-centerY;
    pendingPoint=null;
    const nextX=125*Math.tanh(x/330)*cosine+88*Math.tanh(y/154)*sine;
    // Clamp in screen space before rotating, keeping distant horizontal looks level.
    const nextY=88*Math.tanh(y/154)-nextX*sine;
    if(Math.hypot(nextX-aimX,nextY-aimY)>120&&now-tearAt>1050)tearAt=now;
    aimX=nextX;aimY=nextY;
    aimPupil=.67+.55*smooth(Math.hypot(x/365,y/205));
  }
  function tick(now){
    frame=0;
    if(pendingPoint)updateAim(now);
    const dt=lastTime?Math.min(48,now-lastTime):16;
    lastTime=now;
    const follow=1-Math.exp(-dt/68);
    gazeX+=(aimX-gazeX)*follow;gazeY+=(aimY-gazeY)*follow;
    pupil+=(aimPupil-pupil)*(1-Math.exp(-dt/91));
    const blink=now-blinkAt;
    const open=blink<96?1-smooth(blink/96):blink<137?0:smooth((blink-137)/174);
    const elapsed=now-tearAt;
    const glitch=elapsed<210?Math.sin(Math.PI*elapsed/210)*.84:0;
    draw(open,glitch);
    if(blink<311||elapsed<210||Math.hypot(aimX-gazeX,aimY-gazeY)>.1||Math.abs(aimPupil-pupil)>.001)wake();
    else lastTime=0;
  }
  function wake(){if(!frame)frame=requestAnimationFrame(tick);}
  function blink(glitch=false){
    if(!available())return;
    const now=performance.now();
    if(now-blinkAt<390){wake();return;}
    blinkAt=now;
    if(glitch&&now-tearAt>1050)tearAt=now;
    wake();
  }
  function reset(){
    clearTimeout(introTimer);
    if(!available()){
      if(frame||gazeX||gazeY||pupil!==1){
        cancelAnimationFrame(frame);frame=0;lastTime=0;
        gazeX=0;gazeY=0;pupil=1;draw(1,0);
      }
      pendingPoint=null;aimX=0;aimY=0;aimPupil=1;blinkAt=-Infinity;tearAt=-Infinity;
    }
    button.hidden=motion.matches;
  }
  cover.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||!available())return;
    pendingPoint={x:event.clientX,y:event.clientY};
    wake();
  },{passive:true});
  cover.addEventListener('pointerleave',event=>{
    if(event.pointerType==='touch'||!available())return;
    pendingPoint=null;aimX=0;aimY=0;aimPupil=1;wake();
  });
  canvas.addEventListener('pointerdown',event=>{
    if(!available()||!event.isPrimary||event.button!==0)return;
    pendingPoint={x:event.clientX,y:event.clientY};
    blink(event.pointerType!=='touch');
  },{passive:true});
  button.addEventListener('click',()=>blink(true));
  cover.addEventListener('cover-return-start',reset);
  cover.addEventListener('cover-return-end',event=>{
    if(event.detail.arrived)introTimer=setTimeout(blink,120);
  });
  window.addEventListener('scroll',()=>{if(!available())reset();},{passive:true});
  document.addEventListener('visibilitychange',reset);
  motion.addEventListener('change',reset);
  new MutationObserver(reset).observe(dialog,{attributes:true,attributeFilter:['open']});
  draw(1,0);
  reset();
  introTimer=setTimeout(blink,1260);
})();
