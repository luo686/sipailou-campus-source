
'use strict';
const chapters=[...document.querySelectorAll('[data-chapter]')],track=document.querySelector('.reading-track'),fill=document.querySelector('.reading-fill');
const menu=document.getElementById('contents'),viewer=document.getElementById('photo-viewer');
const menuNav=menu.querySelector('nav');
chapters.forEach(section=>{const a=document.createElement('a');a.href='#'+section.id;a.textContent=section.dataset.chapter;a.onclick=()=>menu.close();menuNav.append(a);});
document.querySelector('.menu-button').onclick=()=>menu.showModal();
document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>button.closest('dialog').close());
document.addEventListener('keydown',event=>{if(event.key==='Escape'){const open=viewer.open?viewer:menu.open?menu:null;if(open){event.preventDefault();open.close();}}});
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}}));
document.querySelectorAll('[data-photo]').forEach(button=>button.onclick=()=>{const img=button.querySelector('img');viewer.querySelector('img').src=img.src;viewer.querySelector('img').alt=img.alt;viewer.querySelector('p').textContent=button.closest('figure')?.querySelector('figcaption')?.textContent||img.alt;viewer.showModal();});
let scheduled=false;
function update(){scheduled=false;const marker=innerHeight*.48;let current=chapters[0];chapters.forEach(section=>{const reached=section.getBoundingClientRect().top<=marker;section.classList.toggle('is-read',reached);if(reached)current=section;});chapters.forEach(section=>section.classList.toggle('is-current',section===current));menuNav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});const visit=document.getElementById('location').getBoundingClientRect();const floating=document.querySelector('.floating-visit');const hide=visit.top<innerHeight&&visit.bottom>0;floating.setAttribute('aria-hidden',String(hide));floating.tabIndex=hide?-1:0;}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('load',schedule);document.fonts.ready.then(schedule);update();

;
/* Reconstructed from the 361 native reference frames: a curved reading thread,
   fixed reading head, native momentum scrolling and viewport-edge diffusion. */
(() => {
  const ns='http://www.w3.org/2000/svg';
  const shell=document.querySelector('.reading-shell');
  const track=document.querySelector('.reading-track');
  const sections=[...document.querySelectorAll('[data-chapter]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','reading-thread');
  const rail=document.createElementNS(ns,'path'),read=document.createElementNS(ns,'path');
  rail.setAttribute('class','thread-rail');read.setAttribute('class','thread-read');svg.append(rail,read);track.append(svg);
  const fog=document.createElement('div');fog.className='viewport-diffusion';fog.setAttribute('aria-hidden','true');document.body.append(fog);
  let points=[],dots=[],length=0,mainTop=0,target=0,displayed=0,raf=0,last=0,ready=false,width=innerWidth,captureMode=false;
  const makePath=points=>{
    let d=`M ${points[0].x} ${points[0].y}`;
    for(let i=0;i<points.length-1;i++){
      const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];
      d+=` C ${b.x+(c.x-a.x)/6} ${b.y+(c.y-a.y)/6},${c.x-(e.x-b.x)/6} ${c.y-(e.y-b.y)/6},${c.x} ${c.y}`;
    }
    return d;
  };
  function lengthAtY(y){
    let lo=0,hi=length;
    for(let i=0;i<17;i++){const mid=(lo+hi)/2;if(read.getPointAtLength(mid).y<y)lo=mid;else hi=mid;}
    return (lo+hi)/2;
  }
  function paint(){
    const end=lengthAtY(displayed);read.style.strokeDashoffset=String(length-end);
    for(const dot of dots){const on=dot.y<=displayed;if(dot.reached!==on){dot.node.classList.toggle('is-reached',on);dot.node.setAttribute('r',String(on?dot.reachedRadius:dot.radius));dot.reached=on;}}
    svg.dataset.headY=String(displayed+mainTop-scrollY);
  }
  function tick(now){
    const dt=Math.min(50,now-(last||now-16.67));last=now;
    displayed=reduced.matches?target:displayed+(target-displayed)*(1-Math.exp(-dt/66));
    if(Math.abs(target-displayed)<.12){displayed=target;raf=0;last=0;paint();return;}
    paint();raf=requestAnimationFrame(tick);
  }
  function update(){
    if(!ready)return;
    // About 48% of the webpage viewport after excluding the recording's browser chrome.
    target=clamp(scrollY+innerHeight*.48-mainTop,points[0].y,points[points.length-1].y);
    if(!raf&&!captureMode)raf=requestAnimationFrame(tick);
  }
  function rebuild(){
    const main=shell.getBoundingClientRect();mainTop=main.top+scrollY;
    const base=innerWidth>=760?60:innerWidth<360?19:22;
    const height=shell.scrollHeight;
    points=[{x:base-2,y:47}];
    sections.forEach((section,i)=>{
      const heading=section.querySelector('h2,.section-label,.eyebrow')||section;
      const box=heading.getBoundingClientRect();
      const offsets={opening:-2.2,overview:4.5,history:-3.3,architecture:6.4,renewal:-5.2,interior:1.6,archive:5.8,location:-2.4,references:3.6,continue:-1.4};
      points.push({x:base+(offsets[section.id]||0),y:box.top+scrollY-mainTop+Math.min(box.height/2,13),section,index:i});
    });
    points.push({x:base+3.2,y:height-45});points.sort((a,b)=>a.y-b.y);
    const shaped=[];for(let i=0;i<points.length;i++){shaped.push(points[i]);const next=points[i+1];if(next&&next.y-points[i].y>220)shaped.push({x:base+([5.2,-3.6,4.8,-2.8][i%4]),y:(points[i].y+next.y)/2});}points=shaped;
    svg.setAttribute('viewBox',`0 0 94 ${height}`);svg.setAttribute('width','94');svg.setAttribute('height',height);
    const d=makePath(points);rail.setAttribute('d',d);read.setAttribute('d',d);
    length=read.getTotalLength();read.style.strokeDasharray=`${length} ${length}`;
    for(const dot of dots)dot.node.remove();dots=[];
    for(const point of points){
      if(!point.section||point.index===0)continue;
      const radius=innerWidth>=760?5.2:4.6,reachedRadius=innerWidth>=760?6:5.3;
      const circle=document.createElementNS(ns,'circle');circle.setAttribute('class','thread-dot');circle.setAttribute('cx',point.x);circle.setAttribute('cy',point.y);circle.setAttribute('r',radius);svg.append(circle);dots.push({node:circle,y:point.y,radius,reachedRadius});
    }
    ready=true;target=displayed=clamp(scrollY+innerHeight*.48-mainTop,points[0].y,points[points.length-1].y);paint();
  }
  let timer;
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',()=>{clearTimeout(timer);if(innerWidth!==width){width=innerWidth;timer=setTimeout(rebuild,100);}else update();});
  document.querySelectorAll('.reading-shell img').forEach(img=>img.addEventListener('load',()=>{clearTimeout(timer);timer=setTimeout(rebuild,60);},{once:true}));
  reduced.addEventListener('change',update);
  document.querySelectorAll('details').forEach(details=>details.addEventListener('toggle',()=>{rebuild();}));
  document.fonts.ready.then(()=>{
    rebuild();document.documentElement.classList.remove('motion-pending');document.documentElement.classList.add('thread-ready');
    window.hallReadingMotion={update,refresh:rebuild,
      beginCapture(){captureMode=true;cancelAnimationFrame(raf);raf=0;},
      captureStep(dt){update();displayed+= (target-displayed)*(1-Math.exp(-dt/66));paint();},
      endCapture(){captureMode=false;update();},
      get geometry(){return {length,points:points.map(p=>({x:p.x,y:p.y})),headY:Number(svg.dataset.headY)};}};
  });
})();

;
/* Adapted for this static article from DavidHDev/react-bits ScrollReveal.
   Source: https://github.com/DavidHDev/react-bits/tree/main/src/content/TextAnimations/ScrollReveal
   Copyright (c) 2026 David Haz. See #scroll-reveal-license for license terms. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.min(1, Math.max(0, n));
  const settings = {baseOpacity: .35, blurStrength: 1.5, baseRotation: 1, stagger: .05, span: .5, smoothing: 60, startViewport: .96, endViewport: .8};
  const groups = [];
  let raf = 0, last = 0, resizeTimer, ready = false;
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh-CN', {granularity: 'word'}) : null;

  // Keep Chinese punctuation with the preceding word; retain the exact source text.
  function split(text) {
    const raw = segmenter ? [...segmenter.segment(text)].map(s => s.segment) : [...text];
    const tokens = [];
    let opening = '';
    for (const token of raw) {
      if (/^[\s]+$/.test(token)) { if (opening) {tokens.push(opening);opening = '';} tokens.push(token); }
      else if (/^[（《「『【“‘]+$/.test(token)) opening += token;
      else if (/^[，。！？；：、）》」』】”’.,!?;:]+$/.test(token) && tokens.length && !/^\s+$/.test(tokens[tokens.length - 1])) tokens[tokens.length - 1] += token;
      else { tokens.push(opening + token); opening = ''; }
    }
    if (opening) tokens.push(opening);
    return tokens;
  }

  function paint(group, progress) {
    const p = reduced.matches ? 1 : progress;
    const rotation = settings.baseRotation * (1 - p);
    group.copy.style.transform = rotation > .001 ? `rotate(${rotation.toFixed(3)}deg)` : '';
    const at = p * (settings.span + Math.max(0, group.pieces.length - 1) * settings.stagger);
    group.pieces.forEach((piece, index) => {
      const t = reduced.matches ? 1 : clamp((at - index * settings.stagger) / settings.span);
      if (t === group.painted[index]) return;
      group.painted[index] = t;
      piece.style.opacity = t >= 1 ? '' : (settings.baseOpacity + (1 - settings.baseOpacity) * t).toFixed(3);
      piece.style.filter = t >= 1 ? '' : `blur(${(settings.blurStrength * (1 - t)).toFixed(2)}px)`;
    });
    group.copy.dataset.revealProgress = p.toFixed(3);
  }

  function target(group) {
    if (reduced.matches) return 1;
    return clamp((scrollY - group.start) / Math.max(1, group.end - group.start));
  }

  function frame(now) {
    const dt = Math.min(50, now - (last || now - 16.67));
    last = now;
    let moving = false;
    for (const group of groups) {
      const to = target(group);
      // Finish immediately on entering the reading area, even during a fast swipe.
      group.progress = reduced.matches || to === 1 ? 1 : group.progress + (to - group.progress) * (1 - Math.exp(-dt / settings.smoothing));
      if (Math.abs(to - group.progress) < .001) group.progress = to;
      else moving = true;
      if (group.progress !== group.lastPaint || reduced.matches) { paint(group, group.progress);group.lastPaint = group.progress; }
    }
    raf = moving ? requestAnimationFrame(frame) : 0;
    if (!raf) last = 0;
  }
  function update() { if (ready && !raf) raf = requestAnimationFrame(frame); }

  function refresh() {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    for (const group of groups) group.copy.style.transform = '';
    for (const group of groups) {
      const rect = group.copy.getBoundingClientRect();
      const top = rect.top + scrollY;
      // Reveal only near the bottom edge. Paragraph height must not delay clarity.
      group.start = Math.min(maxScroll, top - innerHeight * settings.startViewport);
      group.end = Math.min(maxScroll, top - innerHeight * settings.endViewport);
      group.progress = target(group);
      group.lastPaint = group.progress;
      paint(group, group.progress);
    }
    window.hallReadingMotion?.refresh();
    update();
  }

  function init() {
    const candidates = document.querySelectorAll('#overview > p,.original-story > p,.original-story .year-events > li');
    candidates.forEach(host => {
      const nodes = [...host.childNodes].filter(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
      if (!nodes.length) return;
      const original = nodes.map(n => n.textContent).join('');
      const copy = document.createElement('span');copy.className = 'scroll-reveal-copy';
      const pieces = [];
      for (const token of split(original)) {
        if (/^\s+$/.test(token)) {copy.append(document.createTextNode(token));continue;}
        const word = document.createElement('span');word.className = 'scroll-reveal-word';
        const piece = document.createElement('span');piece.className = 'scroll-reveal-piece';piece.textContent = token;
        word.append(piece);copy.append(word);pieces.push(piece);
      }
      nodes[0].replaceWith(copy);nodes.slice(1).forEach(n => n.remove());
      groups.push({host, copy, pieces, painted: pieces.map(() => -1), progress: 0, lastPaint: -1, start: 0, end: 1});
    });
    ready = true;
    refresh();
    window.hallScrollReveal = {settings, refresh, get state() {return groups.map(g => ({id:g.host.closest('section').id,progress:g.progress,words:g.pieces.length,start:g.start,end:g.end}));}};
  }
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', () => {clearTimeout(resizeTimer);resizeTimer = setTimeout(refresh, 130);});
  document.querySelectorAll('details').forEach(el => el.addEventListener('toggle', () => requestAnimationFrame(refresh)));
  document.querySelectorAll('.reading-shell img').forEach(img => img.addEventListener('load', () => {if (ready) refresh();}, {once:true}));
  reduced.addEventListener('change', refresh);
  document.fonts.ready.then(init);
})();
