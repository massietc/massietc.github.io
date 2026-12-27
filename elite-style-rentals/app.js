'use strict';
document.documentElement.classList.add('js');
const cars=[
 {name:'Porsche 911 GT3 RS',type:'exotic',img:'porsche',desc:'Precision engineered. Track-inspired presence.'},
 {name:'Ferrari 488',type:'exotic',img:'ferrari',desc:'Italian performance with unmistakable character.'},
 {name:'McLaren 720S',type:'exotic',img:'mclaren',desc:'Dramatic design and supercar presence.'},
 {name:'Rolls-Royce Cullinan',type:'luxury',img:'cullinan',desc:'Commanding presence, refined comfort.'},
 {name:'Mercedes-Maybach S-Class',type:'luxury',img:'maybach',desc:'Executive luxury for every arrival.'}
];
const q=(s,p=document)=>p.querySelector(s),qa=(s,p=document)=>[...p.querySelectorAll(s)];let active=0, filter='all';
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');let motionOff=reduce.matches;
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const vehicle=q('#vehicle'), dialog=q('#booking'), form=q('#booking-form'), result=q('#request-result');
vehicle.innerHTML='<option value="">Choose a vehicle</option>'+[...cars.map(c=>c.name),'Economy car (request options)','Help me choose'].map(n=>'<option>'+esc(n)+'</option>').join('');
function renderGarage(){
 const a=cars[active],prev=cars[(active+cars.length-1)%cars.length],next=cars[(active+1)%cars.length];
 for(const [el,c] of [['#active-slide',a],['#prev-slide',prev],['#next-slide',next]]) q(el).innerHTML='<img src="assets/'+c.img+'.webp" alt="'+(el==='#active-slide'?esc(c.name):'')+'">';
 q('#garage-info').innerHTML='<h3>'+esc(a.name)+'</h3><p>'+esc(a.desc)+'</p><button class="text-link" data-book data-car="'+esc(a.name)+'">Request this vehicle <svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M7 7h10v10"/></svg></button>';
 q('#garage-count').textContent=String(active+1).padStart(2,'0')+' / '+String(cars.length).padStart(2,'0');
 q('#dots').innerHTML=cars.map((c,i)=>'<button class="'+(i===active?'active':'')+'" data-slide="'+i+'" aria-label="Show '+esc(c.name)+'" aria-pressed="'+(i===active)+'"></button>').join('');
}
function move(delta){active=(active+delta+cars.length)%cars.length;renderGarage()}
q('#prev').onclick=()=>move(-1);q('#next').onclick=()=>move(1);
q('#dots').onclick=e=>{const b=e.target.closest('[data-slide]');if(b){active=Number(b.dataset.slide);renderGarage();q('#dots [data-slide="'+active+'"]').focus()}};
let swipe;const stage=q('#garage-stage');stage.addEventListener('touchstart',e=>swipe=e.changedTouches[0].clientX,{passive:true});stage.addEventListener('touchend',e=>{if(swipe!==undefined){const d=e.changedTouches[0].clientX-swipe;if(Math.abs(d)>45)move(d>0?-1:1)}swipe=undefined},{passive:true});
function renderFleet(){
 const shown=cars.filter(c=>filter==='all'||c.type===filter);
 q('#fleet-grid').innerHTML=shown.map(c=>'<article class="car-card tilt"><div class="car-photo"><img loading="lazy" src="assets/'+c.img+'.webp" alt="'+esc(c.name)+'"><span class="fleet-type">'+(c.type==='exotic'?'<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m13 2-8 12h7l-1 8 8-12h-7z"/></svg>':'<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 9 7 3h10l4 6-9 12zM3 9h18M7 3l5 18 5-18"/></svg>')+c.type+'</span></div><div class="car-copy"><h3>'+esc(c.name)+'</h3><p>Rates on request</p><button class="btn glass" data-book data-car="'+esc(c.name)+'">Request rental <svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M7 7h10v10"/></svg></button></div></article>').join('')+((filter==='all'||filter==='economy')?'<article class="economy-card"><p class="eyebrow gold-text">EVERYDAY RENTALS</p><h3>Economy collection</h3><p>Ask about current everyday rental options and rates.</p><button class="btn glass" data-book data-car="Economy car (request options)">Request options <svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M7 7h10v10"/></svg></button></article>':'');
 bindTilt();
}
qa('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;qa('[data-filter]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});renderFleet()});
function bindTilt(){
 if(!matchMedia('(pointer:fine)').matches)return;
 qa('.tilt').forEach(el=>{if(el.dataset.tilt)return;el.dataset.tilt='1';el.addEventListener('pointermove',e=>{if(motionOff)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform='perspective(950px) rotateX('+(-y*7)+'deg) rotateY('+(x*8)+'deg) translateZ(5px)'});el.addEventListener('pointerleave',()=>{el.style.transform=''})});
}
renderGarage();renderFleet();bindTilt();
const nav=q('#nav'),menu=q('#menu');menu.onclick=()=>{const is=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!is));menu.setAttribute('aria-label',is?'Open menu':'Close menu');nav.classList.toggle('open',!is)};
qa('#nav a').forEach(a=>a.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu')});
window.addEventListener('scroll',()=>q('#header').classList.toggle('solid',scrollY>50),{passive:true});
const films=qa('video.film'),inView=new Set();function updateFilm(v){if(motionOff||!inView.has(v)){v.pause();return}if(!v.getAttribute('src')&&v.dataset.src){v.src=v.dataset.src;v.load()}v.muted=true;v.play().catch(()=>{})}
function motion(){document.body.classList.toggle('motion-off',motionOff);q('#motion').setAttribute('aria-pressed',String(motionOff));q('#motion-icon').innerHTML=motionOff?'<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m8 5 11 7-11 7z"/></svg>':'<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 5v14M15 5v14"/></svg>';q('#motion-label').textContent=motionOff?'Resume motion':'Pause motion';films.forEach(updateFilm)}
const videoObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)inView.add(e.target);else inView.delete(e.target);updateFilm(e.target)}),{rootMargin:'100px',threshold:.03});
films.forEach(v=>{v.muted=true;if(motionOff)v.pause();videoObserver.observe(v)});q('#motion').onclick=()=>{motionOff=!motionOff;motion()};reduce.addEventListener('change',e=>{motionOff=e.matches;motion()});motion();
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}})},{rootMargin:'0px 0px -45px 0px',threshold:.03});qa('.reveal').forEach(x=>observer.observe(x));
const start=q('#start'),end=q('#end'),days=q('#days');
const localDate=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
start.min=localDate();end.min=localDate();function nextDate(s){const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+1);return localDate(d)}
function updateDates(){end.min=start.value?nextDate(start.value):localDate();const valid=start.value&&end.value&&end.value>start.value;end.setCustomValidity(start.value&&end.value&&!valid?'Choose an end date after the start date.':'');const length=valid?Math.round((Date.parse(end.value)-Date.parse(start.value))/86400000):0;days.textContent=length?length+' day'+(length===1?'':'s'):'Choose your dates';return length}
start.addEventListener('change',()=>{if(start.value&&(!end.value||end.value<=start.value))end.value=nextDate(start.value);updateDates()});end.addEventListener('change',updateDates);
let opener=null;
function openBooking(car,el){opener=el;form.hidden=false;result.hidden=true;q('#copy-status').textContent='';if(car)vehicle.value=car;updateDates();if(!dialog.open){dialog.showModal();document.body.style.overflow='hidden'}vehicle.focus()}
document.addEventListener('click',e=>{let b=e.target.closest('[data-book]');if(b){e.preventDefault();openBooking(b.dataset.car,b)}});
q('#close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});dialog.addEventListener('close',()=>{document.body.style.overflow='';if(opener?.isConnected)opener.focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu.click();menu.focus()}});
form.addEventListener('submit',e=>{e.preventDefault();const n=updateDates();if(!n||!form.reportValidity())return;const data=new FormData(form);q('#request-text').value=['Hello Elite Style Rentals! I would like to request a rental.','Vehicle: '+data.get('vehicle'),'Rental dates: '+data.get('start')+' to '+data.get('end')+' ('+n+' day'+(n===1?'':'s')+')','Delivery: '+data.get('location')+' — '+data.get('area'),data.get('notes')?'Details: '+data.get('notes'):'','Please confirm availability, rate, delivery details and rental requirements.'].filter(Boolean).join('\n');form.hidden=true;result.hidden=false;q('#copy-request').focus()});
q('#copy-request').onclick=async()=>{const box=q('#request-text');try{await navigator.clipboard.writeText(box.value);q('#copy-status').textContent='Request copied. Open Instagram to send it.'}catch{box.focus();box.select();q('#copy-status').textContent='Select and copy the request, then open Instagram.'}};
q('#edit-request').onclick=()=>{form.hidden=false;result.hidden=true;vehicle.focus()};q('#year').textContent=new Date().getFullYear();
