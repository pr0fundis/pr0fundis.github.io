// Source for the six static WebP assets. This script is not loaded by the site.
// In a browser, call drawSilk(canvas, name, scale) on a fresh canvas.
// Export via canvas.toBlob(callback, 'image/webp', quality).
// garland: scale 1 and 2 (@2x), corolla / spray / lace: scale 2, quality .94.
// velvet: scale 1, quality .70. Do not overwrite iris.webp (the purple iris).
// Procedural embroidery sheets for 深处花房. All coordinates are in design pixels.
function drawSilk(canvas,name,scale=2) {
  const [width,height]={garland:[840,560],lace:[320,56],spray:[480,480],velvet:[512,512],corolla:[356,356]}[name];
  canvas.width=width*scale; canvas.height=height*scale;
  const c=canvas.getContext('2d');
  c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
  let seed=49031;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {sin,cos,PI,pow,round}=Math,tau=2*PI;
  const palettes={
    gold:['#5e351c','#b87937','#f5c77a','#fff3bf'],
    green:['#102e2a','#396451','#85a878','#dbd992'],
    jade:['#082028','#17635d','#63ab93','#b8d6a3'],
    cream:['#95714c','#dabd8c','#f7e8c6','#fffdeb'],
    red:['#471123','#a91624','#ed4930','#ffb071'],
    ruby:['#370e20','#861129','#cc2332','#ff6a43'],
    rose:['#571a24','#bc493c','#e77752','#ffc28e']
  };
  function grad(x,y,X,Y,colors) {
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function line(x,y,X,Y,color,w=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function dot(x,y,r,fill) {
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill();
  }
  function bead(x,y,r,dye='gold'){
    const [a,b,d,e]=palettes[dye];
    dot(x+.6,y+1,r+.45,'#08090a99');
    dot(x,y,r,grad(x-r*.65,y-r*.7,x+r*.65,y+r*.7,[b,e,d,b,a]));
    dot(x-r*.3,y-r*.38,r*.21,e);
  }
  function pose(x,y,angle,fn){
    c.save();c.translate(x,y);c.rotate(angle);fn();c.restore();
  }
  function silkPath(path,weight=2,dye='gold'){
    const [a,b,d,e]=palettes[dye];
    const curve=new Path2D(path);
    c.save();c.translate(0,1.7);c.lineWidth=weight+1;c.strokeStyle='#05060890';c.stroke(curve);c.restore();
    c.strokeStyle=a;c.lineWidth=weight+.85;c.stroke(curve);
    c.strokeStyle=b;c.lineWidth=weight;c.stroke(curve);
    c.strokeStyle=d;c.lineWidth=weight*.57;c.stroke(curve);
    c.setLineDash([.75,1.8]);c.strokeStyle=e;c.lineWidth=weight*.34;c.stroke(curve);c.setLineDash([]);
  }
  // The two sides of a leaf catch light at different points of the same stitch.
  function leaf(x,y,angle,len,w,bend,dye='green'){
    const [a,b,d,e]=palettes[dye];
    pose(x,y,angle,()=>{
      function rib(t){return bend*sin(t*PI)*(.8+.35*t);}
      function edge(t){return pow(sin(t*PI),.89)*w*(1.23-.49*t)*(.965+.032*cos(t*61));}
      for(const sign of [-1,1]){
        const p=new Path2D();p.moveTo(0,0);
        for(let i=0;i<=100;i++){const t=i/100;p.lineTo(t*len,rib(t)+sign*edge(t));}
        for(let i=100;i>=0;i--){const t=i/100;p.lineTo(t*len,rib(t));}
        c.fillStyle=a;c.fill(p);
        for(let i=0;i<len*1.9;i++){
          const t=i/(len*1.9),u=t-.18*sin(t*PI),sx=len*u,sy=rib(u);
          const X=len*t,Y=rib(t)+sign*edge(t);
          const colors=sign<0?[a,b,d,e,d,b,d]:[a,a,b,d,b,b,a];
          const dye=grad(sx,sy,X,Y,colors);
          c.globalAlpha=.45+rand()*.55;
          line(sx,sy,X,Y,dye,1.32);
          if(i%5===0)line(sx,sy,X,Y,rand()<.5?'#fff5bb69':'#16091199',.47);
        }
        c.globalAlpha=1;
      }
      c.beginPath();c.moveTo(0,0);
      for(let i=1;i<=60;i++)c.lineTo(len*i/60,rib(i/60));
      c.strokeStyle=b;c.lineWidth=1.5;c.stroke();c.lineWidth=.58;c.strokeStyle=e;c.stroke();
    });
  }
  function petal(x,y,angle,len,w,bend,dye){
    pose(x,y,angle,()=>{
      const [a,b,d,e]=palettes[dye];
      const count=round(w*4.4),phase=rand()*6;
      const pts=[];
      for(let j=0;j<=count;j++){
        const t=j/count,z=2*t-1;
        const fringe=.027*sin(21*t+phase)+.009*sin(87*t)+.017*rand();
        const X=len*(.73+.26*pow(1-z*z,.63)+fringe-.03*cos(14*t)),Y=w*z;
        pts.push([X,Y]);
      }
      c.beginPath();c.moveTo(0,0);for(const pt of pts)c.lineTo(...pt);c.closePath();c.fillStyle=a;c.fill();
      for(let j=0;j<=count;j++){
        const [X,Y]=pts[j],t=j/count;
        const sx=rand()*len*.11, sy=Y*.09;
        const light=.5+.29*sin(t*16+phase)+.15*cos(t*39)+rand()*.21;
        const g=c.createLinearGradient(sx,sy,X,Y);
        g.addColorStop(0,a);g.addColorStop(.34+rand()*.085,b);
        g.addColorStop(.63+.13*sin(t*8),light>.78?e:light>.39?d:b);
        g.addColorStop(.88,light<.3?b:d);g.addColorStop(1,light>.55?e:d);
        c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(X*.64,Y*.45+bend*sin(t*PI),X,Y);
        c.lineWidth=1.5;c.strokeStyle=g;c.stroke();
        c.lineWidth=rand()*.39+.22;c.strokeStyle=rand()<.55?'#26081a70':'#fff5b96b';c.stroke();
      }
    });
  }
  function bloom(x,y,r,n=6,dye='red',tilt=0){
    pose(x,y,tilt,()=>{
      c.scale(1,.9);
      dot(0,0,r*.78,palettes[dye][0]);
      for(let i=0;i<n;i++){
        const len=r*(.88+.17*rand());
        petal(0,0,(i*2%n+Math.floor(i/(n/2)))*tau/n,len,len*(n===6?.56:.41),r*(rand()-.5)*.45,dye==='red'&&i<3?'ruby':dye);
      }
      if(r>30)for(let i=0;i<5;i++)
        petal(0,0,i*tau/5+.4,r*(.49+.16*rand()),r*.39,6*sin(i*3),dye==='red'?'ruby':dye);
      dot(0,0,r*.24,'#25161d');
      for(let i=0;i<r*1.1;i++){
        const a=i*2.39996,l=r*(.25+rand()*.14);
        line(0,0,l*cos(a),l*sin(a),'#e19748',.82);
        bead(l*cos(a),l*sin(a),.7+r*.021);
      }
      dot(0,0,r*.182,'#172222');
      for(let i=0;i<r*.58;i++){
        const a=i*2.39996,l=r*.16*Math.sqrt(i/(r*.58));
        bead(l*cos(a),l*sin(a),.6+r*.017,rand()<.7?'jade':'gold');
      }
    });
  }
  function star(x,y,r){
    pose(x,y,0,()=>{
      for(let i=0;i<8;i++){
        const l=i%2?r:r*.52;c.rotate(PI/4);
        c.beginPath();c.moveTo(-r*.115,0);c.lineTo(0,l);c.lineTo(r*.115,0);
        c.fillStyle=grad(-r*.11,0,r*.12,0,['#ae6e33','#fff3bb','#d2934c']);c.fill();
      }
      bead(0,0,r*.18);
    });
  }
  function twig(x,y,angle,length,arch,dye='green'){
    pose(x,y,angle,()=>{
      silkPath('M0 0 Q'+length*.53+' '+arch+' '+length+' 0',1.55);
      for(let i=0;i<9;i++){
        const t=i/10,s=i%2?1:-1;
        const len=length*(.4-.17*t);
        leaf(length*t,2*arch*t*(1-t),s*(.88-t*.27)+Math.atan2(2*arch*(1-2*t),length),len,len*.145,s*len*.18,i%4===3?'gold':dye);
      }
      bead(length,0,3);
    });
  }
  if(name==='garland'){
    // A pair of unequal sprays, leaving the centre clear for the moving pupil.
    for(const side of [-1,1]){
      for(let j=-32;j<=32;j++){
        const a=j*.039,u=sin(a),v=cos(a);
        const x=420+u*305,y=280+side*116*v**1.55+u*18;
        const length=(j%4===0?83:j%2===0?58:31)*(.8+rand()*.29);
        const X=x+u*length*.68,Y=y+side*v*length;
        line(x,y,X,Y,grad(x,y,X,Y,['#8c582942','#d08e45','#ffe0a1','#9b5c31']),j%4===0?1.65:.95);
        if(j%4===0)bead(X,Y,2.9);
        if(j%2===0)bead(x+(X-x)*.52,y+(Y-y)*.52,1.75);
      }
    }
    for(let i=0;i<360;i++){
      const a=rand()*tau,r=.81+rand()*.22;
      dot(420+380*r*cos(a),280+250*r*sin(a),rand()*1.21+.24,rand()<.3?'#fdd995cb':'#ca994c84');
    }
    for(const side of [0,1])pose(420,280,side*PI,()=>{
      c.translate(-420,-280);
      silkPath('M80 287 C26 119 210 37 357 104 C387 118 417 94 421 62',2.3);
      silkPath('M77 287 C12 194 102 148 140 155 C202 166 213 68 297 60 C340 56 336 87 316 79 C303 74 316 60 320 71',1.4);
      silkPath('M98 280 C44 221 11 318 83 351 C136 373 233 377 248 461',2.7);
      silkPath('M89 291 C30 260 45 327 74 323 C99 320 88 295 78 306',1.4);
      silkPath('M182 162 C207 91 272 112 286 146 C296 166 276 176 266 162 C260 153 275 143 277 155',1.65);
      silkPath('M66 211 Q103 195 135 231 Q157 256 176 221',1.7);
      twig(182,128,-.58,106,-26,'jade');
      twig(160,380,.5,105,-13,'green');
      twig(189,115,-2.66,82,19,'gold');
      leaf(132,202,2.85,73,13,-12,'green');
      leaf(103,246,-.4,75,11,5,'gold');
      leaf(91,231,-2.3,79,14,13,'jade');
      leaf(93,337,.1,87,19,14,'green');
      leaf(128,350,1.02,72,11,8,'gold');
      leaf(154,363,-.1,62,13,-9,'jade');
      leaf(228,123,-.33,73,12,9,'green');
      leaf(312,92,.16,67,9,9,'gold');
      leaf(354,102,-.87,62,9,4,'green');
      for(const [x,y,r] of [[145,99,4],[252,94,5],[247,80,3],[305,100,3],[92,196,3.5],[36,240,4],[99,374,4],[111,367,3],[222,443,4],[369,67,3.3]])bead(x,y,r,'rose');
      bloom(99,343,23,8,'cream',.41);
      bloom(267,87,side?14:18,8,'cream',-.25);
      bloom(174,154,side?58:66,6,'red',side?.26:-.3);
      bloom(219,208,side?22:16,8,'cream',.1);
      star(379,52,10);star(53,138,12);star(248,46,9);star(31,337,8);
      for(let y=55;y<135;y+=8)bead(420,y,1.5);
      star(420,68,27);
      star(420,118,7);
    });
  }
  if(name==='corolla'){
    c.translate(178,178);
    dot(0,0,177,'#1b1014');
    for(let i=0;i<12;i++){
      const a=(i*5%12)*tau/12;
      petal(0,0,a,153+rand()*12,51,28*sin(a*6+.52),i%2?'red':'ruby');
    }
    for(let i=0;i<10;i++){
      const a=(i*3%10)*tau/10+.2;
      petal(0,0,a,107+rand()*22,46,16*sin(a*3),i%2?'ruby':'red');
    }
    dot(0,0,73,'#29111c');
    for(let j=0;j<114;j++){
      const a=j*2.39996,r=73+rand()*28;
      line(44*cos(a),44*sin(a),r*cos(a),r*sin(a),j%2?'#f8b351':'#bb6724',1.4);
      bead(r*cos(a),r*sin(a),rand()*2.6+1.8);
    }
    for(let j=0;j<76;j++)bead(68*cos(j/76*tau),68*sin(j/76*tau),2.1,'rose');
  }
  if(name==='spray'){
    silkPath('M471 469 C435 353 357 377 312 310 S394 144 310 45 C278 6 223 55 266 74 C290 82 288 48 273 58',2.3);
    silkPath('M457 459 C313 339 202 491 101 329 Q35 220 28 306',1.9);
    silkPath('M465 465 C390 391 245 333 176 245 C145 200 141 129 64 111',1.7);
    twig(414,393,-1.92,124,13,'green');
    twig(312,310,-1.82,156,31,'jade');
    twig(324,130,-1.45,83,17,'gold');
    twig(289,401,-2.75,136,-19,'green');
    twig(210,393,-2.86,113,-10,'jade');
    twig(166,209,-2.58,146,22,'green');
    leaf(337,350,-1.71,143,24,14,'jade');
    leaf(325,345,-2.94,122,27,12,'green');
    leaf(186,251,-1.14,137,22,-16,'gold');
    leaf(176,250,-2.6,116,26,-17,'jade');
    leaf(126,353,-2.12,99,19,-8,'gold');
    leaf(328,192,-2.2,103,21,-13,'green');
    bloom(302,318,57,6,'red',.3);
    bloom(152,364,28,8,'cream',.1);
    bloom(320,175,22,8,'cream',.52);
    bloom(166,221,42,6,'ruby',.2);
    for(const [x,y,r] of [[56,365,9],[106,196,11],[248,105,14],[387,172,8],[40,102,7],[228,320,7]])star(x,y,r);
  }
  if(name==='lace'){
    for(let i=0;i<4;i++){
      const x=i*80;
      silkPath('M'+x+' 28 c20 -22 60 -22 80 0',1.65,'ruby');
      silkPath('M'+x+' 28 c20 22 60 22 80 0',1.65,'ruby');
      star(x+40,28,8);
      leaf(x+9,28,-.18,20,3,-.55,'green');
      leaf(x+71,28,PI-.18,20,3,-.55,'green');
      bead(x+4,28,2.8,'ruby');bead(x+76,28,2.8,'ruby');
    }
  }
  if(name==='velvet'){
    // Interlaced repeat with alternating warp and weft. No seams at the tile edges.
    for(let y=0;y<512;y+=4)for(let x=0;x<512;x+=4){
      const v=round(55+rand()*114+18*cos(tau*x/32)+10*sin(tau*y/128));
      c.fillStyle='rgb('+v+','+v+','+v+')';
      if(((x+y)/4)%2)c.fillRect(x,y+1,4,1.3);
      else c.fillRect(x+1,y,1.4,4);
      dot(x+rand()*4,y+rand()*4,.66,'#eadca390');
    }
  }
}
