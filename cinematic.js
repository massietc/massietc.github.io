(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.cine-hero');
  const canvas = document.querySelector('.cine-canvas');
  const toggle = document.querySelector('.cine-toggle');
  let paused = reduce.matches;
  let playing = true;
  let inView = true;
  let raf = 0;
  let renderOnce = () => {};
  let animate = () => {};
  let scroll = 0;
  const root = document.documentElement;
  const reveal = [...document.querySelectorAll('.as-head,.as-pillar,.as-example,.as-step,.as-feature,.as-service,.as-story,.as-person,.as-principles article,.as-cta,.cine-proof,.as-stripe')];
  let observer;
  function resetReveal() {
    if (observer) observer.disconnect();
    reveal.forEach(el => el.classList.remove('cine-pending'));
    if (paused || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) {
        e.target.classList.remove('cine-pending');
        observer.unobserve(e.target);
      }
    }, {threshold:.09});
    reveal.forEach(el => {
      if (el.getBoundingClientRect().top > window.innerHeight + 25) {
        el.classList.add('cine-reveal','cine-pending');
        observer.observe(el);
      }
    });
  }
  function state() {
    if (toggle) {
      toggle.textContent = paused ? 'Play motion' : 'Pause motion';
      toggle.setAttribute('aria-pressed', String(paused));
    }
    root.classList.toggle('cine-paused', paused);
    cancelAnimationFrame(raf);
    raf = 0;
    if (paused) renderOnce();
    else if (playing && inView) animate();
    resetReveal();
  }
  if (toggle) toggle.addEventListener('click', () => {paused=!paused;state();});
  if (reduce.addEventListener) reduce.addEventListener('change', e => {paused=e.matches;state();});
  document.querySelectorAll('.as-pillar').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (paused) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX-r.left)/r.width*100)+'%');
      card.style.setProperty('--my', ((e.clientY-r.top)/r.height*100)+'%');
    });
  });
  if (!canvas || !hero) {resetReveal();return;}
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {if(toggle)toggle.hidden=true;resetReveal();return;}
  /* An original, procedural sculptural "connected core": a three-dimensional
     torus knot with a metallic point cloud, lit and projected in real time. */
  const TAU=Math.PI*2;
  let seed=17762;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function center(u){
    const r=1.32+.52*Math.cos(3*u);
    return {x:r*Math.cos(2*u),y:r*Math.sin(2*u),z:.58*Math.sin(3*u)};
  }
  function unit(x,y,z){let l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];}
  const count=window.innerWidth<760?8400:14000;
  const points=[];
  for(let i=0;i<count;i++){
    const u=(i/count)*TAU + (random()-.5)*.015;
    const c=center(u),c2=center(u+.002);
    const t=unit(c2.x-c.x,c2.y-c.y,c2.z-c.z);
    const n=unit(-t[1],t[0],0);
    const b=[t[1]*n[2]-t[2]*n[1],t[2]*n[0]-t[0]*n[2],t[0]*n[1]-t[1]*n[0]];
    const v=random()*TAU;
    const radius=.245+.047*Math.sin(9*u)+.024*Math.cos(5*v+u);
    const nx=n[0]*Math.cos(v)+b[0]*Math.sin(v);
    const ny=n[1]*Math.cos(v)+b[1]*Math.sin(v);
    const nz=n[2]*Math.cos(v)+b[2]*Math.sin(v);
    const jitter=(random()-.5)*.025;
    points.push([c.x+nx*(radius+jitter),c.y+ny*(radius+jitter),c.z+nz*(radius+jitter),nx,ny,nz,random(),u]);
  }
  const dust=Array.from({length:115},()=>[random()*TAU,1.8+random()*1.2,(random()-.5)*1.2,random()]);
  let w=0,h=0,dpr=1,px=0,py=0,mx=0,my=0,time=0,last=0;
  const colors=['#762a2c','#a33f3d','#c45c51','#ed8e7b','#f6b49a','#ffdbba','#fff1d8'];
  const bins=Array.from({length:7},()=>[]);
  function resize(){
    const r=canvas.getBoundingClientRect();
    w=r.width;h=r.height;
    dpr=Math.min(devicePixelRatio||1,1.65);
    canvas.width=Math.max(1,Math.round(w*dpr));
    canvas.height=Math.max(1,Math.round(h*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(paused||!inView||!playing) draw(time);
  }
  function project(x,y,z,ax,ay,az,scale){
    const c1=Math.cos(ax),s1=Math.sin(ax),c2=Math.cos(ay),s2=Math.sin(ay),c3=Math.cos(az),s3=Math.sin(az);
    let a=y*c1-z*s1,b=y*s1+z*c1;
    let q=x*c2+b*s2,r=-x*s2+b*c2;
    let s=q*c3-a*s3,t=q*s3+a*c3;
    const p=4.8/(4.8-r);
    return [w*.50+s*scale*p,h*.49+t*scale*p,r,p];
  }
  function draw(t){
    if(w<1||h<1)return;
    ctx.clearRect(0,0,w,h);
    px+=(mx-px)*.055;py+=(my-py)*.055;
    const scale=Math.min(w,h)*.223,ax=.77+Math.sin(t*.31)*.12+py*.29,ay=.45+t*.17+px*.44,az=-.35+Math.sin(t*.19)*.13+scroll*.13;
    const c1=Math.cos(ax),s1=Math.sin(ax),c2=Math.cos(ay),s2=Math.sin(ay),c3=Math.cos(az),s3=Math.sin(az);
    const cx=w*.50,cy=h*.49;
    const glow=ctx.createRadialGradient(cx,cy,scale*.18,cx,cy,scale*2.85);
    glow.addColorStop(0,'rgba(161,54,49,.25)');glow.addColorStop(.55,'rgba(117,38,35,.10)');glow.addColorStop(1,'rgba(85,26,27,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    // Fine perspective orbit paths: a little depth, never a distracting video overlay.
    for(let j=0;j<3;j++){
      ctx.beginPath();
      for(let i=0;i<=100;i++){
        const a=i/100*TAU,r=2.27+j*.19;
        const p=project(Math.cos(a)*r,Math.sin(a)*r, .15*Math.sin(a*2+j), .68+j*.4,.25+t*.035,-.35,scale);
        if(i===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);
      }
      ctx.strokeStyle=j===0?'rgba(238,147,130,.24)':'rgba(210,136,120,.12)';ctx.lineWidth=.65;ctx.stroke();
    }
    ctx.fillStyle='rgba(255,179,151,.44)';
    for(const q of dust){let a=q[0]+t*(.05+q[3]*.02);const p=project(Math.cos(a)*q[1],Math.sin(a)*q[1],q[2],ax,ay,az,scale);const size=q[3]>.94?1.7:.75;ctx.fillRect(p[0],p[1],size,size);}
    for(let i=0;i<7;i++)bins[i].length=0;
    for(const q of points){
      let y=q[1]*c1-q[2]*s1,z=q[1]*s1+q[2]*c1;
      let x=q[0]*c2+z*s2,depth=-q[0]*s2+z*c2;
      let rx=x*c3-y*s3,ry=x*s3+y*c3;
      const persp=4.8/(4.8-depth);
      let ny=q[4]*c1-q[5]*s1,nz=q[4]*s1+q[5]*c1;
      let nx=q[3]*c2+nz*s2,nzz=-q[3]*s2+nz*c2;
      let nxx=nx*c3-ny*s3,nyy=nx*s3+ny*c3;
      const lit=Math.max(0,-nxx*.45-nyy*.60+nzz*.70);
      const pulse=Math.pow(Math.max(0,Math.sin(q[7]*3-t*1.35)),13)*.37;
      const tone=Math.min(6,Math.max(0,Math.floor(lit*4.6+(depth+2.2)*.45+pulse*3+q[6]*.45)));
      const size=(.63+q[6]*.75)*persp*(w<400?.89:1.16);
      bins[tone].push(cx+rx*scale*persp,cy+ry*scale*persp,size);
    }
    for(let j=0;j<7;j++){
      ctx.fillStyle=colors[j];ctx.globalAlpha=.50+j*.067;
      let items=bins[j];
      for(let i=0;i<items.length;i+=3)ctx.fillRect(items[i],items[i+1],items[i+2],items[i+2]);
    }
    ctx.globalAlpha=1;
  }
  function loop(ts){
    if(paused||!playing||!inView){raf=0;return;}
    if(!last||ts-last>=30){time+=last?Math.min((ts-last)/1000,.06):.016;last=ts;draw(time);}
    raf=requestAnimationFrame(loop);
  }
  renderOnce=()=>draw(time);
  animate=()=>{if(!raf){last=0;raf=requestAnimationFrame(loop)}};
  hero.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=hero.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;});
  hero.addEventListener('pointerleave',()=>{mx=0;my=0;});
  window.addEventListener('scroll',()=>{if(!paused)scroll=Math.min(1,window.scrollY/Math.max(hero.offsetHeight,1));},{passive:true});
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize,{passive:true});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if(inView&&!paused&&playing)animate();
    else{cancelAnimationFrame(raf);raf=0;}
  }).observe(hero);
  document.addEventListener('visibilitychange',()=>{playing=!document.hidden;if(playing&&!paused&&inView)animate();else{cancelAnimationFrame(raf);raf=0;}});
  resize();draw(0);state();
  if(!paused)root.classList.add('cine-ready');
})();
