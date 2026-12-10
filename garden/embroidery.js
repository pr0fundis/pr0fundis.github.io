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
  const stem=[[202,690],[220,573],[352,467],[409,309]];
  guides.push([stem]);
  for(let i=0;i<175;i++){
    const a=curve(stem,i/175), b=curve(stem,Math.min(1,(i+4)/175));
    stitches.push({a:[a[0]-2,a[1]],b:[b[0]+2,b[1]],m:a,color:i%2?'#8d955e':'#66704a',width:2.2});
  }
  function leaf(base,tip,c1,c2,palette) {
    const middle=[(base[0]+tip[0])/2,(base[1]+tip[1])/2];
    part([base,c1,c2,tip],[base,middle,middle,tip],palette,110,false);
    part([base,[base[0]+tip[0]-c2[0],base[1]+tip[1]-c2[1]],[base[0]+tip[0]-c1[0],base[1]+tip[1]-c1[1]],tip],[base,middle,middle,tip],[palette[0],palette[1]-5,palette[2]-7],110,false);
  }
  leaf([270,540],[140,442],[204,546],[156,481],[85,25,41]);
  leaf([293,510],[397,427],[331,505],[385,484],[77,25,44]);
  leaf([222,621],[152,565],[180,628],[153,590],[93,18,37]);
  const heart=[408,316];
  function petal(rim, base, palette) {
    part(rim,[base,[base[0]-5,base[1]-3],[heart[0]+5,heart[1]+3],heart],palette,320,true);
  }
  petal([[312,255],[260,185],[335,106],[390,147]],[385,313],[351,46,37]);
  petal([[351,172],[345,120],[454,72],[481,174]],[393,311],[352,59,43]);
  petal([[453,171],[505,110],[586,180],[548,249]],[405,310],[351,63,45]);
  petal([[548,236],[618,280],[516,363],[459,344]],[415,316],[355,61,44]);
  petal([[307,226],[245,230],[254,337],[332,345]],[391,307],[353,57,50]);
  petal([[324,340],[310,399],[422,422],[455,339]],[395,314],[350,44,62]);
  const pollenStart=stitches.length;
  for(let i=0;i<156;i++){
    const t=i*2.39996,r=Math.sqrt(i/156)*30, x=heart[0]+r*Math.cos(t),y=heart[1]+r*.63*Math.sin(t);
    stitches.push({a:[x,y],m:[x+3,y-6],b:[x+1.5,y-3],width:2.5,color:i%4?'#d0a55e':'#f1daa0'});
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
  const outlineTime=1400, sewTime=5600, holdTime=2100;
  let time=0,drawn=0,last=0,raf=0,visible=false,paused=reduced.matches;
  function draw(){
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
        ctx.strokeStyle='#bd777a';ctx.lineWidth=1.6;ctx.stroke();
      }
      const tip=curve(edges[Math.min(edges.length-1,Math.floor(u))],u%1);needleAt(...tip,u%1,'#ad6573');
    }else{
      ctx.drawImage(backing,0,0);
      if(count<stitches.length){const s=stitches[count];needleAt(...s.a,(time%160)/160,s.color);}
    }
    const stage=time<outlineTime?0:count<pollenStart?1:2;
    stages.forEach((el,i)=>el.classList.toggle('on',i===stage));
  }
  function tick(now){
    time=(time+(last?Math.min(90,now-last):0))%(outlineTime+sewTime+holdTime);
    last=now;draw();raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);last=0;
    button.textContent=paused?(time>=outlineTime+sewTime?'重看刺绣':'继续刺绣'):'暂停刺绣';
    if(visible&&!document.hidden&&!dialog.open&&!paused)raf=requestAnimationFrame(tick);
  }
  button.onclick=()=>{if(paused&&time>=outlineTime+sewTime)time=0;paused=!paused;sync();};
  function preference(){paused=reduced.matches;time=paused?outlineTime+sewTime:0;draw();sync();}
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:.15}).observe(canvas);
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',preference);preference();
})();