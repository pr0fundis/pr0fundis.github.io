(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const layout = matchMedia('(min-width: 800px) and (min-height: 530px)');
  const loom = document.querySelector('.chapter-loom');
  const studio = document.querySelector('#studio');
  const sampler = document.querySelector('#sampler');
  const home = document.querySelector('#home');
  const works = document.querySelector('#works');
  const about = document.querySelector('#about');
  const drawLastStitch=bindLastStitch(about);
  const drawStitchFold=bindStitchFold(works,studio,reduce);
  const reel = document.querySelector('.sample-reel');
  const prev = document.querySelector('.reel-prev'), next = document.querySelector('.reel-next');
  const loomWindow = loom.querySelector('.loom-window');
  const pinned = () => layout.matches && !reduce.matches;
  let travel = 0, pageOffset = 0, previousTurn = null;
  let endingOverride=null;
  function samplerStart() {
    return scrollY + loom.getBoundingClientRect().top + loomWindow.offsetHeight;
  }
  function reelButtons() {
    prev.disabled = reel.scrollLeft < 2;
    next.disabled = reel.scrollLeft >= reel.scrollWidth - reel.clientWidth - 2;
    reel.parentElement.style.setProperty('--seam-offset', -reel.scrollLeft+'px');
  }
  function advance(direction) {
    const stride = reel.children[1].offsetLeft - reel.children[0].offsetLeft;
    const left = Math.max(0, Math.min(travel, reel.scrollLeft + direction*stride));
    if (pinned()) window.scrollTo({top:samplerStart()+left, behavior:'smooth'});
    else reel.scrollTo({left, behavior:reduce.matches?'instant':'smooth'});
  }
  prev.onclick=()=>advance(-1);next.onclick=()=>advance(1);
  reel.addEventListener('scroll',()=>{
    reelButtons();
    // Keep the vertical journey aligned after a native horizontal pan, drag or Tab.
    if (pinned() && !sampler.inert && Math.abs(reel.scrollLeft-pageOffset)>1) {
      pageOffset = reel.scrollLeft;
      window.scrollTo({top:samplerStart()+pageOffset, behavior:'instant'});
    }
  },{passive:true});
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
  function entry(top, height) {
    return Math.max(0, Math.min(1, (height-top)/(height*.86)));
  }
  function setProgress(element, name, progress) {
    const value=progress.toFixed(4);
    if (element.style.getPropertyValue(name)!==value) element.style.setProperty(name,value);
  }
  function paint(){
    queued=false;
    const box=loom.getBoundingClientRect();
    const height=document.documentElement.clientHeight;
    const aboutBox=about.getBoundingClientRect();
    drawLastStitch(aboutBox,height,reduce.matches,endingOverride);
    if('threadStowed' in home.dataset){
      const retained=reduce.matches?1:Math.min(1,Math.max(0,(scrollY-height*.018)/(height*.24)));
      bindingThread.trim(home,retained);
      if(retained===1)delete home.dataset.threadStowed;
    }
    if(!reduce.matches){
      const cover=entry(works.getBoundingClientRect().top,Math.min(height,home.offsetHeight));
      const studioEntry=entry(box.top,height);
      const end=entry(aboutBox.top,height);
      setProgress(home,'--cover-turn',cover);
      setProgress(works,'--fringe-stretch',Math.sin(Math.PI*cover));
      setProgress(loom,'--paper-fold',Math.sin(Math.PI*studioEntry));
      setProgress(studio,'--entry',studioEntry);
      setProgress(loom,'--roll-fold',Math.sin(Math.PI*end));
      if(!pinned()) setProgress(sampler,'--entry',entry(sampler.getBoundingClientRect().top,height));
    }
    if(!pinned()){
      if(previousTurn!==null){
        studio.style.transform='';sampler.style.transform='';studio.inert=false;sampler.inert=false;
        previousTurn=null;
      }
      drawStitchFold(box.top,height);return;
    }
    const reveal = loomWindow.offsetHeight;
    const t=Math.max(0,Math.min(1,-box.top/reveal));
    if(t!==previousTurn){
      previousTurn=t;
      setProgress(loomWindow,'--curtain-travel',t);
      setProgress(loomWindow,'--curtain-fold',Math.sin(Math.PI*t));
      studio.style.transform='translateX('+(-t*100)+'%)';
      sampler.style.transform='translateX('+((1-t)*100)+'%)';
      if(studio.inert!==(t>.53))studio.inert=t>.53;
      if(sampler.inert!==(t<.47))sampler.inert=t<.47;
    }
    // The first viewport opens the curtain. One more vertical pixel then unrolls
    // one horizontal pixel, until normal document scrolling reveals the next chapter.
    pageOffset=Math.max(0,Math.min(travel, -box.top-reveal));
    if(Math.abs(reel.scrollLeft-pageOffset)>.5)reel.scrollLeft=pageOffset;
    drawStitchFold(box.top,height);
  }
  function queue(){if(!queued){queued=true;requestAnimationFrame(paint);}}
  function measure(){
    travel=Math.max(0,reel.scrollWidth-reel.clientWidth);
    loom.style.setProperty('--reel-travel',travel+'px');
    reelButtons();queue();
  }
  new ResizeObserver(measure).observe(reel);
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);
  const foldChoices=[...works.querySelectorAll('[data-fold-pattern]')];
  studio.addEventListener('stitch-pattern-change',()=>{
    for(const choice of foldChoices)choice.setAttribute('aria-pressed',String(choice.dataset.foldPattern===studio.dataset.stitchPattern));
    queue();
  });
  for(const choice of foldChoices)choice.onclick=()=>{
    studio.querySelector('button[data-pattern="'+choice.dataset.foldPattern+'"]').click();
    if(location.hash!=='#studio')history.pushState(null,'','#studio');
    alignChapter('studio',reduce.matches?'instant':'smooth');
  };
  new MutationObserver(queue).observe(document.querySelector('#project'),{attributes:true,attributeFilter:['open']});
  const prep=b=>b.addEventListener('load',queue,{once:true});
  for(const specimen of Object.values(stitchPatterns)){prep(specimen.art);prep(specimen.tracing);}
  new IntersectionObserver(([entry],observer)=>{
    if(!entry.isIntersecting)return;
    stitchPatterns[studio.dataset.stitchPattern].load();
    // Fetch the later studies while the hoop is in view, before a fast horizontal pan.
    // sampler-stitch still waits for each flower to enter the reel before it animates.
    for(const image of reel.querySelectorAll('.study img'))image.loading='eager';
    observer.disconnect();
  },{rootMargin:'55% 0px'}).observe(loom);
  reduce.addEventListener('change',queue);layout.addEventListener('change',queue);
  function alignChapter(id,behavior){
    const top=id==='sampler'?samplerStart():scrollY+loom.getBoundingClientRect().top;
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
  new IntersectionObserver(([entry],observer)=>{
    if(!entry.isIntersecting)return;
    works.classList.add('on-shelf');observer.disconnect();
  },{threshold:.12}).observe(works);
  new ResizeObserver(queue).observe(about);
  function returnStops(){
    const top=element=>element.getBoundingClientRect().top+scrollY;
    const horizontal=pinned();
    return {
      pinned:horizontal,
      stops:{sampler:horizontal?samplerStart():top(sampler),studio:top(horizontal?loom:studio),works:top(works)}
    };
  }
  bindReturnHome(about,home,reduce,drawLastStitch,value=>{endingOverride=value;queue();},returnStops);
  bindingThread.mount(home,works,studio,sampler);
  // A fresh URL opens at the cover. Fragment links and browser traversal keep their place.
  addEventListener('pageshow',event=>{
    const navigation=performance.getEntriesByType('navigation')[0];
    if(!event.persisted&&!location.hash&&navigation?.type==='navigate')scrollTo({top:0,behavior:'instant'});
  });
  measure();paint();
})();
