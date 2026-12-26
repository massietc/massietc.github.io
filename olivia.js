
/* Olivia — Aureon Scale's browser-based service assistant.
   No external requests, API keys, tracking, or persistent chat storage. */
(() => {
  "use strict";
  const topics = [
    {id:"software",name:"Custom software",pattern:/\b(software|app(s|lication[s]?)?|full[ -]?stack|backend|api|database|portal|platform|inventory|invoic(e|es|ing)|crm|management system)\b/i,description:"We design custom web applications, business tools and customer portals around your workflows, including databases, APIs, accounts and integrations. We can discuss booking, inventory and invoicing software too.",question:"What would you like the software to do?"},
    {id:"websites",name:"Website development",pattern:/\b(web ?sites?|web design|redesign|web development|landing pages?|online stores?|ecommerce|e-commerce|shopify|web page|wordpress|seo|qr ordering)\b/i,description:"We build responsive business websites, landing pages, online stores and booking or ordering experiences. We focus on usability, mobile design and foundational search optimization.",question:"What type of website do you need?"},
    {id:"automation",name:"AI & automation",pattern:/\b(ai|automat(e|ion|ed|ing)|chat ?bots?|receptionists?|agents?|workflow[s]?|n8n|zapier|make\.com|reminders|follow[ -]?up|scheduling|answer calls)\b/i,description:"We build AI assistants and receptionists, inquiry and appointment workflows, follow-ups, reminders, and integrations with calendars, CRMs, forms and other tools. The setup is scoped to your business.",question:"Which repetitive task or customer interaction would you like to automate?"},
    {id:"dashboards",name:"Dashboards & business systems",pattern:/\b(dash ?boards?|admin panel[s]?|analytics|reports?|reporting|customer management|bookings?|records|data visualization)\b/i,description:"We create dashboards and internal business systems to manage customers, bookings, invoices, inventory and reporting, with suitable permissions and integrations.",question:"What information or operations would you like to manage in one place?"},
    {id:"content",name:"Content creation",pattern:/\b(content|social media management|instagram|tiktok|reels?|short[ -]?form|video[s]?|editing|captions?|scripts?|posts?|creative[s]?)\b/i,description:"We help with short-form video strategy, scripting, editing, social media creatives, captions, hooks and content planning, aligned around your business goals.",question:"Which platforms or type of content are you looking to improve?"},
    {id:"marketing",name:"Digital marketing",pattern:/\b(marketing|ads?|advertis(e|ing|ement[s]?)|campaign[s]?|lead[s]?|growth|customers|traffic|sales|promot(e|ion))\b/i,description:"We help plan marketing campaigns, creative, audience strategy, landing pages and lead generation, with testing and performance review. Advertising spend is scoped separately.",question:"What is your main growth goal: more inquiries, bookings or sales?"}
  ];
  const CONTACT = {label:"Request a consultation",url:"/contact.html"};
  const SERVICES = {label:"Explore all services",url:"/services.html"};
  const EMAIL = {label:"Email us",url:"mailto:aureonscale@gmail.com"};
  const PHONE = {label:"Call +1 (619) 966-7654",url:"tel:+16199667654"};
  const serviceLink = t => ({label:t.name,url:"/services.html#"+t.id});
  const all = "We offer custom full-stack software, website development, AI automation, dashboards and business systems, short-form content creation, digital marketing and connected growth systems.";
  let last = null;
  function reply(value){
    const q = value.trim().toLowerCase().replace(/[’‘]/g,"'");
    const found = topics.filter(t => t.pattern.test(q));
    if (found.length) last = found[0];
    if (/\b(price|pricing|cost|charge[s]?|budget|quote|afford(able)?|expensive|pay(ment)?|how much|rate[s]?)\b/.test(q)) return {text:"Pricing"+(last?" for "+last.name.toLowerCase():"")+" depends on the scope, complexity, integrations, timeline and deliverables. Aureon Scale prepares a custom quote and agreed payment terms before work starts. Tell us what you want to build through the consultation form.",links:[CONTACT]};
    if (/\b(when|how long|timeline|deadline|delivery time|turnaround|duration|how fast)\b/.test(q)&&!/\b(open|hours|call|phone)\b/.test(q)) return {text:"Timelines vary by project scope and complexity. We first discuss your requirements, then agree on scope and a timeline before development starts. Share your target launch date with our team.",links:[CONTACT]};
    if (/\b(refund|cancel|cancellation|contract|agreement|terms|guarantee|warranty|policy|privacy)\b/.test(q)) return {text:"Project-specific terms, payment arrangements and scope are agreed in your proposal or service agreement. For the published policies and a question about your own agreement, use the links below.",links:[{label:"Service policy",url:"/service-policy.html"},{label:"Privacy policy",url:"/privacy-policy.html"},CONTACT]};
    if (/\b(contact|email|phone|call|hours|talk to|human|consultation|appointment|speak|whatsapp|location)\b/.test(q)&&!found.length) return {text:"You can reach Aureon Scale at aureonscale@gmail.com or +1 (619) 966-7654. Phone hours are 10 AM–8 PM Pacific Time (Los Angeles); outside those hours, use email or the consultation form.",links:[CONTACT,PHONE,EMAIL]};
    if (/\b(founder|owner|team|who are you|who is|about aureon|ceo)\b/.test(q)) return {text:"I'm Olivia, Aureon Scale's automated website service guide. Aureon Scale combines technology and digital growth, with Masih Safi as Owner / CEO and Sohail Qaderi as Co-Founder & Growth Strategist.",links:[{label:"Meet our team",url:"/team.html"}]};
    if (/\b(portfolio|projects|examples|previous work|your work|demo|nv works|ridgeform|roofing|real estate|ember)\b/.test(q)&&!(/\b(real estate|restaurant)\b/.test(q)&&found.length)) return {text:"Our selected work includes NV Works, Ridgeform Roofing (a roofing website concept with an interactive 3D roof studio and estimate preview) and Ember & Fig (a restaurant website concept). You can explore the projects on our homepage.",links:[{label:"See our work",url:"/#work"}]};
    if (/\b(existing|already have|improve my|fix my|upgrade my|rebuild|integrate with)\b/.test(q)) return {text:"Yes, we can discuss improvements, integrations or a rebuild of an existing website or system. We'll review your current setup and agree on access, feasibility and scope first.",links:[CONTACT,...found.slice(0,2).map(serviceLink)]};
    if (/\b(coding|how (does it|do you) work|process|how to start|get started|support|maintenance|ongoing)\b/.test(q)&&!found.length) return {text:"We start by understanding your business and defining the solution, then design, build, test and help launch it. You don't need coding experience. Ongoing support or improvements can be arranged by agreement.",links:[CONTACT,SERVICES]};
    if (/\b(all services|what (do|can) you do|what services|services do|offer|your services|our services|what is aureon)\b/.test(q)) return {text:all+" Which area is most relevant to your business?",links:[SERVICES]};
    if (/\b(restaurant|cafe|coffee shop|hospitality)\b/.test(q)) {const t=topics[1];last=t;return {text:"For restaurants, we can discuss a responsive website with a menu, booking forms, QR ordering, and custom software or automation to support operations. We can also help with marketing and short-form content. What would make the biggest difference for your restaurant?",links:[serviceLink(t),CONTACT]};}
    if (/\b(real estate|realtor|property|broker)\b/.test(q)) {last=topics[1];return {text:"For a real estate business, we can discuss a professional property website, inquiry forms, customer portals, CRM integrations and lead follow-up automation. Tell us which features your business needs.",links:[serviceLink(topics[1]),CONTACT]};}
    if(found.length>1) return {text:found.slice(0,3).map(t=>t.description).join("\n\n")+"\n\nWe can combine these services into one project. What would you like to prioritize?",links:[...found.slice(0,3).map(serviceLink),CONTACT]};
    if(found.length===1) return {text:found[0].description+" "+found[0].question,links:[serviceLink(found[0]),CONTACT]};
    if (/^(hi|hey|hello|good morning|good evening|how are you)[!.\s]*$/.test(q)) return {text:"Hi! I'm Olivia. "+all+" How can I help your business?",links:[SERVICES]};
    if (/^(thank(s| you)|great|awesome|perfect|okay|ok|nice)[!.\s]*$/.test(q)) return {text:"You're welcome! Let me know if you have another service question, or contact our team to discuss your project.",links:[CONTACT]};
    if (/\b(yes|sure|interested|need help|start|book|hire|work with)\b/.test(q)) return {text:"Great! The next step is to tell our team a little about your business and what you want"+(last?" from "+last.name.toLowerCase():"")+". Our consultation form is the best place to share your project requirements.",links:[CONTACT]};
    return {text:"I don't have a confirmed answer to that specific question. I can help with Aureon Scale's published services, pricing process, project examples and contact information. For a tailored answer, please ask our team directly.",links:[CONTACT,SERVICES]};
  }

  function init(){
    if (document.getElementById("olivia-assistant")) return;
    const host=document.createElement("div"); host.id="olivia-assistant";
    const shadow=host.attachShadow({mode:"open"});
    document.body.append(host);
    shadow.innerHTML=`
      <style>
        :host{all:initial;position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:2900;font-family:Arial,Helvetica,sans-serif;color:#1f1d1e;line-height:1.4}
        *,*::before,*::after{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer}button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #1f1d1e;outline-offset:3px;box-shadow:0 0 0 3px #fff}
        [hidden]{display:none!important}.launcher{margin-left:auto;display:flex;align-items:center;gap:10px;border:1px solid #ffffff33;border-radius:100px;background:#ad3333;color:white;box-shadow:0 12px 35px #1f1d1e40;padding:10px 17px 10px 10px;min-height:58px;font-weight:700;transition:transform .2s,background .2s}.launcher:hover{background:#922828;transform:translateY(-2px)}
        .logo{display:grid;place-items:center;border-radius:50%;background:#fff;color:#ad3333;width:38px;height:38px;font:700 25px Georgia,serif;flex:none}.logo.large{width:48px;height:48px;color:#fff;background:linear-gradient(145deg,#ad3333,#752525);border:1px solid #e6ad9d55}
        .panel{width:min(382px,calc(100vw - 32px));height:min(596px,calc(100dvh - 95px));max-height:calc(100vh - 100px);display:flex;flex-direction:column;overflow:hidden;background:#fff;border-radius:24px;border:1px solid #e8dedc;box-shadow:0 20px 70px #1f1d1e40;margin-bottom:12px;animation:enter .22s ease-out}
        @keyframes enter{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
        .top{display:flex;align-items:center;gap:12px;padding:19px;background:#1f1d1e;color:#fff}.top strong{display:block;font-size:21px;line-height:1.15}.top small{display:flex;align-items:center;gap:6px;color:#ddd4d1;font-size:12px;margin-top:4px}.dot{height:7px;width:7px;background:#83c49a;border-radius:50%}.close{margin-left:auto;width:36px;height:36px;flex:none;border:1px solid #ffffff25;background:transparent;color:#fff;border-radius:50%;font-size:23px;line-height:1}
        .messages{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:12px;padding:18px 16px;background:#faf8f7}.intro{margin:0;text-align:center;color:#6f6a6b;font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase}.bubble{max-width:90%;font-size:14px;line-height:1.5;padding:12px 14px;white-space:pre-wrap;overflow-wrap:anywhere}.bot{align-self:flex-start;border:1px solid #e8dedc;background:#fff;color:#1f1d1e;border-radius:4px 16px 16px 16px}.user{align-self:flex-end;border-radius:16px 4px 16px 16px;background:#ad3333;color:#fff}.links{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;white-space:normal}.links a{font-size:12px;border:1px solid #ead3d1;padding:6px 8px;border-radius:9px;color:#912828;text-decoration:none;font-weight:700}.links a:hover{background:#f8efee}.suggestions{display:flex;flex-wrap:wrap;gap:6px}.suggestions button{background:#fff;border:1px solid #d9c7c5;color:#832626;border-radius:99px;padding:7px 10px;font-size:12px;font-weight:700}.suggestions button:hover{background:#f8efee}
        .composer{display:flex;align-items:center;gap:8px;padding:12px 12px 5px;background:white;border-top:1px solid #e8dedc}.composer input{min-width:0;flex:1;border:1px solid #e8dedc;border-radius:13px;padding:12px;font-size:16px;color:#1f1d1e;background:#faf8f7}.send{width:44px;height:44px;display:grid;place-items:center;flex:none;border:0;border-radius:13px;background:#ad3333;color:#fff}.send:disabled{opacity:.45;cursor:default}.foot{background:#fff;padding:6px 13px 11px;font-size:12px;line-height:1.45;color:#565254;text-align:center}.foot a{color:#892727}
        @media(max-width:450px){:host{right:12px;bottom:max(12px,env(safe-area-inset-bottom))}.panel{width:calc(100vw - 24px);height:min(570px,calc(100dvh - 90px));margin-bottom:8px}.launcher{min-height:54px;padding:8px 14px 8px 8px}}
        @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
      </style>
      <section class="panel" id="olivia-panel" role="dialog" aria-label="Chat with Olivia" hidden>
        <div class="top"><span class="logo large" aria-hidden="true">O</span><div><strong>Olivia</strong><small><i class="dot"></i> Aureon Scale · Automated guide</small></div><button type="button" class="close" aria-label="Close chat">×</button></div>
        <div class="messages" role="log" aria-live="polite" aria-label="Chat messages"><p class="intro">Aureon Scale</p></div>
        <form class="composer"><input aria-label="Your message" placeholder="Ask Olivia…" maxlength="500" autocomplete="off"><button class="send" type="submit" aria-label="Send message" disabled>➤</button></form>
        <div class="foot">Automated guide, not a person. Messages stay in this page; they are not sent or stored by Olivia. Do not share sensitive information.<br><a href="/contact.html">Contact our team</a> · <a href="/privacy-policy.html">Privacy</a></div>
      </section>
      <button class="launcher" type="button" aria-controls="olivia-panel" aria-expanded="false"><span class="logo" aria-hidden="true">O</span><span>Chat with Olivia</span></button>
    `;
    const panel=shadow.querySelector(".panel"),launcher=shadow.querySelector(".launcher"),close=shadow.querySelector(".close"),messages=shadow.querySelector(".messages"),input=shadow.querySelector("input"),send=shadow.querySelector(".send");
    function append(text,kind,links=[]){
      const div=document.createElement("div"); div.className="bubble "+kind; div.textContent=text;
      if(links.length){const list=document.createElement("div");list.className="links"; for(const link of links){const a=document.createElement("a");a.href=link.url;a.textContent=link.label;list.append(a);}div.append(list);}
      messages.append(div);messages.scrollTop=messages.scrollHeight;
    }
    append("Hi! I’m Olivia, Aureon Scale’s automated service guide. I provide general information, not professional advice or binding quotes. Please use the contact form for a personal response.","bot");
    const suggestions=document.createElement("div");suggestions.className="suggestions";
    for(const item of ["Our services","Build a website","AI automation","Get a quote"]){const b=document.createElement("button");b.type="button";b.textContent=item;b.addEventListener("click",()=>submit(item));suggestions.append(b);}messages.append(suggestions);
    function submit(value){
      const q=value.trim(); if(!q)return;
      suggestions.remove(); append(q,"user"); input.value="";send.disabled=true;
      const result=reply(q); append(result.text,"bot",result.links);
      input.focus({preventScroll:true});
    }
    function toggle(open){
      panel.hidden=!open;launcher.setAttribute("aria-expanded",String(open));
      if(open){input.focus({preventScroll:true});messages.scrollTop=messages.scrollHeight;}else launcher.focus({preventScroll:true});
    }
    launcher.addEventListener("click",()=>toggle(panel.hidden));close.addEventListener("click",()=>toggle(false));
    shadow.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){e.preventDefault();toggle(false);}});
    input.addEventListener("input",()=>{send.disabled=!input.value.trim();});
    shadow.querySelector("form").addEventListener("submit",e=>{e.preventDefault();submit(input.value);});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true}); else init();
})();
