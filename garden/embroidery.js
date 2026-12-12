// Draw the silk permanently onto a backing canvas. The travelling thread and needle
// are the only moving marks, so a larger screen does not multiply the stitch count.
(() => {
  const canvas = document.querySelector('.sewing canvas');
  const ctx = canvas.getContext('2d');
  const backing = document.createElement('canvas');
  backing.width = canvas.width;
  backing.height = canvas.height;
  const cloth = backing.getContext('2d');
  const button = document.querySelector('#sew-control');
  const stages = [...document.querySelectorAll('.sewing-steps span')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.querySelector('#project');
  const stitches = [];
  const guides = [];
  let seed = 41;
  function random() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function curve(points, t) {
    const s = 1-t, weights = [s*s*s,3*s*s*t,3*s*t*t,t*t*t];
    return [0,1].map(axis => points.reduce((v,p,i) => v+p[axis]*weights[i],0));
  }
  function part(left, right, palette, count, petal) {
    guides.push([left,right]);
    for (let i=0; i<count; i++) {
      const t=(i+.5)/count;
      const a=curve(left,t), b=curve(right,t);
      // Vary the outer hem of each petal and send its fibres towards its base.
      const grain=random();
      if (petal) {
        const ripple=3.4*Math.sin(t*75)+2*Math.sin(t*122)+grain*2;
        a[1]+=ripple; a[0]+=grain*2;
      }
      const m=[(a[0]+b[0])/2 + (petal ? 8 : 1)*Math.sin(t*3.14),(a[1]+b[1])/2-2];
      const [h,s,l]=palette;
      const tone=l+9*Math.sin(t*7)+5*Math.sin(t*34)+12*(grain-.5);
      stitches.push({a,b,m,color:'hsl('+h+' '+s+'% '+tone+'%)', silk:[h,s,tone,grain], width:petal?2.8:2.2});
    }
  }
  const patterns = {
    iris: {
      title:'鸢尾', thread:'#bc9ae0',
      note:'用斜针绣出剑形叶。直立的淡紫花瓣与向外垂落的深紫瓣分两层铺色，最后添上金色纹路。',
      heart:[391,335], pollen:[18,12],
      stem:[[322,701],[338,586],[374,445],[391,335]],
      leaves:[
        [[330,674],[193,371],[272,613],[239,433],[94,24,37]],
        [[328,685],[464,416],[415,603],[452,513],[86,31,39]],
        [[325,694],[257,495],[284,663],[277,560],[112,20,32]]
      ],
      petals:[
        [[[344,288],[275,182],[356,144],[372,187]],[369,324],[271,53,48]],
        [[[365,238],[341,91],[439,81],[434,240]],[380,321],[275,60,66]],
        [[[418,245],[450,111],[519,197],[476,272]],[400,331],[273,54,58]],
        [[[387,313],[488,226],[592,301],[540,380]],[404,346],[267,66,52]],
        [[[366,312],[263,239],[191,309],[231,401]],[374,345],[274,62,45]],
        [[[378,326],[287,413],[383,492],[446,420]],[398,351],[275,59,55]]
      ]
    },
    poppy: {
      title:'虞美人', thread:'#d76b7b',
      note:'沿着花茎往上绣。花瓣从暗红铺到朱红，花心留到最后，用金线一粒粒点出来。',
      heart:[408,316], pollen:[30,19],
      stem:[[202,690],[220,573],[352,467],[409,309]],
      leaves:[
        [[270,540],[140,442],[204,546],[156,481],[85,25,41]],
        [[293,510],[397,427],[331,505],[385,484],[77,25,44]],
        [[222,621],[152,565],[180,628],[153,590],[93,18,37]]
      ],
      petals:[
        [[[312,255],[260,185],[335,106],[390,147]],[385,313],[351,46,37]],
        [[[351,172],[345,120],[454,72],[481,174]],[393,311],[352,59,43]],
        [[[453,171],[505,110],[586,180],[548,249]],[405,310],[351,63,45]],
        [[[548,236],[618,280],[516,363],[459,344]],[415,316],[355,61,44]],
        [[[307,226],[245,230],[254,337],[332,345]],[391,307],[353,57,50]],
        [[[324,340],[310,399],[422,422],[455,339]],[395,314],[350,44,62]]
      ]
    },
    magnolia: {
      title:'白玉兰', thread:'#dbc398',
      note:'先绣枝条和叶脉，再从外向内铺上象牙白的花瓣。最后收拢内瓣，留下淡金色的花心。',
      heart:[386,297], pollen:[19,14],
      stem:[[285,696],[305,577],[447,475],[391,327]],
      leaves:[
        [[358,552],[201,431],[280,571],[228,493],[101,27,40]],
        [[407,492],[530,403],[464,501],[525,463],[90,30,37]],
        [[304,648],[216,556],[257,645],[227,599],[109,24,34]]
      ],
      petals:[
        [[[313,280],[229,179],[276,113],[338,184]],[357,344],[39,42,65]],
        [[[329,196],[307,101],[408,87],[431,192]],[373,336],[42,48,79]],
        [[[423,205],[433,105],[553,148],[505,253]],[398,334],[42,48,80]],
        [[[344,270],[235,250],[283,351],[376,360]],[357,331],[43,44,72]],
        [[[428,262],[534,213],[523,329],[430,360]],[409,335],[48,46,76]],
        [[[353,294],[328,228],[382,199],[426,261]],[382,337],[43,54,86]]
      ]
    }
  };
  function leaf(base,tip,c1,c2,palette) {
    const middle=[(base[0]+tip[0])/2,(base[1]+tip[1])/2];
    part([base,c1,c2,tip],[base,middle,middle,tip],palette,110,false);
    part([base,[base[0]+tip[0]-c2[0],base[1]+tip[1]-c2[1]],[base[0]+tip[0]-c1[0],base[1]+tip[1]-c1[1]],tip],[base,middle,middle,tip],[palette[0],palette[1]-5,palette[2]-7],110,false);
  }
  let pollenStart=0, pattern=patterns.poppy;
  function build(pattern) {
    stitches.length=guides.length=0;
    seed=41;
    const {stem,heart,pollen,leaves,petals}=pattern;
    guides.push([stem]);
    for(let i=0;i<175;i++){
      const a=curve(stem,i/175), b=curve(stem,Math.min(1,(i+4)/175));
      stitches.push({a:[a[0]-2,a[1]],b:[b[0]+2,b[1]],m:a,color:i%2?'#8d955e':'#66704a',width:2.2});
    }
    for(const args of leaves)leaf(...args);
    for(const [rim,base,palette] of petals)
      part(rim,[base,[base[0]-5,base[1]-3],[heart[0]+5,heart[1]+3],heart],palette,320,true);
    pollenStart=stitches.length;
    for(let i=0;i<156;i++){
      const t=i*2.39996,r=Math.sqrt(i/156);
      const x=heart[0]+r*pollen[0]*Math.cos(t),y=heart[1]+r*pollen[1]*Math.sin(t);
      stitches.push({a:[x,y],m:[x+3,y-6],b:[x+1.5,y-3],width:2.5,color:i%4?'#d0a55e':'#f1daa0'});
    }
  }
  function path(c, pts){c.moveTo(...pts[0]);c.bezierCurveTo(...pts[1],...pts[2],...pts[3]);}
  function line(c,a,m,b,color,width){
    c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...m,...b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function sew(s,i){
    let fiber=s.color;
    if(s.silk){
      const [h,saturation,light,grain]=s.silk;
      fiber=cloth.createLinearGradient(...s.a,...s.b);
      const dye=(delta)=>'hsl('+h+' '+saturation+'% '+(light+delta)+'%)';
      fiber.addColorStop(0,dye(12));fiber.addColorStop(.17,dye(2));
      fiber.addColorStop(.32+grain*.15,dye(6));fiber.addColorStop(.72,dye(-3));
      fiber.addColorStop(1,dye(-19));
    }
    line(cloth,s.a,s.m,s.b,fiber,s.width);
    if(i%3===0)line(cloth,s.a,s.m,s.b,'rgba(255,230,203,.29)',.72);
  }
  function needleAt(x,y,phase,color){
    const lift=Math.sin(phase*Math.PI),tail=[x-111-lift*13,y-43-lift*15];
    ctx.beginPath();ctx.moveTo(x-8,y+3);
    ctx.bezierCurveTo(x-52,y+43+lift*15,tail[0]-68,tail[1]-24,tail[0],tail[1]);
    ctx.strokeStyle=color;ctx.lineWidth=1.9;ctx.stroke();
    const silver=ctx.createLinearGradient(tail[0],tail[1],x,y);
    silver.addColorStop(0,'#888389');silver.addColorStop(.21,'#eee5db');silver.addColorStop(.66,'#fffaf4');silver.addColorStop(1,'#9b8e88');
    line(ctx,tail,[(tail[0]+x)/2,(tail[1]+y)/2],[x,y],silver,2.7);
    ctx.save();ctx.translate(...tail);ctx.rotate(.43);ctx.strokeStyle='#d8d3c6';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(0,0,4,1.2,0,0,2*Math.PI);ctx.stroke();ctx.restore();
  }
  const outlineTime=1200, sewTime=5050, end=outlineTime+sewTime;
  let time=0,drawn=0,last=0,raf=0,visible=false,paused=reduced.matches;
  const studio=document.querySelector('#studio');
  const choices=[...studio.querySelectorAll('[data-pattern]')];

  const drafts=new Map();
  function drawMatchedPattern(specimen){
    const {art,tracing,frame,cells,scale,finish,needle}=specimen;
    const count=Math.floor(Math.min(1,Math.max(0,time-outlineTime)/sewTime)*cells.length);
    if(count<drawn){
      cloth.clearRect(0,0,canvas.width,canvas.height);drawn=0;
    }
    for(;drawn<count;drawn++){
      const {x,y,w,h}=cells[drawn];
      const left=Math.round(x*scale),top=Math.round(y*scale);
      cloth.drawImage(art,x,y,w,h,frame.x+left,frame.y+top,
        Math.round((x+w)*scale)-left,Math.round((y+h)*scale)-top);
    }
    ctx.clearRect(0,0,canvas.width,canvas.height);
    let draftCanvas=drafts.get(specimen);
    if(!draftCanvas){
      // Keep the tracing's filter off the per-frame needle loop.
      draftCanvas=document.createElement('canvas');
      draftCanvas.width=canvas.width;draftCanvas.height=canvas.height;
      const draft=draftCanvas.getContext('2d');
      draft.filter='brightness(1.65) drop-shadow(0 0 .67px #c9b39090)';
      draft.drawImage(tracing,frame.x,frame.y,frame.width,frame.height);
      drafts.set(specimen,draftCanvas);
    }
    ctx.drawImage(draftCanvas,0,0);
    ctx.drawImage(backing,0,0);
    if(time<outlineTime){
      const t=time/outlineTime;
      const y=frame.y+frame.height*(.94-.69*t);
      const x=frame.x+frame.width*(needle+.07*Math.sin(Math.PI*t));
      if(time>0)needleAt(x,y,(time%170)/170,pattern.thread);
    }else if(count<cells.length){
      const {x,y,phase}=cells[count];
      const silk=phase===0?'#9c9b69':phase===7?'#e3bf7e':pattern.thread;
      needleAt(frame.x+(x+4)*scale,frame.y+(y+4)*scale,(time%170)/170,silk);
    }
    setStage(time<outlineTime?0:count<finish?1:2);
  }
  function setStage(stage){
    stages.forEach((el,i)=>el.classList.toggle('on',i===stage));
  }
  function draw(){
    const specimen=stitchPatterns[studio.dataset.stitchPattern];
    if(specimen.art.naturalWidth&&specimen.tracing.naturalWidth){
      drawMatchedPattern(specimen);return;
    }
    const count=Math.min(stitches.length,Math.floor(Math.max(0,time-outlineTime)/sewTime*stitches.length));
    if(count<drawn){cloth.clearRect(0,0,canvas.width,canvas.height);drawn=0;}
    for(;drawn<count;drawn++)sew(stitches[drawn],drawn);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(const edges of guides){
      ctx.beginPath();for(const edge of edges)path(ctx,edge);
      ctx.lineWidth=1.5;ctx.strokeStyle='#a88d7c66';ctx.stroke();
    }
    if(time<outlineTime){
      const edges=guides.flat(),u=time/outlineTime*edges.length;
      for(let i=0;i<Math.ceil(u);i++){
        const pts=edges[i];ctx.beginPath();ctx.moveTo(...pts[0]);
        const f=Math.min(1,u-i);
        for(let j=1;j<=30;j++)ctx.lineTo(...curve(pts,j/30*f));
        ctx.strokeStyle=pattern.thread;ctx.lineWidth=1.6;ctx.stroke();
      }
      const tip=curve(edges[Math.min(edges.length-1,Math.floor(u))],u%1);needleAt(...tip,u%1,pattern.thread);
    }else{
      ctx.drawImage(backing,0,0);
      if(count<stitches.length){const s=stitches[count];needleAt(...s.a,(time%160)/160,s.color);}
    }
    setStage(time<outlineTime?0:count<pollenStart?1:2);
  }
  function tick(now){
    time=Math.min(end,time+(last?Math.min(90,now-last):0));
    last=now;draw();
    if(time<end)raf=requestAnimationFrame(tick);
    else sync();
  }
  function sync(){
    cancelAnimationFrame(raf);last=0;
    button.textContent=time===end?'重看刺绣':paused?'继续刺绣':'暂停刺绣';
    if(time<end&&visible&&!document.hidden&&!dialog.open&&!paused&&!studio.hasAttribute('data-tracing'))raf=requestAnimationFrame(tick);
  }
  button.onclick=()=>{
    if(time===end){time=0;paused=false;draw();}
    else paused=!paused;
    sync();
  };
  function preference(){paused=reduced.matches;time=paused?end:0;draw();sync();}
  for(const choice of choices)choice.onclick=()=>{
    if(choice.getAttribute('aria-pressed')==='true')return;
    const key=choice.dataset.pattern;
    studio.dataset.stitchPattern=key;
    stitchPatterns[key].load();
    pattern=patterns[key];build(pattern);
    cloth.clearRect(0,0,canvas.width,canvas.height);drawn=0;
    choices.forEach(el=>el.setAttribute('aria-pressed',String(el===choice)));
    studio.style.setProperty('--silk',pattern.thread);
    studio.querySelector('.sewing-note').textContent=pattern.note;
    canvas.setAttribute('aria-label',pattern.title+'刺绣');
    preference();
    studio.dispatchEvent(new Event('stitch-pattern-change'));
  };
  studio.dataset.stitchPattern='poppy';
  studio.addEventListener('stitch-fold-change',()=>{
    if(studio.hasAttribute('data-tracing')&&!paused){
      time=0;draw();
    }
    sync();
  });
  for(const [key,specimen] of Object.entries(stitchPatterns)){
    for(const image of [specimen.art,specimen.tracing])image.addEventListener('load',()=>{
      if(studio.dataset.stitchPattern===key&&specimen.art.naturalWidth&&specimen.tracing.naturalWidth){
        cloth.clearRect(0,0,canvas.width,canvas.height);drawn=0;draw();
      }
    });
  }
  build(pattern);
  new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.35;if(visible)stitchPatterns[studio.dataset.stitchPattern].load();sync();},{threshold:[0,.35]}).observe(canvas);
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',preference);preference();
})();
