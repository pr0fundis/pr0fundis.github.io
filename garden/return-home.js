// The ending is read backwards before the thread carries the reader to the cover.
function bindReturnHome(about, home, reduced, lastStitch, update) {
  const links=about.querySelectorAll('footer a[href="#home"]');
  const portrait=home.querySelector('.portrait');
  const viewport=()=>document.documentElement.clientHeight;
  const clamp=value=>Math.max(0,Math.min(1,value));
  const smooth=value=>{const t=clamp(value);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  let run=null;

  function guide(canvas,ctx,p) {
    if(canvas.height!==viewport())canvas.height=viewport();
    const w=canvas.width,h=canvas.height;
    const photo=portrait.getBoundingClientRect();
    const fromX=w-Math.min(w*.06,116)*.47;
    const hasCover=smooth((p-.64)/.36);
    const endX=Math.min(w-14,Math.max(15,photo.left+photo.width*.85));
    const endY=Math.min(h*.75,Math.max(16,photo.top+photo.height*.18));
    const x=mix(fromX,endX,hasCover) - Math.sin(p*Math.PI)*Math.min(36,w*.04);
    const y=mix(mix(h*.92,h*.31,smooth(p/.72)),endY,hasCover);
    const slack=(1-p)*Math.min(h*.8,420);
    ctx.clearRect(0,0,w,h);
    ctx.globalAlpha=smooth(p/.12)*(1-smooth((p-.83)/.17));
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x-100*p,y+slack*.46,fromX+9,y+slack*.7,fromX,y+slack);
    ctx.lineWidth=4.4;ctx.strokeStyle='#32141e';ctx.stroke();
    ctx.lineWidth=2.25;ctx.strokeStyle='#db617b';ctx.stroke();
    ctx.lineWidth=.7;ctx.strokeStyle='#ffd0b7';ctx.stroke();
    ctx.beginPath();ctx.moveTo(x+9,y+20);ctx.lineTo(x,y);
    ctx.lineWidth=1.35;ctx.strokeStyle='#f8e8dc';ctx.stroke();
    ctx.globalAlpha=1;
  }

  function stop(){
    if(!run)return;
    cancelAnimationFrame(run.frame);
    run.canvas.remove();
    run=null;update(null);
  }
  function start(event){
    if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||reduced.matches||scrollY<1)return;
    event.preventDefault();
    if(run)return;
    const canvas=document.createElement('canvas');
    canvas.className='return-thread';canvas.setAttribute('aria-hidden','true');
    canvas.width=document.documentElement.clientWidth;canvas.height=viewport();
    const ctx=canvas.getContext('2d');
    document.body.append(canvas);
    const from=scrollY;
    const seam=Math.max(0,Math.min(from,about.getBoundingClientRect().top+from-viewport()*.92));
    const starting=lastStitch.progress??1;
    const released=Math.min(starting,.88);
    const startTime=performance.now();
    run={canvas,frame:0};

    function step(now){
      const elapsed=now-startTime;
      if(elapsed<360){
        update(mix(starting,released,smooth(elapsed/360)));
      }else if(elapsed<1110){
        const p=clamp((elapsed-360)/750);
        scrollTo({top:mix(from,seam,smooth(p)),behavior:'instant'});
        update(released*(1-smooth(p)));
      }else{
        const p=clamp((elapsed-1110)/1450);
        // Keep the seam moving as it hands the thread off to the cover.
        const travel=smooth(p);
        scrollTo({top:seam*(1-travel),behavior:'instant'});
        update(0);
        if(ctx)guide(canvas,ctx,p);
        if(p===1){
          stop();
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
