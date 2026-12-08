const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const makePine = require('./pine.cjs');

function makeBuilding(T, kind) {
  const model=new T.Group();
  const names={gym:'体育馆',hehai:'河海院',workshop:'工艺实习场'};
  model.name=names[kind];
  function material(name,color) {
    const m=new T.MeshStandardMaterial({color,roughness:0.88});
    m.name=name;
    return m;
  }
  const brick=material('灰砖',kind==='gym'?'#646c6c':'#99998b');
  const stone=material('浅色线脚','#b8b6a4');
  const base=material('台基','#676b65');
  const joint=material('砖缝',kind==='gym'?'#81867e':'#7e8072');
  const frame=material('木窗框',kind==='workshop'?'#653c31':'#a69c73');
  const glass=material('玻璃','#404b49');
  const door=material('入口门','#4a5a50');
  const roof=material('屋面','#454947');
  const iron=material('铁件','#383a36');
  let parent=model;
  function part(name) {
    parent=new T.Group();
    parent.name=name;
    model.add(parent);
  }
  function mesh(geo,m,x,y,z) {
    const obj=new T.Mesh(geo,m);
    obj.position.set(x,y,z);
    obj.castShadow=true;
    obj.receiveShadow=true;
    parent.add(obj);
    return obj;
  }
  function box(w,h,d,x,y,z,m) {
    return mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
  }
  function face(x,z,angle) {
    const object=new T.Group();
    object.position.set(x,0,z);
    object.rotation.y=angle;
    model.add(object);
    parent=object;
    object.name='立面';
  }
  function window(x,y,w,h,columns=2) {
    box(w+0.18,h+0.16,0.12,x,y,0.02,stone);
    box(w,h,0.1,x,y,0.1,frame);
    const pitch=w/columns;
    for(let c=0;c<columns;c++) {
      for(let r=0;r<4;r++) {
        box(pitch-0.065,h/4-0.06,0.023,x-w/2+pitch*(c+0.5),y-h/2+h/4*(r+0.5),0.16,glass);
      }
    }
    box(w+0.23,0.1,0.24,x,y-h/2-0.08,0.09,stone);
  }
  function entrance(x,y,w,h) {
    box(w+0.2,h+0.18,0.16,x,y,0.04,stone);
    box(w,h,0.10,x,y,0.15,door);
    for(const side of [-1,1]) box(w*0.42,h*0.53,0.04,x+side*w*0.23,y+h*0.14,0.22,glass);
    box(0.055,h,0.06,x,y,0.23,frame);
  }
  function brickwork(width,height) {
    for(let row=0;row*0.19<height;row++) {
      const y=0.11+row*0.19;
      box(width,0.009,0.014,0,y,0.012,joint);
      for(let x=-width/2+(row%2)*0.2;x<width/2;x+=0.41) {
        box(0.008,0.18,0.014,x,y+0.095,0.012,joint);
      }
    }
  }
  function baluster(x,y,z) {
    const profile=[[0.075,0],[0.075,0.1],[0.048,0.18],[0.072,0.32],[0.051,0.48],[0.039,0.64],[0.066,0.73]];
    mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),10),stone,x,y,z);
  }
  function rail(x1,y1,z1,x2,y2,z2) {
    const length=Math.hypot(x2-x1,z2-z1);
    const count=Math.ceil(length/0.34);
    for(let i=0;i<=count;i++) {
      const f=i/count;
      baluster(x1+(x2-x1)*f,y1+(y2-y1)*f,z1+(z2-z1)*f);
    }
    const curve=new T.LineCurve3(new T.Vector3(x1,y1+0.79,z1),new T.Vector3(x2,y2+0.79,z2));
    mesh(new T.TubeGeometry(curve,1,0.09,6,false),stone,0,0,0);
  }
  function stairs(top,width,depth,z) {
    const count=Math.round(top/0.165);
    for(const side of [-1,1]) {
      for(let i=0;i<count;i++) {
        const h=top*(count-i)/count;
        box(depth/count,h,width,side*(2.3+depth*(i+0.5)/count),h/2,z,stone);
      }
      for(const dz of [-width/2,width/2]) rail(side*2.3,top,z+dz,side*(2.3+depth),0.1,z+dz);
    }
    box(4.6,0.25,width,0,top-0.125,z,stone);
    box(4.6,top,0.3,0,top/2,z-width/2+0.15,brick);
    rail(-2.2,top,z+width/2,2.2,top,z+width/2);
  }
  function pitched(w,d,y,z,rise) {
    const shape=new T.Shape();
    shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,rise);shape.closePath();
    mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),roof,0,y,z-d/2);
  }
  if(kind==='gym') {
    const width=54,depth=17.8,height=12.5;
    part('体育馆主体');
    box(width,height,depth,0,height/2,0,brick);
    box(width+0.2,0.48,depth+0.2,0,0.24,0,base);
    box(width+0.75,0.23,depth+0.8,0,height,0,stone);
    pitched(width+0.6,depth+0.6,height+0.13,0,1.1);
    for(const direction of [-1,1]) {
      face(0,direction*depth/2,direction===1?0:Math.PI);
      brickwork(width,height);
      for(let i=-6;i<=6;i++) {
        const x=i*3.85;
        box(0.31,height-0.45,0.16,x+1.8,height/2,0.14,stone);
        if(i===0) continue;
        for(const y of [1.72,6.3,9.7]) window(x,y,2.02,y<2?2.5:2.32,3);
      }
      for(const x of [-15.4,15.4]) {
        box(3.07,7.05,0.23,x,8.1,0.14,stone);
        box(2.54,6.5,0.25,x,8.1,0.18,brick);
        const arch=new T.Shape();
        arch.moveTo(-0.83,0);arch.lineTo(0.83,0);arch.lineTo(0.83,4.2);
        arch.absarc(0,4.2,0.83,0,Math.PI,false);arch.closePath();
        mesh(new T.ShapeGeometry(arch),glass,x,5.1,0.33);
        for(const dx of [-0.44,0,0.44]) box(0.05,4.7,0.045,x+dx,7.6,0.36,frame);
        for(const y of [5.9,7,8.1,9.2]) box(1.65,0.05,0.04,x,y,0.36,frame);
        entrance(x,1.45,1.35,2.7);
      }
      entrance(0,6.0,2.85,3.55);
      entrance(0,1.55,1.5,2.75);
    }
    part('入口平台与双跑楼梯');
    stairs(4.17,2.3,7.6,11.2);
    for(const x of [-2.05,2.05]) {
      box(0.34,4.09,0.34,x,6.32,11.15,stone);
      box(0.55,0.16,0.55,x,8.39,11.15,stone);
    }
    box(5.05,0.4,3.17,0,8.7,10.42,stone);
    rail(-2.35,8.92,11.9,2.35,8.92,11.9);
    for(const x of [-2.35,2.35]) rail(x,8.92,9.02,x,8.92,11.9);
    part('屋檐撑木与烟囱');
    for(let x=-26;x<27;x+=1.28) {
      const support=box(0.10,0.62,0.12,x,12.04,9.04,stone);
      support.rotation.x=-0.52;
    }
    for(const x of [-20,20]) {
      box(0.83,2.1,0.9,x,13.43,-5.6,brick);
      box(1.03,0.17,1.08,x,14.51,-5.6,stone);
    }
  } else if(kind==='hehai') {
    const width=13.8,depth=30,height=7.64;
    part('河海院主体');
    box(width,height,depth,0,height/2,0,brick);
    box(width+0.2,0.4,depth+0.2,0,0.2,0,base);
    box(width+0.8,0.23,depth+0.8,0,height,0,stone);
    pitched(width+0.7,depth+0.7,height+0.13,0,1.34);
    for(const side of [-1,1]) {
      face(side*width/2,0,side*Math.PI/2);
      brickwork(depth,height);
      box(depth,0.16,0.19,0,3.35,0.04,stone);
      for(let i=0;i<8;i++) {
        const x=-12.8+i*3.65;
        window(x,5.46,1.35,2.55);
        window(x,1.54,1.12,1.99);
      }
    }
    for(const direction of [-1,1]) {
      face(0,direction*depth/2,direction===1?0:Math.PI);
      brickwork(width,height);
      for(const x of [-4.75,4.75]) {
        window(x,5.43,1.22,2.57);
        window(x,1.52,1.11,1.96);
      }
      entrance(0,1.48,1.6,2.79);
      entrance(0,5.31,2.18,2.85);
    }
    part('前门廊与分叉楼梯');
    stairs(3.53,1.77,4.24,17.0);
    for(const x of [-2.04,2.04]) box(0.38,3.68,0.38,x,5.4,17.02,stone);
    box(4.88,0.28,3.0,0,7.40,16.34,stone);
    box(4.99,0.14,3.12,0,7.61,16.34,roof);
    part('檐下木撑');
    for(const side of [-1,1]) {
      for(let z=-14;z<15;z+=1.15) {
        const support=box(0.13,0.44,0.11,side*7.12,7.3,z,stone);
        support.rotation.z=side*0.6;
      }
    }
  } else {
    const width=43.2,depth=11.7,height=9.2;
    part('工艺实习场主体');
    box(width,height,depth,0,height/2,0,brick);
    box(width+0.2,0.32,depth+0.2,0,0.16,0,base);
    box(width+0.34,0.19,depth+0.34,0,height-0.63,0,stone);
    box(width+0.48,0.19,depth+0.48,0,height,0,base);
    box(width,0.11,depth,0,height-0.12,0,roof);
    for(const direction of [-1,1]) {
      face(0,direction*depth/2,direction===1?0:Math.PI);
      brickwork(width,height);
      for(let i=-5;i<=5;i++) {
        const x=i*3.74;
        for(const y of [2.01,6.46]) {
          if(i===0&&y<3) entrance(x,1.81,2.32,3.43);
          else window(x,y,1.68,y>3?2.91:2.48,3);
        }
        box(0.49,8.69,0.27,x+1.88,4.45,0.16,stone);
        box(0.75,0.19,0.42,x+1.88,8.45,0.18,base);
        box(0.25,0.52,0.25,x+1.88,8.73,0.23,base);
      }
      box(4.9,0.24,0.6,0,4.15,0.23,stone);
      box(0.47,4.11,0.38,-2.21,2.1,0.21,stone);
      box(0.47,4.11,0.38,2.21,2.1,0.21,stone);
    }
    for(const side of [-1,1]) {
      face(side*width/2,0,side*Math.PI/2);
      brickwork(depth,height);
      for(const x of [-3.6,0,3.6]) for(const y of [2.01,6.46]) window(x,y,1.64,2.65,3);
    }
  }
  return model;
}

const root=__dirname;
const template=fs.readFileSync(path.join(root,'../南大门3D/四牌楼南大门.html'),'utf8');
const vendor=template.match(/<script>([\s\S]*?)<\/script>/)[1];
vm.runInThisContext(vendor);
const T=globalThis.THREE;

function exportModel(model,file) {
  model.updateMatrixWorld(true);
  const doc={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:model.name,children:[]}],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[{byteLength:0}]};
  let offset=0;
  const chunks=[];
  function accessor(values) {
    const array=new Float32Array(values);
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    for(let i=0;i<array.length;i++) {
      if(!Number.isFinite(array[i])) throw Error('Non-finite vertex');
      min[i%3]=Math.min(min[i%3],array[i]);
      max[i%3]=Math.max(max[i%3],array[i]);
    }
    const b=Buffer.from(array.buffer);
    doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:b.length,target:34962});
    chunks.push(b);offset+=b.length;
    doc.accessors.push({bufferView:doc.bufferViews.length-1,componentType:5126,count:array.length/3,type:'VEC3',min,max});
    return doc.accessors.length-1;
  }
  const seen=new Map();
  function material(m) {
    if(!seen.has(m)) {
      seen.set(m,doc.materials.length);
      doc.materials.push({name:m.name,pbrMetallicRoughness:{baseColorFactor:[m.color.r,m.color.g,m.color.b,1],roughnessFactor:m.roughness,metallicFactor:0}});
    }
    return seen.get(m);
  }
  for(const group of model.children) {
    const batches=new Map();
    group.traverse(obj=>{
      if(!obj.isMesh)return;
      const id=material(obj.material);
      if(!batches.has(id))batches.set(id,{positions:[],normals:[]});
      const batch=batches.get(id),geo=obj.geometry;
      const normalMatrix=new T.Matrix3().getNormalMatrix(obj.matrixWorld);
      const count=geo.index?geo.index.count:geo.attributes.position.count;
      for(let i=0;i<count;i++) {
        const k=geo.index?geo.index.getX(i):i;
        const p=new T.Vector3().fromBufferAttribute(geo.attributes.position,k).applyMatrix4(obj.matrixWorld);
        const n=new T.Vector3().fromBufferAttribute(geo.attributes.normal,k).applyNormalMatrix(normalMatrix);
        batch.positions.push(p.x,p.y,p.z);batch.normals.push(n.x,n.y,n.z);
      }
    });
    const primitives=[];
    for(const [id,batch] of batches) primitives.push({attributes:{POSITION:accessor(batch.positions),NORMAL:accessor(batch.normals)},material:id});
    doc.nodes[0].children.push(doc.nodes.length);
    doc.nodes.push({name:group.name,mesh:doc.meshes.length});
    doc.meshes.push({name:group.name,primitives});
  }
  doc.buffers[0].byteLength=offset;
  const raw=Buffer.from(JSON.stringify(doc));
  const json=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4,32)]);
  const head=Buffer.alloc(20);
  head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+json.length+offset,8);head.writeUInt32LE(json.length,12);head.write('JSON',16);
  const binHead=Buffer.alloc(8);binHead.writeUInt32LE(offset);binHead.write('BIN\0',4);
  fs.writeFileSync(file,Buffer.concat([head,json,binHead,...chunks]));
}
const previews=[
  ['gym','体育馆',82,6],['hehai','河海院',67,3.6],
  ['workshop','工艺实习场',69,4.5],['pine','六朝松',22,5.7]
];
const selection=process.argv[2];
if(selection && !previews.some(([kind])=>kind===selection)) throw Error('Unknown model: '+selection);
for(const [kind,name,distance,target] of previews.filter(([kind])=>!selection||kind===selection)) {
  const factory=kind==='pine'?makePine:makeBuilding;
  const model=factory(T,kind);
  exportModel(model,path.join(root,name+'.glb'));
  const start=template.indexOf('function makeGate(');
  const end=template.indexOf('const T=THREE;',start);
  let html=template.slice(0,start)+factory.toString()+'\n'+template.slice(end);
  html=html.replaceAll('南大门',name).replaceAll('门外','正面').replaceAll('门内','背面')
    .replace('const target=new T.Vector3(0,3.9,-0.4);',`const target=new T.Vector3(0,${target},0);`)
    .replace(/  const textures=new T.TextureLoader\(\);[\s\S]*?  const model=makeGate\(T,plaqueMaps\);/,`  const model=${factory.name}(T,'${kind}');`)
    .replace('new T.PerspectiveCamera(38,1,0.1,220)','new T.PerspectiveCamera(38,1,0.2,1000)')
    .replace('sun.position.set(-11,19,12);','sun.position.set(-42,65,52);')
    .replace('left:-15,right:15,top:13,bottom:-13,near:1,far:60','left:-50,right:50,top:45,bottom:-45,near:1,far:180')
    .replace('zoom*39/Math.min(1,camera.aspect/1.25)',`zoom*${distance}/Math.min(1,camera.aspect/1.4)`)
    .replace('outside:[0.19,0.09],inside:[Math.PI,0.06],above:[0.64,0.52]',
      kind==='pine'?'outside:[0.12,0.02],inside:[3.25,0.09],above:[0.76,0.40]':'outside:[0.33,0.10],inside:[3.5,0.13],above:[0.69,0.59]');
  if(kind==='pine') html=html.replace('left:-50,right:50,top:45,bottom:-45','left:-10,right:10,top:12,bottom:-12')
    .replace('sun.position.set(-42,65,52);','sun.position.set(-9,16,13);');
  for(const s of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(s[1]);
  fs.writeFileSync(path.join(root,name+'.html'),html);
  console.log(name,fs.statSync(path.join(root,name+'.glb')).size);
}
