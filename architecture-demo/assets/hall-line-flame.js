'use strict';
// A shared world-space burn front reveals the existing model and consumes only
// its ink outlines. The same uniforms drive the edge glow and the flame sprites.
function makeHallLineFlame(T,scene,{meshes,lineMaterial,segments,bounds,renderer}){
  const burn={value:1},clock={value:0},strength={value:0},extent={value:new T.Vector2(bounds.min.x-2,bounds.max.x+2)};
  const varying='varying vec3 vHallBurnPosition;';
  const frontCode=`
    float front=mix(hallExtent.x,hallExtent.y,hallBurn);
    float ripple=sin(vHallBurnPosition.y*3.1+vHallBurnPosition.z*1.4)*.16+sin(vHallBurnPosition.y*6.4-hallClock*7.)*.10;
    float distance=front-vHallBurnPosition.x+ripple;
    float developed=smoothstep(-.38,.38,distance);
    float heat=exp(-abs(distance)*3.1)*hallStrength;
  `;
  function shaderMaterial(material,isInk){
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{hallBurn:burn,hallClock:clock,hallStrength:strength,hallExtent:extent});
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+varying).replace('#include <begin_vertex>','#include <begin_vertex>\nvHallBurnPosition=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+varying+'\nuniform float hallBurn,hallClock,hallStrength;uniform vec2 hallExtent;');
      const effect=isInk?`diffuseColor.a*=1.-developed;outgoingLight=mix(outgoingLight,vec3(.91,.24,.025),min(1.,heat*2.));`:
        `diffuseColor.a*=developed;outgoingLight=mix(outgoingLight,vec3(.13,.055,.018),min(.66,heat*.66));outgoingLight+=vec3(.75,.16,.008)*heat*.48;`;
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',frontCode+'\n'+effect+'\n#include <opaque_fragment>');
    };
    material.customProgramCacheKey=()=>isInk?'hall-ink-burn-v1':'hall-model-develop-v1';material.needsUpdate=true;
  }
  meshes.forEach(mesh=>shaderMaterial(mesh.material,false));shaderMaterial(lineMaterial,true);
  const count=112,positions=new Float32Array(count*3),sizes=new Float32Array(count),ages=new Float32Array(count),kinds=new Float32Array(count);
  const random=i=>{const x=Math.sin(i*127.13+81.7)*43758.5453;return x-Math.floor(x);};
  for(let i=0;i<count;i++){kinds[i]=i<80?0:1;sizes[i]=i<80?17+random(i+2)*25:2+random(i+3)*3;}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('size',new T.BufferAttribute(sizes,1));geometry.setAttribute('age',new T.BufferAttribute(ages,1).setUsage(T.DynamicDrawUsage));geometry.setAttribute('kind',new T.BufferAttribute(kinds,1));
  const particleMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,toneMapped:false,
    uniforms:{clock,level:strength,density:{value:renderer.getPixelRatio()}},
    vertexShader:`attribute float size,age,kind;varying float vAge,vKind;uniform float density;void main(){vAge=age;vKind=kind;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(size*density*40./max(12.,-p.z),1.,72.);}`,
    fragmentShader:`precision mediump float;varying float vAge,vKind;uniform float clock,level;void main(){vec2 p=vec2(gl_PointCoord.x-.5,1.-gl_PointCoord.y);float alpha;vec3 color;if(vKind>.5){float d=length(gl_PointCoord-.5);alpha=(1.-smoothstep(.10,.49,d))*(1.-vAge);color=vec3(1.,.38,.045);}else{float lean=sin(p.y*8.-clock*12.+vAge*4.)*.065*p.y;float width=.32*(1.-p.y)+.018;float body=1.-smoothstep(width*.5,width,abs(p.x-lean));alpha=body*smoothstep(0.,.13,p.y)*(1.-smoothstep(.60,1.,p.y))*sin(vAge*3.14159);color=mix(vec3(1.,.88,.48),vec3(.94,.22,.025),smoothstep(.06,.78,p.y));}gl_FragColor=vec4(color,alpha*level*.92);if(gl_FragColor.a<.015)discard;}`
  });
  const particles=new T.Points(geometry,particleMaterial);particles.name='outline-fire-and-embers';particles.renderOrder=3;particles.frustumCulled=false;scene.add(particles);
  const candidates=segments.filter(s=>Math.max(s.a[2],s.b[2])>bounds.max.z-14&&Math.abs(s.a[0]-s.b[0])>.015),crossings=[];
  let active=false;
  function set(progress,time,enabled){
    burn.value=progress;clock.value=time;active=enabled&&progress>0&&progress<1;
    strength.value=active?Math.min(1,progress*9,(1-progress)*9):0;particles.visible=active;
    if(!active)return;
    const x=extent.value.x+(extent.value.y-extent.value.x)*progress;crossings.length=0;
    for(const s of candidates){const t=(x-s.a[0])/(s.b[0]-s.a[0]);if(t>=0&&t<=1)crossings.push([s.a[1]+(s.b[1]-s.a[1])*t,s.a[2]+(s.b[2]-s.a[2])*t]);}
    if(!crossings.length){particles.visible=false;return;}
    for(let i=0;i<count;i++){
      const anchor=crossings[Math.min(crossings.length-1,Math.floor(random(i+19)*crossings.length))],age=(time*(kinds[i]>.5?.85:1.5)+random(i+73))%1;
      positions[i*3]=x+Math.sin(time*7+i)*(.08+age*.18)+(kinds[i]>.5?age*.7:0);
      positions[i*3+1]=anchor[0]+age*(kinds[i]>.5?3.8:1.2)+.12;
      positions[i*3+2]=anchor[1]+.14+random(i+4)*.1;ages[i]=age;
    }
    geometry.attributes.position.needsUpdate=geometry.attributes.age.needsUpdate=true;
  }
  return {set,state:()=>({active:active&&particles.visible,progress:burn.value,particles:count,contexts:1})};
}
