// All leaves use the same binding point. Visible silk only appears on a surface.
const bindingThread = {
  silk: '#ca596f',
  glint: '#ecab96',
  edge(width,gutter) {return width-gutter*.47;},
  flower(photo) {return {x:photo.left+photo.width*.875,y:photo.top+photo.height*.155};},
  trim(section,retained=1) {
    if(retained>=1)section.style.removeProperty('--silk-trim');
    else section.style.setProperty('--silk-trim',(100*(1-retained)).toFixed(2)+'%');
  },

  mount(home,works,studio,sampler) {
    const binding=this;
    const portrait=home.querySelector('.portrait');
    const hoop=studio.querySelector('.hoop');
    const band=sampler.querySelector('.sampler-band');
    const leaves=[home,works,studio,sampler].map(section=>{
      const canvas=document.createElement('canvas');
      canvas.className='binding-thread';
      canvas.setAttribute('aria-hidden','true');
      section.prepend(canvas);
      return {section,canvas,ctx:canvas.getContext('2d')};
    });

    function draw({section,canvas,ctx}){
      if(!ctx || !section.clientWidth || !section.clientHeight)return;
      const {clientWidth:w,clientHeight:h}=section;
      const box=section.getBoundingClientRect();
      const gutter=parseFloat(getComputedStyle(works).paddingLeft);
      const x=binding.edge(w,gutter);
      const ratio=Math.min(devicePixelRatio,1.25);
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      const light=section===works||section===sampler;
      let first=0;
      ctx.beginPath();
      if(section===home){
        const flower=binding.flower(portrait.getBoundingClientRect());
        const a=Math.min(w-10,flower.x-box.left), b=flower.y-box.top;
        first=Math.min(h-35,Math.max(46,b+Math.min(128,h*.17)));
        // Short tacks pin the silk to the portrait at the right side of the hair.
        ctx.moveTo(a,b+4);
        ctx.bezierCurveTo(a+12,b+28,x-7,b+38,x,first);
      }else{
        ctx.moveTo(x,0);
      }

      if(section===sampler){
        const hem=band.getBoundingClientRect().bottom-box.top-5;
        ctx.lineTo(x,hem-11);
        ctx.bezierCurveTo(x,hem-5,x-7,hem-1,x-13,hem);
        ctx.bezierCurveTo(x-6,hem+1,x,hem+7,x,hem+14);
      }
      ctx.lineTo(x,h);
      ctx.lineCap='round';ctx.lineJoin='round';
      ctx.strokeStyle=light?'#6e30344c':'#100a1166';ctx.lineWidth=3;ctx.stroke();
      ctx.strokeStyle=binding.silk;ctx.lineWidth=1.4;ctx.stroke();
      ctx.strokeStyle=binding.glint;ctx.lineWidth=.55;ctx.setLineDash([1.1,4.3]);ctx.stroke();ctx.setLineDash([]);

      // Small stitches cross the binding at intervals. Keep them on the cloth edge.
      ctx.beginPath();
      for(let y=first+14;y<h-8;y+=33){
        ctx.moveTo(x-3.8,y+2);ctx.lineTo(x+3.8,y-2);
      }
      ctx.strokeStyle=light?'#8d3d4b':'#c36a76';ctx.lineWidth=.95;ctx.stroke();

      if(section===studio){
        const ring=hoop.getBoundingClientRect();
        const radius=parseFloat(getComputedStyle(hoop,'::before').width)*.5;
        const cx=ring.left-box.left+ring.width/2,cy=ring.top-box.top+ring.height/2;
        // The loose strand passes underneath the cloth. Only the hoop's tacks show.
        ctx.beginPath();
        for(let i=0;i<5;i++){
          const angle=.86+.074*i;
          ctx.moveTo(cx+(radius-4)*Math.cos(angle),cy+(radius-4)*Math.sin(angle));
          ctx.lineTo(cx+(radius+2)*Math.cos(angle+.012),cy+(radius+2)*Math.sin(angle+.012));
        }
        ctx.strokeStyle=binding.silk;ctx.lineWidth=1.25;ctx.stroke();
      }
    }
    const observer=new ResizeObserver(entries=>{
      for(const entry of entries)draw(leaves.find(leaf=>leaf.section===entry.target));
    });
    for(const leaf of leaves)observer.observe(leaf.section);
    portrait.addEventListener('load',()=>draw(leaves[0]),{once:true});
  }
};
