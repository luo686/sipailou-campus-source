/* Flexible cloth for the alumni introduction. No external dependencies. */
'use strict';

function openAlumniScroll(root,person,field,english,atRest=false){
  const paper=document.createElement('canvas');paper.width=768;
  const ctx=paper.getContext('2d');
  const displayWidth=Math.max(200,Math.min(560,root.getBoundingClientRect().width-72));
  const scale=768/displayWidth,pad=Math.max(64,24*scale),textWidth=768-pad*2;
  const serif='"Songti SC","SimSun",Georgia,serif';
  const sans='"Microsoft YaHei",Arial,sans-serif';
  const bodySize=Math.max(25,16*scale),bodyLeading=bodySize*1.85;
  const titleSize=Math.max(64,34*scale),smallSize=Math.max(17,11*scale);
  const copy=root.querySelector('.silk-scroll-copy'),items=[];
  copy.style.width='768px';
  function lines(text,font,width){
    ctx.font=font;const result=[];let line='';
    for(const character of Array.from(text)){
      if(line&&ctx.measureText(line+character).width>width){result.push(line);line=character;}
      else line+=character;
    }
    if(line)result.push(line);return result;
  }
  function text(tag,value,y,size,color,family=sans,width=textWidth,leading=size*1.6){
    const font='400 '+size+'px '+family,wrapped=lines(value,font,width);
    const element=document.createElement(tag);element.textContent=value;
    if(tag==='h2')element.id='profile-title';
    Object.assign(element.style,{position:'absolute',left:pad+'px',top:y+'px',width:width+'px',margin:'0',font,color,lineHeight:leading+'px',wordBreak:'break-all',lineBreak:'anywhere'});
    copy.append(element);items.push({value:wrapped,y,size,color,font,leading});
    return y+wrapped.length*leading;
  }
  let y=70;
  y=text('p',english?'ALUMNI · SOUTHEAST UNIVERSITY':'东南大学 · 杰出校友',y,smallSize,'#897c68',serif);
  y=text('p',field,y+18,Math.max(20,12*scale),'#6d7368',sans);
  y+=25;
  const portraitY=y,portraitWidth=88*scale,portraitHeight=112*scale;
  const titleWidth=person.photo?textWidth-portraitWidth-24*scale:textWidth;
  const nameBottom=text('h2',person.name,y,titleSize,'#293e33',serif,titleWidth,titleSize*1.35);
  if(person.photo){
    const photo=document.createElement('img');photo.src='../assets/alumni-portraits/'+person.id+'.webp';photo.alt=person.name;
    Object.assign(photo.style,{position:'absolute',left:(768-pad-portraitWidth)+'px',top:portraitY+'px',width:portraitWidth+'px',height:portraitHeight+'px',objectFit:'cover',objectPosition:'center 25%'});
    photo.addEventListener('error',()=>photo.remove(),{once:true});
    photo.addEventListener('load',()=>{
      // Local-file previews keep their live portrait without tainting WebGL.
      if(location.protocol==='file:')return;
      const ratio=Math.max(portraitWidth/photo.naturalWidth,portraitHeight/photo.naturalHeight);
      const cropWidth=portraitWidth/ratio,cropHeight=portraitHeight/ratio;
      ctx.drawImage(photo,(photo.naturalWidth-cropWidth)/2,(photo.naturalHeight-cropHeight)*.25,cropWidth,cropHeight,768-pad-portraitWidth,portraitY,portraitWidth,portraitHeight);
      root.refreshTexture?.();
    },{once:true});
    copy.append(photo);
  }
  y=Math.max(nameBottom,person.photo?portraitY+portraitHeight:nameBottom)+44;
  for(const paragraph of person.bio){y=text('p',paragraph,y,bodySize,'#3e443b',sans,textWidth,bodyLeading)+bodySize*.9;}
  y+=bodySize*.6;
  y=text('h3',english?'University connection':'与东南大学的关系',y,smallSize,'#887a62',sans)+16;
  y=text('p',person.affiliation,y,Math.max(23,15*scale),'#657060',sans,textWidth,bodySize*1.75);
  const sources=document.createElement('p');sources.className='silk-scroll-sources';
  Object.assign(sources.style,{left:pad+'px',top:(y+30)+'px',width:textWidth+'px',fontSize:smallSize+'px',gap:12*scale+'px'});
  for(const [url,label] of [[person.source,english?'Biography source':'人物资料来源'],[person.photo,english?'Portrait source':'肖像来源']]){
    if(!url)continue;const link=document.createElement('a');link.href=url;link.textContent=label+' ↗';link.target='_blank';link.rel='noopener noreferrer';sources.append(link);
  }
  copy.append(sources);
  paper.height=Math.ceil(Math.max(920,y+30+smallSize*2+72));copy.style.height=paper.height+'px';
  ctx.fillStyle='#eee5d0';ctx.fillRect(0,0,768,paper.height);
  ctx.fillStyle='#f7f1df';ctx.fillRect(26,0,716,paper.height);
  ctx.fillStyle='#826d450b';for(let x=0;x<768;x+=3)ctx.fillRect(x,0,1,paper.height);
  ctx.fillStyle='#ffffff21';for(let row=0;row<paper.height;row+=3)ctx.fillRect(0,row,768,1);
  ctx.strokeStyle='#b9a68080';ctx.strokeRect(40,30,688,paper.height-60);
  const blank=document.createElement('canvas');blank.width=768;blank.height=paper.height;blank.getContext('2d').drawImage(paper,0,0);
  ctx.textBaseline='alphabetic';
  for(const item of items){
    ctx.font=item.font;ctx.fillStyle=item.color;
    const metrics=ctx.measureText('国Mg'),ascent=metrics.fontBoundingBoxAscent??item.size*.88,descent=metrics.fontBoundingBoxDescent??item.size*.12;
    const baseline=(item.leading-ascent-descent)/2+ascent;
    item.value.forEach((line,index)=>ctx.fillText(line,pad,item.y+index*item.leading+baseline));
  }
  if(person.photo){
    ctx.fillStyle='#e6ddc7';ctx.fillRect(768-pad-portraitWidth,portraitY,portraitWidth,portraitHeight);
    ctx.fillStyle='#8c927e';ctx.font='400 '+titleSize+'px '+serif;ctx.textAlign='center';ctx.textBaseline='top';
    ctx.fillText(person.name[0],768-pad-portraitWidth/2,portraitY+(portraitHeight-titleSize)/2);ctx.textAlign='start';
  }
  mountAlumniScroll(root,{texture:paper,blankTexture:blank,atRest,reflow:resting=>{
    root.dispose(false);copy.replaceChildren();openAlumniScroll(root,person,field,english,resting);
  }});
}

function mountAlumniScroll(root,options){
 const canvas=root.querySelector('.silk-scroll-cloth'),shadowCanvas=root.querySelector('.silk-scroll-shadow');
 const shadow=shadowCanvas.getContext('2d'),rod=root.querySelector('.silk-scroll-rod');
 const copy=root.querySelector('.silk-scroll-copy'),texture=options.texture;
 const stage=root,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let sceneWidth=0,sceneHeight=0,sheetWidth=0,sheetHeight=0,originX=0,originY=0;
 let elapsed=0,extent=.018,velocity=0,landed=false,landedAt=0,finished=false;
 let slow=false,lastTime=0,raf=0,disposed=false;
function makeWoodTexture(){
  const wood=document.createElement('canvas');wood.width=1024;wood.height=128;
  const grain=wood.getContext('2d');
  grain.fillStyle='#c9a576';grain.fillRect(0,0,wood.width,wood.height);
  let seed=1902;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  // Long, irregular fibres and a few quiet knots, without a polished metal glint.
  for(let row=-12;row<146;row+=1.4+random()*2.5){
    const phase=random()*Math.PI*2,amplitude=1+random()*3;
    grain.strokeStyle=random()>.3?'rgba(105,68,34,'+(.07+random()*.14)+')':'rgba(255,237,202,.2)';
    grain.lineWidth=.35+random()*.9;grain.beginPath();
    for(let x=0;x<=1024;x+=8){
      const knot=Math.exp(-Math.pow((x-735)/75,2))*Math.sin((row-63)*.075)*7;
      const y=row+Math.sin(x*.014+phase)*amplitude+Math.sin(x*.036+phase)*.55+knot;
      x?grain.lineTo(x,y):grain.moveTo(x,y);
    }
    grain.stroke();
  }
  for(let i=0;i<7000;i++){
    grain.fillStyle=random()>.5?'#5e3c2010':'#fff2d510';
    grain.fillRect(random()*1024,random()*128,1+random()*4,.5);
  }
  rod.style.setProperty('--wood-grain','url("'+wood.toDataURL()+'")');
  const end=document.createElement('canvas');end.width=end.height=128;
  const rings=end.getContext('2d');rings.fillStyle='#c9a170';rings.fillRect(0,0,128,128);
  for(let radius=5;radius<110;radius+=3+random()*4){
    rings.strokeStyle='rgba(108,72,37,'+(.12+random()*.13)+')';rings.lineWidth=.7+random()*.7;
    rings.beginPath();
    for(let step=0;step<=120;step++){
      const angle=step/120*Math.PI*2,r=radius+Math.sin(angle*3+radius)*1.4;
      const x=54+Math.cos(angle)*r,y=67+Math.sin(angle)*r*.94;
      step?rings.lineTo(x,y):rings.moveTo(x,y);
    }
    rings.stroke();
  }
  rod.style.setProperty('--wood-end','url("'+end.toDataURL()+'")');
}
// A small GPU mesh lets the print, light and silhouette deform together.
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
let fallback=null,program=null,uniforms=null;
const gpuResources=[];
const vertexSource=`
attribute vec2 aUV;
uniform vec2 uViewport,uOrigin,uSheet;
uniform float uExtent,uTime,uRipple,uFall;
varying vec2 vUV;varying vec3 vNormal;
vec3 cloth(vec2 uv){
 float u=uv.x-.5,v=uv.y;
 float anchor=pow(v,1.65);
 float wave=sin(v*12.-uTime*12.+u*2.2);
 float crossWave=sin(v*21.-uTime*15.-u*4.);
 float z=uRipple*anchor*(wave*.76+crossWave*.24)*(.8+.2*cos(u*5.));
 z+=uFall*pow(v,7.)*(.8+.2*cos(u*4.));
 float x=u+uRipple*.045*anchor*sin(v*11.-uTime*9.);
 float y=-v*uExtent*uSheet.y/uSheet.x;
 y+=uRipple*.065*pow(v,3.)*sin(u*6.+v*9.-uTime*11.);
 return vec3(x,y,z);
}
void main(){
 vec3 p=cloth(aUV);
 float e=.001;
 vec3 dx=cloth(aUV+vec2(e,0.))-p;
 vec3 dy=cloth(aUV+vec2(0.,e))-p;
 vNormal=normalize(cross(dy,dx));
 float perspective=1./(1.-p.z*.4);
 vec2 pixel=uOrigin+vec2(p.x,-p.y)*uSheet.x*perspective;
 gl_Position=vec4(pixel.x/uViewport.x*2.-1.,1.-pixel.y/uViewport.y*2.,p.z*.1,1.);
 vUV=vec2(aUV.x,clamp(aUV.y*min(uExtent,1.),0.,1.));
}`;
const fragmentSource=`
precision mediump float;
uniform sampler2D uTexture;
varying vec2 vUV;varying vec3 vNormal;
void main(){
 vec3 n=normalize(vNormal);
 vec3 light=normalize(vec3(-.48,.72,1.));
 vec3 halfLight=normalize(light+vec3(0.,0.,1.));
 float diffuse=max(dot(n,light),0.);
 float satin=pow(max(dot(n,halfLight),0.),38.);
 vec3 paper=texture2D(uTexture,vUV).rgb;
 vec3 color=paper*(.64+.39*diffuse)+vec3(1.,.95,.82)*satin*.21;
 gl_FragColor=vec4(color,1.);
}`;
function initGPU(){
  if(!gl){fallback=canvas.getContext('2d');return;}
  const compile=(type,source)=>{const shader=gl.createShader(type);gpuResources.push(['deleteShader',shader]);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));return shader;};
  program=gl.createProgram();gpuResources.push(['deleteProgram',program]);gl.attachShader(program,compile(gl.VERTEX_SHADER,vertexSource));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const cols=32,rows=80,vertices=[],indices=[];
  for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++)vertices.push(x/cols,y/rows);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const a=y*(cols+1)+x,b=a+cols+1;indices.push(a,b,a+1,a+1,b,b+1);
  }
  const vb=gl.createBuffer();gpuResources.push(['deleteBuffer',vb]);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  const attribute=gl.getAttribLocation(program,'aUV');gl.enableVertexAttribArray(attribute);gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer();gpuResources.push(['deleteBuffer',ib]);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  gl.indexCount=indices.length;
  uniforms=Object.fromEntries(['uViewport','uOrigin','uSheet','uExtent','uTime','uRipple','uFall','uTexture'].map(name=>[name,gl.getUniformLocation(program,name)]));
  const image=gl.createTexture();gpuResources.push(['deleteTexture',image]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,image);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.uniform1i(uniforms.uTexture,0);gl.clearColor(0,0,0,0);
}
initGPU();
function appearance(){
  const age=landed?elapsed-landedAt:0;
  const tail=landed?Math.max(0,Math.min(1,(2.15-age)/.45)):1;
  return {ripple:landed?.19*Math.exp(-age*3.8)*tail:0,fall:landed?0:.12*Math.sin(Math.min(1,extent)*Math.PI)};
}
function point(u,v,fx){
  const x=u-.5,a=Math.pow(v,1.65);
  let z=fx.ripple*a*(Math.sin(v*12-elapsed*12+x*2.2)*.76+Math.sin(v*21-elapsed*15-x*4)*.24)*(.8+.2*Math.cos(x*5));
  z+=fx.fall*Math.pow(v,7)*(.8+.2*Math.cos(x*4));
  const px=x+fx.ripple*.045*a*Math.sin(v*11-elapsed*9);
  const py=v*extent*sheetHeight-fx.ripple*.065*Math.pow(v,3)*Math.sin(x*6+v*9-elapsed*11)*sheetWidth;
  const perspective=1/(1-z*.4);
  return [originX+px*sheetWidth*perspective,originY+py*perspective,z];
}
function draw(){
  const fx=appearance();
  shadow.clearRect(0,0,sceneWidth,sceneHeight);shadow.beginPath();
  for(let i=0;i<=65;i++){const p=point(0,i/65,fx);i?shadow.lineTo(p[0]+14+p[2]*60,p[1]+10):shadow.moveTo(p[0]+14,p[1]+10);}
  for(let i=65;i>=0;i--){const p=point(1,i/65,fx);shadow.lineTo(p[0]+14+p[2]*60,p[1]+10);}
  shadow.closePath();shadow.fillStyle='#5c4b35';shadow.fill();
  if(gl){
    gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(uniforms.uViewport,sceneWidth,sceneHeight);
    gl.uniform2f(uniforms.uOrigin,originX,originY);gl.uniform2f(uniforms.uSheet,sheetWidth,sheetHeight);
    gl.uniform1f(uniforms.uExtent,extent);gl.uniform1f(uniforms.uTime,elapsed);
    gl.uniform1f(uniforms.uRipple,fx.ripple);gl.uniform1f(uniforms.uFall,fx.fall);
    gl.drawElements(gl.TRIANGLES,gl.indexCount,gl.UNSIGNED_SHORT,0);
  }else{
    fallback.clearRect(0,0,sceneWidth,sceneHeight);
    const visible=Math.min(extent,1);
    for(let i=0;i<140;i++){
      const v=i/140,next=(i+1)/140,p=point(0,v,fx),q=point(1,v,fx),b=point(0,next,fx);
      fallback.drawImage(finished?options.blankTexture:texture,0,v*visible*texture.height,texture.width,visible*texture.height/140,p[0],p[1],q[0]-p[0],Math.max(.4,b[1]-p[1]+.5));
    }
  }
  
}
function resize(){
  const rect=stage.getBoundingClientRect();sceneWidth=rect.width;sceneHeight=rect.height;
  const dpr=Math.min(devicePixelRatio||1,2);
  for(const c of [canvas,shadowCanvas]){c.width=Math.round(sceneWidth*dpr);c.height=Math.round(sceneHeight*dpr);}
  shadow.setTransform(dpr,0,0,dpr,0,0);if(gl)gl.viewport(0,0,canvas.width,canvas.height);else fallback.setTransform(dpr,0,0,dpr,0,0);
  const ratio=texture.height/texture.width;
  sheetWidth=Math.min(560,sceneWidth-72);sheetHeight=sheetWidth*ratio;
  originX=sceneWidth/2;originY=26;
  root.style.height=Math.ceil(sheetHeight*1.14+52)+'px';
  sceneHeight=root.getBoundingClientRect().height;
  for(const c of [canvas,shadowCanvas]){c.height=Math.round(sceneHeight*dpr);}
  shadow.setTransform(dpr,0,0,dpr,0,0);
  if(gl)gl.viewport(0,0,canvas.width,canvas.height);else fallback.setTransform(dpr,0,0,dpr,0,0);
  copy.style.left=(originX-sheetWidth/2)+'px';copy.style.top=originY+'px';
  copy.style.transform='scale('+(sheetWidth/texture.width)+')';
  rod.style.left=originX+'px';rod.style.top=originY+'px';rod.style.width=sheetWidth+54+'px';
  draw();
}
// Free fall feeds its velocity into a damped spring when the cloth reaches full
// length. Fixed substeps keep the result stable on slow displays and tab returns.
function advance(dt){
  while(dt>0){
    const h=Math.min(dt,1/240);dt-=h;elapsed+=h;
    if(elapsed<.12)continue;
    if(!landed){velocity+=10*h;extent+=velocity*h;if(extent>=1){landed=true;landedAt=elapsed;}}
    else{velocity+=(-420*(extent-1)-27*velocity)*h;extent+=velocity*h;}
    if(landed&&elapsed-landedAt>=2.15){extent=1;velocity=0;finished=true;break;}
  }
}
function frame(now){
  const dt=Math.min((now-lastTime)/1000,.05)*(slow?.32:1);lastTime=now;
  advance(dt);
  if(finished)finish();
  draw();if(!finished)raf=requestAnimationFrame(frame);
}
function replay(){
  cancelAnimationFrame(raf);root.classList.remove('is-settled');copy.inert=true;
  setTexture(texture);elapsed=0;extent=.018;velocity=0;landed=false;landedAt=0;finished=false;
  if(reduced.matches||options.atRest){extent=1;finished=true;finish();draw();return;}
  lastTime=performance.now();draw();raf=requestAnimationFrame(frame);
}

 function setTexture(image){
   if(gl){gl.bindTexture(gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D));gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);}
 }
 function finish(){
   setTexture(options.blankTexture);root.classList.add('is-settled');copy.inert=false;
 }
 function onVisibility(){lastTime=performance.now();}
 function onReduced(){if(reduced.matches){cancelAnimationFrame(raf);extent=1;finished=true;finish();draw();}}
 function onResize(){
   if(options.reflow&&Math.abs(root.getBoundingClientRect().width-sceneWidth)>1)options.reflow(finished);
   else resize();
 }
 window.addEventListener('resize',onResize);
 document.addEventListener('visibilitychange',onVisibility);
 reduced.addEventListener('change',onReduced);
 root.dispose=(releaseContext=true)=>{
   if(disposed)return;disposed=true;cancelAnimationFrame(raf);
   window.removeEventListener('resize',onResize);document.removeEventListener('visibilitychange',onVisibility);reduced.removeEventListener('change',onReduced);
   if(gl){
     for(const [remove,resource] of gpuResources.reverse())gl[remove](resource);
     if(releaseContext)gl.getExtension('WEBGL_lose_context')?.loseContext();
   }
 };
 root.replay=replay;
 root.refreshTexture=()=>{if(!disposed&&!finished){setTexture(texture);draw();}};
 resize();makeWoodTexture();replay();
}
