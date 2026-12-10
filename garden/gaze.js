// The displacement field is painted in the coordinates of the open-eye illustration.
// Black fixes the lashes and skin. White lets the iris move with the pointer.
function attachPortraitGaze(hero, lid) {
  const enabled = matchMedia('(min-width: 781px) and (any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  const patch = lid.parentElement;
  const field = document.querySelector('#gaze-field');
  const red = document.querySelector('#gaze-x');
  const green = document.querySelector('#gaze-y');
  const displace = document.querySelector('#eye-displacement');
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let frame = 0, previousTime = 0, blink = null, built = false;

  function buildField() {
    const map = document.createElement('canvas');
    map.width = 640; map.height = 294;
    const ctx = map.getContext('2d');
    ctx.fillStyle = 'black'; ctx.fillRect(0, 0, map.width, map.height);
    ctx.scale(2/3, 2/3);
    const outlines = [
      'M 158 287 C 194 255 215 256 238 260 C 272 265 309 281 327 316 C 281 328 230 354 181 351 C 167 341 158 314 158 287 Z',
      'M 547 254 C 571 222 591 185 623 166 C 676 137 739 131 807 142 C 811 164 807 191 786 209 C 760 230 719 237 690 243 C 622 253 589 246 547 254 Z'
    ];
    for (const outline of outlines) {
      const eye = new Path2D(outline);
      ctx.save(); ctx.clip(eye); ctx.fillStyle = 'white'; ctx.fill(eye);
      // Fade the motion into both lid rims so they retain their painted shape.
      for (let width = 42; width >= 2; width -= 2) {
        const gray = Math.round(255 * (width-2)/40);
        ctx.strokeStyle = 'rgb('+gray+','+gray+','+gray+')';
        ctx.lineWidth = width; ctx.stroke(eye);
      }
      ctx.restore();
    }
    field.setAttribute('href',map.toDataURL());
    built = true;
  }

  function render(now) {
    frame = 0;
    const step = previousTime ? Math.min(50, now-previousTime) : 16;
    previousTime = now;
    const blend = 1-Math.exp(-step/67);
    x += (targetX-x)*blend; y += (targetY-y)*blend;
    const still = Math.abs(targetX-x)+Math.abs(targetY-y)<.002;
    if(still){x=targetX;y=targetY;}
    let aperture = 1;
    if(blink?.playState==='running'){
      const p = Math.min(1,Math.max(0,Number(blink.currentTime)/384));
      aperture = Math.max(0, 1-p/.29, (p-.65)/.35);
    } else blink=null;
    if(x===0 && y===0 && still){
      patch.style.filter=''; previousTime=0; return;
    }
    red.setAttribute('slope',String(-.45*x*aperture));
    green.setAttribute('slope',String(-.20*y*aperture));
    patch.style.filter='url(#portrait-gaze)';
    if (!still || blink) schedule(); else previousTime=0;
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(render);}
  function settle(){targetX=0;targetY=0;if(x||y||frame)schedule();}
  function clear(){
    cancelAnimationFrame(frame); frame=previousTime=0;
    x=y=targetX=targetY=0;blink=null;patch.style.filter='';
  }
  function follow(e) {
    if (!enabled.matches || e.pointerType!=='mouse' || document.hidden) return;
    const r=patch.getBoundingClientRect();
    if(!r.width)return;
    if(!built)buildField();
    const eyeX=r.left+r.width*.50, eyeY=r.top+r.height*.52;
    const dx=(e.clientX-eyeX)/(r.width*.62),dy=(e.clientY-eyeY)/(r.width*.48);
    // Saturate gently so looking left into the copy is still different from
    // looking all the way to the left edge of the monitor.
    targetX=Math.tanh(dx);targetY=Math.tanh(dy);
    displace.setAttribute('scale',String(r.width*36/640));
    schedule();
  }
  const surfaces=[hero,document.querySelector('.mast')];
  for(const surface of surfaces){
    surface.addEventListener('pointermove',follow,{passive:true});
    surface.addEventListener('pointerleave',event=>{
      if(!surfaces.some(area=>area.contains(event.relatedTarget)))settle();
    });
    surface.addEventListener('pointercancel',settle);
  }
  window.addEventListener('blur',clear);
  window.addEventListener('resize',clear);
  document.addEventListener('visibilitychange',clear);
  enabled.addEventListener('change',clear);
  new MutationObserver(clear).observe(document.querySelector('#project'),{attributes:true,attributeFilter:['open']});
  return animation=>{if(x||y||frame){blink=animation;schedule();}};
}
