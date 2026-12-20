'use strict';

const T = THREE;
const $ = id => document.getElementById(id);
const canvas = $('scene');
const stage = $('stage');
const shelf = $('shelf');
const detail = $('detail');
const profile = $('profile');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const options = new URLSearchParams(location.search);
const english = options.get('lang') === 'en';
const embedded = options.has('guide');
const ui = (zh, en) => english ? en : zh;
const shortNames = english
  ? ['Physics','Space','Design','Tech','Materials','Health','Education','Arts','Business']
  : ['物理','航天','建筑','电子','材料','医学','教育','人文','经济'];
const galleryTitle = ui('校友唱片馆','Alumni Record Archive');
const university = ui('东南大学','Southeast University');
document.documentElement.lang = ui('zh-CN','en');
document.title = university + ' · ' + galleryTitle;
$('gallery-title').textContent = galleryTitle;
$('university').textContent = university;
$('back').textContent = ui('← 返回唱片架','← Back to the shelf');
for (const [id, zh, en] of [
  ['stage','唱片架，左右拖动或使用方向键，按回车抽出唱片','Record shelf. Drag or use the arrow keys. Press Enter to open.'],
  ['previous','上一张','Previous record'], ['next','下一张','Next record'],
  ['open','抽出唱片','Pull out the record'], ['timeline','选择领域','Choose a field'],
  ['tracks','校友名单','Alumni list'], ['profile-close','关闭人物介绍','Close profile'],
]) $(id).setAttribute('aria-label',ui(zh,en));
const palettes = recordDesigns.map(design => [design.ink, design.bg, design.accent]);
const albums = alumniFields.map((titles, id) => ({
  id, title: titles[english ? 1 : 0], short: shortNames[id],
  people: alumniPeople.filter(person => person.group === id),
}));
const wrap = index => ((index % albums.length) + albums.length) % albums.length;
const albumAt = index => albums[wrap(index)];
const label = index => String(wrap(index) + 1).padStart(3, '0');
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const step = (value, from, to) => clamp((value - from) / (to - from), 0, 1);
const ease = value => value * value * (3 - 2 * value);
const segment = (value, from, to) => ease(step(value, from, to));
const mix = (a, b, t) => a + (b - a) * t;
const palette = index => palettes[wrap(index)];
let renderer;
let selected = 2;
let progress = 0;
let mode = 'shelf';
let dirty = true;
let width, height, size, baseline;
const boxes = new Map();
let record;

function showFallback() {
  const list = $('error');
  list.textContent = ui('3D 唱片架暂不可用。','The 3D record shelf is unavailable.');
  if (embedded) {
    for (const album of albums) {
      const heading = document.createElement('h2');
      heading.textContent = album.title;
      const entries = document.createElement('ul');
      for (const person of album.people) {
        const entry = document.createElement('li');
        const disclosure = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = person.name;
        disclosure.append(summary, profileBody(person));
        entry.append(disclosure);
        entries.append(entry);
      }
      list.append(heading,entries);
    }
  }
  shelf.hidden = true;
  list.hidden = false;
}

function profileBody(person) {
  const body = document.createDocumentFragment();
  if (person.photo) {
    const portrait = new Image();
    portrait.alt = person.name;
    portrait.src = '../assets/alumni-portraits/' + person.id + '.webp';
    portrait.addEventListener('error', () => portrait.remove(), { once:true });
    body.append(portrait);
  }
  for (const text of person.bio) {
    const paragraph = document.createElement('p');
    paragraph.lang = 'zh-CN';
    paragraph.textContent = text;
    body.append(paragraph);
  }
  const relation = document.createElement('h3');
  relation.textContent = ui('与东南大学的关系','University connection');
  const affiliation = document.createElement('p');
  affiliation.lang = 'zh-CN';
  affiliation.textContent = person.affiliation;
  body.append(relation, affiliation);
  if (person.source || person.photo) {
    const sources = document.createElement('p');
    sources.className = 'profile-sources';
    for (const [url, label] of [
      [person.source, ui('人物资料来源','Biography source')],
      [person.photo, ui('肖像来源','Portrait source')],
    ]) {
      if (!url) continue;
      const link = document.createElement('a');
      link.href = url;
      link.textContent = label + ' ↗';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      sources.append(link);
    }
    body.append(sources);
  }
  return body;
}

try {
  renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
} catch {
  showFallback();
}
if (renderer) initializeShelf();

function initializeShelf() {
renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth <= 600 ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(35, 1, 1, 20000);
scene.add(new T.HemisphereLight(0xf4f8ff, 0xa39480, 2.2));
const keyLight = new T.DirectionalLight(0xfff2df, 2.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(innerWidth <= 600 ? 1024 : 2048, innerWidth <= 600 ? 1024 : 2048);
keyLight.shadow.bias = -.00012;
keyLight.shadow.normalBias = .35;
scene.add(keyLight, keyLight.target);
const fillLight = new T.DirectionalLight(0xdcecff, .8);
scene.add(fillLight, fillLight.target);

function texture(width, height, paint) {
  const image = document.createElement('canvas');
  image.width = width;
  image.height = height;
  paint(image.getContext('2d'));
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return map;
}

let target = selected;
let offset = selected;
let travel = null;
let drag = null;
let spin = false;
let spinAngle = 0;
let lastTime = 0;
let lastFocus;
let trayRadius;
const materials = new Map();
const rack = new T.Group();
scene.add(rack);
const surface = new T.Group();
rack.add(surface);
const unitCylinder = new T.CylinderGeometry(1, 1, 1, 128);
const brushed = texture(512,512, ctx => {
  const gradient = ctx.createConicGradient(0,256,256);
  for (const [n,c] of [[0,'#dbc8a8'],[.18,'#fff6e6'],[.37,'#e9d9be'],[.58,'#fdf2dc'],[.78,'#e9d8bb'],[1,'#dbc8a8']]) gradient.addColorStop(n,c);
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,512,512);
  for (let i=1;i<365;i++) {
    ctx.strokeStyle = i % 3 ? '#ffffff24' : '#9a71391c';
    ctx.beginPath(); ctx.arc(256,256,i,0,Math.PI*2); ctx.stroke();
  }
});
const rimMap = texture(1024,48, ctx => {
  ctx.fillStyle = '#d7bf98'; ctx.fillRect(0,0,1024,48);
  for (const [y,c] of [[2,'#ffefd4'],[43,'#a98960']]) { ctx.fillStyle=c; ctx.fillRect(0,y,1024,3); }
  ctx.fillStyle = '#ac8c61';
  for (let x=0;x<1024;x+=5) { ctx.fillRect(x,14,3,6); ctx.fillRect(x+2,29,3,6); }
});
const tray = new T.Mesh(unitCylinder, [
  new T.MeshStandardMaterial({map:rimMap, metalness:.45, roughness:.42}),
  new T.MeshStandardMaterial({map:brushed, metalness:.5, roughness:.48}),
  new T.MeshStandardMaterial({color:0xc4a67d, metalness:.25, roughness:.65}),
]);
tray.receiveShadow = true;
surface.add(tray);
surface.rotation.x = .16;

function coverMaterials(index) {
  const key = label(index);
  if (materials.has(key)) return materials.get(key);
  const [color, paper] = palette(index);
  const album = albumAt(index);
  const design = recordDesigns[album.id];
  const textColor = design.ink;
  const face = texture(1024,1024, ctx => {
    ctx.scale(2,2);
    paintRecordCover(ctx, album.id, key);
  });
  const edge = texture(128,1024, ctx => {
    ctx.scale(2,2);
    paintRecordSpine(ctx, album.id, key);
  });
  const back = texture(256,256, ctx => {
    ctx.fillStyle=paper; ctx.fillRect(0,0,256,256); ctx.fillStyle=textColor;
    ctx.font='bold 18px "Microsoft YaHei", sans-serif'; ctx.fillText(album.title,18,36,220);
    ctx.font='13px "Microsoft YaHei", sans-serif';
    album.people.slice(0,6).forEach((person,i) => ctx.fillText(String(i+1).padStart(2,'0')+'  '+person.name,18,69+i*19,220));
    ctx.fillRect(168,211,70,24); ctx.fillStyle=paper;
    for (let i=0;i<25;i++) ctx.fillRect(171+i*2.5,214,i%3?1:2,18);
  });
  const print = map => new T.MeshStandardMaterial({map, roughness:.86, metalness:0});
  const faces = {front:print(face), spine:print(edge), back:print(back), paper:new T.MeshStandardMaterial({color:paper, roughness:.92}), inside:new T.MeshStandardMaterial({color:0x262625, roughness:1})};
  materials.set(key,faces);
  return faces;
}

const plane = new T.PlaneGeometry(1,1);
const boxGeometry = new T.BoxGeometry(1,1,1);
const sleeveDepth = .073;
const sleevePanelThickness = .008;
function panel(parent, material, x,y,z,w,h,d) {
  const mesh = new T.Mesh(boxGeometry,material);
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function sleeve(index) {
  const mat = coverMaterials(index);
  const group = new T.Group();
  const depth = sleeveDepth;
  // The front and back are separate panels. The right edge is a hollow opening.
  panel(group,[mat.paper,mat.paper,mat.paper,mat.paper,mat.front,mat.inside],0,0,depth/2,1,1,sleevePanelThickness);
  panel(group,[mat.paper,mat.paper,mat.paper,mat.paper,mat.inside,mat.back],0,0,-depth/2,1,1,sleevePanelThickness);
  panel(group,mat.paper,0,.497,0,1,.006,depth);
  panel(group,mat.paper,0,-.497,0,1,.006,depth);
  panel(group,mat.spine,-.497,0,0,.006,1,depth);
  // Keep the extraction opening hollow during both outward and return motion.
  const lip = new T.Group();
  return {group, lip};
}

const vinylMaps = new Map();
function vinyl(index) {
  const key = label(index);
  if (!vinylMaps.has(key)) {
    const [color,paper] = palette(index);
    vinylMaps.set(key,texture(768,768, ctx => {
      const sweep = ctx.createConicGradient(.3,384,384);
      for (const [n,c] of [[0,'#161418'],[.13,'#2d252f'],[.22,'#837482'],[.30,'#302731'],[.48,'#161419'],[.65,'#39303c'],[.74,'#716371'],[.83,'#29222b'],[1,'#161418']]) sweep.addColorStop(n,c);
      ctx.fillStyle=sweep; ctx.fillRect(0,0,768,768);
      for(let r=115;r<380;r+=5) {
        ctx.beginPath(); ctx.arc(384,384,r,0,Math.PI*2);
        ctx.strokeStyle = r % 3 ? '#0b090a85' : '#e2d8e43a'; ctx.lineWidth = r % 3 ? 1.4 : 2; ctx.stroke();
      }
      ctx.fillStyle=paper; ctx.beginPath(); ctx.arc(384,384,112,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle=color; ctx.beginPath(); ctx.arc(384,384,91,0,Math.PI*2); ctx.stroke();
      const design = recordDesigns[wrap(index)];
      ctx.fillStyle=design.ink; ctx.font=recordFont(design,29); ctx.textAlign='center';
      ctx.fillText(design.title,384,335,182);
      paintSubjectIcon(ctx,wrap(index),356,350,56);
      ctx.font='20px Georgia, serif'; ctx.fillText(key,384,449);
    }));
  }
  const material = new T.MeshPhysicalMaterial({ map:vinylMaps.get(key), side:T.DoubleSide, roughness:.3, metalness:.08, clearcoat:.55, clearcoatRoughness:.24 });
  const mesh = new T.Mesh(discGeometry,material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
const discGeometry = new T.RingGeometry(.008,.5,128);
const grooveUv = discGeometry.attributes.uv;
for (let i=0;i<grooveUv.count;i++) {
  const point = discGeometry.attributes.position;
  grooveUv.setXY(i,point.getX(i)+.5,point.getY(i)+.5);
}
let detailRecord, detailCover;

function rebuildSelection() {
  for (const mesh of [record,detailRecord,detailCover]) {
    if (!mesh) continue;
    mesh.removeFromParent();
    if (mesh === detailCover) continue;
    mesh.material.dispose();
  }
  record = vinyl(selected);
  detailRecord = vinyl(selected);
  detailCover = new T.Mesh(plane,coverMaterials(selected).front);
  detailCover.castShadow = true;
  detailCover.receiveShadow = true;
  scene.add(record,detailRecord,detailCover);
}

function resize() {
  width = innerWidth; height = innerHeight;
  const rect = stage.getBoundingClientRect();
  const mobile = width <= 600;
  size = Math.min(rect.height * (mobile ? .72 : .80),width * (mobile ? .48 : .254));
  baseline = rect.bottom - rect.height * .06;
  trayRadius = Math.max(size * 4.2, width * .86);
  renderer.setSize(width,height,false);
  camera.aspect=width/height;
  camera.position.set(0,0,height/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2))));
  camera.updateProjectionMatrix();
  tray.scale.set(trayRadius,size*.052,trayRadius);
  surface.position.set(0,height/2-baseline-10+trayRadius*Math.sin(surface.rotation.x),-trayRadius+size*.14);
  const lightTargetY=height/2-baseline+size*.45;
  keyLight.position.set(-width*.48,height*.85,size*4);
  keyLight.target.position.set(0,lightTargetY,-size*.4);
  fillLight.position.set(width*.7,height*.25,size*2.5);
  fillLight.target.position.set(0,lightTargetY,0);
  const shadowExtent=Math.max(width*.72,size*3);
  Object.assign(keyLight.shadow.camera,{left:-shadowExtent,right:shadowExtent,top:shadowExtent,bottom:-shadowExtent,near:1,far:Math.max(width,height)*8});
  keyLight.shadow.camera.updateProjectionMatrix();
  dirty=true;
}
window.addEventListener('resize',resize);
window.addEventListener('scroll',()=>{ dirty=true; },{passive:true});

function updateShelf() {
  const album = albumAt(selected);
  $('status').textContent = album.title;
  $('open').replaceChildren(album.title);
  const count = document.createElement('small');
  count.textContent = album.people.length + ui(' 位校友',' alumni');
  $('open').append(count);
  updateTuner();
  for (const [i, tick] of [...$('timeline').querySelectorAll(':scope > button')].entries()) {
    if (label(i) === label(selected)) tick.setAttribute('aria-current','true');
    else tick.removeAttribute('aria-current');
  }
}
function choose(index) {
  if(mode !== 'shelf') return;
  target=index;
  selected=Math.round(target);
  updateShelf(); dirty=true;
}
function chooseTick(index) {
  const forward = wrap(index - selected);
  const distance = forward > albums.length / 2 ? forward - albums.length : forward;
  choose(selected+distance);
}
for(const { id, title, short } of albums) {
  const button=document.createElement('button');
  button.type='button';
  button.setAttribute('aria-label', title);
  button.innerHTML='<span class="ticks" aria-hidden="true">'+Array.from({length:13},(_,j)=>'<i style="--tick:'+ (4+(j*j+id*7+j*13)%19) +'px"></i>').join('')+'</span><span>'+short+'</span>';
  button.onclick=()=>chooseTick(id);
  $('timeline').append(button);
}

const timeline = $('timeline');
const tunerGlass = document.createElement('span');
tunerGlass.className = 'tuner-glass';
tunerGlass.setAttribute('aria-hidden','true');
const tuner = document.createElement('input');
tuner.type = 'range';
tuner.className = 'tuner-input';
tuner.min = '0';
tuner.max = String(albums.length - 1);
tuner.step = '.001';
tuner.setAttribute('aria-label',ui('拖动切换唱片','Drag to tune the record'));
timeline.append(tunerGlass,tuner);
// Refract an aligned copy of the actual scale through the SVG lens.
// Filtering this layer works without Chromium-only backdrop-filter URLs.
const tunerOptics = document.createElement('span');
tunerOptics.className = 'tuner-optics';
const tunerPrint = document.createElement('span');
tunerPrint.className = 'tuner-print';
tunerPrint.inert = true;
const refractedTicks = [...timeline.querySelectorAll(':scope > button')].map(button=>{
  const copy = button.cloneNode(true);
  copy.tabIndex = -1;
  tunerPrint.append(copy);
  return copy;
});
tunerOptics.append(tunerPrint);
tunerGlass.append(tunerOptics);
const tunerLabel = document.createElement('span');
tunerLabel.className = 'tuner-label';
tunerGlass.append(tunerLabel);
let tunerPosition = (wrap(selected) + .5) / albums.length;
let tunerDestination = tunerPosition;
let tunerVelocity = 0;
function fitTuner() {
  const style = getComputedStyle(timeline);
  const railWidth = timeline.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  timeline.style.setProperty('--tuner-rail-width',railWidth+'px');
  timeline.style.setProperty('--tuner-cell-width',railWidth/albums.length+'px');
}
const tunerSizeObserver = new ResizeObserver(fitTuner);
tunerSizeObserver.observe(timeline);
fitTuner();
if(window.AlumniGlassLens) {
  try { new window.AlumniGlassLens(tunerOptics); }
  catch { tunerOptics.remove(); }
}
function animateTuner(elapsed) {
  if(reduced.matches || timeline.classList.contains('is-dragging')) {
    tunerPosition = tunerDestination; tunerVelocity = 0;
  } else {
    const dt = Math.min(elapsed,32) / 1000;
    tunerVelocity += ((tunerDestination-tunerPosition)*260-tunerVelocity*25)*dt;
    tunerPosition += tunerVelocity*dt;
    if(Math.abs(tunerDestination-tunerPosition)<.00001 && Math.abs(tunerVelocity)<.0001) {
      tunerPosition = tunerDestination; tunerVelocity = 0;
    }
  }
  timeline.style.setProperty('--tuner-position',String(tunerPosition));
}
function updateTuner() {
  const value = clamp(wrap(target),0,albums.length - 1);
  tuner.value = String(value);
  tuner.setAttribute('aria-valuetext',albumAt(selected).title);
  tunerDestination = (value + .5) / albums.length;
  tunerLabel.textContent = albumAt(selected).short;
  for(const [index,tick] of refractedTicks.entries()) {
    if(index === wrap(selected)) tick.setAttribute('aria-current','true');
    else tick.removeAttribute('aria-current');
  }
}
function settleTuner() {
  timeline.classList.remove('is-dragging');
  if(mode === 'shelf') chooseTick(Math.round(Number(tuner.value)));
}
tuner.addEventListener('input',()=>chooseTick(Number(tuner.value)));
tuner.addEventListener('change',settleTuner);
tuner.addEventListener('pointerdown',()=>timeline.classList.add('is-dragging'));
tuner.addEventListener('pointerup',settleTuner);
tuner.addEventListener('pointercancel',settleTuner);
tuner.addEventListener('lostpointercapture',()=>timeline.classList.remove('is-dragging'));
tuner.addEventListener('blur',settleTuner);
tuner.addEventListener('keydown',event=>{
  const direction = {ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[event.key];
  if(direction === undefined && event.key !== 'Home' && event.key !== 'End') return;
  event.preventDefault();
  event.stopPropagation();
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? albums.length - 1
    : clamp(Math.round(Number(tuner.value)) + direction,0,albums.length - 1);
  chooseTick(next);
});

const shelfSpacing = .22;
const centerSpacing = .92;

// Project the sleeve bounds onto the tilted tray normal before placing it.
const trayNormal = new T.Vector3();
const sleeveNormal = new T.Vector3();
const inverseSleeveRotation = new T.Quaternion();
function placeBoxes(gap) {
  trayNormal.set(0,1,0).applyQuaternion(surface.quaternion);
  // Leave room for the sleeve corners inside the circular rim.
  const pathRadius = trayRadius - size * .65;
  const clearance = size * .003;
  const keep=new Set();
  const base=Math.round(offset);
  const reach=Math.max(13,Math.ceil(width/size*.5/shelfSpacing)+2);
  for(let index=base-reach;index<=base+reach;index++) {
    keep.add(index);
    if(!boxes.has(index)) {
      const box=sleeve(index);
      rack.add(box.group); boxes.set(index,box);
    }
    const {group,lip}=boxes.get(index);
    const d=index-offset;
    const magnitude=Math.abs(d);
    const sign=Math.sign(d);
    const turn=segment(magnitude,0,1.12);
    const spread = Math.min(magnitude,1)*centerSpacing + Math.max(magnitude-1,0)*shelfSpacing;
    const pack = d>.04 ? step(d,0,1) : 0;
    const retreat = gap*(pack*1.23 - (1-pack)*.57);
    // Treat spacing as arc length so dragging follows the actual tray circle.
    const angle = size * (sign * spread + retreat) / pathRadius;
    // A small turn keeps the sleeve beside the opening out of the next sleeve.
    const turnBack = d > 0 ? (1-step(d,1,2))*gap*.15 : 0;
    // Rotate within the tray plane, then inherit its tilt so the bottom sits flush.
    group.rotation.set(0,angle-sign*(1.53*turn+turnBack),0);
    group.quaternion.premultiply(surface.quaternion);
    group.scale.setScalar(size);
    inverseSleeveRotation.copy(group.quaternion).invert();
    sleeveNormal.copy(trayNormal).applyQuaternion(inverseSleeveRotation);
    const support = size * (
      .5 * Math.abs(sleeveNormal.x) + .5 * Math.abs(sleeveNormal.y) +
      (sleeveDepth + sleevePanelThickness) / 2 * Math.abs(sleeveNormal.z)
    );
    group.position.set(pathRadius * Math.sin(angle), 0, pathRadius * Math.cos(angle))
      .applyQuaternion(surface.quaternion)
      .add(surface.position)
      .addScaledVector(trayNormal, tray.scale.y / 2 + support + clearance);
    lip.visible=!(gap>.9 && index===selected);
  }
  for(const [index,box] of boxes) if(!keep.has(index)) { rack.remove(box.group); boxes.delete(index); }
}

function positionDetailModels(settle) {
  const rect=$('art-position').getBoundingClientRect();
  const y=height/2-(rect.top+rect.height/2) - (1-settle)*12;
  const x=rect.left+rect.width/2-width/2;
  const s=rect.width;
  detailCover.position.set(x,y,0);
  detailCover.rotation.set(-.04,-.08,.022);
  detailCover.scale.setScalar(s);
  detailRecord.position.set(x+s*mix(.01,.42,settle),y,-s*.065);
  detailRecord.rotation.z=.34+spinAngle;
  detailRecord.scale.setScalar(s*.91);
}

function render() {
  const p=progress;
  const gap=segment(p,0,.23);
  const slide=segment(p,.25,.55);
  const lift=segment(p,.55,.68);
  const zoom=step(p,.68,.88);
  const reveal=step(p,.75,.89);
  const settle=segment(p,.89,1);
  rack.visible=p<.89;
  if(rack.visible) placeBoxes(gap);
  record.visible=p>.21 && p<.89;
  detailCover.visible=detailRecord.visible=p>=.89;
  if(record.visible) {
    const box=boxes.get(selected).group;
    const extraction=new T.Vector3(1.03*slide,0,0).multiplyScalar(size).applyQuaternion(box.quaternion).add(box.position);
    const x=extraction.x;
    const y=extraction.y;
    const push=Math.pow(zoom,2.6);
    // Keep full size and sleeve orientation while sliding out. Move beyond the
    // entire rack and turntable before centring or enlarging the disc. The same
    // staged path runs backwards when putting the record away.
    record.position.set(mix(x,0,ease(zoom)),mix(y,height*.025,ease(zoom)),mix(extraction.z,size*.9,lift));
    record.quaternion.copy(box.quaternion).slerp(new T.Quaternion(),lift);
    record.rotateZ(-.53*ease(zoom));
    record.scale.setScalar(mix(size*.93,Math.hypot(width,height)*3.95,push));
  }
  if(p>=.89) positionDetailModels(settle);
  if(!detail.hidden) {
    if(p<.89 && reveal>0) {
      const screen=record.position.clone().project(camera);
      const cx=(screen.x+1)*width*.5;
      const cy=(1-screen.y)*height*.5;
      const radius=Math.hypot(width,height)*Math.pow(reveal,1.65);
      detail.style.clipPath='circle('+radius+'px at '+cx+'px '+cy+'px)';
      canvas.style.maskImage='radial-gradient(circle at '+cx+'px '+cy+'px, transparent '+Math.max(0,radius-1)+'px, #000 '+radius+'px)';
    } else {
      detail.style.clipPath=p>=.89?'none':'circle(0px)';
      canvas.style.maskImage='';
    }
  }
  renderer.render(scene,camera);
}

function showDetail() {
  const album = albumAt(selected);
  detail.style.backgroundColor=palette(selected)[1];
  detail.style.color=palette(selected)[0];
  $('watermark').textContent=label(selected);
  $('edition').textContent=album.people.length+ui(' 位校友',' alumni');
  $('title').textContent=album.title;
  $('tracks').replaceChildren();
  for(const [index, person] of album.people.entries()) {
    const row=document.createElement('li');
    const button=document.createElement('button');
    button.type='button';
    const number = document.createElement('small');
    const name = document.createElement('span');
    const arrow = document.createElement('small');
    number.textContent = String(index + 1).padStart(2,'0');
    name.textContent = person.name;
    arrow.textContent = '↗';
    number.setAttribute('aria-hidden','true');
    arrow.setAttribute('aria-hidden','true');
    button.append(number,name,arrow);
    button.onclick=()=>showProfile(person,button);
    row.append(button); $('tracks').append(row);
  }
  detail.hidden=false;
  detail.classList.add('is-active');
  detail.scrollTop=0;
  detail.inert=true;
}
function showProfile(person, trigger) {
  if(mode !== 'detail')return;
  personPanel.show(person,trigger);
}
function setSpin(value) {
  spin = value;
  $('play').setAttribute('aria-pressed', String(value));
  $('play').textContent = value ? ui('Ⅱ 暂停转动','Ⅱ Pause') : ui('▷ 转动唱片','▷ Spin the record');
}
function open() {
  if(mode!=='shelf') return;
  lastFocus=document.activeElement;
  drag=null;
  selected=target=Math.round(target);
  offset=selected;
  setSpin(false); spinAngle=0;
  rebuildSelection();
  showDetail();
  shelf.classList.add('is-open');
  shelf.inert=true;
  mode='opening';
  travel={from:0,to:1,start:performance.now(),duration:reduced.matches?0:1940};
  dirty=true;
}
function close() {
  if(mode!=='detail' || profile.open || personPanel.expanded) return;
  mode='closing';
  detail.inert=true;
  setSpin(false);
  travel={from:1,to:0,start:performance.now(),duration:reduced.matches?0:1380};
  dirty=true;
}
function frame(now) {
  const elapsed=Math.min(now-lastTime,50);
  lastTime=now;
  animateTuner(elapsed);
  if(travel) {
    const time=travel.duration?step(now-travel.start,0,travel.duration):1;
    progress=mix(travel.from,travel.to,time);
    dirty=true;
    if(time===1) {
      travel=null;
      if(mode==='opening') {
        mode='detail'; detail.inert=false; $('back').focus({preventScroll:true});
      } else {
        mode='shelf'; detail.hidden=true; canvas.style.maskImage='';
        shelf.inert=false; shelf.classList.remove('is-open');
        (lastFocus===document.body?stage:lastFocus)?.focus({preventScroll:true});
      }
    }
  }
  if(mode==='shelf' && Math.abs(target-offset)>.0001) {
    offset=reduced.matches?target:mix(offset,target,1-Math.exp(-elapsed/(drag?28:122)));
    if(Math.abs(target-offset)<.001) offset=target;
    dirty=true;
  }
  if(mode==='detail' && spin && !reduced.matches) { spinAngle-=elapsed*.0021; dirty=true; }
  if(dirty) { render(); dirty=false; }
  requestAnimationFrame(frame);
}
const ray=new T.Raycaster();
const pointer=new T.Vector2();
stage.addEventListener('pointerdown',event=>{
  if(mode!=='shelf' || !event.isPrimary || event.button!==0) return;
  drag={id:event.pointerId,x:event.clientX,from:target,moved:false};
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove',event=>{
  if(event.pointerId!==drag?.id) return;
  const dx=event.clientX-drag.x;
  if(!drag.moved && Math.abs(dx)<7) return;
  drag.moved=true;
  choose(drag.from-dx/Math.max(34,size*.22));
});
stage.addEventListener('pointerup',event=>{
  if(event.pointerId!==drag?.id) return;
  const {moved}=drag; drag=null;
  if(moved) { choose(Math.round(target)); return; }
  pointer.set(event.clientX/width*2-1,1-event.clientY/height*2);
  ray.setFromCamera(pointer,camera);
  const visible=[...boxes.values()].map(box=>box.group);
  const hit=ray.intersectObjects(visible,true)[0];
  if(!hit) return;
  const hitIndex=[...boxes].find(([,box])=>box.group===hit.object.parent)?.[0];
  if(hitIndex===selected) open();
  else if(hitIndex!==undefined) choose(hitIndex);
});
stage.addEventListener('pointercancel',()=>{ if(drag) { drag=null; choose(Math.round(target)); } });
stage.addEventListener('wheel',event=>{
  if(Math.abs(event.deltaX)<Math.abs(event.deltaY) && !event.shiftKey) return;
  event.preventDefault(); choose(selected+Math.sign(event.deltaX||event.deltaY));
},{passive:false});
document.addEventListener('keydown',event=>{
  if(profile.open || personPanel.expanded) return;
  if(event.key==='Escape') { close(); return; }
  if(mode!=='shelf') return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight') {
    event.preventDefault(); choose(selected+(event.key==='ArrowRight'?1:-1));
  } else if(event.target===stage && ['Enter',' '].includes(event.key)) { event.preventDefault(); open(); }
});
$('previous').onclick=()=>choose(selected-1);
$('next').onclick=()=>choose(selected+1);
$('open').onclick=open;
$('back').onclick=close;
$('play').onclick=()=>setSpin(!spin);
$('profile-close').onclick=()=>profile.close();
detail.addEventListener('scroll',()=>{ dirty=true; },{passive:true});
rebuildSelection();
resize();
updateShelf();
setSpin(false);
requestAnimationFrame(frame);
}
