'use strict';
(async () => {
  const T=THREE,building=window.CAMPUS_PUBLISHED_BUILDINGS.find(b=>b.id==='hall');
  const $=id=>document.getElementById(id),canvas=$('book-scene'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  const content=[{title:'中轴之上',body:building.intro,chapter:0}];
  building.sections.forEach((section,index)=>{
    const sentences=section.body.match(/[^。！？]+[。！？]?/g)||[section.body];
    let body='',part=0;
    const push=()=>{if(body){content.push({title:section.title,body,chapter:index+1,continued:part++>0});body='';}};
    for(const sentence of sentences){
      if(body&&body.length+sentence.length>116)push();
      // Rare long sentences are divided at punctuation, never deleted.
      if(sentence.length>140){for(const clause of sentence.match(/[^，；]+[，；]?/g)||[sentence]){if(body&&body.length+clause.length>116)push();body+=clause;}}
      else body+=sentence;
    }push();
  });
  // Wait for the book's real print face before rasterizing page textures.
  try{await document.fonts.load('400 16px "Hall Editorial Serif"');}catch{}
  if(new URLSearchParams(location.search).get('arrival')==='1'){
    document.body.classList.add('is-embedded');
    const back=document.querySelector('.book-brand');back.href='#';back.textContent='← 返回大礼堂';back.onclick=e=>{e.preventDefault();finishArrival();};
  }
  const W=5.1,H=7.25,level=.045;
  const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});}catch{}
  function article(){
    $('introduction').innerHTML=`<div class="intro-heading"><div><p class="eyebrow">THE GREAT AUDITORIUM</p><h2>从纸页走进大礼堂</h2></div><p>${escape(building.intro)}</p></div><dl class="intro-facts">${building.facts.map(f=>`<div><dt>${escape(f.label)}</dt><dd>${escape(f.value)}</dd></div>`).join('')}</dl>${building.sections.map(s=>`<article><h3>${escape(s.title)}</h3><div>${s.body.split(/\n\s*\n/).map(p=>`<p>${escape(p)}</p>`).join('')}</div></article>`).join('')}<section class="book-sources"><p>资料来源</p>${building.sources.map(s=>`<a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)} ↗</a>`).join('')}</section>`;
    document.querySelector('.hero-intro').textContent=building.intro;
  }
  article();
  if(!renderer){$('book-error').hidden=false;$('error-read').onclick=()=>{$('book-error').hidden=true;document.body.classList.add('is-intro');$('introduction').hidden=false;};return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.35:1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
  const scene=new T.Scene();scene.background=new T.Color('#f5f4ed');
  const camera=new T.PerspectiveCamera(30,1,.1,180);
  scene.add(new T.HemisphereLight('#fffdf8','#b6b2a7',1.65));
  const key=new T.DirectionalLight('#fffaf3',2.7);key.position.set(-10,15,11);key.castShadow=true;
  key.shadow.mapSize.set(innerWidth<700?768:1024,innerWidth<700?768:1024);
  Object.assign(key.shadow.camera,{left:-12,right:12,top:13,bottom:-10,near:1,far:50});key.shadow.bias=-.00018;key.shadow.normalBias=.035;
  scene.add(key,key.target);
  const fill=new T.DirectionalLight('#edf1f5',.7);fill.position.set(10,7,8);scene.add(fill);
  const paper=new T.MeshLambertMaterial({color:'#f2f0e8'}),cut=new T.MeshLambertMaterial({color:'#d4d0c5'});
  const clothCanvas=document.createElement('canvas');clothCanvas.width=clothCanvas.height=128;
  const clothInk=clothCanvas.getContext('2d');clothInk.fillStyle='#808080';clothInk.fillRect(0,0,128,128);
  for(let i=0;i<128;i+=2){clothInk.fillStyle=i%4?'#9b9b9b':'#666666';clothInk.fillRect(i,0,.6,128);clothInk.fillRect(0,i,128,.6);}
  const cloth=new T.CanvasTexture(clothCanvas);cloth.wrapS=cloth.wrapT=T.RepeatWrapping;cloth.repeat.set(9,13);
  const cover=new T.MeshStandardMaterial({color:'#303837',roughness:.98,metalness:0,bumpMap:cloth,bumpScale:.008});
  function box(w,h,d,mat,x,y,z,parent=scene){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
  const ground=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshLambertMaterial({color:'#eeece5'}));ground.rotation.x=-Math.PI/2;ground.position.y=-.42;ground.receiveShadow=true;scene.add(ground);
  const book=new T.Group();scene.add(book);
  for(const side of [-1,1]){
    box(W+.18,.11,H+.25,cover,side*(W/2+.04),-.27,0,book);
    box(W,.18,H,[cut,cut,paper,cut,cut,cut],side*W/2,-.10,0,book);
    // Fine, uneven cut edges read as a stack of thin leaves.
    const edgeArt=document.createElement('canvas');edgeArt.width=512;edgeArt.height=64;
    const eg=edgeArt.getContext('2d');eg.fillStyle='#e4e0d5';eg.fillRect(0,0,512,64);
    for(let i=0;i<32;i++){eg.fillStyle=i%3?'#b9b2a32b':'#fffdf78c';eg.fillRect(0,i*2,512,.5);}
    const edgeMap=new T.CanvasTexture(edgeArt);edgeMap.colorSpace=T.SRGBColorSpace;
    const edgeFace=new T.Mesh(new T.PlaneGeometry(W,.18),new T.MeshLambertMaterial({map:edgeMap}));
    edgeFace.position.set(side*W/2,-.10,H/2+.002);book.add(edgeFace);
    box(W+.15,.012,.025,new T.MeshLambertMaterial({color:'#76756a'}),side*(W/2+.04),-.207,H/2+.105,book);
  }
  box(.16,.18,H+.13,cover,0,-.20,0,book);
  const printScale=innerWidth<700?1.25:1.5;
  function pageCanvas(){const c=document.createElement('canvas');c.width=Math.round(768*printScale);c.height=Math.round(1092*printScale);return c;}
  const serif='"Hall Editorial Serif","Noto Serif SC","Songti SC","SimSun",serif';
  function basePage(g){
    g.fillStyle='#f5f4ed';g.fillRect(0,0,768,1092);
    let seed=1931;for(let i=0;i<6200;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%768;seed=(Math.imul(seed,1664525)+1013904223)>>>0;g.fillStyle=i%3?'#514b3c09':'#ffffff50';g.fillRect(x,seed%1092,1+(i%2),.45);}
    const gutter=g.createLinearGradient(0,0,74,0);gutter.addColorStop(0,'#4a463f22');gutter.addColorStop(.45,'#4a463f08');gutter.addColorStop(1,'#4a463f00');g.fillStyle=gutter;g.fillRect(0,0,74,1092);
    const edge=g.createLinearGradient(733,0,768,0);edge.addColorStop(0,'#ffffff00');edge.addColorStop(1,'#b8b2a219');g.fillStyle=edge;g.fillRect(733,0,35,1092);
  }
  const pageLayouts=[];
  function drawLines(g,text,x,y,width,fontSize=36,lineHeight=64){
    g.font=`400 ${fontSize}px ${serif}`;g.fillStyle='#23211e';g.textBaseline='top';let line='',lines=0;
    const flush=()=>{g.fillText(line,x,y);y+=lineHeight;lines++;line='';};
    for(const ch of Array.from(text.replace(/\n+/g,''))){
      if(line&&g.measureText(line+ch).width>width&&!/[，。；！？、）》」]/.test(ch)){flush();line=ch;}else line+=ch;
    }
    if(line)flush();return {bottom:y,lines};
  }
  function drawEmblem(g,x,y,scale=1){
    g.save();g.translate(x,y);g.scale(scale,scale);g.strokeStyle='#767165';g.lineWidth=2;
    const line=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();};
    g.beginPath();g.arc(0,0,70,Math.PI,0);g.stroke();line(-88,0,88,0);line(-88,12,0,-30);line(0,-30,88,12);
    line(-88,12,88,12);for(const i of [-1.5,-.5,.5,1.5]){line(i*35,17,i*35,102);line(i*35+8,17,i*35+8,102);}
    line(-105,109,105,109);line(-118,119,118,119);line(-134,129,134,129);
    line(-85,30,-190,30);line(85,30,190,30);line(-190,30,-190,108);line(190,30,190,108);
    for(const side of [-1,1])for(let i=0;i<3;i++)g.strokeRect(side*(115+i*27)-8,48,14,31);
    g.restore();
  }
  const pageArt=content.map((page,index)=>{
    const c=pageCanvas(),g=c.getContext('2d');g.scale(printScale,printScale);basePage(g);
    g.textBaseline='alphabetic';g.fillStyle='#767165';g.font='17px system-ui,sans-serif';
    g.fillText('东南大学 · 四牌楼',84,88);
    g.textAlign='right';g.font='15px Georgia,serif';g.fillText('SIPAILOU',684,88);g.textAlign='left';
    g.strokeStyle='#d0ccc1';g.lineWidth=1;g.beginPath();g.moveTo(84,112);g.lineTo(684,112);g.stroke();
    g.fillStyle='#1b365d';g.font='16px system-ui,sans-serif';
    g.fillText(index===0?'建 筑 图 册':`第${['一','二','三','四'][page.chapter-1]}章${page.continued?' · 续':''}`,84,170);
    g.fillStyle='#1e1d1a';g.font=`400 ${index===0?104:62}px ${serif}`;
    g.fillText(index===0?'大礼堂':page.title,80,index===0?306:270);
    if(index===0){
      g.fillStyle='#767165';g.font='18px Georgia,serif';g.fillText('THE GREAT AUDITORIUM',87,351);
      pageLayouts.push(drawLines(g,page.body,86,412,594,34,59));
      drawEmblem(g,383,764,.84);
    }else{
      g.strokeStyle='#b4ad9c';g.beginPath();g.moveTo(86,312);g.lineTo(124,312);g.stroke();
      pageLayouts.push(drawLines(g,page.body,86,365,594,36,64));
    }
    g.strokeStyle='#d0ccc1';g.beginPath();g.moveTo(84,992);g.lineTo(684,992);g.stroke();
    g.textBaseline='alphabetic';g.fillStyle='#767165';g.font='15px system-ui,sans-serif';g.fillText('大礼堂 / 建筑与记忆',84,1030);
    g.font='18px Georgia,serif';g.textAlign='right';g.fillText(String(index+1).padStart(2,'0'),684,1030);g.textAlign='left';return c;
  });
  const plan=[];
  for(const side of [-1,1]){
    const c=pageCanvas(),g=c.getContext('2d');g.scale(printScale,printScale);basePage(g);
    g.save();g.translate(side<0?768:0,0);g.strokeStyle='#c8c4ba60';g.lineWidth=1;
    for(let z=0;z<7;z++){g.beginPath();g.moveTo(-768,300+z*90);g.lineTo(768,300+z*90);g.stroke();}
    for(let x=-5;x<6;x++){g.beginPath();g.moveTo(x*130,280);g.lineTo(x*130+65,950);g.stroke();}
    g.fillStyle='#e9e7de';g.fillRect(-350,360,700,440);g.strokeStyle='#c8c5ba';g.strokeRect(-350,360,700,440);g.restore();
    g.fillStyle='#767165';g.font='17px Georgia,serif';g.fillText(side<0?'SOUTHEAST UNIVERSITY':'THE GREAT AUDITORIUM',side<0?75:338,1028);plan.push(c);
  }
  function map(c,mirror=false){
    if(mirror){const copy=pageCanvas(),g=copy.getContext('2d');g.translate(copy.width,0);g.scale(-1,1);g.drawImage(c,0,0);c=copy;}
    const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return m;
  }
  const maps=pageArt.map(c=>map(c)),backs=maps,planMaps=plan.map(c=>map(c)),planBack=planMaps[0];
  function setMap(material,value){if(material.map!==value){material.map=value;material.needsUpdate=true;}}
  const leftMat=new T.MeshLambertMaterial({map:maps[0]}),rightMat=new T.MeshLambertMaterial({map:maps[0]});
  function camber(u,z){return .035*Math.exp(-u*8)+.027*Math.sin(u*Math.PI)+.003*Math.sin(z/H*Math.PI)*Math.sin(u*Math.PI);}
  const plane=new T.PlaneGeometry(W,H,24,16);plane.rotateX(-Math.PI/2);
  const leftPlane=plane.clone();
  for(const [geometry,mirror]of [[plane,false],[leftPlane,true]]){
    const p=geometry.attributes.position;
    for(let i=0;i<p.count;i++){const u=p.getX(i)/W+.5;p.setY(i,camber(mirror?1-u:u,p.getZ(i)));}
    geometry.computeVertexNormals();
  }
  const left=new T.Mesh(leftPlane,leftMat),right=new T.Mesh(plane,rightMat);left.position.set(-W/2,level,0);right.position.set(W/2,level+.002,0);
  left.receiveShadow=right.receiveShadow=true;book.add(left,right);
  const leafGeometry=new T.PlaneGeometry(W,H,48,14);leafGeometry.rotateX(-Math.PI/2);leafGeometry.translate(W/2,0,0);
  const original=Float32Array.from(leafGeometry.attributes.position.array);
  const frontMat=new T.MeshLambertMaterial({map:maps[0],side:T.FrontSide}),backMat=new T.MeshLambertMaterial({map:backs[0],side:T.BackSide});
  const reverseGeometry=leafGeometry.clone();
  reverseGeometry.setAttribute('position',leafGeometry.attributes.position);reverseGeometry.setAttribute('normal',leafGeometry.attributes.normal);
  const reverseUV=reverseGeometry.attributes.uv;for(let i=0;i<reverseUV.count;i++)reverseUV.setX(i,1-reverseUV.getX(i));
  const leaf=new T.Mesh(leafGeometry,frontMat),reverse=new T.Mesh(reverseGeometry,backMat);leaf.castShadow=true;frontMat.shadowSide=T.DoubleSide;reverse.castShadow=false;book.add(leaf,reverse);
  const bumpCanvas=document.createElement('canvas');bumpCanvas.width=bumpCanvas.height=128;const bumpInk=bumpCanvas.getContext('2d'),bumpPixels=bumpInk.createImageData(128,128);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const value=128+Math.sin(x*.37+y*.13)*4+Math.sin(x*.91-y*.72)*2;
    const i=(y*128+x)*4;bumpPixels.data[i]=bumpPixels.data[i+1]=bumpPixels.data[i+2]=value;bumpPixels.data[i+3]=255;
  }
  bumpInk.putImageData(bumpPixels,0,0);const bump=new T.CanvasTexture(bumpCanvas);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(3,4);
  for(const mat of [leftMat,rightMat,frontMat,backMat]){mat.bumpMap=bump;mat.bumpScale=.018;}
  const model=makePaperAuditorium(T);model.group.position.y=level+.025;book.add(model.group);model.group.visible=false;
  let page=0,phase='reading',transition=null,raf=0,disposed=false,gesture=null,testTime=0;
  let selectedMap=-1,width=innerWidth,height=innerHeight;
  let modelPose='',lastLeafProgress=-1,tourTarget=0,tourCurrent=0,tourSpan=1,tourFrameTime=0,tourStep=-1;
  const renderTimes=[];
  const closeEye=new T.Vector3(),closeTarget=new T.Vector3(),wideEye=new T.Vector3(),wideTarget=new T.Vector3(0,.5,0),heroEye=new T.Vector3(),heroTarget=new T.Vector3();
  const tourViews=[],viewEye=new T.Vector3(),viewTarget=new T.Vector3();
  function composeCameras(){
    const aspect=width/height,portrait=aspect<.85;
    const readingScale=Math.max(1,.73/aspect),wideScale=Math.max(1,1.25/aspect),heroScale=Math.max(1,1.1/aspect);
    closeEye.set(W/2,14.8*readingScale,.35*readingScale);closeTarget.set(W/2,0,0);
    wideEye.set(7.6,13.2,12.0).multiplyScalar(wideScale);
    heroTarget.set(portrait?0:-1.45,1.1,.1);
    heroEye.set(portrait?2.8:3.1,6.9,6.9).multiplyScalar(heroScale);
    if(portrait)heroTarget.y=.72;
    const tourScale=Math.max(1,1.08/aspect);
    tourViews.length=0;
    tourViews.push({at:0,eye:heroEye.clone(),target:heroTarget.clone()});
    tourViews.push({at:.36,eye:new T.Vector3(10.6,6.3,5.5).multiplyScalar(tourScale),target:new T.Vector3(0,1.3,-.2)});
    tourViews.push({at:.70,eye:new T.Vector3(3.5,12.0,8.5).multiplyScalar(tourScale),target:new T.Vector3(0,1.25,-.1)});
    tourViews.push({at:1,eye:new T.Vector3(0,8.2,14.2).multiplyScalar(tourScale),target:new T.Vector3(0,1.05,.2)});
  }
  function viewTour(progress){
    let index=0;while(index<tourViews.length-2&&progress>tourViews[index+1].at)index++;
    const a=tourViews[index],b=tourViews[index+1],t=ease((progress-a.at)/(b.at-a.at));
    camera.position.copy(viewEye.lerpVectors(a.eye,b.eye,t));camera.lookAt(viewTarget.lerpVectors(a.target,b.target,t));
    const selected=progress<.23?0:progress<.56?1:progress<.87?2:3;
    if(selected!==tourStep){
      tourStep=selected;$('tour-step').textContent='0'+(selected+1)+' / 04';
      $('tour-title').textContent=['门廊与柱列','绕到礼堂侧翼','从上方看穹顶','回到校园中轴'][selected];
      $('tour-hint').textContent=selected===3?'继续向下，阅读建筑的完整故事':'继续向下滚动，换一个角度观看';
    }
  }
  function scrollTour(){
    if(phase!=='intro'||transition)return;
    document.body.classList.toggle('is-browsing',window.scrollY>height*.15);
    const target=motion.matches?0:clamp(window.scrollY/tourSpan);
    if(target===tourTarget&&tourCurrent===target)return;tourTarget=target;
    if(!raf){tourFrameTime=performance.now();raf=requestAnimationFrame(frame);}
  }
  function leafPose(progress){
    if(progress===lastLeafProgress)return;lastLeafProgress=progress;
    const array=leafGeometry.attributes.position.array,bend=Math.sin(progress*Math.PI),cols=49,du=W/(cols-1);
    // Integrating the local tangent keeps the sheet's length while allowing a
    // travelling curl and a slight corner lag instead of rotating a stiff plate.
    for(let row=0;row<15;row++){
      const z=original[row*cols*3+2];let px=0,py=0;
      for(let column=0;column<cols;column++){
        const u=column/(cols-1),i=(row*cols+column)*3;
        if(column){
          const mid=u-.5/(cols-1),twist=bend*(z/H)*.27;
          const angle=progress*Math.PI+bend*((mid-.35)*1.55+Math.sin(mid*Math.PI)*.20)+twist*mid*mid;
          px+=du*Math.cos(angle);py+=du*Math.sin(angle);
        }
        array[i]=px;array[i+1]=level+.017+py+camber(u,z)*(1-bend*.65);
        array[i+2]=z+bend*Math.sin(z/H*Math.PI)*Math.sin(u*Math.PI)*.075;
      }
    }
    leafGeometry.attributes.position.needsUpdate=true;leafGeometry.computeVertexNormals();
    renderer.shadowMap.needsUpdate=true;
  }
  function poseModel(time,preopen=0){
    const key=time.toFixed(4)+'/'+preopen.toFixed(4);
    if(key!==modelPose){modelPose=key;model.open(time,preopen);renderer.shadowMap.needsUpdate=true;}
  }
  function paintScene(){const before=performance.now();renderer.render(scene,camera);renderTimes.push(performance.now()-before);if(renderTimes.length>120)renderTimes.shift();}
  function setPages(index){
    if(selectedMap===index)return;selectedMap=index;
    setMap(rightMat,maps[index]);setMap(leftMat,index===0?planMaps[0]:maps[index-1]);
  }
  function cameraPose(zoom,hero=0){
    const eye=new T.Vector3().lerpVectors(closeEye,wideEye,zoom),target=new T.Vector3().lerpVectors(closeTarget,wideTarget,zoom);
    if(hero){eye.lerp(heroEye,hero);target.lerp(heroTarget,hero);}
    camera.position.copy(eye);camera.lookAt(target);camera.fov=30+zoom*2;camera.updateProjectionMatrix();
  }

  function ui(){
    const reading=phase==='reading';$('previous').disabled=!reading||page===0;$('next').disabled=!reading;
    $('next').textContent=page===content.length-1?'翻开立体建筑 →':'下一页 →';
    $('page-count').textContent=`${String(page+1).padStart(2,'0')} / ${String(content.length).padStart(2,'0')}`;
    $('book-hint').textContent=reading?'轻触书页，翻开下一页':phase==='flip'?'纸页翻动中':phase==='wide'?'从文字，走向一座建筑':phase==='popup'?'沿折痕，展开大礼堂':'从纸页走进校园';
    $('book-live').textContent=reading?content[page].title+'。'+content[page].body:$('book-hint').textContent;
  }
  function flipState(from,direction,t,final=false){
    setPages(from);leaf.visible=reverse.visible=true;
    const target=Math.max(0,from+direction);
    setMap(frontMat,direction>0?maps[from]:maps[target]);setMap(backMat,final?planBack:(direction>0?backs[from]:backs[target]));
    setMap(rightMat,final?planMaps[1]:maps[direction>0?target:from]);
    setMap(leftMat,from===0?planMaps[0]:maps[Math.max(0,direction>0?from-1:target-1)]);
    leafPose(direction>0?ease(t):1-ease(t));

  }
  function finishArrival(){
    if(window.parent!==window)window.parent.postMessage({type:'campus:hall-book-complete'},location.protocol==='file:'?'*':location.origin);
  }
  function showIntro(){
    if(new URLSearchParams(location.search).get('arrival')==='1'){finishArrival();return;}

    if(phase!=='intro')phase='intro';
    document.body.classList.add('is-intro');document.querySelector('.hero-caption').hidden=false;$('introduction').hidden=false;
    $('model-tour').hidden=false;tourSpan=Math.max(height,$('model-tour').offsetHeight-height);
    $('restart').hidden=false;$('skip').hidden=true;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label','滚动可从正面、侧翼与穹顶上方观看大礼堂纸艺模型');
    viewTour(tourCurrent);
  }
  function renderState(state){
    const hadModel=model.group.visible,hadLeaf=leaf.visible;
    phase=state.phase;page=state.page??page;leaf.visible=reverse.visible=false;model.group.visible=false;
    document.body.classList.toggle('is-wide',['wide','popup','zoom','intro'].includes(phase));
    if(phase==='reading'||phase==='flip'){
      setPages(page);cameraPose(0);if(phase==='flip')flipState(page,state.direction??1,state.progress,state.final);
    }else{
      setMap(leftMat,planMaps[0]);setMap(rightMat,planMaps[1]);selectedMap=-1;
      if(phase==='wide'){
        cameraPose(ease(state.progress));
      }
      else{
        model.group.visible=true;poseModel(phase==='popup'?state.progress*2.85:3.2,0);
        cameraPose(1,phase==='zoom'?ease(state.progress):phase==='intro'?1:0);
        if(phase==='intro')showIntro();
      }
    }
    if(hadModel!==model.group.visible||hadLeaf!==leaf.visible)renderer.shadowMap.needsUpdate=true;
    paintScene();
  }
  function animate(kind,duration,done,data={}){
    phase=kind;ui();
    if(motion.matches){renderState({phase:kind,progress:1,...data});done?.();return;}
    transition={kind,duration,done,data,start:performance.now()};cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  }
  function frame(now){
    raf=0;if(disposed)return;
    if(transition){
      const t=clamp((now-transition.start)/transition.duration),current=transition;
      renderState({phase:current.kind,progress:t,...current.data});
      if(t<1)raf=requestAnimationFrame(frame);else{transition=null;current.done?.();}
    }else if(phase==='intro'){
      const dt=Math.min(.1,Math.max(0,(now-tourFrameTime)/1000));tourFrameTime=now;
      tourCurrent=motion.matches?tourTarget:tourCurrent+(tourTarget-tourCurrent)*(1-Math.exp(-dt*13));
      if(Math.abs(tourCurrent-tourTarget)<.0002)tourCurrent=tourTarget;
      viewTour(tourCurrent);paintScene();
      if(tourCurrent!==tourTarget)raf=requestAnimationFrame(frame);
    }
  }
  function unfoldBook(){
    animate('flip',900,()=>animate('wide',1550,()=>animate('popup',2350,()=>animate('zoom',1700,()=>{renderState({phase:'intro'});ui();}))),{page:content.length-1,direction:1,final:true});ui();
  }
  function turn(direction=1){
    if(transition||phase!=='reading')return;
    if(direction<0&&page===0)return;
    if(direction>0&&page===content.length-1){unfoldBook();return;}
    const from=page;
    animate('flip',930,()=>{page=from+direction;selectedMap=-1;renderState({phase:'reading',page});ui();},{page:from,direction});ui();
  }
  function restart(){
    canvas.style.transition='';
    cancelAnimationFrame(raf);raf=0;transition=null;page=0;phase='reading';selectedMap=-1;document.body.classList.remove('is-intro','is-wide','is-browsing');
    $('introduction').hidden=true;$('model-tour').hidden=true;document.querySelector('.hero-caption').hidden=true;$('restart').hidden=true;$('skip').hidden=false;
    tourCurrent=tourTarget=0;tourStep=-1;
    canvas.setAttribute('role','button');canvas.setAttribute('aria-label','点击书页继续阅读大礼堂的故事');window.scrollTo({top:0,behavior:'instant'});
    renderState({phase:'reading',page:0});ui();
  }
  function resize(){
    width=document.documentElement.clientWidth;height=innerHeight;renderer.setSize(width,height,false);camera.aspect=width/height;composeCameras();
    cameraPose(0);camera.updateMatrixWorld();
    const nearEdge=new T.Vector3(0,level,0).project(camera),farEdge=new T.Vector3(W,level,0).project(camera);
    canvas.style.setProperty('--focus-left',Math.max(0,(nearEdge.x+1)*width/2-12)+'px');
    canvas.style.setProperty('--focus-right',Math.max(0,width-(farEdge.x+1)*width/2-12)+'px');
    if(transition){const t=clamp((performance.now()-transition.start)/transition.duration);renderState({phase:transition.kind,progress:t,...transition.data});}else renderState({phase,page,progress:1});
    if(phase==='intro'){tourSpan=Math.max(height,$('model-tour').offsetHeight-height);viewTour(tourCurrent);paintScene();}
  }
  $('next').onclick=()=>turn(1);$('previous').onclick=()=>turn(-1);$('restart').onclick=restart;
  $('skip').onclick=()=>{cancelAnimationFrame(raf);raf=0;transition=null;renderState({phase:'intro'});ui();};
  canvas.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)gesture={id:e.pointerId,x:e.clientX,y:e.clientY};});
  canvas.addEventListener('pointerup',e=>{
    if(e.pointerId!==gesture?.id)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
    if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>20)return;
    turn(Math.abs(dx)>38?(dx<0?1:-1):1);
  });
  canvas.addEventListener('pointercancel',()=>{gesture=null;});
  canvas.addEventListener('keydown',e=>{if(['ArrowRight','Enter',' '].includes(e.key)){e.preventDefault();turn(1);}else if(e.key==='ArrowLeft'){e.preventDefault();turn(-1);}});
  window.addEventListener('resize',resize);
  window.addEventListener('scroll',scrollTour,{passive:true});
  document.querySelector('.hero-caption a').textContent='向下滚动，立体浏览大礼堂 ↓';
  document.querySelector('.hero-caption a').onclick=e=>{e.preventDefault();window.scrollTo({top:tourSpan*.30,behavior:motion.matches?'instant':'smooth'});};
  // Deterministic review states: no wall-clock capture races.
  window.__papercraft={
    restart(){testTime=0;restart();},
    step(seconds){
      cancelAnimationFrame(raf);raf=0;transition=null;testTime+=seconds;const time=testTime;
      canvas.style.transition='none';
      if(time>=8.4)page=content.length-1;
      document.body.classList.remove('is-intro');$('introduction').hidden=true;document.querySelector('.hero-caption').hidden=true;
      $('model-tour').hidden=true;
      if(time<8.4){
        const n=Math.min(4,Math.floor(time/1.8)),local=time-n*1.8;
        if(n<4&&local>=.8)renderState({phase:'flip',page:n,direction:1,progress:clamp((local-.8)/.93)});
        else renderState({phase:'reading',page:n});
      }else if(time<9.38)renderState({phase:'flip',page:content.length-1,direction:1,final:true,progress:(time-8.4)/.98});
      else if(time<11.23)renderState({phase:'wide',progress:(time-9.38)/1.85});
      else if(time<14.08)renderState({phase:'popup',progress:(time-11.23)/2.85});
      else if(time<16.03)renderState({phase:'zoom',progress:(time-14.08)/1.95});
      else renderState({phase:'intro'});ui();
    },
    seek(phaseName,progress=0,pageIndex=0){
      cancelAnimationFrame(raf);raf=0;transition=null;
      document.body.classList.remove('is-intro','is-browsing');$('introduction').hidden=true;$('model-tour').hidden=true;document.querySelector('.hero-caption').hidden=true;
      canvas.style.transition='none';renderState({phase:phaseName,progress,page:pageIndex,direction:1,final:phaseName==='flip'&&pageIndex===content.length-1});ui();
    },
    resume(){},state(){
      const a=new T.Vector3().fromBufferAttribute(leafGeometry.attributes.normal,0),b=new T.Vector3().fromBufferAttribute(leafGeometry.attributes.normal,48);
      return {pages:content.length,fontLoaded:document.fonts.check('400 16px "Hall Editorial Serif"'),pageLayouts,page,phase,turning:!!transition,hinges:model.hinges.length,camera:camera.position.toArray(),modelVisible:model.group.visible,paperBend:Math.acos(Math.max(-1,Math.min(1,a.dot(b)))),drawCalls:renderer.info.render.calls,textures:renderer.info.memory.textures,tourProgress:tourCurrent};
    },
    stats(){const sorted=renderTimes.slice().sort((a,b)=>a-b);return {cpuMedianMs:sorted[Math.floor(sorted.length*.5)]??0,cpuP95Ms:sorted[Math.floor(sorted.length*.95)]??0,drawCalls:renderer.info.render.calls,textures:renderer.info.memory.textures};},
    next:()=>turn(1),previous:()=>turn(-1),
  };
  window.addEventListener('pagehide',()=>{disposed=true;cancelAnimationFrame(raf);renderer.dispose();});
  resize();
  // Compile/upload the popup before the first gesture instead of hitching when
  // the final leaf reveals it. No intermediate warm-up frame is presented.
  model.group.visible=true;poseModel(3.2);leaf.visible=reverse.visible=true;
  renderer.compile(scene,camera);
  const uploaded=new Set();scene.traverse(object=>{
    for(const material of Array.isArray(object.material)?object.material:[object.material]){
      if(!material)continue;for(const map of [material.map,material.bumpMap])if(map&&!uploaded.has(map)){uploaded.add(map);renderer.initTexture(map);}
    }
  });
  for(const map of [...maps,...planMaps])if(!uploaded.has(map))renderer.initTexture(map);
  renderer.shadowMap.needsUpdate=true;paintScene();restart();
})();
