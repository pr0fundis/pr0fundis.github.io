// The book is bound by the silk from the flower in the cover portrait.
const bindingThread = {
  silk: '#ca596f',
  glint: '#ecab96',
  edge(width,gutter) {return width-gutter*.47;},
  flower(photo) {return {x:photo.left+photo.width*.875,y:photo.top+photo.height*.155};},

  mount(home,works,studio,sampler) {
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
      const x=bindingThread.edge(w,gutter);
      const ratio=Math.min(devicePixelRatio,1.25);
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      ctx.beginPath();
      if(section===home){
        const flower=bindingThread.flower(portrait.getBoundingClientRect());
        const a=Math.min(w-10,flower.x-box.left), b=flower.y-box.top;
        ctx.moveTo(a,b+5);
        ctx.bezierCurveTo(a+3,b+56,x+12,b+36,x-4,b+99);
        ctx.bezierCurveTo(x-17,h*.53,x+9,h*.82,x,h);
      }else if(section===studio){
        const r=hoop.getBoundingClientRect();
        const radius=parseFloat(getComputedStyle(hoop,'::before').width)*.5;
        const cx=r.left-box.left+r.width/2,cy=r.top-box.top+r.height/2;
        const at=angle=>[cx+radius*Math.cos(angle),cy+radius*Math.sin(angle)];
        const a=-1.03,b=.92;
        ctx.moveTo(x,0);
        ctx.bezierCurveTo(x-w*.19,Math.min(85,cy*.18),cx+radius*.8,cy-radius-35,...at(a));
        ctx.arc(cx,cy,radius,a,b);
        if(w<800){
          ctx.bezierCurveTo(cx+radius*.93,cy+radius*.85,x-5,cy+radius,x,h*.56);
          ctx.bezierCurveTo(x+7,h*.75,x-5,h*.92,x,h);
        }else{
          ctx.bezierCurveTo(cx+radius*.87,h-44,x-20,h-29,x,h-13);
          ctx.quadraticCurveTo(x+4,h-7,x,h);
        }
      }else if(section===sampler){
        const hem=band.getBoundingClientRect().bottom-box.top-5;
        ctx.moveTo(x,0);
        ctx.bezierCurveTo(x-6,hem*.33,x+8,hem-42,x-14,hem-10);
        ctx.bezierCurveTo(x-33,hem+15,x-61,hem+1,x-48,hem-4);
        ctx.bezierCurveTo(x-29,hem-9,x+8,hem+22,x,h);
      }else{
        ctx.moveTo(x,0);
        ctx.bezierCurveTo(x-7,h*.19,x+6,h*.43,x-1,h*.59);
        ctx.bezierCurveTo(x-7,h*.74,x+6,h*.9,x,h);
      }
      ctx.lineCap='round';ctx.lineJoin='round';
      ctx.strokeStyle=section===works||section===sampler?'#6e303455':'#100a115f';
      ctx.lineWidth=3;ctx.stroke();
      ctx.strokeStyle=this.silk;ctx.lineWidth=1.65;ctx.stroke();
      ctx.strokeStyle=this.glint;ctx.lineWidth=.56;ctx.setLineDash([1.2,4]);ctx.stroke();ctx.setLineDash([]);
    }
    const observer=new ResizeObserver(entries=>{
      for(const entry of entries)draw(leaves.find(leaf=>leaf.section===entry.target));
    });
    for(const leaf of leaves)observer.observe(leaf.section);
    portrait.addEventListener('load',()=>draw(leaves[0]),{once:true});
  }
};
