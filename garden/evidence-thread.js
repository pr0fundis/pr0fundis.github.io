// The reading position is the clock. Reverse scrolling retraces the same path.
function attachEvidenceThread(dialog, evidence, motion) {
  const intro = dialog.querySelector('.project-intro');
  const hero = intro.querySelector('.project-flower');
  const dock = evidence.querySelector('.evidence-bloom');
  const layer = dialog.querySelector('.evidence-thread');
  const traveler = layer.querySelector('img');
  const canvas = layer.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const clamp = p => Math.max(0, Math.min(1, p));
  const mix = (a,b,p) => a + (b-a)*p;
  const ease = p => clamp(p)**2*(3-2*clamp(p));
  const ink = {
    iris: {edge:'#7760a5', thread:'#d0b8f2', glint:'#ffdd9e', bend:20},
    poppy: {edge:'#702135', thread:'#db4f68', glint:'#ffb0a5', bend:78},
    magnolia: {edge:'#7e7552', thread:'#c3a36b', glint:'#f6e1ac', bend:45}
  };
  let frame = 0;
  let hiddenForTurn = false;

  function fit(image) {
    const box = image.getBoundingClientRect();
    const ratio = image.naturalWidth/image.naturalHeight;
    const width = Math.min(box.width,box.height*ratio);
    return {x:box.left+box.width/2, y:box.top+box.height/2, w:width, h:width/ratio};
  }

  function drawThread(width,height,flower,seal,p,colors,motif) {
    const dpr = Math.min(devicePixelRatio, 1.5);
    const cw = Math.round(width*dpr), ch = Math.round(height*dpr);
    if(canvas.width!==cw || canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    const {x,y}=flower;
    const rootY=y+flower.h*.41;
    const tailX=seal.x;
    const tailY=seal.y+seal.h*.48;
    const bow = Math.min(width*.17,colors.bend) * Math.sin(Math.PI*p) * (width<620?.36:1);
    ctx.globalAlpha=ease(p/.15) * ease((1-p)/.11);
    ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(x,rootY);
    if(motif==='iris') {
      const hingeY=mix(rootY,tailY,.49);
      ctx.lineTo(mix(x,tailX,.28)+13,hingeY-8);
      ctx.lineTo(mix(x,tailX,.74)-9,hingeY+13);
      ctx.lineTo(tailX,tailY);
    } else {
      ctx.bezierCurveTo(x-bow,rootY+bow,x+bow*.48,tailY-bow*.45,tailX,tailY);
    }
    ctx.strokeStyle=colors.edge;ctx.lineWidth=5;ctx.stroke();
    ctx.strokeStyle=colors.thread;ctx.lineWidth=2.15;ctx.stroke();
    ctx.strokeStyle=colors.glint;ctx.lineWidth=.72;ctx.setLineDash([2.2,4.6]);ctx.stroke();ctx.setLineDash([]);
    if(motif==='poppy'){
      ctx.beginPath();ctx.moveTo(x,rootY);
      ctx.bezierCurveTo(x+bow,rootY+12,tailX+bow*.72,tailY-bow*.45,tailX,tailY);
      ctx.strokeStyle='#94384a';ctx.lineWidth=1.2;ctx.stroke();
    }
    if(motif==='magnolia'){
      ctx.save();ctx.translate(tailX,tailY);ctx.rotate(Math.PI/4);
      ctx.strokeStyle=colors.glint;ctx.lineWidth=1.2;ctx.strokeRect(-4,-4,8,8);ctx.restore();
    }
    ctx.globalAlpha=1;
  }

  function render() {
    frame=0;
    if(!dialog.open){setMode();return;}
    const height=dialog.clientHeight, width=dialog.clientWidth;
    const y=dialog.scrollTop;
    const end=Math.min(evidence.offsetTop,dialog.scrollHeight-height);
    const arrived=ease(1-(end-y)/Math.max(1,height*.54));
    evidence.style.setProperty('--unread', motion.matches ? '0' : String(1-arrived));
    if (hiddenForTurn) {setMode('suspended');return;}
    if(motion.matches || !ctx || !hero.naturalWidth || !dock.naturalWidth || end<=0 || !width){setMode();return;}
    const start=Math.min(height*.09,end*.14);
    const p=clamp((y-start)/Math.max(1,end-start));
    if(p===0){setMode();return;}
    if(p===1){setMode('arrived');return;}

    // Use the centers of the actual painted image rectangles, including object-fit.
    const from=fit(hero), to=fit(dock);
    if(!from.w || !to.w){setMode();return;}
    const progress=ease(p);
    const crest=Math.sin(Math.PI*p);
    const motif=dialog.dataset.flower;
    const colors=ink[motif];
    const narrow = width<620;
    const x=mix(from.x,to.x,narrow?ease(p/.61):progress)
      +(narrow ? Math.min(width*.10,38)*crest**2 : -Math.min(width*.07,colors.bend*.56)*crest);
    const scale=ease(narrow?p**.49:p**.82);
    const startY=from.y+y-start;
    const landY=to.y+y-end;
    const flower={
      x,
      y:mix(startY,landY,progress)-crest*Math.min(32,height*.06),
      w:mix(from.w,to.w,scale),
      h:mix(from.h,to.h,scale)
    };
    traveler.style.width=flower.w+'px'; traveler.style.height=flower.h+'px';
    traveler.style.opacity=narrow?String(1-.24*crest):'1';
    traveler.style.transform='translate('+(flower.x-flower.w/2)+'px,'+(flower.y-flower.h/2)+'px)';
    // While the anchor is below the viewport, the line disappears into the seam.
    drawThread(width,height,flower,to,p,colors,motif);
    setMode('travel');
  }

  function setMode(value) {
    layer.hidden=value!=='travel';
    if(value)dialog.dataset.thread=value;else delete dialog.dataset.thread;
  }
  function queue(){if(!frame) frame=requestAnimationFrame(render);}
  const observer=new ResizeObserver(queue);
  observer.observe(intro);observer.observe(evidence);observer.observe(dialog);
  dialog.addEventListener('scroll',queue,{passive:true});
  hero.addEventListener('load',queue);
  dock.addEventListener('load',queue);
  motion.addEventListener('change',queue);
  return {
    select(src){
      hiddenForTurn=false;
      dock.src=src;traveler.src=src;
      render();
    },
    suspend(){
      hiddenForTurn=true;render();
    },
    resume(){hiddenForTurn=false;render();},
    flower(){
      if(dialog.dataset.thread==='travel') return traveler;
      if(dialog.dataset.thread==='arrived' || motion.matches) {
        const box=dock.getBoundingClientRect();
        if(box.bottom>0 && box.top<dialog.clientHeight) return dock;
      }
      return hero;
    }
  };
}
