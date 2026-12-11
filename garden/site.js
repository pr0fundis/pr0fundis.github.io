(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const items = {
    iris: {
      title:'失名王座', type:'鸢尾 · 回合制游戏', accent:'#d5baf0', dark:'#191423',
      description:'看破虚招，踩准金色刻度，用一次完美招架接出反击。',
      facts:[['战斗','招架、破势、证人援助'],['花样','鸢尾的剑形叶，呼应宫城折刃']],
      action:'看实战片段', summary:'11 秒 · 低配挑战', heading:'折刃入宫', clip:'throne', caption:'截自低配角色对阵首领的实战录像。'
    },
    poppy: {
      title:'第三声铃·幕后', type:'虞美人 · 代码短片', accent:'#ed9395', dark:'#261016',
      description:'一座木偶剧场，一截红线，三声铃响。用代码编排灯光、机关和演员动作。',
      facts:[['全片','78 秒 · 剧场恐怖'],['花样','虞美人的暗红花瓣，像垂下的幕布']],
      action:'看舞台片段', summary:'11 秒 · 保留原声', heading:'铃响之前', clip:'stage', caption:'节选自原片，保留舞台音效与原声。'
    },
    magnolia: {
      title:'离线密匣', type:'白玉兰 · 桌面工具', accent:'#e8d4a7', dark:'#17211d',
      description:'一个本地加密工具。文本、文件和保险库记录，都能离线加密与恢复。',
      facts:[['处理位置','本机'],['花样','白玉兰的合抱花瓣，像一封收好的信']],
      action:'看使用流程', summary:'3 步 · 写入、封存、恢复', heading:'一段文字怎样被收好', steps:[
        ['写下原文','在本地输入需要保存的文字，或选取要处理的文件。'],
        ['用口令封存','设置口令，由程序生成密文。密文可以另存或传递。'],
        ['在本地恢复','在解密界面打开密文，输入对应口令，取回原来的内容。']]
    }
  };
  const names=Object.keys(items), dialog=$('#project'), field=$('.flower-field'), marks=$('.marks');
  const fragments=Object.fromEntries(names.map(name=>[name,document.createDocumentFragment()]));
  let active=null, trigger=null, clip=null, origin=null;
  document.addEventListener('click',event=>{
    const link=event.target.closest('.plate,.sample');
    if(link instanceof HTMLAnchorElement && Object.hasOwn(items,link.hash.slice(1))){
      trigger=link;
      const r=link.getBoundingClientRect();
      origin=event.detail?{x:event.clientX,y:event.clientY}:{x:r.left+r.width/2,y:r.top+r.height/2};
    }
  });
  function go(id){location.hash=id;}
  function fillEvidence(item){
    const box=$('.evidence-content');box.replaceChildren();$('.evidence h3').textContent=item.heading;
    if(item.clip){
      clip=document.createElement('video');clip.playsInline=true;clip.preload='none';clip.poster='garden/'+item.clip+'.webp';clip.src='garden/'+item.clip+'.mp4';clip.setAttribute('aria-label',item.heading+'，作品片段');
      const play=document.createElement('button'),caption=document.createElement('span');play.className='film-control';play.textContent='播放片段';
      caption.className='film-caption';caption.textContent=item.caption;
      play.onclick=()=>{if(clip.paused){clip.play().catch(()=>{caption.textContent='片段暂时无法播放，请重新加载页面。';});}else clip.pause();};
      clip.onplay=()=>play.textContent='暂停片段';clip.onpause=e=>play.textContent=e.currentTarget.ended?'再看一次':'继续播放';
      box.append(clip,play,caption);
    }else{
      const flow=document.createElement('div');flow.className='flow';
      item.steps.forEach(([title,desc])=>{const part=document.createElement('div'),name=document.createElement('b'),p=document.createElement('p');name.textContent=title;p.textContent=desc;part.append(name,p);flow.append(part);});box.append(flow);
    }
  }
  function keepGarden(){
    if(!active)return;
    clip?.pause();clip=null;
    for(const ring of marks.querySelectorAll('.ripple'))ring.remove();
    for(const cluster of marks.children)cluster.classList.add('rooted');
    fragments[active].append(...marks.children);
  }
  let exitAnimation=null, retiringPage=null, journey=null;
  const evidence=$('.evidence');
  const evidenceThread=attachEvidenceThread(dialog,evidence,motion);
  function snapshotPage(previous, next){
    if(motion.matches)return;
    const ghost=document.createElement('div');
    ghost.className='folio-leaves';ghost.inert=true;ghost.setAttribute('aria-hidden','true');
    ghost.dataset.turn=next;ghost.style.setProperty('--scene',items[previous].dark);
    ghost.style.setProperty('--accent',items[previous].accent);
    const split=next==='poppy';
    const source=$('.project-intro');
    for(let i=0;i<(split?2:1);i++){
      const leaf=document.createElement('div');leaf.className='folio-leaf';
      const print=source.cloneNode(true);
      for(const el of print.querySelectorAll('[id]'))el.removeAttribute('id');
      leaf.append(print);ghost.append(leaf);
    }
    dialog.append(ghost);retiringPage=ghost;
    ghost.lastElementChild.addEventListener('animationend',e=>{
      if(e.target!==ghost.lastElementChild)return;
      ghost.remove();if(retiringPage===ghost)retiringPage=null;
    });
  }
  function endTurn(){
    journey?.cancel();journey=null;
    retiringPage?.remove();retiringPage=null;
    for(const el of [dialog,$('.project-flower'),$('.project-copy')])
      for(const animation of el.getAnimations())animation.cancel();
  }
  function route(){
    const id=location.hash.slice(1),item=Object.hasOwn(items,id)?items[id]:null;
    if(!item){if(dialog.open)leaveProject(false);return;}
    if(exitAnimation){const interrupted=exitAnimation;exitAnimation=null;interrupted.cancel();}
    if(active===id&&dialog.open){evidenceThread.resume();return;}
    endTurn();
    const switching=dialog.open;
    if(switching){snapshotPage(active,id);keepGarden();}
    else if(!trigger)trigger=document.querySelector('.plate[href="#'+id+'"]');
    dialog.dataset.flower=id;
    active=id;marks.append(fragments[id]);dialog.style.setProperty('--accent',item.accent);dialog.style.setProperty('--scene',item.dark);
    $('#project-type').textContent=item.type;$('#project-title').textContent=item.title;$('.project-description').textContent=item.description;
    $('.project-flower').src='garden/'+id+'.webp';$('.plant-hint').hidden=marks.childElementCount>0;
    $('.project-facts').replaceChildren(...item.facts.map(([key,value])=>{const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;row.append(dt,dd);return row;}));
    $('.evidence-action b').textContent=item.action;
    $('.evidence-action small').textContent=item.summary;
    const thumb=$('.evidence-thumb img');
    thumb.hidden=!item.clip;
    if(item.clip)thumb.src='garden/'+item.clip+'.webp';
    else thumb.removeAttribute('src');
    fillEvidence(item);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTo({top:0,behavior:'instant'});$('.close').focus({preventScroll:true});
    if(!motion.matches){
      if(trigger){
        const previousLeaf=switching?retiringPage:null;
        journey=flowerTurn(dialog,trigger,false,0,previousLeaf);
        if(previousLeaf && journey)journey.finished.then(()=>{
          if(retiringPage===previousLeaf)retiringPage=null;
        });
      }
      if(!journey){
        if(!switching)dialog.animate(inkFrames(origin?.x??innerWidth/2,origin?.y??innerHeight/2),{duration:550,easing:'ease-out'});
        $('.project-flower').animate([{transform:'translateY(18px) scale(.91)',opacity:.62},{transform:'none',opacity:1}],{duration:620,easing:'ease-out'});
      }
      $('.project-copy').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:440,delay:170,fill:'backwards'});
    }
    origin=null;
    document.title=item.title+' · 深处花房';
    evidenceThread.select($('.project-flower').src);
  }
  function inkFrames(x,y){
    const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))*1.15;
    return [2,radius].map(r=>{
      const points=Array.from({length:112},(_,i)=>{
        const a=i*Math.PI/56;
        const edge=r*(1+.028*Math.sin(5*a)+.022*Math.cos(17*a)+.01*Math.sin(39*a));
        return (x+edge*Math.cos(a))+'px '+(y+edge*Math.sin(a))+'px';
      });
      return {clipPath:'polygon('+points.join(',')+')'};
    });
  }
  async function leaveProject(explicit){
    if(!dialog.open||exitAnimation)return;
    const startingPoint=retiringPage ? 1 : (journey?.progress??1);
    endTurn();
    const page=active,fromSampler=!!trigger?.closest('.sample-reel');
    const destination=fromSampler?'sampler':'works';
    if(explicit && !fromSampler){
      const r=trigger?.getBoundingClientRect();
      if(!r || r.bottom<0 || r.top>innerHeight)(trigger||$('#works')).scrollIntoView({behavior:'instant',block:'center'});
    }
    const r=trigger?.querySelector('img')?.getBoundingClientRect();
    const x=r?Math.max(0,Math.min(innerWidth,r.left+r.width/2)):innerWidth/2;
    const y=r?Math.max(0,Math.min(innerHeight,r.top+r.height/2)):innerHeight/2;
    if(!motion.matches){
      const anim=(trigger && flowerTurn(dialog,trigger,true,startingPoint,null,evidenceThread.flower())) || dialog.animate(inkFrames(x,y).reverse(),{duration:320,easing:'cubic-bezier(.45,0,.7,.25)',fill:'forwards'});
      evidenceThread.suspend();
      exitAnimation=anim;
      await anim.finished.catch(()=>{});
      if(exitAnimation!==anim)return;
      exitAnimation=null;anim.cancel();
    }
    if(active!==page)return;
    if(explicit)history.replaceState(null,'','#'+destination);
    keepGarden();dialog.close();active=null;document.title='深处花房 · 花间作品集';
    if(explicit||location.hash==='#'+destination)trigger?.focus({preventScroll:true});
    trigger=null;
  }
  $('.close').onclick=()=>leaveProject(true);
  dialog.addEventListener('cancel',e=>{e.preventDefault();leaveProject(true);});
  $('.next-project').onclick=()=>go(names[(names.indexOf(active)+1)%names.length]);
  $('.evidence-jump').onclick=()=>{
    dialog.scrollTo({top:evidence.offsetTop,behavior:motion.matches?'instant':'smooth'});
    evidence.focus({preventScroll:true});
  };
  motion.addEventListener('change',()=>{retiringPage?.remove();retiringPage=null;});
  const stopClip=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)clip?.pause();});stopClip.observe($('.evidence'));
  function plant(x,y){
    const r=field.getBoundingClientRect(),u=(x-r.left)/r.width*100,v=(y-r.top)/r.height*100;
    const group=document.createElement('div');group.className='cluster';const angle=Math.sin(x*.07+y*.12)*13;
    for(const [size,dx,dy,degrees] of [['',0,0,angle],[' tiny',4,6,-angle-12]]){
      const el=document.createElement('img');el.alt='';el.className='mark'+size;el.src='garden/'+active+'.webp';el.style.left=u+dx+'%';el.style.top=v+dy+'%';el.style.setProperty('--angle',degrees+'deg');group.append(el);
    }
    if(active==='iris'){
      for(let j=0;j<5;j++){const star=document.createElement('i');star.className='star';star.style.left=(u+Math.sin(j*2+x)*4)+'%';star.style.top=(v-j*1.9)+'%';group.append(star);}
    }else if(active==='poppy'){
      const filament=document.createElement('i');filament.className='filament';filament.style.left=u+'%';filament.style.top=v+'%';group.append(filament);
    }
    const ring=document.createElement('i');ring.className=active==='magnolia'?'ripple water':'ripple';ring.style.left=u+'%';ring.style.top=v+'%';ring.addEventListener('animationend',()=>ring.remove(),{once:true});group.append(ring);marks.append(group);
    if(marks.children.length>22)marks.firstElementChild.remove();$('.plant-hint').hidden=true;
  }
  $('.plant-button').addEventListener('click',e=>{
    const r=field.getBoundingClientRect();plant(e.detail?e.clientX:r.left+r.width*.62,e.detail?e.clientY:r.top+r.height*.5);
  });
  const cover=$('#home'), lid=$('.blink img'), flower=$('.flower-tug');
  const portrait=$('.portrait');
  let blinkTimer=0, blinkAnimation=null, petalAnimation=null, heroVisible=false, arrivalBlinkAt=0;
  let portraitReady=false, coverLimit=cover.clientHeight*.55, withinCover=scrollY<coverLimit;
  function loadBlink(){
    if(portraitReady&&heroVisible&&withinCover&&!motion.matches&&!lid.hasAttribute('src')){
      lid.src=lid.dataset.src;
    }
  }
  portrait.decode().then(()=>{
    requestAnimationFrame(()=>{portraitReady=true;loadBlink();});
  }).catch(()=>{});
  function canBlink(){
    return heroVisible&&withinCover&&!document.hidden&&!dialog.open&&!motion.matches
      &&!('returning' in document.documentElement.dataset)&&lid.naturalWidth;
  }
  function scheduleBlink(delay){
    clearTimeout(blinkTimer);
    if(!canBlink())return;
    blinkTimer=setTimeout(()=>{
      if(!canBlink())return;
      arrivalBlinkAt=0;
      const sequence=[0,2,5,8,9,9,9,8,6,4,2,0];
      const patch=lid.parentElement;
      patch.dataset.blinking='';
      blinkAnimation=lid.animate(sequence.map(n=>({transform:'translateY(-'+n*10+'%)',easing:'steps(1,end)'})),{duration:384});
      blinkAnimation.finished.then(()=>delete patch.dataset.blinking,()=>delete patch.dataset.blinking);
      scheduleBlink(3400+Math.random()*1700);
    },delay);
  }
  function resetBlink(){
    clearTimeout(blinkTimer);blinkAnimation?.cancel();petalAnimation?.cancel();loadBlink();scheduleBlink(1050);
  }
  new IntersectionObserver(([entry])=>{
    if(heroVisible===entry.isIntersecting)return;
    heroVisible=entry.isIntersecting;resetBlink();
  },{threshold:.08}).observe(cover);
  function updateCover(){
    const inView=scrollY<coverLimit;
    if(inView===withinCover)return;
    withinCover=inView;resetBlink();
  }
  new ResizeObserver(()=>{coverLimit=cover.clientHeight*.55;updateCover();}).observe(cover);
  addEventListener('scroll',updateCover,{passive:true});
  cover.addEventListener('cover-return-start',resetBlink);
  cover.addEventListener('cover-return-end',event=>{
    resetBlink();
    if(!event.detail.arrived||motion.matches||document.hidden)return;
    heroVisible=true;
    petalAnimation=flower.animate([
      {opacity:0,transform:'none'},
      {opacity:1,transform:'translate(1.25px,.7px) rotate(1.35deg)',offset:.33},
      {opacity:1,transform:'translate(-.33px,.35px) rotate(-.45deg)',offset:.64},
      {opacity:0,transform:'none'}
    ],{duration:460,easing:'ease-in-out'});
    arrivalBlinkAt=performance.now()+185;
    scheduleBlink(185);
  });
  lid.addEventListener('load',()=>scheduleBlink(arrivalBlinkAt?Math.max(0,arrivalBlinkAt-performance.now()):1050));
  new MutationObserver(resetBlink).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clip?.pause();resetBlink();});
  motion.addEventListener('change',resetBlink);
  addEventListener('hashchange',route);route();
})();
