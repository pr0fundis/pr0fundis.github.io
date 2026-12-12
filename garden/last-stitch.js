function bindLastStitch(about) {
  const canvas=about.querySelector('.last-stitch');
  const ctx=canvas.getContext('2d');
  const pin=about.querySelector('.end-pin');
  if(!ctx)return ()=>{};
  const clamp=n=>Math.max(0,Math.min(1,n));
  const mix=(a,b,t)=>a+(b-a)*t;

  // Sample the curve once per layout and use its length to advance the needle evenly.
  function makePath(width,endX,endY,gutter) {
    const right=bindingThread.edge(width,gutter);
    const points=[{x:right,y:1,distance:0}];
    function curve(x1,y1,x2,y2,x3,y3){
      const start=points.at(-1);
      for(let i=1;i<=36;i++){
        const t=i/36,s=1-t,previous=points.at(-1);
        const x=s*s*s*start.x+3*s*s*t*x1+3*s*t*t*x2+t*t*t*x3;
        const y=s*s*s*start.y+3*s*s*t*y1+3*s*t*t*y2+t*t*t*y3;
        points.push({x,y,distance:previous.distance+Math.hypot(x-previous.x,y-previous.y)});
      }
    }
    const corner=Math.max(4,endY-18);
    curve(right,corner*.28,right,corner*.74,right,corner);
    curve(right,corner+13,right-11,endY-2,right-25,endY-2);
    const slack=Math.min(95,(right-endX)*.23);
    curve(mix(right,endX,.4),endY-3,mix(right,endX,.66),endY+slack,endX,endY);
    return points;
  }

  let geometry='',lastProgress=-1,points=[];
  function draw(box, viewportHeight, reduced, override) {
    if(box.top>viewportHeight && !reduced)return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width || !height)return;
    const hole=pin.getBoundingClientRect();
    const endX=hole.left+hole.width/2-box.left;
    const endY=hole.top+hole.height/2-box.top;
    const gutter=parseFloat(getComputedStyle(about).paddingLeft);
    const key=[width,height,endX.toFixed(1),endY.toFixed(1),gutter,devicePixelRatio].join('/');
    if(key!==geometry){
      const dpr=Math.min(devicePixelRatio,1.5);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
      points=makePath(width,endX,endY,gutter);
      geometry=key;lastProgress=-1;
    }
    const visible=Math.max(0,Math.round(viewportHeight-box.top));
    const vertical=Math.max(1,endY-20);
    const normal=reduced?1:visible<vertical
      ? .68*visible/vertical
      : .68+.32*clamp((visible-vertical)/Math.max(62,viewportHeight-vertical-18));
    const p=override??normal;
    draw.progress=p;
    if(p===lastProgress)return;
    lastProgress=p;ctx.clearRect(0,0,width,height);
    if(!p)return;
    const length=points.at(-1).distance;
    const turn=points[72].distance;
    const distance=p<.68 ? turn*p/.68 : mix(turn,length,clamp((p-.68)/.2));
    let i=1;
    ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
    for(;i<points.length-1&&points[i].distance<distance;i++)ctx.lineTo(points[i].x,points[i].y);
    const prev=points[i-1], next=points[i];
    const t=(distance-prev.distance)/(next.distance-prev.distance);
    const x=mix(prev.x,next.x,t),y=mix(prev.y,next.y,t);
    ctx.lineTo(x,y);ctx.lineJoin='round';ctx.lineCap='round';
    ctx.strokeStyle='#0d070c';ctx.lineWidth=4.3;ctx.stroke();
    ctx.strokeStyle=bindingThread.silk;ctx.lineWidth=2.3;ctx.stroke();
    ctx.strokeStyle=bindingThread.glint;ctx.lineWidth=.7;ctx.setLineDash([1.2,4]);ctx.stroke();ctx.setLineDash([]);

    // The same short tacks hold the red thread against the cover and the cloth edge.
    ctx.beginPath();
    for(let j=7;j<36&&points[j].distance<distance-5;j+=7){
      const tack=points[j];
      ctx.moveTo(tack.x-3.8,tack.y+2);ctx.lineTo(tack.x+3.8,tack.y-2);
    }
    ctx.strokeStyle='#bc696c';ctx.lineWidth=.95;ctx.stroke();

    const finish=clamp((p-.88)/.12);
    if(finish>0){
      // Let the last length of silk double back over all three stems.
      const k=pin.parentElement.clientWidth/520;
      ctx.save();ctx.translate(x,y);ctx.scale(k,k);
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.bezierCurveTo(-42,-13,-45,10,3,6);
      ctx.bezierCurveTo(43,3,40,-14,0,0);
      ctx.bezierCurveTo(-77,-59,-81,15,0,0);
      ctx.bezierCurveTo(73,-48,65,21,0,0);
      ctx.moveTo(0,0);ctx.bezierCurveTo(-3,37,-77,19,-85,58);
      ctx.moveTo(0,0);ctx.bezierCurveTo(32,7,20,55,62,56);
      ctx.setLineDash([640*finish,680]);
      ctx.strokeStyle='#530f1c';ctx.lineWidth=5;ctx.stroke();
      ctx.strokeStyle='#ee655d';ctx.lineWidth=3.5;ctx.stroke();
      ctx.strokeStyle='#ffb98b';ctx.lineWidth=1;ctx.stroke();
      ctx.restore();
    }
    if(p<.97){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(next.y-prev.y,next.x-prev.x));
      ctx.globalAlpha=1-finish;
      ctx.beginPath();ctx.moveTo(-19,0);ctx.lineTo(2,0);
      ctx.strokeStyle='#f2d9c5';ctx.lineWidth=1.65;ctx.stroke();
      ctx.beginPath();ctx.ellipse(-17,0,2.3,1.05,0,0,Math.PI*2);ctx.stroke();
      ctx.restore();
    }
  };
  return draw;
}
