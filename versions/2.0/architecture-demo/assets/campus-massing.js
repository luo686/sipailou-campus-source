'use strict';

function makeLiuchaoPine(T) {
  const tree = new T.Group();
  tree.name = '六朝松';
  let group;
  function part(name) {
    group = new T.Group();
    group.name = name;
    tree.add(group);
  }
  function material(name, color) {
    const result = new T.MeshStandardMaterial({color, roughness: 0.9});
    result.name = name;
    return result;
  }
  function mesh(geometry, material) {
    const result = new T.Mesh(geometry, material);
    result.castShadow = true;
    result.receiveShadow = true;
    group.add(result);
    return result;
  }
  const bark = ['#4e4235','#605344','#74634f','#372f28'].map((color,index)=>material('树皮 '+(index+1),color));
  const needles = ['#293b28','#394b2e','#50613b','#65704a'].map((color,index)=>material('松针 '+(index+1),color));
  const twig = material('细枝','#625740');
  const steel = material('红褐色立柱','#8f523b');
  const brace = material('深色横撑','#474a43');
  const collar = material('旧绑带','#494439');
  const footing = material('混凝土柱脚','#777b70');
  let seed = 815;
  function random() {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    return seed/4294967296;
  }
  const vector = coords => new T.Vector3(...coords);
  function box(size, center, surface) {
    const result = mesh(new T.BoxGeometry(...size),surface);
    result.position.copy(vector(center));
  }
  function pole(from,to,r1,r2,surface) {
    const a=vector(from), b=vector(to), axis=b.clone().sub(a);
    const result=mesh(new T.CylinderGeometry(r2,r1,axis.length(),12),surface);
    result.position.copy(a).lerp(b,0.5);
    result.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
  }
  function wood(points,radii,segments=28,sides=12) {
    const curve = new T.CatmullRomCurve3(points.map(vector));
    const frames = curve.computeFrenetFrames(segments,false);
    const rings = [];
    const ridges = Array.from({length:sides},()=>0.80+random()*0.35);
    for(let row=0;row<=segments;row++) {
      const fraction = row/segments;
      const time = curve.getUtoTmapping(fraction);
      const step = time*(radii.length-1);
      const index = Math.min(radii.length-2,Math.floor(step));
      const radius = T.MathUtils.lerp(radii[index],radii[index+1],step-index);
      const center = curve.getPointAt(fraction);
      rings.push(ridges.map((ridge,column)=>{
        const angle = column*2*Math.PI/sides+0.24*fraction+0.11*Math.sin(fraction*8+column);
        const distance = radius*(ridge+0.07*Math.sin(4*fraction+column*0.8));
        return center.clone()
          .addScaledVector(frames.normals[row],Math.cos(angle)*distance)
          .addScaledVector(frames.binormals[row],Math.sin(angle)*distance);
      }));
    }
    const batches = bark.map(()=>[]);
    const faces = ridges.map(ridge=>ridge<0.88 ? 3 : Math.floor(random()*3));
    for(let row=0;row<segments;row++) {
      for(let column=0;column<sides;column++) {
        const next=(column+1)%sides;
        const a=rings[row][column], b=rings[row][next];
        const c=rings[row+1][column], d=rings[row+1][next];
        for(const point of [a,b,c,b,d,c]) batches[faces[column]].push(point.x,point.y,point.z);
      }
    }
    for(const [end,reverse] of [[0,true],[segments,false]]) {
      const center=curve.getPointAt(end/segments);
      for(let i=0;i<sides;i++) {
        const a=rings[end][i],b=rings[end][(i+1)%sides];
        for(const point of reverse?[center,b,a]:[center,a,b]) batches[1].push(point.x,point.y,point.z);
      }
    }
    for(const [index,positions] of batches.entries()) {
      if(!positions.length)continue;
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geometry.computeVertexNormals();
      mesh(geometry,bark[index]);
    }
  }

  part('主干和根盘');
  wood([[0,0,0],[0.17,1.2,0.06],[0.28,3.4,0.04],[0.08,5.6,-0.1],[-0.33,7.7,-0.08],[-0.53,9.45,0.1],[-0.95,10.5,0.16],[-0.48,11.15,0.17]],
    [0.68,0.50,0.46,0.42,0.49,0.56,0.41,0.2],54,22);
  for(const end of [[-1.1,0.06,0.43],[0.92,0.02,0.76],[0.76,0.05,-0.64],[-0.7,0.02,-0.78]]) {
    wood([[0.09,0.54,0],[end[0]*0.54,0.17,end[2]*0.53],end],[0.27,0.19,0.035],10,8);
  }
  for(const [tip,x,z] of [[4.05,-0.57,0.14],[6.54,0.51,0.25],[8.25,-0.81,-0.31]]) {
    wood([[x*0.45,tip-0.46,z*0.4],[x,tip-0.16,z],[x*1.19,tip,z*1.18]],[0.17,0.13,0.074],8,9);
  }

  const limbs = [
    {name:'左侧拱形主枝', points:[[-0.47,9.49,0.12],[-1.5,10.56,0.27],[-2.67,11.13,0.31],[-3.74,10.38,0.51],[-4.06,8.64,0.65],[-4.25,7.6,0.93]],
      radii:[0.34,0.23,0.19,0.14,0.11,0.04], foliage:[[-4.72,7.65,0.99,1.06],[-4.27,8.32,0.65,0.81],[-4.1,7.03,1.45,0.72]]},
    {name:'右侧下垂主枝', points:[[-0.67,10.62,0.13],[0.19,11.22,-0.06],[1.37,11.36,-0.16],[2.48,10.2,-0.2],[3.16,8.33,-0.21],[3.88,7.76,0.08]],
      radii:[0.39,0.3,0.23,0.17,0.11,0.035], foliage:[[0.89,11.46,-0.32,0.85],[1.63,10.83,0.12,0.93],[2.37,9.91,0.05,1.11],[3.2,8.96,0.02,1.1],[3.65,8.48,-0.32,1.18],[4.12,7.71,0.27,0.91]]},
    {name:'前侧披垂主枝', points:[[-0.72,10.5,0.24],[0.33,10.54,1.16],[1.29,9.6,1.71],[1.51,8.54,2.26],[2.03,7.69,2.49]],
      radii:[0.27,0.2,0.15,0.10,0.035], foliage:[[0.26,10.02,1.3,0.73],[1.33,9.4,1.8,0.90],[1.78,8.22,2.27,0.89]]},
    {name:'后侧回弯主枝', points:[[-0.58,9.56,-0.13],[-0.98,10.47,-0.9],[-1.89,10.87,-1.59],[-2.36,9.86,-2.1],[-2.21,8.21,-2.28]],
      radii:[0.27,0.20,0.14,0.10,0.03], foliage:[[-2.45,8.42,-2.31,0.66],[-2.08,9.56,-2.03,0.55]]}
  ];
  const up = new T.Vector3(0,1,0);
  const across = new T.Vector3(1,0,0);
  function needle(positions, origin, direction, length, radius) {
    const left = direction.clone().cross(Math.abs(direction.y)>0.9 ? across : up).normalize();
    const back = direction.clone().cross(left);
    const middle = origin.clone().addScaledVector(direction,length*0.59).addScaledVector(up,-length*0.04);
    const tip = origin.clone().addScaledVector(direction,length).addScaledVector(up,-length*0.16);
    const ring = (center,width) => Array.from({length:3},(_,i)=>{
      const angle=i*2*Math.PI/3;
      return center.clone().addScaledVector(left,width*Math.cos(angle)).addScaledVector(back,width*Math.sin(angle));
    });
    const base = ring(origin,radius);
    const bend = ring(middle,0.76*radius);
    for(let i=0;i<3;i++) {
      const j=(i+1)%3;
      for(const p of [base[i],base[j],bend[i],base[j],bend[j],bend[i],bend[i],bend[j],tip]) {
        positions.push(p.x,p.y,p.z);
      }
    }
  }
  function spray(batches, start, end, length) {
    pole(start.toArray(),end.toArray(),0.013,0.004,twig);
    const axis = end.clone().sub(start).normalize();
    const side = axis.clone().cross(Math.abs(axis.y)>0.91 ? across : up).normalize();
    const depth = axis.clone().cross(side);
    const phase = random()*Math.PI*2;
    const baseColor = Math.floor(random()*3);
    for(let i=0;i<23;i++) {
      const fraction = 0.17+0.76*i/22;
      const anchor = start.clone().lerp(end,fraction);
      const angle = phase+i*2.39996;
      const outward = side.clone().multiplyScalar(Math.cos(angle)).addScaledVector(depth,Math.sin(angle));
      for(const offset of [-0.1,0.13]) {
        const direction = axis.clone().multiplyScalar(0.32+0.4*fraction)
          .add(outward)
          .addScaledVector(side,offset)
          .normalize();
        const shade = random()<0.26 ? Math.min(3,baseColor+1) : baseColor;
        needle(batches[shade],anchor,direction,length*(0.57+0.43*random())*(1-0.34*fraction),0.006+0.004*random());
      }
    }
  }
  for(const limb of limbs) {
    part(limb.name);
    wood(limb.points,limb.radii,36,13);
    const batches = needles.map(()=>[]);
    const last=limb.points.at(-1);
    for(const [x,y,z,radius] of limb.foliage) {
      const origin=limb.points.reduce((closest,p)=>vector(p).distanceToSquared(vector([x,y,z]))<vector(closest).distanceToSquared(vector([x,y,z]))?p:closest,last);
      const crown=vector([x,y,z]);
      const stem=vector(origin).lerp(crown,0.69).addScaledVector(up,0.22);
      wood([origin,stem.toArray(),crown.toArray()],[0.064,0.037,0.016],10,7);
      const phase=random()*Math.PI*2;
      for(let i=0;i<13;i++) {
        const angle=phase+i*2.39996+(random()-0.5)*0.48;
        const distance=radius*(0.31+random()*0.57);
        const heading=new T.Vector3(Math.cos(angle),-0.48-random()*0.52,Math.sin(angle)*0.83);
        const from=stem.clone().lerp(crown,0.08+random()*0.91);
        const end=crown.clone().addScaledVector(heading,distance).addScaledVector(up,(random()-0.32)*radius);
        const bend=from.clone().lerp(end,0.56).addScaledVector(up,0.08*radius);
        pole(from.toArray(),bend.toArray(),0.018,0.011,twig);
        pole(bend.toArray(),end.toArray(),0.011,0.004,twig);
        for(let j=0;j<4;j++) {
          const root=bend.clone().lerp(end,0.18*j);
          const fan=heading.clone().addScaledVector(new T.Vector3(-heading.z,0,heading.x),(j-1.5)*0.35);
          fan.y-=0.07*j;
          const tip=root.clone().addScaledVector(fan.normalize(),0.16+(0.16+0.10*random())*radius);
          spray(batches,root,tip,0.16+0.115*radius);
        }
      }
    }
    for(const [index,positions] of batches.entries()) {
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geometry.computeVertexNormals();
      mesh(geometry,needles[index]);
    }
  }

  part('立柱和横斜撑');
  const left=[-2.74,0,-0.17], right=[1.23,0,-0.98];
  pole(left,[-2.74,10.61,-0.17],0.108,0.095,steel);
  pole(right,[1.23,10.78,-0.98],0.116,0.10,steel);
  for(const [x,,z] of [left,right]) box([0.35,0.13,0.34],[x,0.065,z],footing);
  for(const y of [5.63,7.28]) {
    pole([-3.01,y,-0.17],[1.52,y,-0.98],0.053,0.053,brace);
  }
  pole([-2.74,5.66,-0.17],[0.93,7.29,-0.93],0.036,0.036,brace);
  pole([-2.74,7.27,-0.17],[0.52,5.63,-0.82],0.036,0.036,brace);
  pole([-2.74,10.61,-0.17],[-2.67,11.09,0.30],0.046,0.044,brace);
  pole([1.23,10.78,-0.98],[1.37,11.28,-0.20],0.047,0.040,brace);
  for(const [y,x] of [[3.25,0.28],[5.67,0.07],[7.17,-0.25]]) {
    const band=mesh(new T.TorusGeometry(y>7?0.51:0.47,0.028,8,32),collar);
    band.rotation.x=Math.PI/2;
    band.position.set(x,y,-0.02);
  }
  pole([-1.58,0,1.02],[0.03,3.27,0.28],0.034,0.034,brace);
  pole([1.1,0,0.97],[0.47,3.27,0.26],0.034,0.034,brace);
  return tree;
}

function addCampusPine(T, scene) {
  const model = batchCampusModel(T, makeLiuchaoPine(T));
  scene.add(model);
  return new T.Box3().setFromObject(model).getSize(new T.Vector3());
}

function batchCampusModel(THREE, source) {
  source.updateMatrixWorld(true);
  const model=new THREE.Group();
  model.name=source.name;
  const byMaterial=new Map();
  source.traverse(mesh=>{
    if(!mesh.isMesh) return;
    const {geometry,material}=mesh;
    // Preserve texture coordinates and object sorting for signs and transparent parts.
    if(material.map || material.transparent) {
      const copy=mesh.clone(false);
      mesh.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale);
      model.add(copy);
      return;
    }
    if(!byMaterial.has(material)) byMaterial.set(material,{meshes:[],vertices:0});
    const batch=byMaterial.get(material);
    batch.meshes.push(mesh);
    batch.vertices+=geometry.index?.count ?? geometry.attributes.position.count;
  });
  for(const [material,{meshes,vertices}] of byMaterial) {
    const positions=new Float32Array(vertices*3);
    const normals=new Float32Array(vertices*3);
    const position=new THREE.Vector3();
    const normal=new THREE.Vector3();
    const normalMatrix=new THREE.Matrix3();
    let offset=0;
    for(const mesh of meshes) {
      const {geometry,matrixWorld}=mesh;
      normalMatrix.getNormalMatrix(matrixWorld);
      const count=geometry.index?.count ?? geometry.attributes.position.count;
      for(let i=0;i<count;i++) {
        const vertex=geometry.index ? geometry.index.getX(i) : i;
        position.fromBufferAttribute(geometry.attributes.position,vertex).applyMatrix4(matrixWorld);
        normal.fromBufferAttribute(geometry.attributes.normal,vertex).applyNormalMatrix(normalMatrix);
        position.toArray(positions,offset);
        normal.toArray(normals,offset);
        offset+=3;
      }
      geometry.dispose();
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.BufferAttribute(normals,3));
    const mesh=new THREE.Mesh(geometry,material);
    mesh.castShadow=mesh.receiveShadow=true;
    model.add(mesh);
  }
  return model;
}

function buildCampusMassing(scene,id,THREE,renderAgain) {
  scene.add(new THREE.HemisphereLight('#ecf2ff','#a5937d',2.6));
  const sun=new THREE.DirectionalLight('#fff1dd',2.9);
  sun.position.set(-17,29,20);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28});
  sun.shadow.normalBias=.05;
  scene.add(sun);

  const ground=new THREE.Mesh(new THREE.PlaneGeometry(140,140),new THREE.MeshStandardMaterial({color:'#d5d0c2',roughness:.91}));
  ground.rotation.x=-Math.PI/2;
  ground.position.y=-.025;
  ground.receiveShadow=true;
  scene.add(ground);
  if(id==='liuchao') {
    return addCampusPine(THREE,scene);
  }

  const source=makeExistingCampusModel(THREE,id,renderAgain) || makeCampusBuilding(THREE,id);
  if(!source) return null;
  const model=batchCampusModel(THREE,source);
  const bounds=new THREE.Box3().setFromObject(model);
  const size=bounds.getSize(new THREE.Vector3());
  const center=bounds.getCenter(new THREE.Vector3());
  const scale=32/Math.max(size.x,size.z);
  model.scale.setScalar(scale);
  model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
  scene.add(model);
  return size.multiplyScalar(scale);
}
