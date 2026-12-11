// Each turn keeps its leaf and thread in one layer over the live chapter underneath.
function bindReturnHome(about, home, reduced, lastStitch, update, chapters) {
  const links=about.querySelectorAll('footer a[href="#home"]');
  const portrait=home.querySelector('.portrait');
  const works=document.querySelector('#works');
  const linen=new Image();
  linen.src='garden/linen.webp';
  const viewport=()=>document.documentElement.clientHeight;
  const clamp=value=>Math.max(0,Math.min(1,value));
  const smooth=value=>{const t=clamp(value);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  let run=null;

  const cloth={
    studio: ['#30202d','#382836','#171219','#795763','#745263'],
    sampler: ['#eee3d0','#f8edda','#d4bca3','#946b64','#b58877'],
    works: ['#eee3d0','#f5e9d1','#d3bea6','#8c675f','#a57d6e'],
    home: ['#e8d9c6','#f4e8d3','#c6ad99','#8a6463','#a48075']
  };

  function fold(ctx,w,h,p,name){
    // The previous leaf lifts from below and the new chapter appears below its edge.
    const first=p<.5;
    const fraction=smooth(first?p/.48:(p-.52)/.48);
    const edge=h+42-(h+84)*fraction;
    const curve=Math.sin(Math.PI*fraction)*Math.min(57,w*.11);
    const [ground,highlight,shade,crease,seam]=cloth[name];
    function hem(y){
      ctx.moveTo(-1,y-curve*.23);
      ctx.bezierCurveTo(w*.28,y-curve*.2,w*.7,y+curve,w+1,y+curve*.35);
    }
    ctx.save();ctx.beginPath();hem(edge);
    ctx.lineTo(w+1,first?h+1:-1);ctx.lineTo(-1,first?h+1:-1);ctx.closePath();ctx.clip();
    ctx.fillStyle=ground;ctx.fillRect(0,0,w,h);
    if(linen.complete&&linen.naturalWidth){
      ctx.globalAlpha=name==='studio'?.1:.23;
      ctx.fillStyle=ctx.createPattern(linen,'repeat');ctx.fillRect(0,0,w,h);
      ctx.globalAlpha=1;
    }
    const pleat=ctx.createLinearGradient(0,edge-51,0,edge+62);
    pleat.addColorStop(0,ground);pleat.addColorStop(.34,shade);
    pleat.addColorStop(.47,crease);pleat.addColorStop(.59,highlight);
    pleat.addColorStop(.75,shade);pleat.addColorStop(1,ground);
    ctx.fillStyle=pleat;ctx.fillRect(0,edge-51,w,113);
    ctx.restore();
    ctx.beginPath();hem(edge);
    ctx.strokeStyle='#23141c32';ctx.lineWidth=8;ctx.stroke();
    ctx.beginPath();hem(edge+(first?7:-7));
    ctx.setLineDash([2.5,4.8]);ctx.strokeStyle=seam;ctx.lineWidth=1.25;ctx.stroke();ctx.setLineDash([]);
  }

  function guide(ctx,w,h,step,p,overall){
    const flower=bindingThread.flower(portrait.getBoundingClientRect());
    const anchor={
      x:Math.min(w-13,Math.max(13,flower.x)),
      y:Math.min(h*.73,Math.max(17,flower.y))
    };
    const tailX=bindingThread.edge(w,parseFloat(getComputedStyle(works).paddingLeft));
    const points=[[tailX,h*.945],[w*.83,h*.68],[w*.61,h*.48],[w*.74,h*.29]];
    const start=points[step], end=points[step+1]||[anchor.x,anchor.y];
    const t=smooth(p);
    const x=mix(start[0],end[0],t)-Math.sin(Math.PI*p)*Math.min(26,w*.045);
    const y=mix(start[1],end[1],t);
    const slack=Math.max((1-overall)*Math.min(h*.65,315),
      step===3 ? (1-p)*Math.min(h*.31,184) : 0);
    const right=Math.min(w+5,x+slack*.59);
    ctx.globalAlpha=smooth(overall/.055)*(1-smooth((overall-.93)/.07));
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x-slack*.31,y+slack*.55,right,y+slack*.88,right,y+slack);
    ctx.lineWidth=4;ctx.strokeStyle='#3b1323';ctx.stroke();
    ctx.lineWidth=2.1;ctx.strokeStyle=bindingThread.silk;ctx.stroke();
    ctx.lineWidth=.7;ctx.strokeStyle=bindingThread.glint;ctx.stroke();
    ctx.beginPath();ctx.moveTo(x-3,y);ctx.lineTo(x+6,y+14);
    ctx.strokeStyle='#f7e3d6';ctx.lineWidth=1.3;ctx.stroke();
    ctx.globalAlpha=1;
  }

  function stop(arrived=false){
    if(!run)return;
    cancelAnimationFrame(run.frame);run.canvas.remove();
    run=null;update(null);
    delete document.documentElement.dataset.returning;
    home.dispatchEvent(new CustomEvent('cover-return-end',{detail:{arrived:arrived===true}}));
  }
  function start(event){
    if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||reduced.matches||scrollY<1)return;
    event.preventDefault();
    if(run)return;
    const canvas=document.createElement('canvas');
    canvas.className='return-thread';canvas.setAttribute('aria-hidden','true');
    canvas.width=document.documentElement.clientWidth;canvas.height=viewport();
    const ctx=canvas.getContext('2d');
    if(!ctx){location.hash='home';return;}
    document.body.append(canvas);
    const from=scrollY, height=viewport();
    const {pinned,stops}=chapters();
    const seam=Math.max(0,Math.min(from,about.getBoundingClientRect().top+from-height*(pinned?1:.91)));
    const leaves=[
      {name:'sampler',y:stops.sampler,ms:690,continuous:pinned},
      {name:'studio',y:stops.studio,ms:770,continuous:pinned},
      {name:'works',y:stops.works,ms:750},
      {name:'home',y:0,ms:920}
    ];
    const releaseMs=320, retractMs=660;
    const leafTime=leaves.reduce((sum,leaf)=>sum+leaf.ms,0);
    const starting=lastStitch.progress??1;
    const released=Math.min(starting,.88);
    const startTime=performance.now();
    run={canvas,frame:0};
    document.documentElement.dataset.returning='';
    home.dispatchEvent(new Event('cover-return-start'));
    function setY(y){
      if(Math.abs(scrollY-y)>.6)scrollTo({top:y,behavior:'instant'});
    }
    function turnLeaves(elapsed){
      let step=0,remaining=elapsed,y=seam;
      for(;step<leaves.length-1&&remaining>=leaves[step].ms;step++){
        remaining-=leaves[step].ms;y=leaves[step].y;
      }
      const leaf=leaves[step], p=clamp(remaining/leaf.ms);
      if(leaf.continuous)setY(mix(y,leaf.y,smooth((p-.035)/.90)));
      else setY(p<.5?y:leaf.y);
      if(canvas.height!==viewport())canvas.height=viewport();
      const w=canvas.width,h=canvas.height;
      ctx.clearRect(0,0,w,h);
      if(leaf.name==='home'&&p>=.5){
        // Peel the last leaf towards the title so the portrait appears first.
        ctx.save();ctx.translate(0,h);ctx.rotate(-Math.PI/2);
        fold(ctx,h,w,p,leaf.name);ctx.restore();
      }else if(!leaf.continuous)fold(ctx,w,h,p,leaf.name);
      guide(ctx,w,h,step,p,clamp(elapsed/leafTime));
    }
    function step(now){
      const elapsed=now-startTime;
      if(elapsed<releaseMs){
        update(mix(starting,released,smooth(elapsed/releaseMs)));
      }else if(elapsed<releaseMs+retractMs){
        const p=smooth((elapsed-releaseMs)/retractMs);
        setY(mix(from,seam,p));update(released*(1-p));
      }else{
        const turnTime=elapsed-releaseMs-retractMs;
        update(0);turnLeaves(turnTime);
        if(turnTime>=leafTime){
          stop(true);
          if(location.hash!=='#home')history.pushState(null,'','#home');
          home.querySelector('h1').focus({preventScroll:true});
          return;
        }
      }
      run.frame=requestAnimationFrame(step);
    }
    run.frame=requestAnimationFrame(step);
  }
  for(const link of links)link.addEventListener('click',start);
  for(const event of ['wheel','touchstart','popstate','hashchange'])window.addEventListener(event,stop,{passive:true});
  window.addEventListener('keydown',e=>{
    if(['Escape','ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))stop();
  });
  window.addEventListener('resize',()=>{if(run&&run.canvas.width!==document.documentElement.clientWidth)stop();});
  reduced.addEventListener('change',stop);
}
