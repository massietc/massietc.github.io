/* Aureon Scale — original, dependency-free immersive motion engine. */
(() => {
'use strict';
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches, pageVisible=!document.hidden, heroVisible=true, demoVisible=false, demoPaused=false, raf=0, observer, processVisible=false;
const hero=document.querySelector('.au-hero'),motion=document.querySelector('#au-motion');
let canvas=document.querySelector('#au-scene');
const demo=document.querySelector('#au-experience'), demoButton=document.querySelector('#au-demo-play');
const buttons=[...document.querySelectorAll('[data-demo]')],scenes=[...document.querySelectorAll('[data-scene]')],copies=[...document.querySelectorAll('[data-copy]')],indicators=[...document.querySelectorAll('.au-progress i')];
const steps=document.querySelector('.au-process-steps');
let active=0,demoElapsed=0,demoLast=0, last=0, lastDraw=0, elapsed=0, mouseX=0,mouseY=0,smoothX=0,smoothY=0,scrollAmount=0;
const reveal=[...document.querySelectorAll('.au-intro-head,.au-experience,.au-section-head,.au-case,.au-work-services,.au-service-row,.au-process-steps article,.au-final,.as-head,.as-feature,.as-service,.as-story,.as-principles article,.as-person,.as-step,.as-cta')];
let draw=()=>{},resize=()=>{};
function setDemo(index,manual=false){
  active=((index%3)+3)%3;
  buttons.forEach((b,i)=>{b.classList.toggle('active',i===active);b.setAttribute('aria-pressed',String(i===active));});
  scenes.forEach((s,i)=>{s.hidden=i!==active;s.classList.toggle('is-current',i===active);});
  copies.forEach((s,i)=>{s.hidden=i!==active;});
  indicators.forEach((s,i)=>s.classList.toggle('active',i===active));
  demoElapsed=0;
  if(manual){demoPaused=true;syncDemo();}
}
function syncDemo(){
  if(!demoButton)return;
  demoButton.disabled=paused;
  demoButton.textContent=paused?'Motion paused':demoPaused?'Play showcase':'Pause showcase';
  demoButton.setAttribute('aria-pressed',String(paused||demoPaused));
  demo.classList.toggle('au-demo-paused',paused||demoPaused);
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>setDemo(i,true)));
if(demo)demo.addEventListener('focusin',()=>{demoPaused=true;syncDemo();});
document.addEventListener('focusin',e=>{const pending=e.target.closest?.('.au-pending');if(pending){pending.classList.remove('au-pending');observer?.unobserve(pending);}});
if(demoButton){demoButton.hidden=false;demoButton.addEventListener('click',()=>{demoPaused=!demoPaused;demoElapsed=0;syncDemo();schedule();});}
function revealSetup(){
  if(observer)observer.disconnect();
  reveal.forEach(el=>el.classList.remove('au-pending'));
  if(paused||!('IntersectionObserver' in window))return;
  observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.remove('au-pending');observer.unobserve(e.target);}}, {threshold:.08});
  reveal.forEach(el=>{if(el.getBoundingClientRect().top>window.innerHeight+28){el.classList.add('au-reveal','au-pending');observer.observe(el);}});
}
function sync(){
  root.classList.toggle('au-paused',paused);
  if(motion){motion.hidden=false;motion.setAttribute('aria-pressed',String(paused));motion.innerHTML='<span class="au-play-icon" aria-hidden="true"></span> '+(paused?'Play motion':'Pause motion');}
  syncDemo();
  revealSetup();
  if(paused){if(raf)cancelAnimationFrame(raf);raf=0;draw(elapsed);}
  else schedule();
}
if(motion)motion.addEventListener('click',()=>{paused=!paused;sync();});
if(reduced.addEventListener)reduced.addEventListener('change',e=>{paused=e.matches;sync();});
function onScroll(){
  if(hero)scrollAmount=Math.min(1,Math.max(0,-hero.getBoundingClientRect().top/Math.max(1,hero.offsetHeight)));
  if(steps){const r=steps.getBoundingClientRect();let progress=Math.max(0,Math.min(1,(window.innerHeight*.62-r.top)/Math.max(1,r.height)));steps.style.setProperty('--process-progress',paused?1:progress);}
}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});
document.addEventListener('visibilitychange',()=>{pageVisible=!document.hidden;if(!pageVisible){cancelAnimationFrame(raf);raf=0;}else schedule();});
if('IntersectionObserver' in window){
  if(hero)new IntersectionObserver(([e])=>{heroVisible=e.isIntersecting;schedule();}).observe(hero);
  if(demo)new IntersectionObserver(([e])=>{demoVisible=e.isIntersecting;demoLast=0;schedule();},{threshold:.2}).observe(demo);
}else{demoVisible=!!demo;}
function schedule(){if(!paused&&pageVisible&&!raf&&((canvas&&heroVisible)||(demo&&demoVisible&&!demoPaused))){last=0;raf=requestAnimationFrame(frame);}}
function frame(ts){
  raf=0;
  if(paused||!pageVisible)return;
  const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;
  if(canvas&&heroVisible){elapsed+=dt;smoothX+=(mouseX-smoothX)*.065;smoothY+=(mouseY-smoothY)*.065;if(canvas.dataset.renderer!=='canvas'||ts-lastDraw>=32){lastDraw=ts;draw(elapsed);}}
  if(demo&&demoVisible&&!demoPaused){demoElapsed+=dt;if(demoElapsed>6.8)setDemo(active+1);}
  if((canvas&&heroVisible)||(demo&&demoVisible&&!demoPaused))raf=requestAnimationFrame(frame);
}
if(hero){
  hero.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=hero.getBoundingClientRect();mouseX=(e.clientX-r.left)/r.width-.5;mouseY=(e.clientY-r.top)/r.height-.5;});
  hero.addEventListener('pointerleave',()=>{mouseX=0;mouseY=0;});
}
/* Actual 3D geometry: three broad, rounded metal bands and a faceted core.
   No third-party code, images, network requests or device permissions. */
const TAU=2*Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const norm=v=>{let m=Math.hypot(...v)||1;return v.map(n=>n/m);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>a.map((n,i)=>n-b[i]);
const signpow=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p);
function ringPoint(u,v,kind){
  const radius=[1.45,1.57,1.38][kind];
  const r=radius+(.11+.035*kind)*Math.cos(3*u+kind*.9);
  const c=[r*Math.cos(u),r*Math.sin(u),.22*Math.sin(2*u+kind*1.5)];
  const t=norm([-.33*Math.sin(3*u+kind*.9)*Math.cos(u)-r*Math.sin(u),-.33*Math.sin(3*u+kind*.9)*Math.sin(u)+r*Math.cos(u),.44*Math.cos(2*u+kind*1.5)]);
  const n=norm([t[1],-t[0],0]);
  const b=norm(cross(t,n));
  const twist=.35*Math.sin(3*u+kind*1.1)+.19*Math.sin(u+kind*.9);
  let nr=n.map((x,i)=>x*Math.cos(twist)+b[i]*Math.sin(twist));
  let br=n.map((x,i)=>-x*Math.sin(twist)+b[i]*Math.cos(twist));
  const wide=[.25,.23,.20][kind]*(1+.09*Math.cos(2*u)),thick=[.145,.125,.115][kind];
  const a=signpow(Math.cos(v),.65)*wide, d=signpow(Math.sin(v),.65)*thick;
  return {p:c.map((x,i)=>x+nr[i]*a+br[i]*d),c};
}
function createRing(kind,U,V){
 const vertices=[],normals=[],indices=[];
 for(let i=0;i<=U;i++){
  let u=TAU*i/U;
  for(let j=0;j<=V;j++){
   let v=TAU*j/V;
   const {p,c}=ringPoint(u,v,kind);
   let a=sub(ringPoint(u+.002,v,kind).p,ringPoint(u-.002,v,kind).p),b=sub(ringPoint(u,v+.002,kind).p,ringPoint(u,v-.002,kind).p);
   let n=norm(cross(a,b));if(dot(n,sub(p,c))<0)n=n.map(x=>-x);
   vertices.push(...p);normals.push(...n);
  }
 }
 for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j,b=a+V+1;indices.push(a,b,a+1,a+1,b,b+1);}
 return {vertices:new Float32Array(vertices),normals:new Float32Array(normals),indices:new Uint16Array(indices)};
}
function createCore(U,V){
 const vertices=[],normals=[],indices=[];
 for(let i=0;i<=U;i++){const u=Math.PI*i/U;for(let j=0;j<=V;j++){let v=TAU*j/V;
  const dir=[Math.sin(u)*Math.cos(v),Math.sin(u)*Math.sin(v),Math.cos(u)];
  const p=dir.map(x=>signpow(x,.70)*.39);
  vertices.push(...p);normals.push(...norm(dir.map(x=>signpow(x,1.30))));
 }}
 for(let i=0;i<U;i++)for(let j=0;j<V;j++){let a=i*(V+1)+j,b=a+V+1;indices.push(a,b,a+1,a+1,b,b+1);}
 return {vertices:new Float32Array(vertices),normals:new Float32Array(normals),indices:new Uint16Array(indices)};
}
function multiply(a,b){const o=new Float32Array(9);for(let col=0;col<3;col++)for(let row=0;row<3;row++)o[col*3+row]=a[row]*b[col*3]+a[3+row]*b[col*3+1]+a[6+row]*b[col*3+2];return o;}
function rx(x){let c=Math.cos(x),s=Math.sin(x);return new Float32Array([1,0,0,0,c,s,0,-s,c]);}
function ry(x){let c=Math.cos(x),s=Math.sin(x);return new Float32Array([c,0,-s,0,1,0,s,0,c]);}
function rz(x){let c=Math.cos(x),s=Math.sin(x);return new Float32Array([c,s,0,-s,c,0,0,0,1]);}
function rot(x,y,z){return multiply(rz(z),multiply(ry(y),rx(x)));}
function mv(a,b){return [a[0]*b[0]+a[3]*b[1]+a[6]*b[2],a[1]*b[0]+a[4]*b[1]+a[7]*b[2],a[2]*b[0]+a[5]*b[1]+a[8]*b[2]];}
const mats=[[.678,.2,.2],[.27,.25,.26],[.78,.76,.75],[.678,.2,.2]];
function transforms(t){
 const phase=t*.35, open=.5+.5*Math.sin(t*.26);
 const global=rot(.23+smoothY*.47+scrollAmount*.42,.45+Math.sin(t*.29)*.26+smoothX*.53,-.22+Math.sin(t*.22)*.11+scrollAmount*.11);
 return [
  multiply(global,rot(.37+Math.sin(phase)*.23,.22+open*.40,t*.21)),
  multiply(global,rot(1.18+Math.sin(phase+.8)*.22,1.07+Math.cos(phase*.65)*.25,-t*.15+.45)),
  multiply(global,rot(1.38+Math.cos(phase*.7)*.27,-.83+open*.32,t*.13+1.6)),
  multiply(global,rot(t*.29,t*.38,t*.14))
 ];
}
const vert=`
attribute vec3 a_position;
attribute vec3 a_normal;
uniform mat3 u_rotation;
uniform float u_aspect;
uniform float u_zoom;
varying vec3 v_normal;
varying vec3 v_position;
void main(){
 vec3 p=u_rotation*a_position;
 v_position=p;v_normal=normalize(u_rotation*a_normal);
 float d=6.4-p.z;
 float z=1.0134*d-.80536;
 gl_Position=vec4(p.x*u_zoom/u_aspect,p.y*u_zoom,z,d);
}`;
const frag=`
precision mediump float;
uniform vec3 u_material;
uniform float u_kind;
uniform float u_time;
varying vec3 v_normal;
varying vec3 v_position;
void main(){
 vec3 n=normalize(v_normal);
 vec3 v=normalize(vec3(0.,0.,6.4)-v_position);
 vec3 r=reflect(-v,n);
 vec3 l1=normalize(vec3(-.65,.78,.8));
 vec3 l2=normalize(vec3(.7,.2,-.9));
 float key=max(0.,dot(n,l1));
 float rim=max(0.,dot(n,l2));
 float fres=pow(1.-max(0.,dot(n,v)),3.);
 float spec1=pow(max(0.,dot(r,normalize(vec3(-.5,.8,.9)))),19.);
 float spec2=pow(max(0.,dot(r,normalize(vec3(.9,-.12,.3)))),35.);
 float strip=pow(max(0.,1.-abs(dot(r,normalize(vec3(.65,-.74,.17))))*2.8),14.)*smoothstep(-.55,.12,r.y);
 float metal=pow(max(0.,dot(r,normalize(vec3(.18,.91,-.27)))),6.);
 vec3 albedo=u_material;
 vec3 color=albedo*(.21+key*.76+rim*.23);
 color+=vec3(.93,.91,.90)*(spec1*.50+spec2*.48+strip*.35+metal*.12);
 color+=vec3(.678,.2,.2)*(rim*.32+fres*.26);
 color+=vec3(.83,.8,.78)*fres*.24;
 color*=.95+.05*sin(v_position.y*3.+u_time*.55);
 gl_FragColor=vec4(clamp(color,0.,1.),1.);
}`;
function makeGL(gl){
 const program=gl.createProgram();
 function compile(type,src){const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));return shader;}
 gl.attachShader(program,compile(gl.VERTEX_SHADER,vert));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const loc={p:gl.getAttribLocation(program,'a_position'),n:gl.getAttribLocation(program,'a_normal'),rotation:gl.getUniformLocation(program,'u_rotation'),aspect:gl.getUniformLocation(program,'u_aspect'),zoom:gl.getUniformLocation(program,'u_zoom'),material:gl.getUniformLocation(program,'u_material'),kind:gl.getUniformLocation(program,'u_kind'),time:gl.getUniformLocation(program,'u_time')};
 let mobile=innerWidth<760;
 const mesh=[0,1,2].map(i=>createRing(i,mobile?92:128,mobile?18:24)).concat(createCore(20,24));
 const buffers=mesh.map(m=>{
  function buffer(target,data){let b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;}
  return {p:buffer(gl.ARRAY_BUFFER,m.vertices),n:buffer(gl.ARRAY_BUFFER,m.normals),i:buffer(gl.ELEMENT_ARRAY_BUFFER,m.indices),count:m.indices.length};
 });
 let w=1,h=1;
 resize=()=>{
  const r=canvas.getBoundingClientRect();const d=Math.min(devicePixelRatio||1,1.8);w=Math.max(1,Math.round(r.width*d));h=Math.max(1,Math.round(r.height*d));canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);if(paused||!heroVisible)draw(elapsed);
 };
 draw=t=>{
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);gl.uniform1f(loc.aspect,w/Math.max(h,1));gl.uniform1f(loc.zoom,Math.min(3.0,3.15*w/Math.max(1,h)));gl.uniform1f(loc.time,t);
  const rotations=transforms(t);
  for(let i=0;i<buffers.length;i++){
   const b=buffers[i];gl.uniformMatrix3fv(loc.rotation,false,rotations[i]);gl.uniform3fv(loc.material,mats[i]);if(loc.kind)gl.uniform1f(loc.kind,i);
   gl.bindBuffer(gl.ARRAY_BUFFER,b.p);gl.enableVertexAttribArray(loc.p);gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,0,0);
   gl.bindBuffer(gl.ARRAY_BUFFER,b.n);gl.enableVertexAttribArray(loc.n);gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,0,0);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0);
  }
 };
 canvas.dataset.renderer='webgl';
}
function makeCanvas2D(ctx){
 let w=1,h=1;
 const mobile=innerWidth<760;const meshes=[0,1,2].map(i=>createRing(i,mobile?52:84,mobile?12:16)).concat(createCore(mobile?12:16,mobile?16:22));
 resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;let d=Math.min(devicePixelRatio||1,1.4);canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d));ctx.setTransform(d,0,0,d,0,0);if(paused||!heroVisible)draw(elapsed);};
 draw=t=>{
  ctx.clearRect(0,0,w,h);const rs=transforms(t),faces=[],s=Math.min(w,h)*.245;
  for(let k=0;k<meshes.length;k++){
   const m=meshes[k],R=rs[k],verts=[],ns=[];
   for(let i=0;i<m.vertices.length;i+=3){let p=mv(R,[m.vertices[i],m.vertices[i+1],m.vertices[i+2]]);const d=6.4/(6.4-p[2]);verts.push([w*.5+p[0]*s*d,h*.5-p[1]*s*d,p[2]]);ns.push(mv(R,[m.normals[i],m.normals[i+1],m.normals[i+2]]));}
   for(let i=0;i<m.indices.length;i+=3){let a=m.indices[i],b=m.indices[i+1],c=m.indices[i+2],n=norm(ns[a].map((val,j)=>val+ns[b][j]+ns[c][j]));if(n[2]<-.35)continue;let key=Math.max(0,dot(n,[-.45,.66,.60])),rim=Math.max(0,dot(n,[.6,.2,-.77]));let refl=Math.pow(Math.max(0,n[2]*.82+n[1]*.5-n[0]*.17),13);let f=Math.pow(1-Math.max(0,n[2]),3);let rgb=mats[k].map((val,j)=>Math.round(clamp((val*(.25+.79*key+.18*rim)+refl*.50+f*.15+(j===0?rim*.13:0))*255,0,255)));
    faces.push({a:verts[a],b:verts[b],c:verts[c],z:(verts[a][2]+verts[b][2]+verts[c][2])/3,color:'rgb('+rgb.join(',')+')'});
   }
  }
  faces.sort((a,b)=>a.z-b.z);
  for(const f of faces){ctx.beginPath();ctx.moveTo(f.a[0],f.a[1]);ctx.lineTo(f.b[0],f.b[1]);ctx.lineTo(f.c[0],f.c[1]);ctx.closePath();ctx.fillStyle=f.color;ctx.strokeStyle=f.color;ctx.lineWidth=.55;ctx.fill();ctx.stroke();}
 };
 canvas.dataset.renderer='canvas';
}
if(canvas){
 try{
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'});
  if(gl){makeGL(gl);}
  else{const ctx=canvas.getContext('2d');if(ctx)makeCanvas2D(ctx);}
 }catch(err){
  // If a context exists but initialization fails, replace the canvas before
  // requesting a different context. The static copy remains usable.
  const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
  const ctx=canvas.getContext('2d');if(ctx)makeCanvas2D(ctx);else canvas.classList.add('au-static-fallback');
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.classList.add('au-static-fallback');});
 canvas.addEventListener('webglcontextrestored',()=>{try{makeGL(canvas.getContext('webgl'));resize();draw(elapsed);canvas.classList.remove('au-static-fallback');}catch{}});
 if('ResizeObserver' in window)new ResizeObserver(()=>{resize();draw(elapsed);}).observe(canvas);else window.addEventListener('resize',()=>{resize();draw(elapsed);});
 resize();draw(0);
}
root.classList.add('au-ready');
sync();onScroll();
})();
