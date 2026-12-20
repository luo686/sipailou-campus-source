/* Papercraft spec — 大礼堂 / folded-card auditorium.
 BRIEF: one real campus landmark unfolding from a literal open book, daylight.
 SUBJECT: octagonal hall, copper-green dome/lantern, four-column pediment, long wings.
 STOCK: matte 250gsm card; 0.045 units thick; one quiet fixed fibre texture.
 PALETTE: page #f5efdf, stone #d4d0c4/#b7b49e, trim #e2d8bd,
   dome #577b70/#6c9180/#476c63, ink #414d43, shadow #9b805c, cover #526052.
 LIGHT: warm key at azimuth -55°, elevation 48°; warm fill about 1/3 key.
 LENS: 30–32° FOV, initial single-page macro, final 42–50° downward view.
 FORMAT: responsive browser demo, author 1440x900; also 390x844; deterministic time.
 GROUND: the book's printed stone-colour campus plan, no unrelated countryside props.
 LAYOUT: 8.5 x 4.7 unit building on a 10.8 x 7.3 spread, steps towards camera.
 MOTION: bottom-edge hinges, 0.07–0.10s offsets; walls, columns, roof, dome ribs.
 LIFE: still architectural exhibit; no characters, idle bob, or weather.
 TYPES: octagonal folded prism, side boxes, cross columns, layered pediment/dome cards.
 SOUND: none. BANNED: fire, gloss, scale-pop, sculpted solid dome, single flat facade.
 QA: reading, mid-turn, spread, mid-rise, settled popup, introduction; wide and phone.
 */
'use strict';
function makePaperAuditorium(T){
  const root=new T.Group();root.name='大礼堂 · 纸艺折页';
  const hinges=[],treads=[];const cardThickness=.045;
  const printCache=new Map(),geometryCache=new Map();
  const material=color=>new T.MeshLambertMaterial({color,side:T.DoubleSide});
  const edge=material('#a39a86'),cream=material('#e5e0d3'),stone=material('#d4d0c4');
  const domeColours=['#779283','#6d8b7c','#658574','#5a7d6d','#507461','#476c60','#416357'];
  function texture(base,columns=3,rows=2,seed=0){
    const cacheKey=[base,columns,rows,seed%3].join('/');
    if(printCache.has(cacheKey))return printCache.get(cacheKey);
    const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
    g.fillStyle=base;g.fillRect(0,0,512,512);
    for(let i=0;i<900;i++){g.fillStyle=i%3?'#fff5d90d':'#685b410b';g.fillRect((i*137+seed*19)%512,(i*73+seed*31)%512,2,1);}
    g.fillStyle='#e4dfd2';g.fillRect(0,12,512,18);g.fillRect(0,470,512,16);
    g.fillStyle='#a39f92';g.fillRect(0,32,512,5);g.fillRect(0,491,512,5);
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const w=512/(columns+1)*.48,h=rows===1?210:145,x=512*(col+1)/(columns+1)-w/2,y=67+row*194;
      g.shadowColor='#77684b50';g.shadowBlur=4;g.shadowOffsetX=3;g.shadowOffsetY=4;
      g.fillStyle='#e8e3d7';g.fillRect(x-9,y-8,w+18,h+16);g.shadowBlur=g.shadowOffsetX=g.shadowOffsetY=0;
      g.fillStyle='#9d9d93';g.fillRect(x-3,y-2,w+6,h+5);
      g.fillStyle='#4d625a';g.fillRect(x+3,y+4,w-6,h-8);
      g.fillStyle='#d3d3c9';g.fillRect(x+w/2-2,y+4,4,h-8);g.fillRect(x+3,y+h*.46,w-6,5);
      g.fillStyle='#f0e2c5';g.fillRect(x-10,y+h+7,w+23,5);
    }
    g.strokeStyle='#81765b';g.lineWidth=3;g.strokeRect(2,2,508,508);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    const result=new T.MeshLambertMaterial({map,side:T.DoubleSide});printCache.set(cacheKey,result);return result;
  }
  function mesh(geometry,mat,parent,x=0,y=0,z=0){
    const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
  }
  function card(w,h,mat,parent,x=0,y=0,z=0){
    const key=w+'/'+h;
    if(!geometryCache.has(key))geometryCache.set(key,{body:new T.BoxGeometry(w,h,cardThickness),front:new T.PlaneGeometry(w,h)});
    const geometry=geometryCache.get(key),group=new T.Group();group.position.set(x,y,z);parent.add(group);
    mesh(geometry.body,edge,group);
    const face=mesh(geometry.front,mat,group,0,0,cardThickness/2+.001);face.castShadow=false;
    return group;
  }
  function silhouette(points,mat,parent,x=0,y=0,z=0){
    const shape=new T.Shape();points.forEach(([px,py],i)=>i?shape.lineTo(px,py):shape.moveTo(px,py));shape.closePath();
    const geo=new T.ExtrudeGeometry(shape,{depth:cardThickness,bevelEnabled:false,steps:1});geo.translate(0,0,-cardThickness/2);
    if(mat.map){
      geo.computeBoundingBox();const bounds=geo.boundingBox,p=geo.attributes.position,uv=geo.attributes.uv;
      for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-bounds.min.x)/(bounds.max.x-bounds.min.x),(p.getY(i)-bounds.min.y)/(bounds.max.y-bounds.min.y));
    }
    return mesh(geo,[mat,edge],parent,x,y,z);
  }
  function hinge(x,y,z,yaw,delay,closed=-Math.PI/2,open=0,parent=root){
    const base=new T.Group();base.position.set(x,y,z);base.rotation.y=yaw;parent.add(base);
    const pivot=new T.Group();base.add(pivot);hinges.push({pivot,delay,closed,open});return pivot;
  }
  function wall(w,h,x,z,yaw,delay,columns=3){
    const pivot=hinge(x,.035,z,yaw,delay);card(w,h,texture('#c6c0a8',columns,2,Math.round(delay*100)),pivot,0,h/2);
    return pivot;
  }
  // A genuinely hollow eight-sided folded shell; each wall has its own crease.
  const apothem=1.4,wallHeight=1.72,centerZ=-.48;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    wall(2*apothem*Math.tan(Math.PI/8),wallHeight,Math.sin(a)*apothem,centerZ+Math.cos(a)*apothem,a,.13+i*.065,2);
  }
  function wing(x,w,h,z,delay){
    const depth=1.9,front=wall(w,h,x,z+depth/2,0,delay,3);
    wall(w,h,x,z-depth/2,Math.PI,delay+.09,3);
    wall(depth,h,x-w/2,z,-Math.PI/2,delay+.15,2);
    wall(depth,h,x+w/2,z,Math.PI/2,delay+.19,2);
    const roof=hinge(0,h,0,0,delay+.56,0,-Math.PI/2,front);
    card(w+.08,depth+.05,material('#6c7567'),roof,0,(depth+.05)/2);
    // Broad printed roof bands read as folded card, never glossy roof tiles.
    for(let band=0;band<4;band++)card(w+.04,.025,material('#929780'),roof,0,(band+.7)*depth/4,.029);
  }
  for(const side of [-1,1]){
    wing(side*2.36,1.95,1.20,-.43,.25+(side+1)*.05);
    wing(side*3.65,1.0,1.51,-.35,.41+(side+1)*.04);
  }
  // Slotted paper columns with broad capitals and a visible cut edge.
  const column=[[-.15,0],[.15,0],[.15,.12],[.10,.17],[.10,1.15],[.19,1.19],[.19,1.32],[-.19,1.32],[-.19,1.19],[-.10,1.15],[-.10,.17],[-.15,.12]];
  for(const [i,x] of [-.93,-.31,.31,.93].entries()){
    const p=hinge(x,.045,1.72,0,.62+i*.075);silhouette(column,cream,p);
    const cross=new T.Group();cross.rotation.y=Math.PI/2;p.add(cross);silhouette(column,material('#c9c1a7'),cross);
    card(.10,1.00,material('#f0e3c7'),p,-.025,.66,.028);
  }
  const pediment=hinge(0,.04,1.82,0,1.02);
  silhouette([[-1.63,1.38],[1.63,1.38],[0,2.13]],cream,pediment);
  silhouette([[-1.32,1.47],[1.32,1.47],[0,1.99]],material('#b9b59d'),pediment,0,0,.03);
  silhouette([[-.91,1.51],[.91,1.51],[0,1.87]],material('#d6ceb3'),pediment,0,0,.06);
  card(3.28,.16,cream,pediment,0,1.35,.07);
  card(3.38,.065,material('#f0dfbd'),pediment,0,1.445,.085);
  // Parallel cut slices approximate the copper dome through layered paper.
  for(let i=0;i<7;i++){
    const z=-1.31+i*.43,f=Math.sqrt(Math.max(.04,1-(z/1.53)**2)),r=1.53*f,h=1.48*f;
    const points=[[-r,0],[r,0]];
    for(let j=0;j<=20;j++){const a=j/20*Math.PI;points.push([Math.cos(a)*r,Math.sin(a)*h]);}
    const p=hinge(0,.04,centerZ+z,0,1.20+(6-i)*.075);
    const print=document.createElement('canvas');print.width=print.height=256;const ink=print.getContext('2d');
    ink.fillStyle=domeColours[6-i];ink.fillRect(0,0,256,256);
    ink.fillStyle='#ffffff0c';for(let n=0;n<600;n++)ink.fillRect((n*67+i*29)%256,(n*97+i*13)%256,2,1);
    ink.strokeStyle='#bec5a3';ink.lineWidth=3;
    for(const fraction of [.25,.5,.75]){ink.beginPath();ink.moveTo(128+(fraction-.5)*85,10);ink.quadraticCurveTo(fraction*256,105,fraction*256,256);ink.stroke();}
    const domeMap=new T.CanvasTexture(print);domeMap.colorSpace=T.SRGBColorSpace;
    silhouette(points.map(([x,y])=>[x,y+wallHeight+.025]),new T.MeshLambertMaterial({map:domeMap,side:T.DoubleSide}),p);
  }
  const lantern=hinge(0,.04,centerZ,0,1.82);
  card(.32,.29,material('#dbccb0'),lantern,0,wallHeight+1.56,.05);
  card(.20,.16,material('#687b69'),lantern,0,wallHeight+1.57,.08);
  silhouette([[-.23,1.69],[.23,1.69],[.15,1.83],[-.15,1.83]].map(([x,y])=>[x,y+wallHeight+.03]),material('#56796b'),lantern,0,0,.04);
  // Thin horizontal treads stay nested in the printed page until the facade rises.
  for(let i=0;i<6;i++){
    const tread=mesh(new T.BoxGeometry(3.5-i*.07,.035,.23),[edge,edge,cream,edge,stone,stone],root,0,.025+i*.035,2.78-i*.205);
    tread.name='die-cut tread '+i;
    treads.push(tread);
  }
  function open(time,preopen=0){
    for(const [index,h] of hinges.entries()){
      const t=time-h.delay;
      const unfolded=t<=0?0:t>=.95?1:1-Math.exp(-8.5*t)*(Math.cos(13*t)+8.5/13*Math.sin(13*t));
      // Only two facade tabs peek up with the last leaf; the dome and remaining
      // parts stay tucked in the page until their own crease starts opening.
      const baseline=(index===0||index===18)?preopen:0;
      const value=baseline+(1-baseline)*unfolded;
      h.pivot.visible=baseline>0||t>0;
      h.pivot.rotation.x=h.closed+(h.open-h.closed)*value;
    }
    treads.forEach(tread=>{tread.visible=time>.2;});
  }
  open(-1);
  return {group:root,open,hinges};
}
