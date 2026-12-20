'use strict';

// Footprints use a local ground plane, with the main entrance toward +Z.
const campusBuildingPlans = {
  library: {
    outline: [[-17,8],[5,8],[5,5],[16,5],[16,-15],[5,-15],[5,-9],[-7,-9],[-7,-15],[-17,-15]],
    floor: 2.3, levels: 6, wall: '#b0a99e', finish: 'piers', pitch: 2.15, front: [0,8],
    entry: 'library'
  },
  meian: {
    outline: [[-13,-4.7],[-8.3,-4.7],[-8.3,-6],[7.8,-6],[7.8,-4.7],[13,-4.7],[13,4],[8.4,4],[8.4,5.2],[-8.4,5.2],[-8.4,4],[-13,4]],
    floor: 3.48, levels: 1, wall: '#c4ac73', frames: '#624039', finish: 'lattice', pitch: 3.35,
    front: [0,5.2], entry: 'meian', roof: '#62584d',
    roofs: [[0,-.35,18.1,12.1,2.45,'hip'],[-10.4,-.25,6.6,9.5,1.45,'hip'],[10.4,-.25,6.6,9.5,1.45,'hip']]
  },
  nangao: {
    outline: [[-23,-5],[-6.5,-5],[-6.5,-5.7],[6.5,-5.7],[6.5,-5],[23,-5],[23,4.8],[9.2,4.8],[9.2,5.45],[5.2,5.45],[5.2,6.1],[-5.2,6.1],[-5.2,5.45],[-9.2,5.45],[-9.2,4.8],[-23,4.8]],
    floor: 2.72, levels: 3, wall: '#899396', base: '#ab9575', finish: 'brick', pitch: 2.7,
    front: [0,6.1], entry: 'nangao', roof: '#555352',
    roofs: [[0,-.1,47,10.7,1.95,'hip'],[0,.18,14,12.55,2.25,'hip']]
  },
  dongnan: {
    outline: [[-12.5,-10],[-5,-10],[-5,-8.3],[5,-8.3],[5,-10],[12,-10],[12,8],[7.5,8],[7.5,10],[-7.5,10],[-7.5,8],[-12.5,8]],
    courtyards: [[[-4,-4.3],[4.2,-4.3],[4.2,3.1],[-4,3.1]]],
    floor: 2.73, levels: 3, wall: '#938779', frames: '#434d50', finish: 'ribbon', pitch: 3.45,
    front: [-2.8,10], entry: 'bands', rooftop: [[-9.2,-3.2,3.7,7,1.14],[8.9,4.7,3.9,4,.92]]
  },
  'mengfang-library': {
    outline: [[-16,-13],[15,-13],[15,-5.5],[21,-5.5],[21,15],[13,15],[13,9],[5,9],[5,13],[-3,13],[-3,9],[-11,9],[-11,15],[-20,15],[-20,-5.5],[-16,-5.5]],
    courtyards: [[[-8.5,-7],[-2,-7],[-2,0],[-8.5,0]],[[5,-7],[11.5,-7],[11.5,0],[5,0]]],
    floor: 3.2, levels: 2, wall: '#a89e89', finish: 'stone', pitch: 3.15,
    front: [1,13], entry: 'pediment', roof: '#9b5f4f',
    roofs: [[.5,4.55,41.8,8.8,1.65,'hip'],[.3,-10.2,32.15,5.6,1.2,'hip'],[-15.8,4.6,21.1,9,1.5,'hip',Math.PI/2],[17.2,4.6,21.1,8.3,1.5,'hip',Math.PI/2]]
  },
  zhongshan: {
    outline: [[-24,-5.8],[-19.5,-5.8],[-19.5,-6.5],[12,-6.5],[12,-5.25],[23,-5.25],[23,4.9],[17.5,4.9],[17.5,6],[6.5,6],[6.5,5.2],[-19.5,5.2],[-19.5,4.25],[-24,4.25]],
    floor: 2.53, levels: 4, wall: '#aea08c', frames: '#59594d', finish: 'bands', pitch: 3.45,
    front: [12,6], entry: 'zhongshan', rooftop: [[-13.6,-.7,4,4,.82],[13.8,-1,3.2,5.4,1.9]]
  },
  jianxiong: {
    outline: [[-20,-8.5],[-13.1,-8.5],[-13.1,-4.5],[13.1,-4.5],[13.1,-8.5],[20,-8.5],[20,7.9],[12.9,7.9],[12.9,6.35],[5.8,6.35],[5.8,7.5],[-5.8,7.5],[-5.8,6.35],[-12.9,6.35],[-12.9,7.9],[-20,7.9]],
    floor: 2.95, levels: 3, wall: '#988770', frames: '#b5a99a', finish: 'stone', pitch: 3.05,
    front: [0,7.5], entry: 'arch', roof: '#905e4f',
    roofs: [[0,1.15,29.5,11.9,2.0,'hip'],[-16.5,-.2,17.1,7.8,1.85,'hip',Math.PI/2],[16.5,-.2,17.1,7.8,1.85,'hip',Math.PI/2]]
  },
  zhongda: {
    outline: [[-14.7,-12],[17.5,-12],[17.5,-10.5],[21,-10.5],[21,-5.9],[15,-5.9],[15,-3.5],[20.5,-3.5],[20.5,10.5],[15.8,10.5],[15.8,8.7],[4.7,8.7],[4.7,11.3],[-3.3,11.3],[-3.3,8.7],[-14.6,8.7],[-14.6,10],[-20,10],[-20,-3.5],[-14.6,-3.5],[-14.6,-6],[-17.5,-6],[-17.5,-10.2],[-14.7,-10.2]],
    courtyards: [[[-12,-4],[1.5,-4],[1.5,-5],[13.5,-5],[13.5,.5],[5.5,.5],[5.5,-1],[-3.3,-1],[-3.3,.5],[-12,.5]]],
    floor: 2.94, levels: 3, wall: '#978f7e', finish: 'stone', pitch: 2.85,
    front: [.7,11.3], entry: 'biology', roof: '#a16857',
    roofs: [[.2,5,41.4,8.55,1.66,'hip'],[1.7,-8.5,33.1,6.7,1.5,'hip'],[-16.4,2.8,13,7.8,1.22,'hip',Math.PI/2],[17.2,2.8,13,7.3,1.22,'hip',Math.PI/2]]
  },
  qiangong: {
    outline: [[-15,-18],[14,-18],[14,-15],[15.5,-15],[15.5,17],[12.5,17],[12.5,19],[-12.5,19],[-12.5,17],[-15,17]],
    courtyards: [[[-10,-5.8],[10,-5.8],[10,8],[-10,8]]],
    floor: 2.6, levels: 5, wall: '#b0a595', frames: '#5d5e57', finish: 'loggia', pitch: 3.4,
    front: [0,19], entry: 'screen', rooftop: [[-.4,-13.2,14,4.1,.8],[-12,5,3.2,6,1.65],[12.4,2,3.2,6.7,1.65]]
  },
  jinling: {
    outline: [[-21,-7],[-14,-7],[-14,-5.5],[12.5,-5.5],[12.5,-7],[19.5,-7],[19.5,7.5],[12.5,7.5],[12.5,5.9],[4.1,5.9],[4.1,6.9],[-4.1,6.9],[-4.1,5.9],[-14,5.9],[-14,7.5],[-21,7.5]],
    floor: 2.84, levels: 3, wall: '#a99a7c', finish: 'stone', pitch: 2.75,
    front: [0,6.9], entry: 'jinling', roof: '#6f6559',
    roofs: [[-.25,.15,30.5,12.1,1.55,'hip'],[-17.6,.35,15.15,7.55,1.35,'hip',Math.PI/2],[16,.3,15.2,7.55,1.35,'hip',Math.PI/2]]
  },
  'alumni-hall': {
    outline: [[-12,4],[-6,1],[-6,-5],[2,-5],[2,-15],[11.5,-15],[11.5,-7],[13,-7],[13,6],[9,10],[1,10],[-5,12],[-12,7]],
    floor: 2.55, levels: 3, wall: '#bdb8ac', frames: '#65675f', finish: 'bands', pitch: 2.8,
    front: [4.2,10], entry: 'alumni', rooftop: [[6.7,-10.6,8.8,7.7,.48],[5.1,1.4,13.7,8.8,.68]]
  },
  wusi: {
    outline: [[-20,-6],[-16.8,-6],[-16.8,-7],[16.8,-7],[16.8,-6],[20,-6],[20,6],[16.8,6],[16.8,7],[-16.8,7],[-16.8,6],[-20,6]],
    floor: 2.84, levels: 3, wall: '#8b9392', frames: '#737064', finish: 'brick', pitch: 2.7,
    front: [0,7], entry: 'wusi', roof: '#514d4a', roofs: [[0,0,40.8,14.75,2.02,'hip']]
  },
  wuwu: {
    outline: [[-19,-9],[1,-9],[12,2],[12,13],[5,13],[5,5],[-2,-2],[-19,-2]],
    floor: 2.45, levels: 5, wall: '#979c9e', frames: '#704d44', finish: 'brick', pitch: 2.75,
    front: [-11,-2], entry: 'wuwu', roof: '#9d6550',
    // The three roof sections share mitred eaves at both bends.
    bentRoof: [
      [[-19.45,-9.45],[-19.45,-1.55]], [[-16.7,-9.45],[-16.7,-1.55]],
      [[1.2,-9.45],[-2.2,-1.55]],
      [[12.45,1.8],[4.55,5.2]], [[12.45,10.7],[4.55,10.7]],
      [[12.45,13.45],[4.55,13.45]]
    ]
  },
  'power-building': {
    outline: [[-20,-19],[-13,-19],[-13,-8],[-4,-8],[-4,-11],[13,-11],[13,-8],[16,-8],[16,-1],[2,-1],[2,10],[8,10],[8,4],[14,4],[14,18],[-11,18],[-11,3],[-20,3]],
    floor: 2.55, levels: 4, wall: '#858e91', frames: '#784a42', finish: 'brick', pitch: 2.65,
    front: [-4.3,18], entry: 'power', roof: '#695651',
    roofs: [[-16.5,-8,22.7,7.8,1.14,'hip',Math.PI/2],[.9,-5.4,30.9,7.2,1,'hip'],[-4.5,9,18.8,13.6,1.3,'hip',Math.PI/2],[8.4,14.1,12,8.4,.93,'hip']]
  },
  'wu-memorial': {
    outline: [[-13,-7.5],[12.1,-7.5],[12.1,-3.8],[13,-3.8],[13,.3],[11.6,2.4],[8.5,4.1],[5,5.4],[1,6.1],[-3,6.1],[-7.2,5.25],[-10.8,3.4],[-13,1]],
    floor: 2.5, levels: 4, wall: '#a6a8a2', finish: 'panels', pitch: 2.75,
    front: [-1,6.1], entry: 'glass', rooftop: [[-6.4,-4.3,6.2,3.7,1.1],[7.4,-3.1,4.6,3.7,.75]]
  }
};

function makeCampusBuilding(THREE, id) {
  const plan = campusBuildingPlans[id];
  if (!plan) return null;

  const model = new THREE.Group();
  model.name = id;
  const material = color => new THREE.MeshStandardMaterial({ color, roughness: .83 });
  const wall = material(plan.wall);
  const stone = material('#c5bdac');
  const darkStone = material('#877e6b');
  const base = material(plan.base || '#9a9385');
  const frames = material(plan.frames || '#9c998c');
  const glass = material(plan.entry === 'glass' ? '#658b83' : '#485b5b');
  const roof = material(plan.roof || '#64635f');
  const roofingTrim = material(plan.roof || '#565654');
  const shadow = material('#454741');
  const courtyards = plan.courtyards || [];
  const relief = material('#6f7468');
  const sill = .38;
  const h = plan.floor * plan.levels;

  function mesh(parent, geometry, surface, x, y, z) {
    const object = new THREE.Mesh(geometry, surface);
    object.position.set(x,y,z);
    object.castShadow = object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  const box = (parent,w,height,d,x,y,z,surface) =>
    mesh(parent,new THREE.BoxGeometry(w,height,d),surface,x,y,z);
  function group(x,z,angle=0) {
    const part = new THREE.Group();
    part.position.set(x,0,z);
    part.rotation.y = angle;
    model.add(part);
    return part;
  }
  function slab(y, depth, surface) {
    const form = points => points.map(([x,z]) => new THREE.Vector2(x,-z));
    const shape = new THREE.Shape(form(plan.outline));
    for (const court of courtyards) shape.holes.push(new THREE.Path(form(court)));
    const geometry = new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
    geometry.rotateX(-Math.PI/2);
    mesh(model,geometry,surface,0,y,0);
  }

  slab(0,sill,base);
  slab(sill,h,wall);
  slab(sill+h,.19,plan.finish === 'piers' ? stone : roof);

  function roofMesh(parent, vertices, faces, y, z=0) {
    const geometry = new THREE.BufferGeometry();
    const positions = faces.flatMap(face => face.flatMap(index => vertices[index]));
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.computeVertexNormals();
    mesh(parent,geometry,roof,0,y,z);
  }

  function seam(parent, start, end, thickness, surface) {
    const delta = new THREE.Vector3(...end).sub(new THREE.Vector3(...start));
    const middle = start.map((value,index) => (value+end[index])/2);
    const strip = box(parent,delta.length(),thickness,thickness,...middle,surface);
    strip.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),delta.normalize());
  }

  function pitchedRoof(parent,w,d,height,y,z,hip) {
    const x = w/2, back = -d/2, front = d/2;
    const ridge = hip ? Math.max(0,x-Math.min(d*.38,w*.28)) : x;
    const ridgeHeight = hip && d > w*1.6 ? height*.84 : height;
    const vertices = [
      [-x,0,back],[x,0,back],[x,0,front],[-x,0,front],[-ridge,ridgeHeight,0],[ridge,ridgeHeight,0],
    ];
    const faces = [[0,4,5],[0,5,1],[1,5,2],[2,5,4],[2,4,3],[3,4,0]];
    roofMesh(parent,vertices,faces,y,z);
    const trimPoint = ([x,yLocal,zLocal]) => [x,y+yLocal+.038,z+zLocal];
    for (const [a,b] of [[4,5],[0,4],[3,4],[1,5],[2,5]]) {
      seam(parent,trimPoint(vertices[a]),trimPoint(vertices[b]),.105,roofingTrim);
    }
  }

  for (const [x,z,w,d,r,kind,angle] of plan.roofs || []) {
    const wing = group(x,z,angle);
    box(wing,w,.19,d,0,sill+h+.12,0,darkStone);
    pitchedRoof(wing,w,d,r,sill+h+.21,0,kind==='hip');
  }

  if (plan.bentRoof) {
    const roofLine = sill+h+.2;
    const section = plan.bentRoof.map(([a,b],index,array) => [
      [a[0],0,a[1]],
      [(a[0]+b[0])/2,index===0 || index===array.length-1 ? 0 : 1.25,(a[1]+b[1])/2],
      [b[0],0,b[1]]
    ]);
    for (let i=1;i<section.length;i++) {
      const vertices = [...section[i-1],...section[i]];
      roofMesh(model,vertices,[[0,1,4],[0,4,3],[1,2,5],[1,5,4]],roofLine);
      for (const column of [0,1,2]) {
        const a = section[i-1][column];
        const b = section[i][column];
        seam(model,[a[0],roofLine+a[1],a[2]],[b[0],roofLine+b[1],b[2]],.18,roofingTrim);
      }
    }
  }

  for (const [x,z,w,d,height] of plan.rooftop || []) {
    const top = sill+h+.19;
    box(model,w,height,d,x,top+height/2,z,base);
    box(model,w+.22,.16,d+.22,x,top+height+.07,z,roof);
    box(model,Math.min(w*.55,2.3),height*.47,.05,x,top+height*.56,z+d/2+.02,shadow);
  }

  function windowBay(parent,x,y,w,height,finish) {
    box(parent,w+.13,height+.12,.13,x,y,.07,frames);
    box(parent,w,height,.035,x,y,.153,glass);
    const columns = finish==='lattice' || finish==='ribbon' ? 4 : finish==='bands' ? 3 : 2;
    for(let col=1;col<columns;col++) {
      box(parent,.055,height,.052,x-w/2+col*w/columns,y,.19,frames);
    }
    box(parent,w,.05,.052,x,y+height*.16,.19,frames);
    if(finish==='lattice') {
      for(const ratio of [-.22,-.04,.32]) box(parent,w,.052,.065,x,y+height*ratio,.19,frames);
      for(const side of [-1,1]) box(parent,w*.12,height,.09,x+side*w*.47,y,.2,frames);
    }
    box(parent,w+.2,.085,.19,x,y-height/2-.05,.115,stone);
  }

  function facade(points,interior=false) {
    const area=points.reduce((sum,[x,z],i)=>{
      const [nextX,nextZ]=points[(i+1)%points.length];
      return sum+x*nextZ-nextX*z;
    },0);
    const outward=Math.sign(area)*(interior ? -1 : 1);
    for(let i=0;i<points.length;i++) {
      const [x,z] = points[i];
      const [nextX,nextZ] = points[(i+1)%points.length];
      const dx=nextX-x, dz=nextZ-z;
      const length=Math.hypot(dx,dz);
      if(length<1.1) continue;
      const wallGroup=group((x+nextX)/2,(z+nextZ)/2,Math.atan2(dz*outward,-dx*outward));
      const count=Math.max(1,Math.round(length/plan.pitch));
      const pitch=length/count;
      if (plan.finish === 'piers') {
        const paneWidth = Math.min(2.5,pitch*.57);
        const paneHeight = plan.floor*.7;
        box(wallGroup,length,.16,.17,0,sill+.14,.055,base);
        box(wallGroup,length,.18,.24,0,sill+h-.08,.05,stone);
        for (let row=0;row<plan.levels;row++) {
          const y=sill+plan.floor*(row+.53);
          if (row===1) box(wallGroup,length,.09,.1,0,sill+row*plan.floor+.1,.04,darkStone);
          for (let col=0;col<count;col++) {
            const xLocal=(col+.5-count/2)*pitch;
            const worldX=wallGroup.position.x+Math.cos(wallGroup.rotation.y)*xLocal;
            const worldZ=wallGroup.position.z-Math.sin(wallGroup.rotation.y)*xLocal;
            const nearEntry=Math.abs(worldX-plan.front[0])<1.8 && Math.abs(worldZ-plan.front[1])<.8;
            if (row || !nearEntry) windowBay(wallGroup,xLocal,y,paneWidth,paneHeight,'piers');
          }
        }
        for (let col=1;col<count;col++) {
          box(wallGroup,.29,h,.17,col*pitch-length/2,sill+h/2,.06,stone);
        }
        continue;
      }
      const finish = interior && plan.finish==='panels' ? 'bands' : plan.finish;
      const bands = finish==='bands' || finish==='ribbon';
      const paneWidth = pitch*(bands ? .88 : finish==='loggia' ? .77 : finish==='lattice' ? .73 : .57);
      const paneHeight = plan.floor*(finish==='loggia' ? .68 : .59);
      box(wallGroup,length,.19,.24,0,sill+.12,.06,base);
      box(wallGroup,length,.19,.28,0,sill+h-.06,.07,stone);
      if (!plan.roofs && !plan.bentRoof) {
        box(wallGroup,length,.38,.17,0,sill+h+.24,-.065,wall);
        box(wallGroup,length,.10,.26,0,sill+h+.46,-.05,stone);
      }
      if (finish==='brick' || finish==='stone') {
        box(wallGroup,length,.52,.13,0,sill+.4,.04,base);
        for (const x of [-length/2+.13,length/2-.13]) {
          box(wallGroup,.26,h-.52,.14,x,sill+h/2+.12,.055,frames);
        }
      }
      for (let row=0;row<plan.levels;row++) {
        const y=sill+plan.floor*(row+.53);
        const bandY=sill+row*plan.floor+.13;
        if (bands || finish==='loggia' || finish==='panels' || row===1) {
          box(wallGroup,length,.105,.16,0,bandY,.05,darkStone);
        }
        if (bands || finish==='loggia') {
          box(wallGroup,length,.22,.34,0,y-paneHeight/2-.16,.14,base);
        }
        for (let col=0;col<count;col++) {
          const xLocal=(col+.5-count/2)*pitch;
          const worldX=wallGroup.position.x+Math.cos(wallGroup.rotation.y)*xLocal;
          const worldZ=wallGroup.position.z-Math.sin(wallGroup.rotation.y)*xLocal;
          const nearEntry=!interior && Math.abs(worldX-plan.front[0])<2.1 && Math.abs(worldZ-plan.front[1])<1;
          if (finish==='panels') {
            box(wallGroup,.045,plan.floor,.09,xLocal-pitch/2,y,.022,darkStone);
            if (worldZ<0) windowBay(wallGroup,xLocal,y,pitch*.32,paneHeight,'stone');
          } else if (row || !nearEntry) {
            windowBay(wallGroup,xLocal,y,paneWidth,paneHeight,finish);
            if (finish==='stone' || finish==='brick') {
              box(wallGroup,paneWidth+.25,.13,.22,xLocal,y+paneHeight/2+.14,.13,stone);
            }
            if (finish==='loggia') {
              box(wallGroup,paneWidth,.10,.07,xLocal,y-paneHeight*.23,.26,frames);
              for (const dx of [-.32,0,.32]) {
                box(wallGroup,.055,paneHeight*.38,.08,xLocal+dx*paneWidth,y-paneHeight*.40,.26,frames);
              }
            }
          }
        }
      }
      if (bands || finish==='loggia') {
        for(let col=1;col<count;col++) {
          box(wallGroup,finish==='ribbon'?.42:.25,h,.32,col*pitch-length/2,sill+h/2,.13,stone);
        }
      }
    }
  }
  facade(plan.outline);
  for (const court of courtyards) facade(court,true);

  const entrance=group(...plan.front);
  function steps(width,count=4,depth=1.65) {
    const riser = sill/count;
    for(let i=0;i<count;i++) {
      const run=depth*(1-i/count);
      const height=riser*(i+1);
      box(entrance,width,height,run,0,height/2,run/2,base);
      box(entrance,width+.04,.035,.12,0,height,run-.055,stone);
    }
  }
  function pillar(x,height,z,round) {
    if(round) {
      mesh(entrance,new THREE.CylinderGeometry(.22,.27,height,14),stone,x,sill+height/2,z);
      box(entrance,.72,.15,.68,x,sill+.08,z,base);
      mesh(entrance,new THREE.CylinderGeometry(.31,.33,.14,16),stone,x,sill+.22,z);
      box(entrance,.73,.13,.62,x,sill+height-.025,z,stone);
      if (plan.entry!=='power') {
        for (const side of [-1,1]) {
          mesh(entrance,new THREE.CylinderGeometry(.13,.13,.45,12),stone,x+side*.26,sill+height-.165,z).rotation.x=Math.PI/2;
        }
      }
    } else box(entrance,.47,height,.52,x,sill+height/2,z,stone);
  }
  function door(w,height,z=.2) {
    box(entrance,w+.3,height+.22,.13,0,sill+height/2,z,stone);
    box(entrance,w,height,.12,0,sill+height/2,z+.085,glass);
    box(entrance,.075,height,.12,0,sill+height/2,z+.152,frames);
    box(entrance,w,.08,.15,0,sill+height*.73,z+.15,frames);
  }
  function archDoor(w,height) {
    const radius=w/2, shoulder=height-radius;
    const shape = new THREE.Shape();
    shape.moveTo(-radius,0);
    shape.lineTo(radius,0);
    shape.lineTo(radius,shoulder);
    shape.absarc(0,shoulder,radius,0,Math.PI,false);
    shape.closePath();
    mesh(entrance,new THREE.ShapeGeometry(shape),glass,0,sill,.21);
    mesh(entrance,new THREE.ShapeGeometry(shape),stone,0,sill,.18).scale.set(1.17,1.06,1);
  }
  function plaque(text,y,z,w=2.5,height=.42) {
    box(entrance,w,height,.08,0,y,z,darkStone);
    const canvas=document.createElement('canvas');
    canvas.width=512;
    canvas.height=128;
    const context=canvas.getContext('2d');
    if (!context) return;
    context.fillStyle='#353631';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.fillStyle='#ddbd66';
    context.font='bold 77px "Songti SC", SimSun, serif';
    context.textAlign='center';
    context.textBaseline='middle';
    context.fillText(text,256,68,470);
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    mesh(entrance,new THREE.PlaneGeometry(w,height),new THREE.MeshStandardMaterial({map:texture,roughness:.84}),0,y,z+.042);
  }

  switch(plan.entry) {
    case 'library':
      for (const x of [-3.625,3.625]) pillar(x,3.05,1.58,false);
      box(entrance,8.1,.48,2.47,0,sill+3.05,1.06,stone);
      door(3.9,2.45);
      plaque('图书馆',3,.22);
      for (let i=0;i<4;i++) {
        box(entrance,8.1,.1*(4-i),.4+i*.38,0,.05*(4-i),.24+i*.19,base);
      }
      break;
    case 'meian':
      box(entrance,12.55,.21,2.2,0,3.64,.94,frames);
      pitchedRoof(entrance,13.2,2.6,.64,3.73,.9,true);
      for (const x of [-5.5,-2.6,2.6,5.5]) {
        box(entrance,.29,3.18,.29,x,sill+1.59,1.76,frames);
        box(entrance,.48,.2,.45,x,sill+.08,1.76,stone);
      }
      door(1.75,2.52,.22);
      plaque('庵梅',3.26,1.77,3.25,.7);
      steps(12.3,3,1.86);
      break;
    case 'pediment':
    case 'arch':
    case 'biology': {
      const isArch=plan.entry==='arch';
      const columnHeight=h*.83;
      for(const x of [-4.8,-1.6,1.6,4.8]) pillar(x,columnHeight,1.95,true);
      box(entrance,11.95,.46,2.7,0,sill+columnHeight+.14,1.0,stone);
      box(entrance,11.65,.34,2.47,0,sill+columnHeight-.2,1,base);
      if(isArch) {
        archDoor(2.47,3.63);
        for(const x of [-10.1,-4.8,0,4.8,10.1]){
          const dormer=group(x,5.1);
          box(dormer,1.64,1.15,1.56,0,sill+h+.68,0,base);
          box(dormer,1.26,.62,.06,0,sill+h+.8,.81,glass);
          const cap=new THREE.Group();
          cap.rotation.y=Math.PI/2;
          dormer.add(cap);
          pitchedRoof(cap,1.72,1.94,.47,sill+h+1.26,0,false);
        }
      } else {
        door(2.8,2.7);
        const pedimentBase=sill+columnHeight+.38;
        const porticoRoof=new THREE.Group();
        porticoRoof.position.z=1.04;
        porticoRoof.rotation.y=Math.PI/2;
        entrance.add(porticoRoof);
        pitchedRoof(porticoRoof,2.77,12.47,1.25,pedimentBase,0,false);
        const triangle=new THREE.Shape();
        triangle.moveTo(-6,0);
        triangle.lineTo(6,0);
        triangle.lineTo(0,1.25);
        triangle.closePath();
        mesh(entrance,new THREE.ExtrudeGeometry(triangle,{depth:.2,bevelEnabled:false}),base,0,pedimentBase,2.37);
        seam(entrance,[-6.21,pedimentBase,2.61],[0,pedimentBase+1.31,2.61],.16,stone);
        seam(entrance,[0,pedimentBase+1.31,2.61],[6.21,pedimentBase,2.61],.16,stone);
      }
      const title=isArch?'健 雄 院':plan.entry==='biology'?'中 大 院':'孟芳图书馆';
      plaque(title,sill+columnHeight+.15,2.39,4.4,.33);
      if (plan.entry==='biology') {
        mesh(entrance,new THREE.SphereGeometry(.68,18,10),relief,0,sill+columnHeight+.75,2.58).scale.set(1.42,.28,.06);
      }
      box(entrance,11.8,sill,2.07,0,sill/2,1.035,base);
      steps(11.8,6,3.2);
      break;
    }
    case 'glass':
      box(entrance,4.9,h+.48,1.2,0,sill+h/2, .71,glass);
      for(const x of [-2.45,-1.23,0,1.23,2.45]) box(entrance,.065,h+.51,.12,x,sill+h/2,1.34,stone);
      for(let y=.8;y<h;y+=.85) box(entrance,4.93,.055,.11,0,y,1.34,stone);
      box(entrance,10,.21,2.55,0,2.73,1.02,darkStone);
      for (const x of [-4.4,4.4]) box(entrance,.26,2.37,.21,x,1.55,1.98,stone);
      door(2.2,2.24,1.29);
      plaque('吴健雄纪念馆',2.74,2.34,4,.29);
      steps(7.2,4);
      break;
    case 'screen':
      for(const x of [-7.1,6]) {
        box(entrance,4.15,h,.31,x,sill+h/2,.51,base);
        for(let col=-2;col<=2;col++) {
          for(let row=1;row<plan.levels*3;row++) {
            box(entrance,.51,.42,.15,x+col*.72,.7+row*.74,.71,glass);
          }
        }
      }
      box(entrance,6.5,.43,2.15,0,plan.floor+1.1,.93,stone);
      door(3.45,2.47);
      plaque('前 工 院',plan.floor+.8,2.05);
      break;
    default: {
      const entranceDimensions = {
        nangao: [8.1,3.45,2,1.45],
        bands: [5.7,2.92,2,1.19],
        zhongshan: [6.1,3.14,2,1.36],
        jinling: [7.3,3.26,2,1.49],
        alumni: [10.6,3.24,2,2.41],
        wusi: [6.3,5.2,2,1.58],
        wuwu: [5.6,3.02,2,1.27],
        power: [8.8,3.22,4,2.18]
      };
      const [width,height,columns,projection]=entranceDimensions[plan.entry];
      for(let i=0;i<columns;i++) {
        pillar((i/(columns-1)-.5)*(width-.85),height,projection,plan.entry==='power');
      }
      box(entrance,width,.29,projection+.58,0,sill+height,(projection+.25)/2,stone);
      box(entrance,width+.18,.10,projection+.68,0,sill+height+.14,(projection+.25)/2,base);
      door(Math.min(4.2,width*.56),2.45);
      const tall=plan.entry==='wusi';
      if(tall) {
        pitchedRoof(entrance,width+.58,2.78,.65,sill+height+.18,1.04,false);
        for(const x of [-3,3]) box(entrance,.6,.56,.49,x,sill+height-.08,.36,relief);
        windowBay(entrance,0,4.62,2.2,1.17,'lattice');
      }
      if(plan.entry==='nangao') {
        box(entrance,11.5,1.54,1.5,0,sill+h+.68,.38,wall);
        for(let i=-2;i<=2;i++) windowBay(entrance,i*1.87,sill+h+.58,.96,.79,'piers');
        pitchedRoof(entrance,12.2,2.35,.6,sill+h+1.44,.37,true);
      }
      if (plan.entry==='alumni') {
        box(entrance,2.7,5.54,.6,3.8,sill+2.77,.28,stone);
        box(entrance,2.7,.43,1.26,3.8,sill+5.6,.53,base);
      }
      if (plan.entry==='jinling') {
        for (const x of [-2.75,2.75]) {
          box(entrance,1.08,2.7,.25,x,sill+1.35,.18,base);
          windowBay(entrance,x,sill+4.43,1.04,1.66,'stone');
        }
      }
      const labels={nangao:'南高院',dongnan:'东南院',zhongshan:'中山院',jinling:'金陵院','alumni-hall':'校友会堂',wusi:'五四楼',wuwu:'五五楼','power-building':'动力楼'};
      plaque(labels[id],tall?3.75:sill+height,tall?.22:projection+.46,Math.min(width*.65,4.7),.34);
      steps(width,plan.entry==='alumni'?6:4,projection+.4);
    }
  }
  return model;
}
