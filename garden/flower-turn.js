// One reversible timeline drives the specimen, the fabric and the scene reveal.
function flowerTurn(dialog, trigger, closing, initial = closing ? 1 : 0, outgoing = null, shownFlower = null) {
  const source = outgoing?.querySelector('.project-flower') || trigger?.querySelector('img');
  const hero = dialog.querySelector('.project-flower');
  if (!source || !('showPopover' in HTMLElement.prototype)) return null;
  const motif = outgoing ? dialog.dataset.flower : trigger.hash.slice(1);
  const layer = document.createElement('div');
  layer.className = 'flower-journey';
  layer.setAttribute('popover','manual');
  layer.setAttribute('aria-hidden','true');
  const cloth = document.createElement('canvas');
  const bloom = new Image(), reveal = new Image();
  bloom.src = source.currentSrc || source.src;
  reveal.src = hero.src;
  layer.append(cloth,bloom,reveal);
  document.body.append(layer); layer.showPopover();
  const w = layer.clientWidth, h = layer.clientHeight;
  const dpr = Math.min(1.5,devicePixelRatio);
  cloth.width = Math.round(w*dpr); cloth.height = Math.round(h*dpr);
  const ctx = cloth.getContext('2d');
  ctx.scale(cloth.width/w,cloth.height/h);
  const clamp = n=>Math.max(0,Math.min(1,n));
  const smooth = n=>{n=clamp(n);return n*n*(3-2*n);};
  const mix = (a,b,t)=>a+(b-a)*t;
  function bounds(image) {
    const r=image.getBoundingClientRect();
    const aspect=(image.naturalWidth/image.naturalHeight)||({iris:.517,poppy:.542,magnolia:.565}[dialog.dataset.flower]);
    const width=Math.min(r.width,r.height*aspect);
    return {x:r.left+r.width/2,y:r.top+r.height/2,w:width,h:width/aspect};
  }
  const from=bounds(source), to=bounds(shownFlower || hero);
  const offscreen=to.y+to.h/2<0;
  if(offscreen)to.y=-Math.min(70,to.h*.16);
  const same=bloom.src===reveal.src;
  // Fix both faces to a common backing size. Only their transforms move per frame.
  const baseWidth=Math.max(1,from.w,to.w),baseHeight=Math.max(1,from.h,to.h);
  for(const image of [bloom,reveal]){
    image.style.width=baseWidth+'px';image.style.height=baseHeight+'px';
  }
  // Keep both curtain halves and their tie cords on the same clock.
  const leafAnimations=outgoing?[...outgoing.querySelectorAll('.folio-leaf')].flatMap(el=>el.getAnimations()):[];
  for(const a of leafAnimations)a.pause();
  if(outgoing)for(const image of outgoing.querySelectorAll('.project-flower'))image.style.visibility='hidden';
  const velvet=ctx.createLinearGradient(0,0,112,0);
  ['#30101e','#671c32','#8d3249','#461628','#29101c','#53192c','#30101e'].forEach((color,i)=>velvet.addColorStop(i/6,color));
  function curtain(edge,right,amount){
    ctx.save();
    if(right){ctx.translate(w,0);ctx.scale(-1,1);}
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(edge,0);
    ctx.bezierCurveTo(edge+16*amount,h*.28,edge-33*amount,h*.7,edge+13*amount,h);
    ctx.lineTo(0,h);ctx.closePath();ctx.clip();
    ctx.translate(edge,0);
    for(let x=0;x>=-w-112;x-=112){ctx.save();ctx.translate(x-112,0);ctx.fillStyle=velvet;ctx.fillRect(0,0,113,h);ctx.restore();}
    ctx.restore();
  }
  function thread(ax,ay,bx,by,sag,color,width){
    ctx.beginPath();ctx.moveTo(ax,ay);
    ctx.bezierCurveTo(mix(ax,bx,.3),ay+sag,mix(ax,bx,.74),by+sag,bx,by);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  const diameter=2*Math.hypot(w,h);
  function paint(t){
    const f=smooth(t), pulse=Math.sin(Math.PI*t);
    const x=mix(from.x,to.x,f), y=mix(from.y,to.y,f)-pulse*Math.min(44,h*.05);
    const fw=mix(from.w,to.w,f),fh=mix(from.h,to.h,f);
    const sx=x-fw*.09,sy=y+fh*.32;
    const split=smooth((t-.17)/.79);
    const opacity=smooth(t/.15)*smooth((1-t)/.15);
    ctx.clearRect(0,0,w,h);ctx.save();ctx.globalAlpha=opacity;
    let clip;
    if(motif==='poppy'){
      const radius=diameter*smooth(t/.68);
      clip='circle('+radius+'px at '+from.x+'px '+from.y+'px)';
      ctx.beginPath();ctx.arc(from.x,from.y,radius,0,Math.PI*2);ctx.clip();
      const seam=mix(from.x,w*.5,.35);
      const left=mix(seam,-35,split),right=mix(seam,w+35,split);
      if(!outgoing){curtain(left,false,split);curtain(w-right,true,split);}
      const tieY=mix(from.y,h*.41,f);
      thread(sx,sy,left,tieY,(1-split)*58+6,'#ed556d',2.4);
      thread(sx,sy,right,tieY+11,(1-split)*84+9,'#c13651',2.8);
      thread(sx,sy-1,left,tieY-1,(1-split)*58+6,'#ffc0aa',.7);
    }else if(motif==='iris'){
      // Two sides of a parry line part along the angle of an iris leaf.
      const gap=diameter*smooth(t), tilt=.42, tipX=x-fw*.19,tipY=y-fh*.15;
      const top=tipX+tipY*tilt, bottom=top-h*tilt;
      clip='polygon('+[ [top-gap,0],[top+gap,0],[bottom+gap,h],[bottom-gap,h] ].map(p=>p[0]+'px '+p[1]+'px').join(',')+')';
      ctx.strokeStyle='#c1a9df';ctx.lineWidth=1.5;
      for(const sign of [-1,1]){
        ctx.beginPath();ctx.moveTo(top+sign*gap,0);ctx.lineTo(bottom+sign*gap,h);ctx.stroke();
      }
      ctx.beginPath();ctx.moveTo(tipX,tipY);ctx.lineTo(tipX+112*pulse,tipY-245*pulse);
      ctx.lineTo(tipX+102*pulse,tipY-185*pulse);ctx.closePath();
      ctx.fillStyle='#f0dba6';ctx.fill();
    }else{
      // Unfold a sealed sheet around the white magnolia.
      const rx=diameter*f,ry=rx*.77;
      clip='polygon('+x+'px '+(y-ry)+'px,'+(x+rx)+'px '+y+'px,'+x+'px '+(y+ry)+'px,'+(x-rx)+'px '+y+'px)';
      const fold=smooth((t-.12)/.77),base=y+ry*.22;
      const paper=ctx.createLinearGradient(0,base-ry*.85,0,base+ry*.55+1);
      paper.addColorStop(0,'#bba786');paper.addColorStop(.56,'#f0e7cd');paper.addColorStop(1,'#b5a27c');
      ctx.beginPath();ctx.moveTo(x-rx*.73,base);ctx.lineTo(x,base+ry*mix(.63,-.94,fold));ctx.lineTo(x+rx*.73,base);ctx.closePath();
      ctx.fillStyle=paper;ctx.fill();ctx.strokeStyle='#ae9261';ctx.stroke();
      const sealY=base+ry*mix(.63,-.94,fold);
      ctx.save();ctx.beginPath();ctx.moveTo(x-rx*.73,base);ctx.lineTo(x,sealY);ctx.lineTo(x+rx*.73,base);ctx.closePath();ctx.clip();
      // A second hairline follows the edge of the folded paper.
      ctx.beginPath();ctx.moveTo(x-rx*.73+8,base);ctx.lineTo(x,sealY+(sealY<base?8:-8));ctx.lineTo(x+rx*.73-8,base);
      ctx.strokeStyle='#9d845783';ctx.lineWidth=1;ctx.stroke();ctx.restore();
      thread(sx,sy,x,sealY,pulse*20,'#dfc783',1.8);
      ctx.beginPath();ctx.arc(x,sealY,5*pulse,0,Math.PI*2);ctx.fillStyle='#bba06a';ctx.fill();
      ctx.strokeStyle='#f0dba6';ctx.stroke();
    }
    ctx.restore();
    if(outgoing){
      for(const a of leafAnimations)a.currentTime=split*a.effect.getTiming().duration;
    }else dialog.style.clipPath=clip;
    // Turn the specimen edge-on at the swap, so the two flowers never ghost together.
    const flip=same?0:smooth((t-.21)/.58);
    const front=flip<.5;
    const visible=offscreen?smooth((1-t)/.22):1;
    const angle=(front?flip:flip-1)*180;
    bloom.style.opacity=front?visible:0;
    reveal.style.opacity=front?0:visible;
    const shown=front?bloom:reveal;
    shown.style.transform='translate('+(x-baseWidth/2)+'px,'+(y-baseHeight/2)+'px) '
      +'rotate('+(-3*pulse)+'deg) scale('+(fw/baseWidth)+','+(fh/baseHeight)+') '
      +'perspective('+(baseWidth*4)+'px) rotateY('+angle+'deg)';
  }
  let progress=initial,frame=0,done=false,resolve;
  const finished=new Promise(r=>resolve=r);
  const pref=matchMedia('(prefers-reduced-motion: reduce)');
  function cleanup(){
    if(done)return;done=true;cancelAnimationFrame(frame);layer.remove();outgoing?.remove();
    source.style.visibility='';hero.style.visibility='';dialog.style.clipPath='';
    window.removeEventListener('resize',cleanup);pref.removeEventListener('change',cleanup);resolve();
  }
  source.style.visibility='hidden';hero.style.visibility='hidden';paint(progress);
  const start=performance.now();
  function tick(now){
    progress=clamp(initial+(closing?-1:1)*(now-start)/880);paint(progress);
    if(closing?progress===0:progress===1)cleanup();else frame=requestAnimationFrame(tick);
  }
  window.addEventListener('resize',cleanup);pref.addEventListener('change',cleanup);
  frame=requestAnimationFrame(tick);
  return {finished,cancel:cleanup,get progress(){return progress;}};
}
