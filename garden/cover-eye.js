(() => {
  const cover=document.querySelector('#home');
  const canvas=cover.querySelector('.cover-eye');
  const button=cover.querySelector('.eye-blink');
  const context=canvas.getContext('2d');
  if(!context)return;

  const width=canvas.width, height=canvas.height;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const dialog=document.querySelector('#project');
  const centerX=width*.52, centerY=height*.49;
  const tilt=.145, cosine=Math.cos(tilt), sine=Math.sin(tilt);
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

  const cloth=layer();
  cloth.fillStyle='#150f11';
  cloth.fillRect(0,0,width,height);
  cloth.fillStyle=radial(cloth,centerX,centerY,464,[[0,'#5b3334'],[.68,'#271818'],[1,'#100c0e']]);
  cloth.fillRect(0,0,width,height);
  const threads=['#150d10','#211214','#3c2121','#57322d','#885749','#c1937a','#f3caa6'];
  for(let y=3;y<height;y+=3.8){
    for(let x=3;x<width;x+=3.75){
      const u=(x-centerX)/370, v=(y-centerY)/190, arc=Math.sqrt(Math.max(0,1-u*u));
      const rim=Math.max(Math.exp(-55*(v+arc*.88-u*.26)**2),Math.exp(-36*(v-arc*.79-u*.25)**2));
      const folds=.16+.13*Math.sin(.078*x+.031*y)+.12*Math.sin(.096*y-.032*x);
      const light=(rim*.77+folds)*Math.max(0,1-u*u*.69)*Math.max(0,1-v*v*.21);
      const color=clamp(Math.floor(light*5+random()*3.1),0,6);
      if(color<2&&random()<.4)continue;
      cloth.fillStyle=threads[color];
      cloth.globalAlpha=.3+random()*.57;
      cloth.fillRect(x+random()*.85,y,1+random()*2.8,random()<.15?2.3:1.1);
    }
  }
  cloth.globalAlpha=1;

  const irisRadius=180, iris=layer(irisRadius*2,irisRadius*2);
  const reds=['#d37b62','#e9a388','#ae5148','#f1b09a','#672731','#99413c','#c46757'];
  iris.translate(irisRadius,irisRadius);
  iris.beginPath();iris.arc(0,0,irisRadius,0,Math.PI*2);iris.clip();
  iris.fillStyle=radial(iris,0,0,irisRadius,[[0,'#240e15'],[.37,'#802630'],[.58,'#c66962'],[.81,'#dea08c'],[.93,'#773832'],[1,'#170f10']]);
  iris.fillRect(-irisRadius,-irisRadius,irisRadius*2,irisRadius*2);
  iris.lineCap='round';
  for(let i=0;i<1250;i++){
    const angle=random()*Math.PI*2;
    const ridges=.5+.29*Math.cos(angle*20)+.21*Math.sin(angle*33+.8);
    const start=58+random()*112;
    const end=Math.min(177,start+4+random()*27+ridges*12);
    const bend=(random()-.5)*.067;
    iris.beginPath();
    iris.moveTo(start*Math.cos(angle),start*Math.sin(angle));
    iris.lineTo(end*Math.cos(angle+bend),end*Math.sin(angle+bend));
    iris.strokeStyle=reds[Math.floor(random()*reds.length)];
    iris.globalAlpha=.19+random()*.66;
    iris.lineWidth=.7+random()*2.3;
    iris.stroke();
  }
  // Longer scarlet stitches radiate from the center, with uneven tips like satin thread.
  for(let i=0;i<21;i++){
    const angle=(i+random()*.34)*Math.PI*2/21;
    const tip=115+random()*52;
    for(let j=0;j<10;j++){
      const a=angle+(j-4.5)*.014;
      const root=60+random()*15;
      const end=tip-1.2*(j-4.5)**2+random()*13;
      const bend=a+.024*Math.sin(i*2);
      iris.beginPath();
      iris.moveTo(root*Math.cos(a),root*Math.sin(a));
      iris.quadraticCurveTo(106*Math.cos(bend),106*Math.sin(bend),end*Math.cos(a),end*Math.sin(a));
      iris.strokeStyle=j%3===0?'#e68b7c':j%3===1?'#b4313e':'#851e30';
      iris.globalAlpha=.46+random()*.37;
      iris.lineWidth=1+random()*1.6;
      iris.stroke();
    }
  }
  iris.globalAlpha=1;
  iris.beginPath();iris.arc(0,0,176,0,Math.PI*2);
  iris.strokeStyle='#2f171a';iris.lineWidth=6;iris.stroke();
  iris.beginPath();iris.arc(0,0,170,0,Math.PI*2);
  iris.strokeStyle='#f3ae8f75';iris.lineWidth=2;iris.setLineDash([1.3,4.7]);iris.stroke();

  // Cut character-sized holes in the screen so the silk colors show through the weave.
  const screen=layer();
  screen.fillStyle='#12090e';
  screen.fillRect(0,0,width,height);
  screen.globalCompositeOperation='destination-out';
  screen.font='5.5px monospace';
  screen.textBaseline='top';
  const glyphs='.:;+xY#I-=*';
  for(let y=0;y<height;y+=4.6){
    for(let x=0;x<width;x+=4.05){
      const glyph=glyphs[Math.floor(random()*glyphs.length)];
      screen.fillText(glyph,x,y);
    }
  }
  screen.globalCompositeOperation='source-over';
  const scene=layer(), tear=layer();
  let gazeX=0,gazeY=0,pupil=1,aimX=0,aimY=0,aimPupil=1;
  let frame=0,pendingPoint=null,introTimer=0,blinkAt=-Infinity,tearAt=-Infinity;

  function lid(top,bottom){
    scene.beginPath();scene.moveTo(-340,1);
    scene.bezierCurveTo(-241,-top*.91,-110,-top*1.27,12,-top);
    scene.bezierCurveTo(171,-top*.85,270,-top*.32,337,12);
    scene.bezierCurveTo(239,bottom*.39,150,bottom*1.24,6,bottom);
    scene.bezierCurveTo(-156,bottom*.89,-271,bottom*.58,-340,1);
    scene.closePath();
  }

  function draw(open,glitch){
    scene.drawImage(cloth.canvas,0,0);
    scene.save();scene.translate(centerX,centerY);scene.rotate(tilt);
    const top=119*open-4*(1-open), bottom=105*open+6*(1-open);
    lid(top,bottom);
    scene.strokeStyle='#201013';scene.lineWidth=19;scene.stroke();
    scene.save();scene.clip();
    const whites=scene.createLinearGradient(0,-126,0,126);
    for(const [at,color] of [[0,'#5d2c2d'],[.23,'#c79b86'],[.49,'#ffe6c7'],[.77,'#e5bda1'],[1,'#8a5056']])whites.addColorStop(at,color);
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
    const radius=67*pupil;
    scene.save();scene.translate(gazeX,gazeY-4);
    scene.beginPath();scene.arc(0,0,radius,0,Math.PI*2);
    scene.fillStyle=radial(scene,0,0,radius,[[0,'#09070a'],[.87,'#0c080b'],[1,'#241218']]);
    scene.fill();
    scene.fillStyle=radial(scene,-radius*.31,-radius*.36,24,[[0,'#fff0cc'],[.17,'#d9b399b5'],[.38,'#e0b39862'],[1,'#e0b39800']]);
    scene.fillRect(-radius*.31-24,-radius*.36-24,48,48);
    scene.restore();
    const shadow=scene.createLinearGradient(0,-top,0,Math.max(-top+1,7));
    shadow.addColorStop(0,'#180b0ed9');shadow.addColorStop(.37,'#240a1b2e');shadow.addColorStop(1,'#240a1b00');
    scene.fillStyle=shadow;scene.fillRect(-345,-133,690,255);
    scene.restore();

    lid(top,bottom);
    scene.strokeStyle='#371c20';scene.lineWidth=6;scene.stroke();
    scene.strokeStyle='#bd8171';scene.lineWidth=1.4;scene.setLineDash([2.7,4.65]);scene.stroke();scene.setLineDash([]);
    scene.restore();

    // Bounded analog slip. The field keeps its brightness and only a few rows move.
    if(glitch>0){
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
    context.drawImage(scene.canvas,0,0);
    context.globalAlpha=.48;
    context.drawImage(screen.canvas,0,0);
    context.globalAlpha=1;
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
    const nextX=125*Math.tanh((x*cosine+y*sine)/330);
    const nextY=99*Math.tanh((y*cosine-x*sine)/150);
    if(Math.hypot(nextX-aimX,nextY-aimY)>120&&now-tearAt>1050)tearAt=now;
    aimX=nextX;aimY=nextY;
    aimPupil=.67+.55*smooth(Math.hypot(x/365,y/205));
  }
  function tick(now){
    frame=0;
    if(pendingPoint)updateAim(now);
    gazeX+=(aimX-gazeX)*.22;gazeY+=(aimY-gazeY)*.22;pupil+=(aimPupil-pupil)*.17;
    const blink=now-blinkAt;
    const open=blink<96?1-smooth(blink/96):blink<137?0:smooth((blink-137)/174);
    const elapsed=now-tearAt;
    const glitch=elapsed<210?Math.sin(Math.PI*elapsed/210)*.84:0;
    draw(open,glitch);
    if(blink<311||elapsed<210||Math.hypot(aimX-gazeX,aimY-gazeY)>.1||Math.abs(aimPupil-pupil)>.001)wake();
  }
  function wake(){if(!frame)frame=requestAnimationFrame(tick);}
  function blink(glitch=false){
    if(!available())return;
    const now=performance.now();
    if(now-blinkAt<390)return;
    blinkAt=now;
    if(glitch&&now-tearAt>1050)tearAt=now;
    wake();
  }
  function reset(){
    clearTimeout(introTimer);
    if(!available()){
      if(frame||gazeX||gazeY||pupil!==1){
        cancelAnimationFrame(frame);frame=0;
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
