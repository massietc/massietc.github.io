(function(){
"use strict";
const q=(s,root=document)=>root.querySelector(s),qa=(s,root=document)=>Array.from(root.querySelectorAll(s));
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n);
const dishes=[
{id:"hummus",name:"Smoky whipped hummus",cat:"small",desc:"Silky chickpeas, olive oil, toasted pine nuts and warm flatbread.",price:12,photo:"mezze",tag:"Small plates"},
{id:"branzino-bites",name:"Charred branzino bites",cat:"small",desc:"Citrus, herbs, olive oil and sea salt.",price:18,tag:"Small plates"},
{id:"carrots",name:"Ember-roasted carrots",cat:"small",desc:"Whipped tahini, dukkah and fresh herbs.",price:14,tag:"Small plates"},
{id:"burrata",name:"Burrata & figs",cat:"small",desc:"Grilled sourdough, balsamic and basil.",price:16,tag:"Small plates"},
{id:"ribeye",name:"Charcoal ribeye",cat:"fire",desc:"Charred shallots, rosemary and rich jus.",price:42,photo:"steak",tag:"From the fire"},
{id:"branzino",name:"Flame-grilled branzino",cat:"fire",desc:"Preserved lemon, olives and seasonal greens.",price:32,photo:"fish",tag:"From the fire"},
{id:"cauliflower",name:"Fire-roasted cauliflower",cat:"fire",desc:"Herbed lentils, tahini and pomegranate.",price:24,tag:"From the fire"},
{id:"figs",name:"Chocolate & roasted figs",cat:"sweet",desc:"Dark chocolate cremeux, vanilla cream and pistachio.",price:14,photo:"dessert",tag:"Desserts"},
{id:"cake",name:"Honey olive oil cake",cat:"sweet",desc:"Citrus, Greek yogurt and orange blossom.",price:12,tag:"Desserts"},
{id:"panna",name:"Vanilla panna cotta",cat:"sweet",desc:"Seasonal fruit and almond crumble.",price:12,tag:"Desserts"}
];
const byId=id=>dishes.find(d=>d.id===id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let cart={};try{localStorage.removeItem("ember-fig-demo-cart");const raw=JSON.parse(sessionStorage.getItem("ember-fig-demo-cart")||"{}");for(const [id,num] of Object.entries(raw||{})){if(byId(id)&&Number.isInteger(num)&&num>0)cart[id]=Math.min(num,99);}}catch{}
let toastTimer=0;
function toast(message){const el=q("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2000);}
function save(){try{if(Object.keys(cart).length)sessionStorage.setItem("ember-fig-demo-cart",JSON.stringify(cart));else sessionStorage.removeItem("ember-fig-demo-cart");}catch{}qa(".cart-count").forEach(el=>el.textContent=Object.values(cart).reduce((a,b)=>a+b,0));}
function add(id){const dish=byId(id);if(!dish)return;cart[id]=Math.min(99,(cart[id]||0)+1);save();if(q("#cart-dialog").open)renderCart();toast(dish.name+" added to your bag");}
function card(d){return '<article class="dish-card">'+(d.photo?'<button type="button" class="dish-photo photo-'+d.photo+'" data-dish="'+d.id+'" aria-label="View '+esc(d.name)+'"></button>':'')+'<div class="card-body"><span class="label">'+d.tag+'</span><div class="card-title"><h3>'+esc(d.name)+'</h3><span class="price">'+money(d.price)+'</span></div><p>'+esc(d.desc)+'</p><div class="card-actions"><button type="button" class="text-btn" data-dish="'+d.id+'">View details</button><button type="button" class="small-btn" data-add="'+d.id+'" aria-label="Add '+esc(d.name)+' to bag">Add to bag +</button></div></div></article>';}
const featured=q("#featured-grid");if(featured)featured.innerHTML=["hummus","ribeye","branzino"].map(id=>card(byId(id))).join("");
const grid=q("#catalog-grid");let filter="all";const categories={all:"All dishes",small:"Small plates",fire:"From the fire",sweet:"Desserts"};
function renderCatalog(){if(!grid)return;const needle=q("#menu-search").value.trim().toLowerCase();const items=dishes.filter(d=>(filter==="all"||d.cat===filter)&&(!needle||(d.name+" "+d.desc+" "+d.tag).toLowerCase().includes(needle)));q("#category-title").textContent=needle?"Search results":categories[filter];q("#item-count").textContent=items.length+" "+(items.length===1?"dish":"dishes");grid.innerHTML=items.length?items.map(card).join(""):'<p class="empty">No matching dishes. Try another search or category.</p>';}
if(grid){qa("[data-filter]").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;qa("[data-filter]").forEach(el=>el.setAttribute("aria-pressed",String(el===b)));renderCatalog();}));q("#menu-search").addEventListener("input",renderCatalog);renderCatalog();}
const detail=q("#detail-dialog"),cartDialog=q("#cart-dialog");
function openDish(id){const d=byId(id);if(!d)return;const photo=d.photo?'<div class="detail-photo photo-'+d.photo+'" role="img" aria-label="'+esc(d.name)+'"></div>':"";q("#detail-content").innerHTML=photo+'<div class="dialog-body detail-copy"><div class="dialog-head"><span class="label">'+d.tag+'</span><button class="close-button" data-close-dialog aria-label="Close dish details">×</button></div><h2 id="detail-title">'+esc(d.name)+'</h2><p class="copy">'+esc(d.desc)+'</p><p class="detail-price">'+money(d.price)+'</p><button type="button" class="btn" data-add="'+d.id+'">Add to bag +</button><button type="button" class="text-btn" data-cart-open style="margin-left:18px">View bag</button></div>';detail.showModal();}
function showHighlight(key){const ids={mezze:"hummus",steak:"ribeye",fish:"branzino",dessert:"figs"};if(ids[key]){openDish(ids[key]);return;}const info={room:["The dining room","A candlelit room for good conversation and slow evenings."],fire:["The live fire","Open-flame cooking gives every dish depth and character."]}[key];if(!info)return;q("#detail-content").innerHTML='<div class="detail-photo photo-'+key+'" role="img" aria-label="'+esc(info[0])+'"></div><div class="dialog-body detail-copy"><div class="dialog-head"><span class="label">Our kitchen</span><button class="close-button" data-close-dialog aria-label="Close highlight">×</button></div><h2 id="detail-title">'+esc(info[0])+'</h2><p class="copy">'+esc(info[1])+'</p><a href="./#reservation" class="btn" data-dialog-link>Find a table ↗</a></div>';detail.showModal();}
function renderCart(){const entries=Object.entries(cart).filter(([id,n])=>byId(id)&&n>0);let total=0;q("#order-result").hidden=true;q("#cart-lines").innerHTML=entries.length?entries.map(([id,n])=>{const d=byId(id);total+=d.price*n;return '<div class="cart-row"><div><strong>'+esc(d.name)+'</strong><p>'+money(d.price*n)+'</p></div><div class="qty"><button type="button" data-change="'+id+'" data-delta="-1" aria-label="Remove one '+esc(d.name)+'">−</button><span>'+n+'</span><button type="button" data-change="'+id+'" data-delta="1" aria-label="Add one '+esc(d.name)+'">+</button></div></div>';}).join(""):'<p class="cart-empty">Your bag is empty. Explore the menu to add a dish.</p>';q("#cart-summary").hidden=!entries.length;q("#cart-total").textContent=money(total);}
function openCart(){if(detail.open)detail.close();renderCart();if(!cartDialog.open)cartDialog.showModal();}
document.addEventListener("click",e=>{const link=e.target.closest("[data-dialog-link]");if(link){detail.close();return;}const b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-cart-open")){openCart();return;}if(b.hasAttribute("data-close-dialog")){b.closest("dialog").close();return;}if(b.dataset.add){add(b.dataset.add);if(detail.open){b.textContent="Added ✓";setTimeout(()=>{if(b.isConnected)b.textContent="Add to bag +";},1500);}return;}if(b.dataset.dish){openDish(b.dataset.dish);return;}if(b.dataset.highlight){showHighlight(b.dataset.highlight);return;}if(b.dataset.change){const id=b.dataset.change,delta=Number(b.dataset.delta);cart[id]=Math.max(0,Math.min(99,(cart[id]||0)+delta));if(!cart[id])delete cart[id];save();renderCart();}});
q("#order-preview").addEventListener("click",()=>{const entries=Object.entries(cart);if(!entries.length)return;const qty=entries.reduce((a,[,n])=>a+n,0),total=entries.reduce((a,[id,n])=>a+byId(id).price*n,0);const el=q("#order-result");el.innerHTML='<strong>Order preview ready</strong>'+qty+' '+(qty===1?'item':'items')+' · '+money(total)+' estimated subtotal.<br>No order was placed or payment collected.';el.hidden=false;el.scrollIntoView({block:"nearest",behavior:reduced.matches?"auto":"smooth"});});
qa("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));save();
const nav=q("#masthead"),navToggle=q("#nav-toggle");function navClose(){nav.classList.remove("open");navToggle.setAttribute("aria-expanded","false");}
navToggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");navToggle.setAttribute("aria-expanded",String(open));});qa("#nav a").forEach(a=>a.addEventListener("click",navClose));document.addEventListener("keydown",e=>{if(e.key==="Escape")navClose();});
const sceneEls=qa(".scene"),sceneButtons=qa(".scene-control"),video=q("#hero-film");
if(sceneEls.length&&video){
  const fallback=q("#hero-film-fallback"),button=q("#motion-button"),label=q("#scene-label");
  const mobile=matchMedia("(max-width:620px)").matches,format=mobile?"mobile":"desktop";
  const names=["Around the table","Over the open flame","Candlelit gathering"];
  let current=0,userPaused=false,inView=true,fallbackActive=false,pending=false,attempt=0,timer=0,guard=0,seekTo=null;
  const eligible=()=>!userPaused&&inView&&!document.hidden&&!reduced.matches;
  const isPlaying=()=>!video.paused&&!video.ended&&video.readyState>=3;
  video.defaultMuted=true;video.muted=true;video.playsInline=true;video.loop=true;
  video.poster="media/hero-"+format+"-poster-0.webp";
  video.src="media/hero-dining"+(mobile?"-mobile":"")+".mp4";
  function updateButton(){const motion=!userPaused&&!reduced.matches;button.textContent=motion?"Ⅱ":"▶";button.setAttribute("aria-label",motion?"Pause motion":"Play motion");}
  function renderScene(n,seek=false){
    n=(n+sceneEls.length)%sceneEls.length;
    const changed=n!==current;current=n;
    sceneEls.forEach((el,i)=>el.classList.toggle("active",i===n));
    sceneButtons.forEach((b,i)=>{b.classList.toggle("active",i===n);b.setAttribute("aria-pressed",String(i===n));});
    label.textContent=names[n];
    if(fallbackActive&&(changed||seek))fallback.src="media/hero-"+format+"-scene-"+current+".webp";
    if(seek){seekTo=n*5+.01;if(video.readyState>=1){try{video.currentTime=seekTo;seekTo=null;}catch{}}}
  }
  function hideFallback(){clearInterval(timer);timer=0;fallbackActive=false;fallback.classList.remove("is-moving");fallback.hidden=true;fallback.removeAttribute("src");}
  function showFilm(){if(!eligible()){stopMotion();return;}clearTimeout(guard);pending=false;hideFallback();video.classList.add("is-moving");}
  function fallbackTick(){clearInterval(timer);timer=setInterval(()=>{if(eligible())renderScene(current+1,true);},5000);}
  function showFallback(){
    if(!eligible())return;
    clearTimeout(guard);pending=false;video.classList.remove("is-moving");
    if(fallbackActive)return;
    fallbackActive=true;fallback.src="media/hero-"+format+"-scene-"+current+".webp";
    fallback.hidden=false;fallback.classList.add("is-moving");fallbackTick();
  }
  function stopMotion(){attempt++;pending=false;clearTimeout(guard);hideFallback();video.classList.remove("is-moving");video.pause();}
  function startMotion(force=false){
    if(!eligible()){stopMotion();return;}
    if(isPlaying()){showFilm();return;}
    if(pending||(!force&&fallbackActive))return;
    const token=++attempt;pending=true;video.muted=true;
    clearTimeout(guard);guard=setTimeout(()=>{if(token===attempt&&!isPlaying())showFallback();},1500);
    try{
      const promise=video.play();
      if(promise&&promise.catch)promise.catch(()=>{if(token===attempt)showFallback();});
    }catch{if(token===attempt)showFallback();}
  }
  video.addEventListener("loadedmetadata",()=>{if(seekTo!==null){try{video.currentTime=seekTo;seekTo=null;}catch{}}});
  video.addEventListener("playing",showFilm);
  video.addEventListener("timeupdate",()=>{if(isPlaying()&&!fallbackActive&&eligible()&&!video.seeking){const n=Math.min(2,Math.floor(video.currentTime/5));if(n!==current)renderScene(n);}});
  video.addEventListener("waiting",()=>{if(eligible()){clearTimeout(guard);guard=setTimeout(()=>{if(!isPlaying())showFallback();},1500);}});
  video.addEventListener("pause",()=>{if(eligible()&&!pending)showFallback();});
  video.addEventListener("error",showFallback);
  fallback.addEventListener("error",()=>{fallback.classList.remove("is-moving");});
  fallback.addEventListener("load",()=>{if(fallbackActive)fallback.classList.add("is-moving");});
  sceneButtons.forEach((b,i)=>b.addEventListener("click",()=>{renderScene(i,true);if(fallbackActive)fallbackTick();if(eligible())startMotion(true);}));
  button.addEventListener("click",()=>{if(reduced.matches)return;userPaused=!userPaused;updateButton();if(userPaused)stopMotion();else startMotion(true);});
  document.addEventListener("visibilitychange",()=>{if(eligible())startMotion(true);else stopMotion();});
  window.addEventListener("pageshow",()=>{if(eligible())startMotion(true);});
  document.addEventListener("pointerdown",e=>{if(fallbackActive&&eligible()&&!e.target.closest(".scene-controls"))startMotion(true);},{passive:true});
  if("IntersectionObserver"in window){new IntersectionObserver(entries=>{inView=entries[0].isIntersecting&&entries[0].intersectionRatio>=.08;if(eligible())startMotion(true);else stopMotion();},{threshold:[0,.08]}).observe(video.closest(".hero"));}
  if(reduced.addEventListener)reduced.addEventListener("change",()=>{updateButton();if(eligible())startMotion(true);else stopMotion();});
  renderScene(0);updateButton();startMotion();
}
if("IntersectionObserver" in window&&!reduced.matches){document.documentElement.classList.add("js");const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}}),{threshold:.08});qa(".reveal").forEach(el=>observer.observe(el));}
const catering=q("#catering-form");if(catering){function estimate(){const result=q("#catering-result");if(!catering.checkValidity()){result.hidden=true;return;}const n=Number(q("#event-guests").value),rate=Number(q("#package").value);result.innerHTML='<strong>'+money(n*rate)+' estimated food subtotal</strong>'+n+' guests × '+money(rate)+' per person. Tax, service, staffing and delivery not included. This is not a real quote.';result.hidden=false;}catering.addEventListener("submit",e=>{e.preventDefault();estimate();});catering.addEventListener("change",()=>{if(!q("#catering-result").hidden)estimate();});}
const booking=q("#booking");if(booking){const date=q("#date"),guests=q("#guests"),slots=q("#slots"),submit=q("#booking-submit"),result=q("#booking-result");let selected=null;const localDate=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");const today=new Date(),tomorrow=new Date(today),max=new Date(today);tomorrow.setDate(tomorrow.getDate()+1);max.setDate(max.getDate()+90);date.min=localDate(today);date.max=localDate(max);date.value=localDate(tomorrow);const labelTime=t=>(Math.floor(t/60)%12||12)+":"+String(t%60).padStart(2,"0")+" PM";
function availability(){selected=null;result.hidden=true;slots.replaceChildren();submit.disabled=true;if(!date.value||!date.checkValidity()){q("#availability-note").textContent="Choose a valid date within the next 90 days.";return;}const d=new Date(date.value+"T12:00:00"),party=Number(guests.value),base=party>=5?[1020,1050,1170,1200,1230]:[1020,1050,1080,1110,1140,1170,1200,1230,1260];let times=base.filter((_,i)=>(d.getDate()+party+i)%7!==0);if(date.value===localDate(today)){const cut=today.getHours()*60+today.getMinutes()+30;times=times.filter(t=>t>=cut);}q("#availability-note").textContent=times.length?"Demo availability only. No real reservation is placed.":"No sample times remain. Please choose another date.";times.forEach(t=>{const b=document.createElement("button");b.type="button";b.className="slot";b.textContent=labelTime(t);b.setAttribute("aria-pressed","false");b.addEventListener("click",()=>{selected=t;qa(".slot",slots).forEach(el=>el.setAttribute("aria-pressed",String(el===b)));submit.disabled=false;result.hidden=true;});slots.append(b);});}
date.addEventListener("change",availability);guests.addEventListener("change",availability);booking.addEventListener("submit",e=>{e.preventDefault();if(selected===null||!date.checkValidity())return;const d=new Date(date.value+"T12:00:00");result.innerHTML='<strong>Your reservation preview</strong>'+new Intl.DateTimeFormat(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"}).format(d)+' · '+labelTime(selected)+' · '+Number(guests.value)+' '+(Number(guests.value)===1?'guest':'guests')+'<br>No actual reservation has been placed.';result.hidden=false;});availability();}
const guide=q("#concierge"),trigger=q("#concierge-trigger");function guideOpen(open){guide.hidden=!open;trigger.setAttribute("aria-expanded",String(open));}trigger.addEventListener("click",()=>guideOpen(guide.hidden));q("#concierge-close").addEventListener("click",()=>guideOpen(false));
const guides={menu:'Explore Mediterranean-inspired dishes, from hummus to fire-grilled branzino. <a class="link" href="menu.html">Open the menu ↗</a>',booking:'Choose a date, party size and sample time. <a class="link" href="./#reservation">Try the reservation preview ↗</a>',catering:'Estimate food costs based on group size and package. <a class="link" href="./#catering">Try the catering estimator ↗</a>',order:'Add dishes to your bag and preview the subtotal. <a class="link" href="menu.html">Build a sample order ↗</a>'};qa("[data-guide]").forEach(b=>b.addEventListener("click",()=>{q("#concierge-message").innerHTML=guides[b.dataset.guide];}));q("#concierge-message").addEventListener("click",e=>{if(e.target.closest("a"))guideOpen(false);});q("#year").textContent=new Date().getFullYear();
})();
