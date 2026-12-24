/* Eastline Motors — browser-based conversational dealership preview.
   Grounded in the site's sample inventory. No API, external requests,
   persistent conversation storage, lead transmission, or real availability. */
(() => {
  'use strict';
  if(typeof vehicles==='undefined'||!Array.isArray(vehicles)||document.querySelector('.el-assistant'))return;
  const catalog=vehicles.slice();
  const money=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
  const root=el('aside','el-assistant');
  root.setAttribute('aria-label','Eastline vehicle assistant');
  root.innerHTML='<button type="button" class="el-assistant-launch" aria-expanded="false" aria-controls="el-assistant-panel"><span class="el-assistant-bubble" aria-hidden="true">•••</span><span>Ask Eastline</span></button><section class="el-assistant-panel" id="el-assistant-panel" aria-label="Eastline vehicle assistant" hidden><div class="el-assistant-header"><span class="el-assistant-mark" aria-hidden="true">E</span><div class="el-assistant-header-copy"><h2>Eastline Assistant</h2><p>Vehicle shopping demo</p></div><button type="button" class="el-assistant-close" aria-label="Close assistant">×</button></div><div class="el-assistant-log" role="log" aria-live="polite" aria-relevant="additions"></div><div class="el-assistant-quick" aria-label="Suggested questions"></div><form class="el-assistant-composer"><input type="text" aria-label="Ask about a vehicle" placeholder="Ask about a car…" autocomplete="off" maxlength="400" required><button type="submit" class="el-assistant-send" aria-label="Send message">→</button></form><p class="el-assistant-disclaimer">Interactive demo · Sample listings only. No messages are sent or stored; please do not enter personal information.</p></section>';
  document.body.append(root);
  const launch=root.querySelector('.el-assistant-launch'),panel=root.querySelector('.el-assistant-panel'),log=root.querySelector('.el-assistant-log'),input=root.querySelector('input'),quick=root.querySelector('.el-assistant-quick');
  let history={last:[],budget:null,type:null};
  const goTo=id=>document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  function setOpen(open,{focus=true}={}){panel.hidden=!open;launch.setAttribute('aria-expanded',String(open));launch.querySelector('span:last-child').textContent=open?'Close assistant':'Ask Eastline';if(open){log.scrollTop=log.scrollHeight;if(focus&&matchMedia('(pointer:fine)').matches)input.focus()}else if(focus)launch.focus({preventScroll:true})}
  launch.addEventListener('click',()=>setOpen(panel.hidden));
  root.querySelector('.el-assistant-close').addEventListener('click',()=>setOpen(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){setOpen(false);e.stopPropagation()}});
  if(window.visualViewport){const adjust=()=>{const vv=window.visualViewport;root.style.setProperty('--el-vh',vv.height+'px');root.style.setProperty('--el-keyboard',Math.max(0,window.innerHeight-vv.height-vv.offsetTop)+'px')};window.visualViewport.addEventListener('resize',adjust);window.visualViewport.addEventListener('scroll',adjust);adjust()}
  function action(label,fn){return{label,fn}}
  function navigate(fn){setOpen(false,{focus:false});fn()}
  const showInventory=()=>navigate(()=>goTo('inventory'));
  const book=v=>navigate(()=>requestForm('Test drive',v?.name||''));
  const trade=()=>navigate(()=>requestForm('Trade-in'));
  const appointment=()=>navigate(()=>requestForm('Appointment'));
  const walk=v=>navigate(()=>openWalkaround(v));
  const finance=v=>navigate(()=>v?financeFor(v):goTo('finance'));
  function compare(a,b){navigate(()=>{if(a&&b){compareA.value=String(a.id);compareB.value=String(b.id);renderCompare()}else if(a){openComparison(a);return}goTo('compare')})}
  function addMessage(text,{user=false,cars=[],actions=[]}={}){
    const item=el('div','el-assistant-message'+(user?' el-user':''));
    item.append(el('p','el-assistant-text',text));
    for(const v of cars.slice(0,3)){
      const card=el('div','el-assistant-card');const thumb=el('div','el-assistant-thumb');thumb.style.backgroundPosition=v.pos;thumb.setAttribute('aria-hidden','true');
      const info=el('div');info.append(el('h3','',v.name),el('p','',v.miles.toLocaleString()+' mi · '+v.drive+' · '+(v.transmission||'Automatic')),el('strong','',money(v.price)+' sample'));
      const b=el('button','el-assistant-action','View walkaround →');b.type='button';b.addEventListener('click',()=>walk(v));info.append(b);card.append(thumb,info);item.append(card)
    }
    if(actions.length){const row=el('div','el-assistant-actions');for(const a of actions){const b=el('button','el-assistant-action',a.label);b.type='button';b.addEventListener('click',a.fn);row.append(b)}item.append(row)}
    log.append(item);log.scrollTop=log.scrollHeight;
  }
  function ask(text){text=String(text).trim().slice(0,400);if(!text)return;addMessage(text,{user:true});const answer=respond(text);addMessage(answer.text,{cars:answer.cars||[],actions:answer.actions||[]})}
  function setQuestions(values){quick.replaceChildren();for(const t of values){const b=el('button','',t);b.type='button';b.addEventListener('click',()=>ask(t));quick.append(b)}}
  setQuestions(['Cars under $25k','Compare SUVs','Estimate payments','Book a test drive','Trade-in']);
  root.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const text=input.value.trim();if(text){input.value='';ask(text)}});
  const patterns={
    1:/\b(sport sedan|sedan|four[ -]door car)\b/i,
    2:/\b(premium suv|luxury suv|large suv|2023 suv)\b/i,
    3:/\b(crew cab|pick[ -]?up|truck)\b/i,
    4:/\b(performance coupe|coupe|sports car|manual)\b/i,
    5:/\b(compact crossover|compact suv|cross[ -]?over|small suv)\b/i,
    6:/\b(passenger van|van|minivan)\b/i
  };
  function named(q){
    const result=catalog.filter(v=>patterns[v.id]?.test(q)||q.includes(v.name.toLowerCase()));
    if(!result.length){const year=q.match(/\b(2020|2021|2022|2023)\b/);if(year&&!/\bunder|budget|less than\b/.test(q)){const same=catalog.filter(v=>v.name.startsWith(year[1]));if(same.length===1)return same}}
    return result
  }
  function typeOf(q){if(/\b(suvs?|sport utility|crossovers?)\b/.test(q))return'SUV';if(/\b(sedans?)\b/.test(q))return'Sedan';if(/\b(pickups?|trucks?|crew cab)\b/.test(q))return'Truck';if(/\b(coupes?|sports cars?)\b/.test(q))return'Coupe';if(/\b(vans?|minivans?)\b/.test(q))return'Van';return null}
  function amount(raw,suffix){const n=Number(String(raw).replace(/,/g,''));return suffix?n*1000:n}
  const number='(\\d{1,3}(?:,\\d{3})+|\\d+(?:\\.\\d+)?)';
  function priceLimits(q){
    const range=q.match(new RegExp('between\\s+\\$?\\s*'+number+'\\s*(k|thousand)?\\s*(?:and|to|-)\\s*\\$?\\s*'+number+'\\s*(k|thousand)?','i'));
    if(range){const a=amount(range[1],range[2]),b=amount(range[3],range[4]);if(a>=1000&&b>=1000)return{min:Math.min(a,b),max:Math.max(a,b)}}
    if(/\b(mileage|miles|mi)\b/.test(q)&&!q.includes('$')&&!/\bbudget|price\b/.test(q))return{min:0,max:null};
    const m=q.match(new RegExp('(?:under|below|less than|at most|up to|max(?:imum)?|budget(?: is| of)?|around|about|no more than|spend|for)\\s*[:=]?\\s*\\$?\\s*'+number+'\\s*(k|thousand)?','i'))||q.match(new RegExp('\\$\\s*'+number+'\\s*(k|thousand)?','i'));
    if(m){let n=amount(m[1],m[2]);if(n>=1000)return{min:0,max:n}}
    const over=q.match(new RegExp('(?:over|above|at least|more than)\\s*\\$?\\s*'+number+'\\s*(k|thousand)?','i'));if(over){const n=amount(over[1],over[2]);if(n>=1000)return{min:n,max:null}}
    return{min:0,max:null}
  }
  function mileageLimit(q){const m=q.match(new RegExp('(?:under|below|less than|up to|max(?:imum)?)\\s*'+number+'\\s*(k|thousand)?\\s*(?:miles|mi)\\b','i'));return m?amount(m[1],m[2]):null}
  const result=(text,cars=[],actions=[])=>({text,cars,actions});
  function context(v){history.last=v.map(x=>x.id)}
  function lastVehicle(){return history.last.length===1?catalog.find(v=>v.id===history.last[0]):null}
  function payment(v){
    const value=id=>Number(document.getElementById(id)?.value||0),down=Math.max(0,value('downPayment')),apr=value('apr'),months=value('term')||60,p=Math.max(0,v.price-down),r=apr/1200;
    const monthly=r?p*r/(1-Math.pow(1+r,-months)):p/months;
    context([v]);return result(v.name+' has a sample price of '+money(v.price)+'. Using the calculator’s current assumptions ('+money(down)+' down, '+apr+'% APR, '+months+' months), the estimated payment is '+money(monthly)+'/mo. Excludes taxes, title and fees; this is not a credit offer.',[],[action('Open payment estimator →',()=>finance(v)),action('View walkaround →',()=>walk(v))])
  }
  function comparison(a,b){context([a,b]);const cheaper=a.price===b.price?'Both have the same sample price.':(a.price<b.price?a:b).name+' is '+money(Math.abs(a.price-b.price))+' less expensive.';const mileage=a.miles===b.miles?'They have the same mileage.':(a.miles<b.miles?a:b).name+' has '+Math.abs(a.miles-b.miles).toLocaleString()+' fewer miles.';return result('Here are two sample vehicles side by side. '+cheaper+' '+mileage,[a,b],[action('Open comparison →',()=>compare(a,b))])}
  function respond(raw){
    const q=raw.toLowerCase().trim().replace(/[–—]/g,'-'),specific=named(q),type=typeOf(q);
    const previous=lastVehicle();const chosen=specific.length===1?specific[0]:specific.length===0?previous:null;
    if(/\b(phone|telephone|address|location|hours|open today|dealer contact|contact number|real dealership)\b/.test(q))return result('Eastline Motors is an independent website concept, not a real dealership. There are no verified opening hours, phone number or physical address. You can try the appointment experience without sending any information.',[],[action('Preview appointment →',appointment)]);
    if(/\b(carfax|vin|accident|history report|clean title|warranty|inspection|certified|damage|availability|in stock|available now)\b/.test(q))return result('The cars on this website are illustrative sample listings. A live dealership would need to provide current availability, VINs, vehicle history, condition and warranty information. I can show the sample specs or walkaround.',chosen?[chosen]:[],[action('Browse inventory →',showInventory)]);
    if(/\b(trade[ -]?in|sell my car|sell my vehicle|value my car|appraisal)\b/.test(q))return result('You can preview the trade-in process by entering a sample year, make, model and mileage. The demo does not calculate a real appraisal or send information to a dealer.',[],[action('Start trade-in preview →',trade)]);
    if(/\b(test[ -]?drive|book a drive|schedule a drive|appointment|book a visit|schedule a visit|reserve|reservation)\b/.test(q)){
      if(chosen){context([chosen]);return result('Want to take a closer look at the '+chosen.name+'? You can preview a test-drive request with this vehicle already selected. No appointment will be submitted.',[],[action('Request test drive →',()=>book(chosen)),action('View walkaround →',()=>walk(chosen))])}
      return result('Choose a sample vehicle or open the test-drive form and select your preference. This is a demo request, not an actual booking.',[],[action('Request test drive →',()=>book(null)),action('Browse inventory →',showInventory)])
    }
    if(/\b(compare|comparison|versus|vs\.?|difference between|side by side)\b/.test(q)){
      let pair=specific.slice(0,2);if(pair.length<2&&type){const available=catalog.filter(v=>v.type===type&&!pair.some(p=>p.id===v.id));pair.push(...available.slice(0,2-pair.length))}
      if(pair.length<2&&history.last.length>=2)pair=history.last.map(id=>catalog.find(v=>v.id===id)).filter(Boolean).slice(0,2);
      if(pair.length===2)return comparison(pair[0],pair[1]);
      if(pair.length===1)return result('Let’s compare the '+pair[0].name+' with another sample vehicle. The comparison tool lets you choose both vehicles and see price, mileage, drivetrain and payment estimates.',[],[action('Choose comparison →',()=>compare(pair[0]))]);
      return result('Choose any two of our six sample vehicles to see their prices, mileage, drivetrain and illustrative monthly payments side by side.',[],[action('Open comparison tool →',()=>compare())])
    }
    if(/\b(financ(?:e|ing)|payments?|monthly|apr|loan|credit|down payment|installments?)\b/.test(q)){
      if(chosen)return payment(chosen);
      return result('Use the payment estimator to adjust the sample vehicle price, down payment, APR and loan term. The monthly amount is illustrative and excludes taxes, title and fees; this is not an offer of credit.',[],[action('Open payment estimator →',()=>finance(null)),action('Browse vehicles →',showInventory)])
    }
    if(/\b(walk[ -]?around|photos?|inside|interior|exterior|dashboard|front|rear|gallery)\b/.test(q)){
      if(chosen){context([chosen]);return result('Explore the '+chosen.name+' in four photo views: front, rear, dashboard and interior. These are illustrative photographs, not actual inventory.',[chosen],[action('Open full walkaround →',()=>walk(chosen))])}
      return result('All six sample vehicles have interactive exterior and interior galleries. Select any car in the walkaround selector.',[],[action('Explore vehicle walkarounds →',()=>navigate(()=>goTo('showroom')))])
    }
    if(/\b(bmw|mercedes|toyota|honda|ford|audi|tesla|chevrolet|chevy|nissan|lexus|porsche|hyundai|kia|mazda|subaru|dodge|jeep|volkswagen)\b/.test(q)&&!specific.length)return result('This preview uses generic sample vehicle names, not actual make/model inventory. I can help you browse by body style, budget, mileage or drivetrain instead.',[],[action('Browse sample inventory →',showInventory)]);
    if(/\b(hello|hey|hi|good morning|good afternoon|good evening)\b/.test(q)&&q.split(/\s+/).length<=4)return result('Hi! Tell me what you’re looking for — for example, “SUV under $25,000,” “compare SUVs,” or “show the coupe interior.”');
    if(/\b(thank you|thanks|thank)\b/.test(q)&&q.split(/\s+/).length<=6)return result('You’re welcome! Let me know if you’d like to compare cars, explore photos, or preview a test drive.');
    const limits=priceLimits(q),maxMiles=mileageLimit(q),drive=q.match(/\b(awd|rwd|4wd|4x4)\b/)?.[1]?.toUpperCase().replace('4X4','4WD'),trans=q.match(/\b(manual|automatic)\b/)?.[1],year=q.match(/\b(2020|2021|2022|2023)\b/)?.[1];
    if(limits.max===null&&history.budget!==null&&/\b(what about|instead|same budget|within (?:my|the) budget)\b/.test(q))limits.max=history.budget;
    const lowest=/\b(cheapest|least expensive|lowest price|affordable|budget-friendly)\b/.test(q),lowMiles=/\b(lowest mileage|low mileage|fewest miles|least miles)\b/.test(q),highest=/\b(most expensive|highest price)\b/.test(q);
    const isSearch=limits.max!==null||limits.min>0||maxMiles!==null||specific.length||type||drive||trans||year||lowest||lowMiles||highest||/\b(find|looking for|recommend|inventory|vehicles|cars|options|show me|buy|price|mileage|specs|drivetrain|how much)\b/.test(q);
    if(isSearch){
      if(chosen&&!type&&limits.max===null&&!limits.min&&!maxMiles&&!drive&&!trans&&!lowest&&!lowMiles&&!highest&&/\b(price|mileage|specs|how much|drivetrain|transmission|tell me|details)\b/.test(q)){context([chosen]);return result(chosen.name+' is listed at '+money(chosen.price)+' with '+chosen.miles.toLocaleString()+' miles, '+chosen.drive+' and '+(chosen.transmission||'automatic')+' transmission. It is a sample listing.',[chosen],[action('Estimate payments →',()=>finance(chosen)),action('Request test drive →',()=>book(chosen))])}
      let list=catalog.slice();if(specific.length)list=list.filter(v=>specific.some(x=>x.id===v.id));else if(type)list=list.filter(v=>v.type===type);
      if(limits.max!==null)list=list.filter(v=>v.price<=limits.max);
      if(limits.min)list=list.filter(v=>v.price>=limits.min);
      if(maxMiles!==null)list=list.filter(v=>v.miles<=maxMiles);
      if(drive)list=list.filter(v=>v.drive===drive);
      if(trans)list=list.filter(v=>(v.transmission||'Automatic').toLowerCase()===trans);
      if(year)list=list.filter(v=>v.name.startsWith(year));
      if(lowMiles)list.sort((a,b)=>a.miles-b.miles);else if(highest)list.sort((a,b)=>b.price-a.price);else list.sort((a,b)=>a.price-b.price);
      if(lowest||lowMiles||highest)list=list.slice(0,1);
      if(!list.length)return result('No sample vehicles match those criteria. Try a different body style, a higher budget, or browse the complete inventory.',[],[action('View all vehicles →',showInventory)]);
      const shown=list.slice(0,3);context(shown);history.budget=limits.max;history.type=type;
      const words=shown.length===1?'Here is the matching sample vehicle.':'Here are '+shown.length+' matching sample vehicles'+(list.length>3?' to start with':'')+'.';
      const actions=[action('View all inventory →',showInventory)];if(shown.length===1){actions.unshift(action('Estimate payments →',()=>finance(shown[0])),action('Request test drive →',()=>book(shown[0])))}else actions.unshift(action('Compare first two →',()=>compare(shown[0],shown[1])));
      return result(words+(limits.max!==null?(limits.min?' Budget: '+money(limits.min)+'–'+money(limits.max)+'.':' Budget: up to '+money(limits.max)+'.'):'')+' Pricing and vehicle details are illustrative.',shown,actions)
    }
    return result('I can help with the six sample vehicles, prices, mileage, photo walkarounds, financing estimates, comparisons, test-drive previews and trade-ins. Tell me a budget or body style, or pick an option below.',[],[action('Browse inventory →',showInventory),action('Compare vehicles →',()=>compare())])
  }
  addMessage('Hi! I’m your Eastline vehicle guide. Tell me your budget, body style, or a vehicle you like, and I’ll help you explore our sample inventory.');
})();
