// One flower changes from stitched face to tracing while the same leaf turns.
function bindStitchFold(works, studio, reduced) {
  const plates=Object.fromEntries(Object.keys(stitchPatterns).map(key=>[key,works.querySelector('.plate.'+key+' .specimen img')]));
  const slip=works.querySelector('.stitch-slip img');
  const canvas=studio.querySelector('.sewing canvas');
  const dialog=document.querySelector('#project');
  const motion=document.createElement('div');
  motion.className='stitch-transfer';
  motion.hidden=true;
  motion.setAttribute('aria-hidden','true');
  const face=new Image(),back=new Image();
  face.alt=back.alt='';
  motion.append(face,back);document.body.append(motion);
  const clamp=value=>Math.max(0,Math.min(1,value));
  function ease(value){const v=clamp(value);return v*v*(3-2*v);}
  const mix=(a,b,t)=>a+(b-a)*t;
  let source=null,selected;

  function handoff(image){
    if(source===image)return;
    source?.classList.remove('stitch-fold-source');
    source=image;
    if(image)image.classList.add('stitch-fold-source');
    const active=!!image;
    motion.hidden=!active;
    studio.toggleAttribute('data-tracing',active);
    studio.dispatchEvent(new Event('stitch-fold-change'));
  }

  function fitted(image){
    const r=image.getBoundingClientRect();
    const width=Math.min(r.width,r.height*image.naturalWidth/image.naturalHeight);
    const height=width*image.naturalHeight/image.naturalWidth;
    return {x:r.left+(r.width-width)/2,y:r.top+(r.height-height)/2,w:width,h:height};
  }
  return function draw(top,height){
    const key=studio.dataset.stitchPattern;
    const pattern=stitchPatterns[key];
    const fromProgress=(height*.95-top)/(height*.88);
    const p=clamp(fromProgress);
    if(!p||p===1||reduced.matches||dialog.open||'returning' in document.documentElement.dataset){
      handoff(null);return;
    }
    pattern.load();
    if(key!==selected){
      handoff(null);selected=key;
      face.src=pattern.artUrl;back.src=pattern.tracingUrl;
      slip.src=pattern.artUrl;
      motion.style.width=pattern.imageWidth+'px';motion.style.height=pattern.imageHeight+'px';
    }
    if(!face.naturalWidth||!back.naturalWidth){handoff(null);return;}
    const origin=slip.getClientRects().length?slip:plates[key];
    if(!origin.naturalWidth){handoff(null);return;}

    const start=fitted(origin), end=canvas.getBoundingClientRect();
    const {x,y,width,height:artHeight}=pattern.frame;
    const scale=end.width/canvas.width;
    const target={x:end.left+x*scale,y:end.top+y*scale,w:width*scale,h:artHeight*scale};
    if(!start.w||!target.w){handoff(null);return;}
    handoff(origin);
    const move=ease(p);
    const turn=Math.sin(Math.PI*p);
    const w=mix(start.w,target.w,move), h=mix(start.h,target.h,move);
    const left=mix(start.x,target.x,move), topY=mix(start.y,target.y,move);
    // Transform a fixed-size layer rather than laying out larger images on scroll.
    motion.style.transform='translate('+left+'px,'+topY+'px) scale('+(w/pattern.imageWidth)+','+(h/pattern.imageHeight)+')';
    // Match the middle of the moving cloth edge, in the same viewport coordinates.
    const crease=Math.min(44,Math.max(19,height*.042))*(.32+.68*turn);
    const fold=clamp((topY+h-(top+crease*.50))/h);
    motion.style.setProperty('--stitch-turn',String(turn));
    motion.style.setProperty('--stitch-ink',fold.toFixed(4));
  };
}
