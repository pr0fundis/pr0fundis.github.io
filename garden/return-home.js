// Each turn keeps its leaf and thread in one layer over the live chapter underneath.
function bindReturnHome(about, home, reduced, lastStitch, update, chapters) {
  const links=about.querySelectorAll('footer a[href="#home"]');
  const works=document.querySelector('#works');
  const studio=document.querySelector('#studio');
  const sampler=document.querySelector('#sampler');
  const boundLeaves=[sampler,studio,works,home];
  const linen=new Image();
  linen.src='garden/linen.webp';
  const viewport=()=>document.documentElement.clientHeight;
  const narrow=matchMedia('(max-width:1100px) and (orientation:portrait) and (min-height:700px), (max-width:550px)');
  const clamp=value=>Math.max(0,Math.min(1,value));
  const smooth=value=>{const t=clamp(value);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  let run=null;

  const cloth={
    studio: ['#0f2726','#254940','#051513','#846935','#b68a48'],
    sampler: ['#eee3d0','#f8edda','#d4bca3','#946b64','#b58877'],
    works: ['#eee3d0','#f5e9d1','#d3bea6','#8c675f','#a57d6e'],
    home: ['#092220','#275045','#03100e','#847247','#d1a860']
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
      ctx.globalAlpha=(name==='studio'||name==='home') ? .1 : .23;
      ctx.fillStyle=ctx.createPattern(linen,'repeat');ctx.fillRect(0,0,w,h);
      ctx.globalAlpha=1;
    }
    // A six-petal mark on the reverse stays centered through the change of direction.
    if(Math.abs(p-.5)<.26){
      ctx.save();ctx.translate(w/2,h/2);
      ctx.globalAlpha=.76*(1-smooth((Math.abs(p-.5)-.08)/.18));
      ctx.rotate(name==='home'&&!first&&!narrow.matches?Math.PI/2:0);
      const radius=Math.min(w,h)*.085;
      ctx.beginPath();
      for(let i=0;i<6;i++){
        ctx.rotate(Math.PI/3);
        ctx.moveTo(0,0);
        ctx.bezierCurveTo(-radius,-radius*1.25,radius,-radius*1.25,0,0);
      }
      ctx.strokeStyle=name==='home'||name==='studio'?'#edaf83':'#903e43';
      ctx.lineWidth=2.5;ctx.stroke();
      ctx.beginPath();ctx.arc(0,0,radius*1.25,0,Math.PI*2);
      ctx.setLineDash([2,5]);ctx.lineWidth=1.4;ctx.stroke();
      ctx.restore();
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
    ctx.setLineDash([2.5,4.8]);ctx.strokeStyle=seam;ctx.lineWidth=1.15;ctx.stroke();ctx.setLineDash([]);
  }

  function stop(arrived=false){
    if(!run)return;
    cancelAnimationFrame(run.frame);run.canvas.remove();
    run=null;
    for(const leaf of boundLeaves)bindingThread.trim(leaf);
    if(arrived===true){
      bindingThread.trim(home,0);
      home.dataset.threadStowed='';
    }
    update(null);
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
    const reelTime=pinned?Math.min(1080,Math.max(560,(seam-stops.sampler)/2.15)):560;
    const leaves=[
      {name:'sampler',y:stops.sampler,ms:reelTime,continuous:pinned},
      {name:'studio',y:stops.studio,ms:650,continuous:pinned},
      {name:'works',y:stops.works,ms:620},
      {name:'home',y:0,ms:800}
    ];
    const releaseMs=220, retractMs=540;
    const leafTime=leaves.reduce((sum,leaf)=>sum+leaf.ms,0);
    const starting=lastStitch.progress??1;
    const released=Math.min(starting,.88);
    const startTime=performance.now();
    run={canvas,frame:0};
    delete home.dataset.threadStowed;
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
      // Each visible strand is clipped back on its own cloth, under the turning edge.
      if(step===1)bindingThread.trim(sampler,1-smooth(p/.82));
      else if(step===2)bindingThread.trim(studio,1-smooth(p/.5));
      else if(step===3){
        bindingThread.trim(works,1-smooth(p/.5));
        bindingThread.trim(home,1-smooth((p-.55)/.42));
      }
      if(leaf.continuous)setY(mix(y,leaf.y,smooth((p-.035)/.90)));
      else setY(p<.5?y:leaf.y);
      if(canvas.height!==viewport())canvas.height=viewport();
      const w=canvas.width,h=canvas.height;
      ctx.clearRect(0,0,w,h);
      if(leaf.name==='home'&&p>=.5){
        // Uncover from the side on wide screens and from the top on stacked covers.
        ctx.save();
        if(narrow.matches){
          ctx.translate(w,h);ctx.rotate(Math.PI);
          fold(ctx,w,h,p,leaf.name);
        }else{
          ctx.translate(0,h);ctx.rotate(-Math.PI/2);
          fold(ctx,h,w,p,leaf.name);
        }
        ctx.restore();
      }else if(!leaf.continuous)fold(ctx,w,h,p,leaf.name);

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
