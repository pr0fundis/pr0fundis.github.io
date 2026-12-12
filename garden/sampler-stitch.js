// Newly visible samples are stitched on the cloth in the direction of the stems.
(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches||!('IntersectionObserver' in window)||!Element.prototype.animate
    ||!CSS.supports('clip-path','polygon(0 100%,100% 100%,0 100%)'))return;

  const reel=document.querySelector('.sample-reel');
  const samples=[...reel.querySelectorAll('.sample > img')];
  const sheets=new Map();
  const active=new Map();
  const highlight=location.protocol!=='file:'&&CSS.supports('mask-image','url("garden/iris.webp")');
  const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

  // Unequal thread tips make the advancing edge look stitched, even on the broad petals.
  function tips(y,amplitude) {
    return Array.from({length:33},(_,i)=>{
      const uneven=(i%2 ? .44 : -.56)+Math.sin(i*2.1)*.45;
      return (i*100/32).toFixed(2)+'% '+clamp(y+amplitude*uneven,0,100).toFixed(2)+'%';
    });
  }
  const fillFrames=[], edgeFrames=[];
  for(const p of [0,.18,.39,.64,.84,1]){
    const line=(1-p)*100, irregular=3.8*Math.sin(p*Math.PI);
    const tacks=tips(line,irregular);
    fillFrames.push({offset:p,clipPath:'polygon('+[...tacks,'100% 100%','0% 100%'].join(',')+')'});
    const trail=tips(line+13,irregular).reverse();
    edgeFrames.push({
      offset:p,
      clipPath:'polygon('+[...tacks,...trail].join(',')+')',
      opacity:p===0||p===1?0:.78
    });
  }

  function finish(sheet) {
    const animations=active.get(sheet);
    active.delete(sheet);
    for(const animation of animations||[])animation.cancel();
    sheet.classList.remove('thread-unsewn');
    sheet.classList.add('thread-finished');
    sheet.querySelector('.sampler-thread-edge')?.remove();
  }

  async function stitch(sheet,delay) {
    const img=sheets.get(sheet);
    img.loading='eager';
    try {await img.decode();}catch{finish(sheet);return;}
    if(reduced.matches||!sheet.classList.contains('thread-unsewn'))return;
    const options={duration:660,delay,fill:'both',easing:'cubic-bezier(.29,.55,.51,1)'};
    const sewing=img.animate(fillFrames,options);
    const animations=[sewing];
    if(highlight){
      const edge=document.createElement('i');
      edge.className='sampler-thread-edge';
      edge.setAttribute('aria-hidden','true');
      edge.style.maskImage='url("'+(img.currentSrc||img.src)+'")';
      sheet.append(edge);
      animations.push(edge.animate(edgeFrames,options));
    }
    active.set(sheet,animations);
    sewing.finished.then(()=>finish(sheet),()=>{});
  }
  const watch=new IntersectionObserver(entries=>{
    const entering=entries.filter(entry=>entry.isIntersecting&&entry.intersectionRatio>=.25)
      .sort((a,b)=>a.boundingClientRect.left-b.boundingClientRect.left);
    entering.forEach((entry,index)=>{
      watch.unobserve(entry.target);
      stitch(entry.target,Math.min(index,3)*80);
    });
  },{threshold:.25});
  for(const img of samples){
    const sheet=document.createElement('div');
    sheet.className='sampler-stitch thread-unsewn';
    img.before(sheet);sheet.append(img);sheets.set(sheet,img);watch.observe(sheet);
  }
  reduced.addEventListener('change',()=>{
    if(!reduced.matches)return;
    watch.disconnect();
    for(const sheet of sheets.keys())finish(sheet);
  });
})();
