(() => {
  const navigation = document.querySelector('.bottom-navigation');
  if (!navigation) return;
  const links = [...navigation.querySelectorAll('a')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const namespace = 'http://www.w3.org/2000/svg';
  // Original SVG geometry; per-part motion inspired by https://github.com/pqoqubbw/icons.
  const circle = (x,y,r) => `M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0`;
  const shapes = {
    home: t => [
      {d:`M${3.5-t*.8} ${10.2-t*.5}L12 ${3.4-t*1.2}L${20.5+t*.8} ${10.2-t*.5}`},
      {d:`M${5.1-t*.4} 10.4V20.5H${9.6-t*.5}V${14.4-t*.4}H${14.4+t*.5}V20.5H${18.9+t*.4}V10.4`},
      {d:`M${8-t*.35} 10.5h1.1M${14.9+t*.35} 10.5H${16+t*.35}`,opacity:clamp(t)},
    ],
    buildings: t => {
      const x=5-t*.6,y=3-t*.5,right=19+t*.6;
      const result=[{d:`M${x+1} ${y}H${right-1}Q${right} ${y} ${right} ${y+1}V21H${x}V${y+1}Q${x} ${y} ${x+1} ${y}`},
        {d:`M9.7 21v${-5-t*.5}h4.6V21`}];
      for (let i=0;i<4;i++) {
        const reveal=clamp((t-i*.07)/.79),cx=i%2?15:9,cy=i<2?7:11;
        const half=.45+reveal*.55;
        result.push({d:`M${cx-half} ${cy}H${cx+half}M${cx} ${cy-reveal*.6}V${cy+reveal*.6}`,opacity:.7+.3*reveal});
      }
      return result;
    },
    alumni: t => [
      {d:circle(12,7.5-t*.6,3.25+t*.15)},
      {d:`M${5.5+t*.4} 21v-1.8C${5.5+t*.4} 15.9 8.3 ${14.5-t*.4} 12 ${14.5-t*.4}S${18.5-t*.4} 15.9 ${18.5-t*.4} 19.2V21`},
      {d:circle(6-t*1.7,9.1,1.8),opacity:clamp(t)},
      {d:circle(18+t*1.7,9.1,1.8),opacity:clamp(t)},
      {d:`M${4.1-t*1.8} 19.3v-2.2q0-3.2 ${2.8+t*.6}-3.4M${19.9+t*1.8} 19.3v-2.2q0-3.2 ${-2.8-t*.6}-3.4`,opacity:clamp(t)},
    ],
    game: t => [
      {d:`M7 ${6.5-t*.4}H17C19 ${6.5-t*.4} 20 ${8-t*.3} 20.5 ${10-t*.2}L${21.4+t*.4} ${17+t*.4}C22 19.7 20 20.2 18.4 18.5L16.2 16H7.8L5.6 18.5C4 20.2 2 19.7 ${2.6-t*.4} ${17+t*.4}L3.5 ${10-t*.2}C4 ${8-t*.3} 5 ${6.5-t*.4} 7 ${6.5-t*.4}`},
      {d:`M8 ${9.3-t*.3}V${14.1+t*.3}M${5.6-t*.3} 11.7H${10.4+t*.3}`,transform:`rotate(${-t*9} 8 11.7)`},
      {d:circle(15.8,10.1-t*.3,.6+t*.2)},
      {d:circle(18,12.5+t*.25,.6+t*.2)},
    ],
  };
  if (CampusLanguage.isEnglish) {
    navigation.setAttribute('aria-label', 'Main sections');
    const labels = ['Home', 'Buildings', 'Alumni', 'Game'];
    links.forEach((link, index) => { link.querySelector('span').textContent = labels[index]; });
  }
  const states = links.map(link => {
    const svg=link.querySelector('svg'),shape=shapes[link.dataset.bottomRoute];
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    svg.classList.add('bottom-nav-icon');svg.replaceChildren();
    const paths=shape(0).map(()=>{const path=document.createElementNS(namespace,'path');svg.append(path);return path;});
    return {link,svg,shape,paths,value:0,target:0,velocity:0,animation:null};
  });
  const lens=document.createElement('span');
  lens.className='bottom-nav-glass';lens.setAttribute('aria-hidden','true');
  const surface=document.createElement('span');surface.className='bottom-nav-glass-surface';lens.append(surface);
  const wake=document.createElement('span');wake.className='bottom-nav-liquid-wake';wake.setAttribute('aria-hidden','true');
  navigation.append(wake,lens);
  const identity='translate3d(0,0,0) scale(1,1) skewX(0deg)';
  const glass={x:0,target:0,width:0,barWidth:0,left:0,top:0,ready:false,motion:null,animation:null,wakeAnimation:null};
  let active='',raf=0,lastTime=0,pressureAnimation=null,pressed=null;

  // Exact damped spring: no frame-rate-dependent clamp or integration drift.
  function spring(value,velocity,target,time,stiffness=320,damping=31){
    const decay=damping/2,frequency=Math.sqrt(stiffness-decay*decay);
    const error=value-target,sine=Math.sin(frequency*time),cosine=Math.cos(frequency*time),exponent=Math.exp(-decay*time);
    return {x:target+exponent*(error*cosine+(velocity+decay*error)/frequency*sine),
      v:exponent*(velocity*cosine-(decay*velocity+stiffness*error)/frequency*sine)};
  }
  function sampleGlass(now){
    const m=glass.motion;
    if(!m)return {x:glass.x,v:0};
    const time=Math.max(0,(now-m.start)/1000);
    return time>=.78?{x:m.target,v:0}:spring(m.from,m.velocity,m.target,time);
  }
  function appearance(x,velocity){
    const speed=Math.min(1,Math.abs(velocity)/Math.max(480,glass.barWidth*2.2));
    const stretch=1+speed*.28,half=glass.width*stretch/2;
    const center=Math.max(half+5,Math.min(glass.barWidth-half-5,x+glass.width/2));
    const lean=Math.max(-4,Math.min(4,-velocity/270));
    const wakeScale=1+speed*1.3,wakeHalf=glass.width*wakeScale/2;
    const wakeCenter=Math.max(wakeHalf+5,Math.min(glass.barWidth-wakeHalf-5,center-Math.sign(velocity)*speed*16));
    return {lens:`translate3d(${center-glass.width/2}px,0,0) scale(${stretch},${1/Math.sqrt(stretch)}) skewX(${lean}deg)`,
      wake:`translate3d(${wakeCenter-glass.width/2}px,0,0) scaleX(${wakeScale})`,opacity:speed*.38};
  }
  function moveGlass(target,snap=false){
    if(!glass.ready)return;
    if(!snap&&Math.abs(target-glass.target)<.01)return;
    const now=performance.now(),from=sampleGlass(now);
    glass.target=target;glass.animation?.cancel();glass.wakeAnimation?.cancel();
    const resting=appearance(target,0);
    lens.style.transform=resting.lens;wake.style.transform=resting.wake;wake.style.opacity='0';
    if(snap||reduced.matches||!lens.animate){glass.x=target;glass.motion=null;return;}
    glass.x=from.x;glass.motion={from:from.x,velocity:from.v,target,start:now};
    const lensFrames=[],wakeFrames=[];
    for(let i=0;i<=48;i++){
      const offset=i/48,state=i===48?{x:target,v:0}:spring(from.x,from.v,target,offset*.78);
      const look=appearance(state.x,state.v);
      lensFrames.push({transform:look.lens,offset});wakeFrames.push({transform:look.wake,opacity:look.opacity,offset});
    }
    // Transform and opacity can continue on the compositor while a route mounts.
    glass.animation=lens.animate(lensFrames,{duration:780,easing:'linear'});
    glass.wakeAnimation=wake.animate(wakeFrames,{duration:780,easing:'linear'});
  }
  function selectedState(){return states.find(state=>state.link.dataset.bottomRoute===active);}
  function locateSelected(snap=false){
    const selected=selectedState();lens.hidden=wake.hidden=!selected;
    if(selected)moveGlass(selected.center-glass.width/2,snap);
  }
  function measureGlass(){
    const bounds=navigation.getBoundingClientRect();glass.left=bounds.left;glass.top=bounds.top;
    if(bounds.width<=0)return;
    if(glass.ready&&Math.abs(bounds.width-glass.barWidth)<.5)return;
    glass.barWidth=bounds.width;
    states.forEach(state=>{
      const rect=state.link.getBoundingClientRect();state.center=rect.left-bounds.left+rect.width/2;
      state.left=rect.left;state.cellWidth=rect.width;state.top=rect.top;state.height=rect.height;
    });
    glass.width=Math.max(40,Math.min(112,states[0].cellWidth-14));
    lens.style.width=wake.style.width=glass.width+'px';glass.ready=true;locateSelected(true);
  }
  function paint(state){
    state.shape(state.value).forEach((part,index)=>{
      const path=state.paths[index];path.setAttribute('d',part.d);path.setAttribute('opacity',part.opacity??1);
      if(part.transform)path.setAttribute('transform',part.transform);
    });
  }
  function frame(now){
    const dt=Math.max(0,(now-lastTime)/1000);lastTime=now;raf=0;
    let moving=false;
    for(const state of states){
      if(state.value===state.target&&state.velocity===0)continue;
      const next=spring(state.value,state.velocity,state.target,dt,250,24);
      state.value=next.x;state.velocity=next.v;
      if(Math.abs(state.target-state.value)<.001&&Math.abs(state.velocity)<.01){state.value=state.target;state.velocity=0;}
      else moving=true;
      paint(state);
    }
    if(moving)raf=requestAnimationFrame(frame);
  }
  function schedule(){
    if(reduced.matches){
      cancelAnimationFrame(raf);raf=0;
      states.forEach(state=>{if(state.value!==state.target||state.velocity){state.value=state.target;state.velocity=0;paint(state);}});
    }else if(!raf&&states.some(state=>state.value!==state.target||state.velocity)){
      lastTime=performance.now();raf=requestAnimationFrame(frame);
    }
  }
  function unfold(state){
    state.animation?.cancel();if(reduced.matches)return;
    state.animation=state.svg.animate?.([
      {transform:'translateY(0) scale(1,1)'},
      {transform:'translateY(1px) scale(1.06,.91)',offset:.16},
      {transform:'translateY(-1px) scale(.98,1.09)',offset:.47},
      {transform:'translateY(0) scale(1.01,.99)',offset:.76},
      {transform:'translateY(0) scale(1,1)'},
    ],{duration:470,easing:'ease-in-out'});
  }
  function releasePressure(animate=true){
    const current=getComputedStyle(surface).transform;
    pressureAnimation?.cancel();surface.style.transform=identity;
    if(!animate||reduced.matches||!surface.animate)return;
    pressureAnimation=surface.animate([
      {transform:current==='none'?identity:current},
      {transform:'translate3d(0,-.3px,0) scale(.988,1.025) skewX(0deg)',offset:.48},
      {transform:identity},
    ],{duration:330,easing:'cubic-bezier(.16,.8,.3,1)'});
  }
  function pressGlass(state,event){
    if(event.isPrimary===false||event.button>0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    pressed={id:event.pointerId,state};
    moveGlass(state.center-glass.width/2);
    if(reduced.matches)return;
    const local=clamp((event.clientX-state.left)/state.cellWidth),offset=(local-.5)*2;
    const current=getComputedStyle(surface).transform;
    pressureAnimation?.cancel();surface.style.transformOrigin=(local*100)+'% 55%';
    const deformation=`translate3d(${offset*1.5}px,1px,0) scale(1.035,.925) skewX(${-offset*2}deg)`;
    surface.style.transform=deformation;
    pressureAnimation=surface.animate?.([{transform:current==='none'?identity:current},{transform:deformation}],{duration:100,easing:'cubic-bezier(.2,.75,.3,1)'});
  }
  function endPress(event,cancel=false){
    if(!pressed||(!cancel&&event.pointerId!==pressed.id))return;
    const state=pressed.state;pressed=null;releasePressure();
    const outside=Number.isFinite(event.clientX)&&(event.clientX<state.left||event.clientX>state.left+state.cellWidth||event.clientY<glass.top||event.clientY>glass.top+64);
    if(cancel||outside)locateSelected();
  }
  function update(initial=false){
    const hash=location.hash||'#home';
    const section=hash.startsWith('#building/')?'buildings':hash.slice(1).split('/')[0];
    const changed=section!==active;active=section;
    states.forEach(state=>{
      const current=state.link.dataset.bottomRoute===section;
      if(current)state.link.setAttribute('aria-current','page');else state.link.removeAttribute('aria-current');
      state.link.style.setProperty('--glass-proximity',current?'1':'0');state.target=current?1:0;
      if(initial){state.value=state.target;paint(state);}else if(current&&changed)unfold(state);
    });
    if(!glass.ready)measureGlass();else locateSelected(initial);
    if(!initial)schedule();
  }
  states.forEach(state=>{
    const preview=()=>{state.target=1;schedule();};
    const restore=()=>{state.target=state.link.dataset.bottomRoute===active?1:0;schedule();};
    state.link.addEventListener('pointerdown',event=>pressGlass(state,event));
    state.link.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')preview();});
    state.link.addEventListener('pointerleave',restore);
    state.link.addEventListener('focus',preview);state.link.addEventListener('blur',restore);
    state.link.addEventListener('click',event=>{
      if(event.button>0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      if(state.link.dataset.bottomRoute===active){preview();unfold(state);}
      if(event.detail===0&&!reduced.matches){
        pressureAnimation?.cancel();surface.style.transform=identity;
        pressureAnimation=surface.animate?.([{transform:identity},{transform:'translate3d(0,1px,0) scale(1.03,.94) skewX(0deg)',offset:.25},{transform:identity}],{duration:300,easing:'ease-out'});
      }
    });
  });
  window.addEventListener('pointerup',event=>endPress(event));
  window.addEventListener('pointercancel',event=>{if(pressed&&event.pointerId===pressed.id)endPress(event,true);});
  window.addEventListener('blur',event=>endPress(event,true));
  reduced.addEventListener('change',()=>{
    if(reduced.matches){pressed=null;states.forEach(state=>state.animation?.cancel());releasePressure(false);locateSelected(true);}
    schedule();
  });
  window.addEventListener('hashchange',()=>update());
  window.addEventListener('resize',measureGlass);
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(measureGlass).observe(navigation);
  document.getElementById('app').addEventListener('campus:render',()=>update());
  update(true);
})();
