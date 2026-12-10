(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const items = {
    iris: {
      title:'失名王座', type:'鸢尾 · 回合制游戏', accent:'#d5baf0', dark:'#191423',
      description:'在百层宫城里，敌人的假动作也有自己的节拍。看清紫色的虚招，等游标落入金色刻度，把一次完美招架接成反击。',
      facts:[['作品形式','桌面角色扮演游戏'],['战斗设计','招架、破势与证人援助'],['选花缘由','鸢尾的剑形叶，呼应宫城里的折刃。']],
      action:'看实战片段', heading:'折刃入宫', clip:'throne', caption:'截自低配角色对阵首领的实战录像。'
    },
    poppy: {
      title:'第三声铃·幕后', type:'虞美人 · 代码短片', accent:'#ed9395', dark:'#261016',
      description:'一座木偶剧场，一截红线，三声铃响。我用代码搭起舞台，让灯光、机关和演员的动作沿着同一条时间线发生。',
      facts:[['作品形式','木偶剧场恐怖短片'],['全片时长','七十八秒'],['选花缘由','虞美人的暗红花瓣，像剧场垂下的幕布。']],
      action:'看舞台片段', heading:'铃响之前', clip:'stage', caption:'节选自原片，保留舞台音效与原声。'
    },
    magnolia: {
      title:'离线密匣', type:'白玉兰 · 桌面工具', accent:'#e8d4a7', dark:'#17211d',
      description:'有些文字只想留在自己的电脑里。我做了一个本地加密工具，让文本、文件和保险库记录都能在离线时加密与恢复。',
      facts:[['作品形式','桌面加密工具'],['工作方式','本地处理文本、文件与保险库'],['选花缘由','层层收拢的玉兰花瓣，让我想到被妥善收好的信。']],
      action:'看使用流程', heading:'一段文字怎样被收好', steps:[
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
    if(link){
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
    while(marks.firstChild)fragments[active].append(marks.firstChild);
  }
  function route(){
    const id=location.hash.slice(1),item=items[id];
    if(!item){
      if(dialog.open){keepGarden();dialog.close();active=null;document.title='深处花房 · 花间作品集';trigger?.focus({preventScroll:true});}
      return;
    }
    if(active===id&&dialog.open)return;
    const switching=dialog.open;
    const previous=active;
    if(switching)keepGarden();else if(!trigger)trigger=document.querySelector('.plate[href="#'+id+'"]');
    active=id;marks.append(fragments[id]);dialog.style.setProperty('--accent',item.accent);dialog.style.setProperty('--scene',item.dark);
    $('#project-type').textContent=item.type;$('#project-title').textContent=item.title;$('.project-description').textContent=item.description;
    $('.project-flower').src='garden/'+id+'.webp';$('.plant-hint').hidden=marks.childElementCount>0;
    $('.project-facts').replaceChildren(...item.facts.map(([key,value])=>{const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;row.append(dt,dd);return row;}));
    $('.evidence-jump').textContent=item.action;fillEvidence(item);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTo({top:0,behavior:'instant'});$('.close').focus({preventScroll:true});
    if(!motion.matches){
      const start=origin?.x??innerWidth/2;
      const fromRight=start>innerWidth*.58;
      if(!switching)dialog.animate(inkFrames(start,origin?.y??innerHeight/2),{duration:620,easing:'cubic-bezier(.22,.68,.28,1)'});
      else {
        const veil=document.createElement('div');veil.className='page-turn';veil.style.background=items[previous].dark;
        dialog.append(veil);const turn=veil.animate(wipeFrames(!fromRight).reverse(),{duration:430,easing:'ease-in-out'});
        turn.finished.then(()=>veil.remove(),()=>veil.remove());
      }
      const art=$('.project-flower'),dest=art.getBoundingClientRect();
      const src=trigger?.querySelector('img')?.getBoundingClientRect();
      const shift=!switching&&src?src.left+src.width/2-dest.left-dest.width/2:42;
      art.animate([{transform:'translateX('+shift+'px) scale(.72)',opacity:.68},{transform:'none',opacity:1}],{duration:720,easing:'cubic-bezier(.18,.74,.25,1)'});
      $('.project-copy').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:440,delay:170,fill:'backwards'});
    }
    origin=null;
    document.title=item.title+' · 深处花房';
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
  function wipeFrames(right){
    return [-16,116].map(edge=>{
      const outline=['0% 0%'];
      for(let i=0;i<=42;i++){
        const t=i/42;
        const x=edge+8*Math.sin(t*Math.PI)+2.8*Math.sin(i*1.41)+1.8*Math.cos(i*3.7);
        outline.push((right?100-x:x)+'% '+(t*100)+'%');
      }
      outline[0]=(right?'100':'0')+'% 0%';outline.push((right?'100':'0')+'% 100%');
      return {clipPath:'polygon('+outline.join(',')+')'};
    });
  }
  let closing=false;
  async function closeProject(){
    if(!dialog.open||closing)return;
    closing=true;
    const id=active, fromSampler=!!trigger?.closest('.sample-reel');
    if(!motion.matches)await dialog.animate(wipeFrames(false).reverse(),{duration:300,easing:'ease-in'}).finished.catch(()=>{});
    if(active===id&&dialog.open){
      history.replaceState(null,'',fromSampler?'#sampler':'#works');route();
      if(!fromSampler)$('#works').scrollIntoView({behavior:'instant'});
      trigger=null;
    }
    closing=false;
  }
  $('.close').onclick=closeProject;dialog.addEventListener('cancel',e=>{e.preventDefault();closeProject();});
  $('.next-project').onclick=()=>go(names[(names.indexOf(active)+1)%names.length]);
  $('.evidence-jump').onclick=()=>{$('.evidence').scrollIntoView({behavior:motion.matches?'instant':'smooth'});$('.evidence').focus({preventScroll:true});};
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
  const lid=$('.blink img');let blinkTimer=0,blinkAnimation=null,heroVisible=false;
  const followBlink=window.attachPortraitGaze?.(document.getElementById('home'),lid);
  function scheduleBlink(delay){
    clearTimeout(blinkTimer);if(!heroVisible||document.hidden||dialog.open||motion.matches||!lid.naturalWidth)return;
    blinkTimer=setTimeout(()=>{
      const sequence=[0,2,5,8,9,9,9,8,6,4,2,0];
      blinkAnimation=lid.animate(sequence.map(n=>({transform:'translateY(-'+n*10+'%)',easing:'steps(1,end)'})),{duration:384});
      followBlink?.(blinkAnimation);
      scheduleBlink(3400+Math.random()*1700);
    },delay);
  }
  function resetBlink(){clearTimeout(blinkTimer);blinkAnimation?.cancel();scheduleBlink(1050);}
  new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;resetBlink();},{threshold:.08}).observe($('#home'));
  lid.addEventListener('load',resetBlink);
  new MutationObserver(resetBlink).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clip?.pause();resetBlink();});
  motion.addEventListener('change',resetBlink);
  addEventListener('hashchange',route);route();
})();
