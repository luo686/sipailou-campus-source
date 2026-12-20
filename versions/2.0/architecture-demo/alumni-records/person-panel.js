'use strict';
// Integrated full-screen alumni reader. No persistent mini bar.
const personPanel = (() => {
  const shade=document.createElement('div');shade.className='person-shade';
  const el=document.createElement('section');el.className='person-panel';el.hidden=true;
  el.setAttribute('aria-label','人物阅读面板');
  el.innerHTML=`<div class="panel-handle" aria-hidden="true"></div><button class="panel-close" aria-label="关闭人物介绍">⌄</button><div class="panel-brand">SEU ARCHIVE / 人物档案</div><div class="panel-art"></div><article class="panel-body" tabindex="0"><p class="eyebrow">THE PEOPLE BEHIND THE RECORD</p><div class="panel-heading"><h2 id="panel-person-name"></h2><span class="panel-index"></span></div><p class="panel-field"></p><div class="reading-line"><i></i></div><div class="reading-meta"><span>人物生平</span><span class="reading-progress">向上滑动 · 继续阅读</span></div><div class="panel-copy"></div><h3>与东南大学的关系</h3><div class="panel-relation"></div><div class="panel-sources"></div><div class="panel-switch"><button class="person-prev" aria-label="上一位人物">← 上一位</button><span>同一张唱片 · 不同的人生</span><button class="person-next" aria-label="下一位人物">下一位 →</button></div></article>`;
  el.insertAdjacentHTML('afterbegin','<div class="panel-glass-base" aria-hidden="true"></div><div class="panel-refraction" aria-hidden="true"></div><div class="panel-tint" aria-hidden="true"></div>');
  document.body.append(shade,el);
  const q=s=>el.querySelector(s),body=q('.panel-body'),handle=q('.panel-handle'),art=q('.panel-art');
  let person=null,trigger=null,p=0,target=0,velocity=0,raf=0,last=0,drag=null,suppressUntil=0,locked=false,returnFocus=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const lerp=(a,b,t)=>a+(b-a)*t,clamp=v=>Math.max(0,Math.min(1,v));
  const rgb=hex=>hex.replace('#','').match(/../g).map(v=>parseInt(v,16));
  const blend=(a,b,t)=>a.map((v,i)=>Math.round(lerp(v,b[i],t)));
  const luminance=c=>c.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  let lens=null,lensWidth=0;
  function theme(group){
    const design=recordDesigns[group],base=rgb(design.bg),ink=rgb(design.ink),accent=rgb(design.accent);
    const lightInk=luminance(ink)>.5;
    const surface=lightInk&&(luminance(ink)+.05)/(luminance(base)+.05)<5?blend(base,[0,0,0],.16):base;
    const muted=blend(ink,surface,.19);
    const values={'--record-color':design.bg,'--panel-rgb':surface.join(','),'--panel-ink':design.ink,'--panel-ink-rgb':ink.join(','),'--panel-accent-rgb':accent.join(','),'--panel-muted':'rgb('+muted.join(',')+')'};
    for(const [name,value]of Object.entries(values))el.style.setProperty(name,value);
    shade.style.setProperty('--record-color',design.bg);el.dataset.recordColor=design.bg;el.dataset.recordGroup=group;
  }
  function sizeLens(width){
    if(lensWidth===width)return;lensWidth=width;
    const optics=q('.panel-refraction');optics.style.width=width+'px';optics.style.height='72px';
    // Reuse the existing lens only at a bounded resolution; never rasterize a fullscreen map.
    if(!lens&&window.AlumniGlassLens){
      try{lens=new window.AlumniGlassLens(optics);optics.style.removeProperty('filter');optics.style.setProperty('--glass-lens','url(#'+lens.id+'_filter)');el.dataset.glass='refractive';}
      catch{el.dataset.glass='blur';}
    }else lens?.resize();
  }
  function geometry(){
    const w=innerWidth,h=visualViewport?.height||innerHeight;
    return {w,h,travel:h};
  }
  function paint(){
    const g=geometry(),t=clamp(p),wide=g.w>=760;
    Object.assign(el.style,{left:'0px',top:((1-t)*g.h)+'px',width:g.w+'px',height:g.h+'px',borderRadius:((1-t)*26)+'px'});
    el.style.setProperty('--panel-progress',t);el.style.setProperty('--glass-fill',.97);
    sizeLens(Math.min(g.w,620));q('.panel-refraction').style.opacity=.16;
    const maxArt=wide?Math.min(g.w*.33,g.h*.57,450):Math.min(g.w-92,g.h*.29,285);
    const ax=wide?g.w*.09:(g.w-maxArt)/2,ay=wide?Math.max(135,(g.h-maxArt)/2):Math.max(96,g.h*.12);
    Object.assign(art.style,{left:ax+'px',top:ay+'px',width:maxArt+'px',height:maxArt+'px',borderRadius:'9px'});
    body.style.top=(ay+maxArt+27)+'px';
    body.inert=target===0;handle.style.pointerEvents=target===1?'auto':'none';q('.panel-close').disabled=target===0;
    shade.style.opacity=t*.32;shade.style.pointerEvents=target===1?'auto':'none';
    for(const node of [document.getElementById('detail'),document.getElementById('scene')])if(node){node.style.transform='scale('+(1-t*.035)+')';node.style.filter=t>.01?'brightness('+(1-t*.15)+')':'';node.style.borderRadius=(t*18)+'px';}
  }
  function frame(now){
    const dt=Math.min((now-(last||now))/1000,.032);last=now;
    velocity+=(target-p)*185*dt;velocity*=Math.exp(-24*dt);p+=velocity*dt;
    if(Math.abs(p-target)<.0006&&Math.abs(velocity)<.008){p=target;velocity=0;raf=0;last=0;paint();finishFocus();return;}
    paint();raf=requestAnimationFrame(frame);
  }
  function finishFocus(){
    if(target===1)q('.panel-close').focus({preventScroll:true});
    else{el.hidden=true;(trigger?.isConnected?trigger:returnFocus)?.focus({preventScroll:true});}
  }
  function settle(value){
    target=value;cancelAnimationFrame(raf);raf=0;last=0;
    if(value){
      if(!locked){returnFocus=document.activeElement;locked=true;document.getElementById('detail').inert=true;document.getElementById('shelf').inert=true;}
      el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','panel-person-name');
      q('.panel-close').disabled=false;q('.panel-close').focus({preventScroll:true});
    }else{
      if(locked){document.getElementById('detail').inert=false;document.getElementById('shelf').inert=true;locked=false;}
      el.removeAttribute('role');el.removeAttribute('aria-modal');el.removeAttribute('aria-labelledby');
    }
    if(reduced.matches){p=value;velocity=0;paint();finishFocus();}else raf=requestAnimationFrame(frame);
  }
  function load(next,source){
    person=next;trigger=source||trigger;
    theme(person.group);
    const group=alumniPeople.filter(x=>x.group===person.group),index=group.indexOf(person);
    q('h2').textContent=person.name;q('.panel-field').textContent=alumniFields[person.group][0];q('.panel-index').textContent=String(index+1).padStart(2,'0');
    q('.panel-copy').replaceChildren(...person.bio.map(text=>{const para=document.createElement('p');para.className='bio';para.textContent=text;return para;}));
    q('.panel-relation').textContent=person.affiliation;
    q('.panel-sources').replaceChildren();
    for(const [url,label]of [[person.source,'生平资料 ↗'],[person.photo,'肖像来源 ↗']])if(url){const a=document.createElement('a');a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';q('.panel-sources').append(a);}
    const initial=document.createElement('span');initial.className='initial';initial.textContent=person.name[0];art.replaceChildren(initial);
    const src=window.panelPortraits?.[person.id] || (person.photo ? '../assets/alumni-portraits/'+person.id+'.webp' : null);
    if(src){const img=new Image();img.alt=person.name;img.src=src;img.onload=()=>{if(person===next)art.replaceChildren(img);};img.onerror=()=>{};}
    body.scrollTop=0;updateProgress();el.hidden=false;paint();requestAnimationFrame(updateProgress);
    q('.person-prev').disabled=group.length<2;q('.person-next').disabled=group.length<2;
  }
  function change(delta){const group=alumniPeople.filter(x=>x.group===person.group);load(group[(group.indexOf(person)+delta+group.length)%group.length]);}
  function updateProgress(){const total=body.scrollHeight-body.clientHeight,percent=total<=1?100:Math.round(body.scrollTop/total*100);q('.reading-line i').style.width=percent+'%';q('.reading-progress').textContent=percent>=99?'已读完 · 下拉收回':percent>0?'已读 '+percent+'%':'向上滑动 · 继续阅读';}
  body.addEventListener('scroll',updateProgress,{passive:true});
  el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!reduced.matches){const rect=el.getBoundingClientRect();el.style.setProperty('--glint-x',clamp((e.clientX-rect.left)/rect.width)*100+'%');}},{passive:true});
  q('.panel-close').onclick=()=>settle(0);shade.onclick=()=>settle(0);
  q('.person-prev').onclick=()=>change(-1);q('.person-next').onclick=()=>change(1);
  // The article keeps native scrolling. A new downward drag at its top owns dismissal.
  el.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('a,button'))return;
    const inBody=body.contains(e.target);
    if(inBody&&e.pointerType==='touch')return;
    if(target===1&&inBody&&body.scrollTop>1)return;
    if(target===0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:p,prev:e.clientY,time:e.timeStamp,speed:0,active:false,inBody};
    if(!inBody)el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dy=e.clientY-drag.y,dx=e.clientX-drag.x;
    if(!drag.active){if(Math.abs(dy)<7)return;if(Math.abs(dx)>Math.abs(dy)){drag=null;return;}if(drag.inBody&&dy<0){drag=null;return;}drag.active=true;cancelAnimationFrame(raf);raf=0;el.setPointerCapture(e.pointerId);}
    if(e.cancelable)e.preventDefault();
    const dt=e.timeStamp-drag.time;if(dt>0)drag.speed=(e.clientY-drag.prev)/dt;
    drag.prev=e.clientY;drag.time=e.timeStamp;p=clamp(drag.start-dy/geometry().travel);velocity=0;paint();
  },{passive:false});
  function release(e,cancelled=false){
    if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);
    if(d.active){suppressUntil=performance.now()+350;const speed=e.timeStamp-d.time<100?d.speed:0;settle(cancelled?target:speed>.55?0:speed<-.55?1:p>.58?1:0);}
  }
  el.addEventListener('pointerup',e=>release(e));el.addEventListener('pointercancel',e=>release(e,true));
  // Only take over a touch that starts at the article's top and moves downward.
  // Upward gestures and gestures starting inside scrolled text stay native.
  let articleDrag=null;
  body.addEventListener('touchstart',e=>{
    if(target!==1||body.scrollTop>1||e.touches.length!==1||e.target.closest('a,button'))return;
    articleDrag={y:e.touches[0].clientY,start:p,prev:e.touches[0].clientY,time:e.timeStamp,speed:0,active:false};
  },{passive:true});
  body.addEventListener('touchmove',e=>{
    if(!articleDrag)return;
    if(e.touches.length!==1){articleDrag=null;return;}
    const y=e.touches[0].clientY,dy=y-articleDrag.y;
    if(!articleDrag.active){if(dy<0){articleDrag=null;return;}if(dy<5)return;articleDrag.active=true;cancelAnimationFrame(raf);raf=0;}
    if(e.cancelable)e.preventDefault();
    const dt=e.timeStamp-articleDrag.time;if(dt>0)articleDrag.speed=(y-articleDrag.prev)/dt;
    articleDrag.prev=y;articleDrag.time=e.timeStamp;p=clamp(articleDrag.start-dy/geometry().travel);velocity=0;paint();
  },{passive:false});
  function finishArticleDrag(e,cancelled){if(!articleDrag)return;const d=articleDrag;articleDrag=null;if(d.active){const speed=e.timeStamp-d.time<100?d.speed:0;settle(cancelled?1:speed>.55?0:p>.58?1:0);}}
  body.addEventListener('touchend',e=>finishArticleDrag(e,false));body.addEventListener('touchcancel',e=>finishArticleDrag(e,true));
  document.addEventListener('keydown',e=>{
    if(target!==1)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();settle(0);}
    if(e.key==='Tab'){const nodes=[...el.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]')].filter(x=>!x.closest('[inert]')&&getComputedStyle(x).visibility!=='hidden');const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
  },true);
  addEventListener('resize',()=>{paint();updateProgress();});visualViewport?.addEventListener('resize',paint);
  return {show(next,source){if(person!==next)load(next,source);else{trigger=source||trigger;el.hidden=false;paint();}settle(1);},get expanded(){return target===1;}};
})();
