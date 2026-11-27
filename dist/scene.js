import * as T from './vendor/three.module.js';
import {translate, onLanguageChange} from './i18n.js';
import {cameraBasis,transpose,rotation,covariance,mul,jacobian,ellipse} from './math.js';
const mint=0xb8f398,teal=0x68d1bb;
const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.55,metalness:.45,...extra});
const box=(w,h,d,m,x=0,y=0,z=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o;};
export class WorkshopScene {
 constructor(canvas,state){
  this.state=state;this.canvas=canvas;this.angle=.5;this.height=3;this.distance=7;this.gears=[];this.blueprints=[];this.good=false;
  try{this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.setClearColor(0x111b21);this.renderer.outputColorSpace=T.SRGBColorSpace;this.good=true;}catch(e){document.querySelector('#webgl-error').hidden=false;return;}
  this.scene=new T.Scene();this.scene.fog=new T.FogExp2(0x111b21,.035);this.scene.add(new T.HemisphereLight(0xc6e8df,0x192534,2.5));
  const light=new T.DirectionalLight(0xffffff,3);light.position.set(3,7,4);this.scene.add(light);const accent=new T.PointLight(teal,35,15);accent.position.set(-3,3,2);this.scene.add(accent);
  this.camera=new T.PerspectiveCamera(38,1,.1,100);this.camera.position.set(5,3,7);this.camera.lookAt(0,0,0);
  const grid=new T.GridHelper(40,40,0x35534d,0x23383e);grid.position.y=-1.6;grid.material.transparent=true;grid.material.opacity=.48;this.scene.add(grid);
  this.gaussian=this.makeGaussian();this.scene.add(this.gaussian);
  this.engine=this.makeEngine();this.scene.add(this.engine);this.localizeBlueprints();onLanguageChange(()=>this.localizeBlueprints());
  this.world=new T.Group();this.scene.add(this.world);this.world.add(this.axes(2.5));
  this.panda=this.makePanda();this.panda.position.set(3,0,5.45);this.panda.rotation.y=.38;this.world.add(this.panda);
  this.trueCamera=new T.PerspectiveCamera(50,1,.1,100);this.setTrueCamera();
  const housing=new T.Group();housing.position.copy(this.trueCamera.position);housing.quaternion.copy(this.trueCamera.quaternion);this.world.add(housing);housing.add(box(.52,.38,.25,mat(0x455962)));
  const lens=new T.Mesh(new T.CylinderGeometry(.13,.17,.32,24),mat(0x182c38,{emissive:0x345e63,emissiveIntensity:.4}));lens.rotation.x=Math.PI/2;lens.position.z=-.25;housing.add(lens);
  this.frustum=new T.CameraHelper(this.trueCamera);this.frustum.material.transparent=true;this.frustum.material.opacity=.21;this.world.add(this.frustum);
  this.camAxes=this.axes(.9);this.camAxes.position.set(3,.8,5);this.camAxes.quaternion.copy(this.trueCamera.quaternion);this.world.add(this.camAxes);
  this.projectionRig=new T.Group();this.scene.add(this.projectionRig);this.projectionRig.add(this.axes(1.2));
  this.projectionRig.add(box(2.8,2.2,.02,new T.MeshBasicMaterial({color:0x68d1bb,transparent:true,opacity:.08,side:T.DoubleSide}),0,0,-1.5));
  const edge=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2.8,2.2,.02)),new T.LineBasicMaterial({color:0x68d1bb,transparent:true,opacity:.4}));edge.position.z=-1.5;this.projectionRig.add(edge);
  this.ray=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(.8,.45,-4)]),new T.LineBasicMaterial({color:0xc1dfb0,transparent:true,opacity:.4}));this.projectionRig.add(this.ray);
  this.projectedContour=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xb8f398,transparent:true,opacity:.85}));this.projectionRig.add(this.projectedContour);
  this.orbit={drag:false,x:0,y:0};canvas.addEventListener('pointerdown',e=>{if(![1,2].includes(state.stage))return;this.orbit={drag:true,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!this.orbit.drag)return;this.angle-=(e.clientX-this.orbit.x)*.008;this.height=Math.max(-.3,Math.min(5,this.height+(e.clientY-this.orbit.y)*.02));this.orbit.x=e.clientX;this.orbit.y=e.clientY;});
  canvas.addEventListener('pointerup',()=>this.orbit.drag=false);canvas.addEventListener('pointercancel',()=>this.orbit.drag=false);
  canvas.addEventListener('wheel',e=>{if(![1,2].includes(state.stage))return;e.preventDefault();this.distance=Math.max(4,Math.min(12,this.distance+e.deltaY*.006));},{passive:false});
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas.parentElement);this.resize();this.animate();
 }
 axes(size){const g=new T.Group();[0xf08e7e,0xb8f398,0x7fa9f0].forEach((c,i)=>{const d=new T.Vector3();d.setComponent(i,1);g.add(new T.ArrowHelper(d,new T.Vector3(),size,c,.15,.07));});return g;}
 setTrueCamera(){const basis=cameraBasis(22,-10,6),rt=transpose(basis);const m=new T.Matrix4().set(rt[0][0],rt[0][1],-rt[0][2],3,rt[1][0],rt[1][1],-rt[1][2],.8,rt[2][0],rt[2][1],-rt[2][2],5,0,0,0,1);this.trueCamera.position.set(3,.8,5);this.trueCamera.quaternion.setFromRotationMatrix(m);this.trueCamera.updateMatrixWorld();}
 makeGaussian(){
  const g=new T.Group(),data=[],colors=[],weights=[];let seed=219;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed+1)/4294967297;};
  for(let i=0;i<1700;i++){const normal=()=>Math.sqrt(-2*Math.log(Math.max(rand(),1e-6)))*Math.cos(2*Math.PI*rand());const v=[normal()*.65,normal()*.65,normal()*.65];data.push(...v);const w=Math.exp(-v.reduce((s,x)=>s+x*x,0)/2);weights.push(w);colors.push(.65,1,.68);}
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(data,3));geom.setAttribute('weight',new T.Float32BufferAttribute(weights,1));
  this.cloudMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{color:{value:new T.Color(mint)},opacity:{value:.65}},vertexShader:'attribute float weight; varying float vWeight; void main(){ vWeight=weight; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=min(35.,21./max(.1,-p.z)); gl_Position=projectionMatrix*p; }',fragmentShader:'uniform vec3 color; uniform float opacity; varying float vWeight; void main(){vec2 p=gl_PointCoord-.5; float a=exp(-dot(p,p)*16.)*vWeight*opacity*.5; gl_FragColor=vec4(color,a); }'});
  g.add(new T.Points(geom,this.cloudMaterial));this.ringMaterial=new T.LineBasicMaterial({color:mint,transparent:true,opacity:.5});
  const haze=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:this.cloudMaterial.uniforms,vertexShader:'varying vec3 vn; varying vec3 vd; void main(){vec4 p=modelViewMatrix*vec4(position,1.); vn=normalMatrix*normal; vd=-p.xyz; gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 color; uniform float opacity; varying vec3 vn; varying vec3 vd; void main(){float t=max(0.,dot(normalize(vn),normalize(vd))); gl_FragColor=vec4(color,pow(t,3.)*.19*opacity);}'});g.add(new T.Mesh(new T.SphereGeometry(1.65,40,32),haze));
  for(let axis=0;axis<3;axis++){const pts=[];for(let i=0;i<=128;i++){const a=i/128*Math.PI*2;const v=new T.Vector3(Math.cos(a)*1.25,Math.sin(a)*1.25,0);if(axis===1)v.set(v.x,0,v.y);if(axis===2)v.set(0,v.x,v.y);pts.push(v);}g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),this.ringMaterial));}
  const sphere=new T.Mesh(new T.SphereGeometry(.065,16,16),new T.MeshBasicMaterial({color:0xf1fff1}));g.add(sphere);return g;
 }
 gear(radius,color){const shape=new T.Shape(),n=12;for(let i=0;i<n*4;i++){const a=i/(n*4)*Math.PI*2,r=radius*(i%4<2?1:.79),x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);}shape.closePath();const hole=new T.Path();hole.absarc(0,0,radius*.35,0,Math.PI*2,true);shape.holes.push(hole);const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:1,steps:1}),mat(color));this.gears.push(mesh);return mesh;}
 makeEngine(){const g=new T.Group();const base=box(12,.22,3.1,mat(0x28383d),0,-1.35,0);g.add(base);g.add(box(11.6,.05,2.75,mat(0x3a4e4a),0,-1.20,0));
  for(let i=0;i<5;i++){
   const unit=new T.Group();unit.position.set((i-2)*2.25,.25,0);unit.rotation.y=(i-2)*-.08;
   const frame=box(1.9,2.4,.12,mat(0x506772));unit.add(frame);const glow=new T.MeshBasicMaterial({color:0x598081,transparent:true,opacity:.75});
   const cv=document.createElement('canvas');cv.width=384;cv.height=480;const c=cv.getContext('2d');c.fillStyle='#142d36';c.fillRect(0,0,384,480);c.strokeStyle='#28515b';c.lineWidth=1;for(let j=0;j<480;j+=24){c.beginPath();c.moveTo(0,j);c.lineTo(384,j);c.stroke();c.beginPath();c.moveTo(j,0);c.lineTo(j,480);c.stroke();}
   c.strokeStyle='#8cbdb7';c.lineWidth=2;c.strokeRect(14,14,356,452);c.fillStyle='#bddfd0';c.font='21px sans-serif';c.fillText(['高斯属性','协方差','相机变换','屏幕投影','颜色合成'][i],30,54);c.fillStyle='#76a59f';c.font='14px monospace';c.fillText(['GAUSSIAN','COVARIANCE','VIEW MATRIX','PROJECTION','COMPOSITING'][i],30,81);
   c.translate(192,245);c.strokeStyle='#a4d4c4';c.lineWidth=2;
   if(i===0||i===1){for(let k=0;k<3;k++){c.save();c.rotate(k*Math.PI/3);c.beginPath();c.ellipse(0,0,103,45,0,0,Math.PI*2);c.stroke();c.restore();}c.fillStyle='#d2f3b4';c.beginPath();c.arc(0,0,5,0,Math.PI*2);c.fill();}
   if(i===2){c.strokeRect(-85,-75,170,150);for(let j=0;j<3;j++){for(let k=0;k<3;k++){c.fillStyle=j===k?'#d2f3b4':'#8cbdb7';c.font='23px monospace';c.fillText(j===k?'1':'0',-60+k*50,-35+j*45);}}}
   if(i===3){c.beginPath();c.moveTo(-110,65);c.lineTo(115,-70);c.lineTo(115,85);c.closePath();c.stroke();c.beginPath();c.ellipse(95,4,19,53,0,0,Math.PI*2);c.stroke();}
   if(i===4){['#e9a18f','#a5dab1','#8db5ed'].forEach((co,j)=>{c.strokeStyle=co;c.beginPath();c.arc((j-1)*60,0,49,0,Math.PI*2);c.stroke();});}
   c.setTransform(1,0,0,1,0,0);c.font='17px monospace';c.fillStyle='#b3cfb5';c.fillText(['G(x) = exp(...)','Σ = R S Sᵀ Rᵀ','μc = R(μw − C)','Σ2D ≈ J Σc Jᵀ','C = Σ ci αi Ti'][i],30,410);
   const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;const plane=new T.Mesh(new T.PlaneGeometry(1.78,2.25),new T.MeshBasicMaterial({map:texture,color:0x7895a1}));plane.position.z=.068;unit.add(plane);const led=new T.Mesh(new T.SphereGeometry(.065,12,12),glow);led.position.set(.76,1.05,.12);unit.add(led);this.blueprints.push({plane,led,canvas:cv});
   g.add(unit);const gear=this.gear(.49,i%2?0x556b66:0x729080);gear.position.set((i-2)*2.25,-.93,.3);g.add(gear);if(i<4){const small=this.gear(.29,0x415865);small.position.set((i-2)*2.25+1.12,-.93,.3);g.add(small);}
   const support=box(.14,1.2,.14,mat(0x516a6a),(i-2)*2.25,-.6,-.15);g.add(support);
  }
  const rail=new T.Mesh(new T.CylinderGeometry(.05,.05,11,12),mat(0x91b6a0));rail.rotation.z=Math.PI/2;rail.position.set(0,-.93,.5);g.add(rail);return g;}
 makePanda(){const g=new T.Group();const fur=mat(0xc85e3b,{roughness:1,metalness:0}),dark=mat(0x27343b,{roughness:1,metalness:0}),cream=mat(0xf3d5af,{roughness:1,metalness:0});const orb=(r,m,x,y,z,s=[1,1,1])=>{const o=new T.Mesh(new T.SphereGeometry(r,20,16),m);o.position.set(x,y,z);o.scale.set(...s);g.add(o);return o;};orb(.38,fur,0,.07,.1,[1,1.3,1]);orb(.39,fur,0,.62,.1);orb(.16,fur,-.27,.91,.1);orb(.16,fur,.27,.91,.1);orb(.11,cream,-.27,.92,.19);orb(.11,cream,.27,.92,.19);orb(.22,cream,0,.54,-.19,[1.5,.7,.5]);orb(.05,dark,-.15,.65,-.245);orb(.05,dark,.15,.65,-.245);orb(.06,dark,0,.53,-.31);orb(.12,dark,-.20,-.43,.05);orb(.12,dark,.20,-.43,.05);orb(.12,dark,-.27,.15,-.14);orb(.12,dark,.27,.15,-.14);return g;}
 localizeBlueprints(){this.blueprints.forEach((blueprint,i)=>{const c=blueprint.canvas.getContext('2d');c.fillStyle='#142d36';c.fillRect(25,26,334,63);c.fillStyle='#bddfd0';c.font='21px sans-serif';c.fillText(translate(['高斯属性','协方差','相机变换','屏幕投影','颜色合成'][i]),30,54,324);c.fillStyle='#76a59f';c.font='14px monospace';c.fillText(translate(['GAUSSIAN','COVARIANCE','VIEW MATRIX','PROJECTION','COMPOSITING'][i]),30,81,324);blueprint.plane.material.map.needsUpdate=true;});}
 resize(){if(!this.good)return;const {width,height}=this.canvas.parentElement.getBoundingClientRect();this.w=Math.max(width,1);this.h=Math.max(height,1);this.renderer.setSize(this.w,this.h,false);this.camera.aspect=this.w/this.h;this.camera.updateProjectionMatrix();}
 updateGaussian(){const s=this.state,p=s.params;this.gaussian.visible=s.stage>0&&s.stage<5;this.engine.visible=s.stage===0||s.stage===6;this.world.visible=s.stage===3;this.projectionRig.visible=s.stage===4;
  if(s.stage===1){this.gaussian.position.set(...p.mu);this.gaussian.scale.set(...p.scale);this.gaussian.rotation.set(p.pitch*Math.PI/180,p.yaw*Math.PI/180,p.roll*Math.PI/180,'YXZ');this.cloudMaterial.uniforms.opacity.value=p.opacity;const d=Math.sin(this.angle);const color=new T.Color(p.color);color.r=Math.max(.05,Math.min(1,color.r+p.sh*d*.35));color.b=Math.max(.05,Math.min(1,color.b-p.sh*d*.2));this.cloudMaterial.uniforms.color.value.copy(color);this.ringMaterial.color.copy(color);if(s.wind){const t=Math.min(1,(performance.now()-s.wind)/800);this.gaussian.position.x+=t*3;this.gaussian.position.y+=Math.sin(t*Math.PI)*1.5-t*t*3;this.gaussian.rotation.z+=t*4;this.gaussian.visible=t<.85;}}
  else if(s.stage===2){this.gaussian.position.set(0,0,0);this.gaussian.scale.set(...(s.parts.s?[1.3,.55,.8]:[.8,.8,.8]));this.gaussian.rotation.set(0,0,s.parts.q?.6:0);this.cloudMaterial.uniforms.opacity.value=.65;this.cloudMaterial.uniforms.color.value.set(mint);this.ringMaterial.color.set(mint);}
  else if(s.stage===3){this.gaussian.position.set(.3,.5,-.2);this.gaussian.scale.set(.48,.72,.45);this.gaussian.rotation.set(.25,.1,.35);this.cloudMaterial.uniforms.opacity.value=.7;this.cloudMaterial.uniforms.color.value.set(mint);this.ringMaterial.color.set(mint);}
  else if(s.stage===4){this.gaussian.position.set(.8,.45,-s.jac.z);this.gaussian.scale.set(.8,.45,.6);this.gaussian.rotation.set(-18*Math.PI/180,-12*Math.PI/180,32*Math.PI/180,'YXZ');this.cloudMaterial.uniforms.opacity.value=.65;this.cloudMaterial.uniforms.color.value.set(mint);this.ringMaterial.color.set(mint);
   if(this.lastDepth!==s.jac.z){this.lastDepth=s.jac.z;this.ray.geometry.dispose();this.ray.geometry=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(.8,.45,-s.jac.z)]);const j=jacobian([.8,.45,s.jac.z],1.5,1.5),sig=covariance(rotation(12,18,32),[.8,.45,.6]),e=ellipse(mul(mul(j,sig),transpose(j))),a=e.angle*Math.PI/180,pts=[];for(let k=0;k<=100;k++){const t=k/100*Math.PI*2,x=Math.cos(t)*2*e.major,y=Math.sin(t)*2*e.minor;pts.push(new T.Vector3(.8/s.jac.z*1.5+x*Math.cos(a)-y*Math.sin(a),.45/s.jac.z*1.5+x*Math.sin(a)+y*Math.cos(a),-1.48));}this.projectedContour.geometry.dispose();this.projectedContour.geometry=new T.BufferGeometry().setFromPoints(pts);}}
 }
 animate(){requestAnimationFrame(()=>this.animate());if(!this.good)return;const {stage,completed}=this.state;this.updateGaussian();const now=performance.now()*.001;
  this.camera.fov=stage===3?60:stage===4?58:38;
  if(stage===0||stage===6){this.camera.position.set(6.8,4.1,12.4);this.camera.lookAt(0,.1,0);this.blueprints.forEach((b,i)=>{const lit=completed.has(i+1);b.plane.material.color.set(lit?0xd6ffca:0x6b8794);b.led.material.color.set(lit?mint:0x5a767d);});this.gears.forEach((g,i)=>{const c=Math.min(4,Math.floor(i/2))+1;if(completed.has(c))g.rotation.z+=(i%2?-.008:.005);});}
  else if(stage===3){this.camera.position.set(8.5,6.5,11.5);this.camera.lookAt(1.5,.6,2.2);}
  else if(stage===4){this.camera.position.set(7,4,6);this.camera.lookAt(.3,.2,-3.5);}
  else {this.camera.position.set(Math.sin(this.angle)*this.distance,this.height,Math.cos(this.angle)*this.distance);this.camera.lookAt(0,0,0);}
  const split=stage===3||stage===4;this.renderer.setScissorTest(false);this.renderer.setViewport(0,0,this.w,this.h);this.renderer.clear();
  if(split){const half=this.w/2;this.renderer.setScissorTest(true);this.renderer.setScissor(0,0,half,this.h);this.renderer.setViewport(0,0,half,this.h);this.camera.aspect=half/this.h;this.camera.updateProjectionMatrix();this.renderer.render(this.scene,this.camera);
   if(stage===3){this.world.visible=false;this.trueCamera.aspect=half/this.h;this.trueCamera.updateProjectionMatrix();this.renderer.setScissor(half,0,half,this.h);this.renderer.setViewport(half,0,half,this.h);this.renderer.render(this.scene,this.trueCamera);this.world.visible=true;}
   this.renderer.setScissorTest(false);
  }else{this.camera.aspect=this.w/this.h;this.camera.updateProjectionMatrix();if(stage!==5)this.renderer.render(this.scene,this.camera);}
  if(stage===1)this.gaussian.children[0].rotation.y=0; // The Gaussian itself remains stationary between input changes.
 }
}
