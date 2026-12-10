(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const layout = matchMedia('(min-width: 800px) and (min-height: 530px)');
  const loom = document.querySelector('.chapter-loom');
  const studio = document.querySelector('#studio');
  const sampler = document.querySelector('#sampler');
  const reel = document.querySelector('.sample-reel');
  const prev = document.querySelector('.reel-prev'), next = document.querySelector('.reel-next');
  function reelButtons() {
    prev.disabled = reel.scrollLeft < 2;
    next.disabled = reel.scrollLeft >= reel.scrollWidth - reel.clientWidth - 2;
  }
  function advance(direction) {
    const stride = reel.children[1].offsetLeft - reel.children[0].offsetLeft;
    reel.scrollBy({left: direction*stride, behavior:reduce.matches?'instant':'smooth'});
  }
  prev.onclick=()=>advance(-1);next.onclick=()=>advance(1);
  reel.addEventListener('scroll',reelButtons,{passive:true});
  new ResizeObserver(reelButtons).observe(reel);
  // A mouse can pull the sampler by its cloth. Native panning handles touch.
  let down=null,dragged=false;
  reel.addEventListener('dragstart',e=>e.preventDefault());
  reel.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.pointerType!=='mouse')return;
    down={x:e.clientX,scroll:reel.scrollLeft};dragged=false;
  });
  reel.addEventListener('pointermove',e=>{
    if(!down)return;
    const dx=e.clientX-down.x;
    if(!dragged&&Math.abs(dx)<6)return;
    dragged=true;reel.setPointerCapture(e.pointerId);reel.style.scrollSnapType='none';reel.scrollLeft=down.scroll-dx;
  });
  function release(){down=null;reel.style.scrollSnapType='';}
  window.addEventListener('pointerup',release);reel.addEventListener('pointercancel',release);
  reel.addEventListener('click',e=>{if(dragged){e.preventDefault();dragged=false;}},true);
  let queued=false;
  function paint(){
    queued=false;
    if(!layout.matches||reduce.matches){
      studio.style.transform='';sampler.style.transform='';studio.inert=false;sampler.inert=false;return;
    }
    const box=loom.getBoundingClientRect();
    const t=Math.max(0,Math.min(1,-box.top/(box.height-loom.firstElementChild.offsetHeight)));
    studio.style.transform='translateX('+(-t*100)+'%)';
    sampler.style.transform='translateX('+((1-t)*100)+'%)';
    studio.inert=t>.53;sampler.inert=t<.47;
  }
  function queue(){if(!queued){queued=true;requestAnimationFrame(paint);}}
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);
  reduce.addEventListener('change',queue);layout.addEventListener('change',queue);
  function alignChapter(id,behavior){
    const top=scrollY+loom.getBoundingClientRect().top+(id==='sampler'?loom.offsetHeight-loom.firstElementChild.offsetHeight:0);
    scrollTo({top,behavior});
  }
  function syncAnchor(){
    const id=location.hash.slice(1);
    if((id==='studio'||id==='sampler')&&layout.matches&&!reduce.matches)alignChapter(id,'instant');
  }
  window.addEventListener('hashchange',syncAnchor);window.addEventListener('load',syncAnchor);
  document.querySelectorAll('a[href="#studio"],a[href="#sampler"]').forEach(link=>link.addEventListener('click',e=>{
    if(layout.matches&&!reduce.matches){e.preventDefault();history.pushState(null,'',link.hash);alignChapter(link.hash.slice(1),'smooth');}
  }));
  const works=document.querySelector('#works');
  new IntersectionObserver(([entry])=>works.classList.toggle('on-shelf',entry.isIntersecting),{threshold:.12}).observe(works);
  new IntersectionObserver(([e])=>studio.classList.toggle('at-loom',e.isIntersecting),{threshold:.26}).observe(studio);
  paint();reelButtons();
})();