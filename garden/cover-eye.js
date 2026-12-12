(() => {
  const cover=document.querySelector('#home');
  const canvas=cover.querySelector('.cover-eye');
  const button=cover.querySelector('.eye-blink');
  const context=canvas.getContext('2d');
  if(!context)return;

  const width=840, height=560;
  const density=canvas.clientWidth*devicePixelRatio>880?1.75:1.25;
  canvas.width=width*density;canvas.height=height*density;
  context.scale(density,density);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const dialog=document.querySelector('#project');
  const centerX=width*.5, centerY=height*.5;
  const size=.89, tilt=.068, cosine=Math.cos(tilt), sine=Math.sin(tilt);
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n);};
  let seed=8899;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function layer(w=width,h=height,dpr=density){
    const surface=document.createElement('canvas');
    surface.width=w*dpr;surface.height=h*dpr;
    const ctx=surface.getContext('2d');
    ctx.scale(dpr,dpr);
    return ctx;
  }
  function radial(ctx,x,y,size,stops){
    const fill=ctx.createRadialGradient(x,y,0,x,y,size);
    for(const [position,color] of stops)fill.addColorStop(position,color);
    return fill;
  }

  function knot(ctx,x,y,r,color){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  }
  const irisRadius=174,iris=new Image();
  const satin=layer(700,280);
  // Long ivory fibres catch light at slightly different points along the fold.
  for(let i=0;i<1450;i++){
    const x=random()*700,lean=28*(x/350-1);
    satin.beginPath();satin.moveTo(x,0);
    satin.quadraticCurveTo(x+lean,130,x-lean*.18,280);
    satin.strokeStyle=i%2?'#fff7c8':'#6b3b1b';
    satin.globalAlpha=.04+random()*.14;
    satin.lineWidth=.35+random()*.85;satin.stroke();
  }
  satin.globalAlpha=1;
  // Build one small type tile and repeat it instead of rasterizing 23,000 glyphs.
  const screen=layer(120,120,1);
  screen.fillStyle='#160a0e';
  screen.fillRect(0,0,120,120);
  screen.globalCompositeOperation='destination-out';
  screen.font='7px monospace';screen.textBaseline='top';
  const glyphs='.:;+xY#I-=*';
  for(let y=0;y<120;y+=6)for(let x=0;x<120;x+=5)
    screen.fillText(glyphs[Math.floor(random()*glyphs.length)],x,y);
  const weave=context.createPattern(screen.canvas,'repeat');
  const scene=layer();
  let tear;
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

  // As the opening contracts, the same stitches stay anchored to the outer seam.
  function closedSilk(){
    lid(126,113);
    scene.save();scene.clip();
    const fold=scene.createLinearGradient(0,-121,0,110);
    ['#091a19','#23534a','#0c312c','#091a1a','#184237','#0a1d1b']
      .forEach((color,i)=>fold.addColorStop(i/5,color));
    scene.fillStyle=fold;scene.fillRect(-345,-135,690,270);
    scene.drawImage(satin.canvas,-350,-140,700,280);
    scene.restore();
    scene.strokeStyle='#be9753';scene.lineWidth=2;
    scene.setLineDash([3.1,2.4]);scene.stroke();scene.setLineDash([]);
  }
  function draw(open,glitch){
    scene.clearRect(0,0,width,height);
    scene.save();scene.translate(centerX,centerY);scene.rotate(tilt);scene.scale(size,size);
    if(open<1)closedSilk();
    const top=126*open-4*(1-open), bottom=113*open+6*(1-open);
    lid(top,bottom);
    scene.strokeStyle='#1a1011';scene.lineWidth=19;scene.stroke();
    scene.save();scene.clip();
    const whites=scene.createLinearGradient(0,-126,0,126);
    for(const [at,color] of [[0,'#704139'],[.23,'#e4b48a'],[.49,'#ffedcf'],[.77,'#f3d1a5'],[1,'#8a5056']])whites.addColorStop(at,color);
    scene.fillStyle=whites;scene.fillRect(-345,-130,690,260);
    scene.fillStyle=radial(scene,12,0,335,[[0,'#f4c9ad00'],[.58,'#f4c9ad00'],[.84,'#54232c60'],[1,'#291115c9']]);
    scene.fillRect(-345,-130,690,260);
    scene.drawImage(satin.canvas,-350,-140,700,280);
    if(glitch>0){
      scene.globalAlpha=glitch*.68;
      scene.beginPath();scene.arc(gazeX+8,-4+gazeY,irisRadius+3,0,Math.PI*2);
      scene.strokeStyle='#63a49c';scene.lineWidth=6;scene.stroke();
      scene.beginPath();scene.arc(gazeX-7,-4+gazeY,irisRadius+1,0,Math.PI*2);
      scene.strokeStyle='#e86058';scene.stroke();scene.globalAlpha=1;
    }
    if(iris.naturalWidth){
      scene.drawImage(iris,gazeX-irisRadius,gazeY-irisRadius-4,irisRadius*2,irisRadius*2);
    }else{
      knot(scene,gazeX,gazeY-4,irisRadius,radial(scene,gazeX,gazeY-4,irisRadius,
        [[0,'#161016'],[.49,'#591924'],[.83,'#db4121'],[1,'#3e1b1b']]));
    }
    // Light travels across the relief in the opposite direction to the gaze.
    const sheen=scene.createLinearGradient(-195-gazeX*.6,-135,170-gazeX*.6,126);
    sheen.addColorStop(0,'#fff6d200');sheen.addColorStop(.34,'#ffecb028');
    sheen.addColorStop(.49,'#ffe49c00');sheen.addColorStop(1,'#471b1c1f');
    scene.fillStyle=sheen;scene.fillRect(-344,-135,688,270);
    const radius=69*pupil;
    scene.save();scene.translate(gazeX,gazeY-4);
    scene.beginPath();scene.arc(0,0,radius,0,Math.PI*2);
    scene.fillStyle=radial(scene,0,0,radius,[[0,'#09070a'],[.87,'#0c080b'],[1,'#241218']]);
    scene.fill();
    const glintX=-radius*.34-gazeX*.052, glintY=-radius*.39-gazeY*.043;
    knot(scene,glintX,glintY,27,radial(scene,glintX,glintY,27,[[0,'#ffe7bfa6'],[1,'#fa996900']]));
    knot(scene,glintX,glintY,7.4,'#fff8e4');
    knot(scene,glintX+12,glintY-6,3,'#ffe1b8');
    knot(scene,-glintX*.93,-glintY,2,'#e38c58');
    scene.restore();
    const shadow=scene.createLinearGradient(0,-top,0,Math.max(-top+1,7));
    shadow.addColorStop(0,'#180b0ed9');shadow.addColorStop(.37,'#240a1b2e');shadow.addColorStop(1,'#240a1b00');
    scene.fillStyle=shadow;scene.fillRect(-345,-133,690,255);
    scene.restore();

    lid(top,bottom);
    const wire=scene.createLinearGradient(-330+gazeX*.56,-60,327+gazeX*.56,71);
    ['#ae692e','#ffe395','#9e5a28','#f8bc5c','#fff3c5','#8e4a20','#ffe8a9','#a96929']
      .forEach((color,i)=>wire.addColorStop(i/7,color));
    scene.strokeStyle='#412005';scene.lineWidth=12;scene.stroke();
    scene.strokeStyle=wire;scene.lineWidth=8;scene.stroke();
    scene.strokeStyle='#632e0f';scene.lineWidth=4.6;scene.stroke();
    scene.strokeStyle=wire;scene.lineWidth=3.1;scene.setLineDash([3.7,1.1]);scene.stroke();scene.setLineDash([]);
    for(const [x,y] of [[-342,1],[340,12]]){
      knot(scene,x,y,9,'#623317');
      knot(scene,x,y,7,radial(scene,x-3,y-3,10,[[0,'#fff4cb'],[.47,'#efba5f'],[1,'#904221']]));
    }
    scene.restore();

    // Bounded analog slip. The field keeps its brightness and only a few rows move.
    if(glitch>0){
      tear??=layer();
      tear.clearRect(0,0,width,height);
      tear.drawImage(scene.canvas,0,0,width,height);
      const strips=[[136,4,-10],[209,8,18],[280,5,-25],[338,4,23],[417,6,-13]];
      scene.globalAlpha=glitch*.83;
      for(const [y,h,offset] of strips)
        scene.drawImage(tear.canvas,0,y*density,canvas.width,h*density,offset*glitch,y,width,h);
      scene.globalAlpha=glitch*.42;
      for(const [x,y,w] of [[54,92,5],[68,88,7],[193,102,3],[655,414,6],[702,428,4],[770,415,8]])
        scene.drawImage(tear.canvas,x*density,y*density,w*density,2*density,x,y,w,22*glitch);
      scene.globalAlpha=1;
    }
    context.clearRect(0,0,width,height);
    context.drawImage(scene.canvas,0,0,width,height);
    context.globalCompositeOperation='source-atop';
    context.globalAlpha=.14;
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
  iris.onload=()=>{if(!frame)draw(1,0);};
  iris.src='garden/corolla.webp';
  draw(1,0);
  reset();
  introTimer=setTimeout(blink,1260);
})();
