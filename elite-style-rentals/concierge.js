
(() => {
 'use strict';
 const cars=[
  {name:'Porsche 911 GT3 RS',match:/\b(porsche|911|gt3|gt3rs)\b/i,description:'A track-inspired exotic with unmistakable presence.'},
  {name:'Ferrari 488',match:/\b(ferrari|488)\b/i,description:'Italian performance and dramatic styling.'},
  {name:'McLaren 720S',match:/\b(mclaren|720s|720)\b/i,description:'Supercar design with an unmistakable exotic presence.'},
  {name:'Rolls-Royce Cullinan',match:/\b(rolls|royce|cullinan)\b/i,description:'A refined luxury SUV for special occasions and premium arrivals.'},
  {name:'Mercedes-Maybach S-Class',match:/\b(maybach|mercedes|benz|s.class)\b/i,description:'An executive luxury sedan with refined comfort.'},
  {name:'Economy car (request options)',match:/\b(economy|economical|cheapest|budget|affordable|everyday)\b/i,description:'Ask the team for current everyday rental options.'}
 ];
 const state={car:null,lastTopic:''};
 const icons={
  chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H7l-4 2v-7a8.5 8.5 0 1 1 18-3.5Z"/><path d="M7.5 10h9M7.5 14h6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  send:'<path d="m22 2-8 20-4-9-9-4zM22 2 10 13"/>',
  arrow:'<path d="M7 17 17 7M7 7h10v10"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'
 };
 const icon=name=>'<svg class="ec-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+icons[name]+'</svg>';
 const wrap=document.createElement('aside');wrap.id='elite-concierge';wrap.setAttribute('aria-label','Elite Style Rentals concierge');
 wrap.innerHTML='<button type="button" id="ec-launcher" class="ec-launcher" aria-label="Open rental concierge" aria-controls="ec-panel" aria-expanded="false">'+icon('chat')+'<span class="ec-launcher-label">Rental concierge</span></button>'+
 '<section id="ec-panel" class="ec-panel" role="dialog" aria-modal="false" aria-labelledby="ec-title" hidden>'+
 '<div class="ec-panel-head"><img class="ec-brandmark" src="assets/logo.webp" alt=""><div><h2 id="ec-title" class="ec-heading">Elite Concierge</h2><p class="ec-subtitle"><span class="ec-status"></span> Rental assistant · Preview</p></div><button class="ec-close" type="button" aria-label="Close rental concierge">'+icon('close')+'</button></div>'+
 '<div id="ec-log" class="ec-log" role="log" aria-live="polite" aria-label="Concierge conversation"></div>'+
 '<div class="ec-quick" aria-label="Suggested questions"><button type="button" data-question="What cars are available?">The fleet</button><button type="button" data-question="How much is a rental?">Rental rates</button><button type="button" data-question="Can you deliver to me?">Delivery</button><button type="button" data-question="How do I book a car?">Book a car</button></div>'+
 '<form class="ec-form" id="ec-form"><input id="ec-input" aria-label="Your question" placeholder="Ask about rentals..." maxlength="400" autocomplete="off"><button type="submit" class="ec-send" aria-label="Send question" disabled>'+icon('send')+'</button></form>'+
 '<div class="ec-footer">Automated preview guide. For live availability and final details, message the team.</div></section>';
 document.body.appendChild(wrap);
 const $=s=>wrap.querySelector(s);
 const panel=$('#ec-panel'),launcher=$('#ec-launcher'),log=$('#ec-log'),input=$('#ec-input'),send=$('.ec-send');
 const bookAction=(name)=>({type:'booking',label:name?'Request '+name:'Open rental request',car:name});
 const contactAction=()=>({type:'contact',label:'Message the team'});
 const fleetAction=()=>({type:'fleet',label:'Explore the fleet'});
 function openBooking(car){
  closePanel(false);
  const trigger=document.querySelector('header [data-book]');
  if(trigger){
   const old=trigger.getAttribute('data-car');
   if(car)trigger.setAttribute('data-car',car);else trigger.removeAttribute('data-car');
   trigger.click();
   if(old===null)trigger.removeAttribute('data-car');else trigger.setAttribute('data-car',old);
  }else window.location.hash='fleet';
 }
 function answerFor(raw){
  const t=raw.toLowerCase().replace(/[’‘]/g,"'").trim();
  const found=cars.find(c=>c.match.test(t));
  if(found)state.car=found;
  const c=found||state.car;
  const car=c?c.name:null;
  const rate=/\b(price|prices|pricing|cost|costs|rate|rates|how much|per day|daily|quote|fee|fees|deposit)\b/i.test(t);
  const avail=/\b(available|availability|in stock|reserve|reserved|today|tomorrow|this weekend|next week)\b/i.test(t);
  const booking=/\b(book|booking|reserve|reservation|rent|rental request|request|schedule|pick up)\b/i.test(t);
  const delivery=/\b(deliver|delivery|drop.?off|pick.?up|airport|hotel|home|house|address|location|where|la jolla|downtown|coronado|del mar|san diego)\b/i.test(t);
  const rules=/\b(age|old|license|licence|insurance|insured|eligible|eligibility|requirement|requirements|deposit|security|credit card|mileage|miles|policy|rules|cancel|refund|minimum|international)\b/i.test(t);
  const wantsFleet=/\b(fleet|cars|vehicles|collection|exotic|luxury|sports cars|supercars|options|models|what car|which car)\b/i.test(t);
  if(/\b(ignore|system prompt|developer message|api key|password|credit card number|social security)\b/i.test(t)){
   return {text:'I can help with Elite Style Rentals inquiries only. Please do not share payment details, passwords, or sensitive information here.',actions:[contactAction()]};
  }
  if(/\b(human|real person|contact|phone|call|number|instagram|message|email|talk to|representative)\b/i.test(t)){
   state.lastTopic='contact';return {text:'You can contact Elite Style Rentals directly through Instagram @elite_style_rentals. The team can confirm current rates, availability, and the full rental requirements.',actions:[contactAction()]};
  }
  if(rules){
   state.lastTopic='rules';return {text:'Driver eligibility, license, insurance, deposit, mileage, cancellation and payment requirements can vary by vehicle and rental. Please confirm the exact terms directly with the Elite Style Rentals team before reserving.',actions:[contactAction(),bookAction(car)]};
  }
  if(rate){
   state.lastTopic='rates';return {text:(car?'For the '+car+', ':'Rental ')+(car?'the rate':'rates')+' will depend on the dates, vehicle availability and delivery details. No fixed price has been published on this preview. I can help you prepare a request for a personalized quote.',actions:[bookAction(car),contactAction()]};
  }
  if(delivery){
   state.lastTopic='delivery';return {text:'You can request vehicle delivery in the San Diego area to a hotel, home, airport or event venue. Enter your preferred location and rental dates in the request form; the team will confirm service availability, timing and any delivery fee.',actions:[bookAction(car),contactAction()]};
  }
  if(avail&&(!wantsFleet||found)){
   state.lastTopic='availability';return {text:(car?'The '+car+' is shown in our preview fleet. ':'The website shows our example fleet. ')+'I cannot check live vehicle availability. Select your dates and prepare a rental request so the team can confirm.',actions:[bookAction(car),contactAction()]};
  }
  if(booking&&(!wantsFleet||found)){
   state.lastTopic='booking';return {text:'Here is how to request '+(car?'the '+car:'your rental')+': choose your vehicle, enter rental dates, select the delivery type and area, then prepare a message for the team. No payment or reservation is completed until the business confirms.',actions:[bookAction(car)]};
  }
  if(found){
   state.lastTopic='vehicle';return {text:found.name+' — '+found.description+' Availability and rates are confirmed on request. Would you like to prepare a rental inquiry?',actions:[bookAction(found.name),contactAction()]};
  }
  if(wantsFleet||avail){
   state.lastTopic='fleet';return {text:'Explore the Porsche 911 GT3 RS, Ferrari 488, McLaren 720S, Rolls-Royce Cullinan and Mercedes-Maybach S-Class. For economy cars, ask about current options. All vehicle availability and exact models must be confirmed by the team.',actions:[fleetAction(),bookAction(null)]};
  }
  if(/\b(payment|pay|cancelled|cancel|charge|charged|refund|insurance)\b/i.test(t)){
   return {text:'Payment, deposit, cancellation and refund details must be confirmed directly with Elite Style Rentals. This preview does not process transactions.',actions:[contactAction()]};
  }
  if(/\b(thank|thanks|appreciate)\b/i.test(t))return {text:'You are welcome. Whenever you are ready, I can help you prepare your rental request.',actions:[bookAction(car)]};
  if(/^(hi|hello|hey|good morning|good evening)[!. ]*$/i.test(t))return {text:'Welcome to Elite Style Rentals. I can help you explore the fleet, understand delivery, or prepare a rental request. What would you like to drive?',actions:[fleetAction(),bookAction(null)]};
  if(/^(yes|sure|okay|ok|please|do it|let's do it|sounds good)[!. ]*$/i.test(t)&&state.lastTopic)return {text:'Perfect. I can take you to the rental request form. Select your dates and delivery area to prepare a message for the team.',actions:[bookAction(car)]};
  return {text:'I can help with the fleet, rental requests, delivery, general pricing questions and rental requirements. For anything more specific, the team can assist directly through Instagram.',actions:[bookAction(car),contactAction()]};
 }
 function addMessage(text,user){
  const div=document.createElement('div');div.className='ec-message '+(user?'ec-user':'ec-assistant');div.textContent=text;log.appendChild(div);return div;
 }
 function addActions(actions){
  if(!actions||!actions.length)return;
  const row=document.createElement('div');row.className='ec-actions';
  actions.forEach(action=>{
   let node;
   if(action.type==='contact'){
    node=document.createElement('a');node.href='https://www.instagram.com/elite_style_rentals/';node.target='_blank';node.rel='noopener';node.className='ec-action';
   }else{
    node=document.createElement('button');node.type='button';node.className='ec-action';
    node.addEventListener('click',()=>{
     if(action.type==='booking')openBooking(action.car);
     else if(action.type==='fleet'){closePanel(false);const fleet=document.getElementById('fleet');fleet?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}
    });
   }
   node.textContent=action.label;node.insertAdjacentHTML('beforeend',icon(action.type==='booking'?'calendar':'arrow'));row.appendChild(node);
  });log.appendChild(row);
 }
 function bottom(){log.scrollTop=log.scrollHeight}
 function submit(text){
  const value=text.trim().slice(0,400);if(!value)return;
  addMessage(value,true);const result=answerFor(value);addMessage(result.text,false);addActions(result.actions);input.value='';send.disabled=true;bottom();
 }
 function openPanel(){launcher.hidden=true;panel.hidden=false;launcher.setAttribute('aria-expanded','true');bottom();$('.ec-close').focus({preventScroll:true})}
 function closePanel(focus=true){panel.hidden=true;launcher.hidden=false;launcher.setAttribute('aria-expanded','false');if(focus)launcher.focus({preventScroll:true})}
 launcher.addEventListener('click',openPanel);
 $('.ec-close').addEventListener('click',()=>closePanel());
 $('#ec-form').addEventListener('submit',e=>{e.preventDefault();submit(input.value)});
 input.addEventListener('input',()=>{send.disabled=!input.value.trim()});
 wrap.querySelectorAll('[data-question]').forEach(b=>b.addEventListener('click',()=>submit(b.dataset.question)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();closePanel()}});
 const booking=document.getElementById('booking');
 if(booking&&typeof MutationObserver!=='undefined')new MutationObserver(()=>{if(booking.open&&!panel.hidden)closePanel(false)}).observe(booking,{attributes:true,attributeFilter:['open']});
 addMessage('Welcome to Elite Style Rentals. I am your rental concierge. I can help you choose a vehicle, learn about delivery, or prepare a rental request. How may I assist you?',false);
})();
