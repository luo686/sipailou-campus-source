'use strict';
(()=>{
  const T=THREE,$=id=>document.getElementById(id),motion=matchMedia('(prefers-reduced-motion: reduce)'),building=window.CAMPUS_PUBLISHED_BUILDINGS.find(b=>b.id==='hall');
  const chapters=[{title:'大礼堂',kicker:'校园中轴',body:building.intro},{title:'筹建与扩建',kicker:'1930—1931',body:building.sections[0].body.match(/[^。]+。/g).slice(0,3).join('')},{title:'立面与校园轴线',kicker:'柱廊与穹顶',body:building.sections[1].body}];
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  $('article').innerHTML=`<p class="eyebrow">SOUTHEAST UNIVERSITY · SIPAILOU</p><h2>沿着中轴，认识大礼堂</h2><p class="intro">${escape(building.intro)}</p>${building.sections.map(s=>`<article><h3>${escape(s.title)}</h3><div>${s.body.split(/\n\s*\n/).map(p=>`<p>${escape(p)}</p>`).join('')}</div></article>`).join('')}<div class="sources"><p>资料来源</p>${building.sources.map(s=>`<a href="${escape(s.url)}" target="_blank" rel="noopener">${escape(s.title)} ↗</a>`).join('')}</div>`;
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas:$('line-scene'),antialias:true,alpha:false});}catch{}
  if(!renderer){$('error').hidden=false;$('read-fallback').onclick=()=>{$('error').hidden=true;$('reader').hidden=true;$('article').hidden=false;};return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.5:1.7));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene();scene.background=new T.Color('#f5f4ed');
  const camera=new T.PerspectiveCamera(34,1,.1,300);
  scene.add(new T.HemisphereLight('#fffdf7','#b8b6aa',1.9));
  const sun=new T.DirectionalLight('#fff6e5',2.7);sun.position.set(-25,45,35);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-25,near:1,far:130});sun.shadow.bias=-.0002;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
  const fill=new T.DirectionalLight('#eaf0f4',.65);fill.position.set(30,18,12);scene.add(fill);
  const model=addHallModel(T,scene);model.name='hall-shared-line-and-material';model.updateMatrixWorld(true);
  const materials=[],meshes=[];model.traverse(o=>{if(!o.isMesh)return;meshes.push(o);o.renderOrder=0;o.material.transparent=true;o.material.opacity=0;o.material.depthWrite=true;o.material.polygonOffset=true;o.material.polygonOffsetFactor=1;o.material.polygonOffsetUnits=1;materials.push(o.material);});
  const segments=[],a=new T.Vector3(),b=new T.Vector3(),bounds=new T.Box3().setFromObject(model),domeBase=bounds.min.y+(bounds.max.y-bounds.min.y)*.64;
  meshes.forEach(mesh=>{
    const edges=new T.EdgesGeometry(mesh.geometry,32),p=edges.attributes.position;
    for(let i=0;i<p.count;i+=2){a.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);b.fromBufferAttribute(p,i+1).applyMatrix4(mesh.matrixWorld);const length=a.distanceTo(b);if(length<.09)continue;segments.push({a:a.toArray(),b:b.toArray(),rank:length>2||(Math.min(a.y,b.y)>domeBase&&length>.24)?0:length>.6?1:2,y:(a.y+b.y)/2,x:(a.x+b.x)/2});}
    edges.dispose();
  });
  segments.sort((a,b)=>a.rank-b.rank||a.y-b.y||Math.abs(a.x)-Math.abs(b.x));
  const lineGeometry=new T.BufferGeometry();lineGeometry.setAttribute('position',new T.Float32BufferAttribute(segments.flatMap(s=>[...s.a,...s.b]),3));
  const lineMaterial=new T.LineBasicMaterial({color:'#44615a',transparent:true,opacity:.85,depthWrite:false});
  const lines=new T.LineSegments(lineGeometry,lineMaterial);lines.renderOrder=1;lines.frustumCulled=false;scene.add(lines);
  const flame=makeHallLineFlame(T,scene,{meshes,lineMaterial,segments,bounds,renderer});
  const floor=new T.Mesh(new T.PlaneGeometry(250,250),new T.ShadowMaterial({opacity:0}));floor.rotation.x=-Math.PI/2;floor.position.y=-.03;floor.receiveShadow=true;scene.add(floor);
  const viewportMatrix=new T.Matrix4(),startEye=new T.Vector3(0,9.5,44),startTarget=new T.Vector3(0,6.6,-1),heroEye=new T.Vector3(18,18,39),heroTarget=new T.Vector3(0,6.6,-1);
  const eye=new T.Vector3(),target=new T.Vector3();
  const tourViews=[{at:0,eye:heroEye,target:heroTarget},{at:.5,eye:new T.Vector3(39,17,27),target:new T.Vector3(0,6.7,-2)},{at:1,eye:new T.Vector3(12,39,31),target:new T.Vector3(0,7,-1)}];
  let page=0,phase='reading',raf=0,animation=null,width=1,height=1,draw=.0,reveal=0,tourCurrent=0,tourTarget=0,lastTime=0,lastLabel=-1,disposed=false,enterRect=null,enterProgress=0;
  const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
  const fractions=[segments.filter(s=>s.rank===0).length/segments.length,segments.filter(s=>s.rank<=1).length/segments.length,1];
  function frameRect(){const r=$('line-anchor').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};}
  function projection(rect){
    const aspect=rect.w/Math.max(1,rect.h);camera.aspect=aspect;
    camera.fov=Math.min(110,Math.max(32,T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(21))/aspect))));
    camera.updateProjectionMatrix();
    viewportMatrix.set(rect.w/width,0,0,(2*rect.x+rect.w)/width-1,0,rect.h/height,0,1-(2*rect.y+rect.h)/height,0,0,1,0,0,0,0,1);
    camera.projectionMatrix.premultiply(viewportMatrix);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  function pose(progress=0){
    const r=phase==='entering'&&enterRect?enterRect:frameRect(),v=ease(progress),rect={x:r.x*(1-v),y:r.y*(1-v),w:r.w+(width-r.w)*v,h:r.h+(height-r.h)*v};
    camera.position.copy(eye.lerpVectors(startEye,heroEye,v));camera.lookAt(target.lerpVectors(startTarget,heroTarget,v));projection(rect);
  }
  function tourPose(progress){
    const a=progress<=.5?tourViews[0]:tourViews[1],b=progress<=.5?tourViews[1]:tourViews[2],t=ease((progress-a.at)/(b.at-a.at));
    camera.position.copy(eye.lerpVectors(a.eye,b.eye,t));camera.lookAt(target.lerpVectors(a.target,b.target,t));projection({x:0,y:0,w:width,h:height});
    const label=progress<.25?0:progress<.75?1:2;if(label!==lastLabel){lastLabel=label;$('tour-index').textContent=`0${label+1} / 03`;$('tour-title').textContent=['沿中轴走近','绕到礼堂侧面','从上方看铜质穹顶'][label];}
  }
  function paint(){
    lineGeometry.setDrawRange(0,Math.floor(segments.length*draw)*2);lineMaterial.opacity=phase==='entering'?.85:(1-reveal)*.85;
    materials.forEach(m=>{m.opacity=phase==='entering'?1:reveal;});floor.material.opacity=reveal*.2;
    flame.set(reveal,enterProgress*2.7,phase==='entering'&&!motion.matches);
    renderer.render(scene,camera);
  }
  function request(){if(!raf)raf=requestAnimationFrame(frame);}
  function frame(now){
    raf=0;if(disposed)return;
    if(animation){
      const state=animation,t=motion.matches?1:clamp((now-state.start)/state.duration),e=ease(t);
      if(state.kind==='draw'){draw=state.from+(state.to-state.from)*e;pose(0);}
      else{draw=1;enterProgress=t;reveal=ease(clamp((t-.12)/.75));pose(t);}
      paint();if(t<1)request();else{animation=null;if(state.kind==='enter')browse();else ui();}
    }else if(phase==='browse'){
      const dt=Math.min(.1,Math.max(0,(now-lastTime)/1000));lastTime=now;
      tourCurrent=motion.matches?tourTarget:tourCurrent+(tourTarget-tourCurrent)*(1-Math.exp(-dt*12));
      if(Math.abs(tourCurrent-tourTarget)<.0002)tourCurrent=tourTarget;
      tourPose(tourCurrent);paint();if(tourCurrent!==tourTarget)request();
    }
  }
  function ui(){
    const c=chapters[page];$('chapter-index').textContent=`0${page+1} / 03`;$('chapter-kicker').textContent=c.kicker;$('chapter-title').textContent=c.title;$('chapter-body').textContent=c.body;
    $('previous-page').disabled=page===0||phase!=='reading';$('next-page').disabled=phase!=='reading';$('next-page').textContent=page===2?'走进大礼堂 ↗':'下一章 →';$('status').textContent=c.title+'。'+c.body;
  }
  function setPage(index){
    if(phase!=='reading')return;page=Math.max(0,Math.min(2,index));ui();
    animation={kind:'draw',from:draw,to:fractions[page],start:performance.now(),duration:motion.matches?0:620};request();
  }
  function enter(){
    if(phase!=='reading')return;enterRect=frameRect();phase='entering';animation=null;draw=1;enterProgress=0;document.body.classList.add('is-entering');
    $('previous-page').disabled=$('next-page').disabled=true;
    // Shadow geometry is stationary: upload once before the camera starts moving.
    renderer.shadowMap.needsUpdate=true;
    animation={kind:'enter',start:performance.now(),duration:motion.matches?0:2700};request();
  }
  function browse(){
    phase='browse';draw=reveal=1;animation=null;
    // The renderer, camera and model stay alive. Only the document's reading UI changes.
    $('reader').hidden=true;$('tour').hidden=false;$('article').hidden=false;document.body.classList.remove('is-entering');document.body.classList.add('is-browsing');
    window.scrollTo({top:0,behavior:'instant'});tourCurrent=tourTarget=0;tourPose(0);paint();$('status').textContent='已进入大礼堂。上下滑动，切换建筑视角。';
  }
  function scroll(){
    if(phase==='browse'){tourTarget=clamp(scrollY/Math.max(1,$('tour').offsetHeight-height));lastTime=performance.now();request();}
    else if(phase==='reading'&&!animation){pose(0);paint();}
  }
  function restart(){
    cancelAnimationFrame(raf);raf=0;animation=null;phase='reading';page=0;reveal=0;draw=fractions[0];tourCurrent=tourTarget=0;enterRect=null;enterProgress=0;
    $('reader').hidden=false;$('tour').hidden=$('article').hidden=true;document.body.classList.remove('is-browsing','is-entering');window.scrollTo({top:0,behavior:'instant'});ui();pose(0);paint();
  }
  function resize(){width=document.documentElement.clientWidth;height=innerHeight;renderer.setSize(width,height,false);if(phase==='entering')enterRect=frameRect();if(phase==='browse')tourPose(tourCurrent);else pose(animation?.kind==='enter'?clamp((performance.now()-animation.start)/animation.duration):0);paint();}
  $('next-page').onclick=()=>page<2?setPage(page+1):enter();$('previous-page').onclick=()=>setPage(page-1);$('skip-tour').onclick=enter;$('restart-tour').onclick=restart;
  addEventListener('resize',resize);addEventListener('scroll',scroll,{passive:true});
  document.fonts.ready.then(()=>{if(!disposed&&phase==='reading'){pose(0);paint();}});
  motion.addEventListener('change',()=>{if(animation)request();else if(phase==='browse'){tourCurrent=tourTarget;tourPose(tourCurrent);paint();}});
  window.__lineDemo={restart,next:()=>{if(page<2)setPage(page+1);else enter();},enter,
    seek(name,t=0){cancelAnimationFrame(raf);raf=0;animation=null;if(name==='reading'){phase='reading';setPage(Math.round(t));cancelAnimationFrame(raf);raf=0;animation=null;draw=fractions[page];pose(0);paint();}else if(name==='entering'){phase='entering';document.body.classList.add('is-entering');draw=1;enterProgress=t;reveal=ease(clamp((t-.12)/.75));pose(t);paint();}else browse();},
    state(){camera.updateMatrixWorld();return {phase,page,draw,reveal,fire:flame.state(),camera:camera.position.toArray(),projection:camera.projectionMatrix.toArray(),renderer:renderer.domElement.id,model:model.uuid,canvases:document.querySelectorAll('canvas').length,calls:renderer.info.render.calls,segments:segments.length,scroll:scrollY,tour:tourCurrent,overflow:document.documentElement.scrollWidth>innerWidth};}
  };
  addEventListener('pagehide',()=>{disposed=true;cancelAnimationFrame(raf);const geometries=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)mats.add(o.material);o.shadow?.dispose?.();});geometries.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());renderer.dispose();});
  resize();reveal=1;draw=1;renderer.compile(scene,camera);renderer.shadowMap.needsUpdate=true;paint();reveal=0;draw=0;restart();document.body.classList.add('is-ready');setPage(0);
})();
