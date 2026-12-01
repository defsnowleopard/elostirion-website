
(function(){
  'use strict';
  if(document.getElementById('elo-chat'))return;
  const script=document.currentScript;
  const siteRoot=new URL('../',script.src);
  const siteURL=path=>new URL(path,siteRoot).href;
  document.body.insertAdjacentHTML('beforeend',"<aside id=\"elo-chat\" aria-label=\"Elostirion website assistant\">\n  <section id=\"elo-chat-panel\" aria-labelledby=\"elo-chat-title\" hidden>\n    <div class=\"elo-chat-head\">\n      <svg class=\"elo-chat-mark\" aria-hidden=\"true\"><use href=\"#logo\"></use></svg>\n      <div><h2 class=\"elo-chat-title\" id=\"elo-chat-title\">Elostirion Assistant</h2><div class=\"elo-chat-sub\">Interactive demo · Automated guide</div></div>\n      <button id=\"elo-chat-close\" type=\"button\" aria-label=\"Close chat\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg></button>\n    </div>\n    <div id=\"elo-chat-log\" role=\"log\" aria-live=\"polite\" aria-relevant=\"additions\" aria-label=\"Conversation\"></div>\n    <div class=\"elo-chat-actions\" aria-label=\"Suggested questions\">\n      <button type=\"button\" data-topic=\"Custom CRM\">Custom CRM</button>\n      <button type=\"button\" data-topic=\"Sales consulting\">Sales consulting</button>\n      <button type=\"button\" data-topic=\"Web and app development\">Web &amp; apps</button>\n      <button type=\"button\" data-topic=\"Talk to the team\">Talk to the team</button>\n    </div>\n    <form id=\"elo-chat-form\">\n      <input id=\"elo-chat-input\" aria-label=\"Ask about our services\" placeholder=\"Ask a question…\" maxlength=\"350\" autocomplete=\"off\" />\n      <button id=\"elo-chat-send\" type=\"submit\" aria-label=\"Send message\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 12h15m-7-7 7 7-7 7\"/></svg></button>\n    </form>\n    <p class=\"elo-chat-note\">Demo only. Messages are not transmitted or saved; navigating to another page starts a new chat. Please do not share personal information.</p>\n  </section>\n  <button id=\"elo-chat-launch\" type=\"button\" aria-expanded=\"false\" aria-controls=\"elo-chat-panel\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 11.5a8 8 0 0 1-8 8H4l1.7-4A8 8 0 1 1 20 11.5Z\"/><path d=\"M8 11.5h8\"/></svg><span>Let's chat</span></button>\n</aside>");
  const serviceSlugs={"Social Media & Communications Management":"social-media-and-communications-management","Digital Advertising":"digital-advertising",'Custom CRM':'custom-crm','Sales Consulting':'sales-consulting','Websites and Application Development':'websites-and-application-development'};
  const contactURL=service=>{const url=new URL('index.html',siteRoot);if(Object.hasOwn(serviceSlugs,service))url.searchParams.set('service',serviceSlugs[service]);url.hash='contact';return url.href;};
  const root=document.getElementById('elo-chat'), panel=root.querySelector('#elo-chat-panel'), launcher=root.querySelector('#elo-chat-launch'), close=root.querySelector('#elo-chat-close'), log=root.querySelector('#elo-chat-log'), form=root.querySelector('#elo-chat-form'), input=root.querySelector('#elo-chat-input');
  const contact={label:'Open contact form',target:'contact'};
  const services={
    social:{label:'Explore social media & communications',url:'services/social-media-and-communications-management/',service:"Social Media & Communications Management"},
    ads:{label:'Explore digital advertising',url:'services/digital-advertising/',service:'Digital Advertising'},
    crm:{label:'Explore Custom CRM',url:'services/custom-crm/',service:'Custom CRM'},
    sales:{label:'Explore sales consulting',url:'services/sales-consulting/',service:'Sales Consulting'},
    web:{label:'Explore websites & applications',url:'services/websites-and-application-development/',service:'Websites and Application Development'}
  };
  let started=false, closeTimer=0, pending=false;
  const noMotion=()=>document.body.classList.contains('motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chips=[...root.querySelectorAll('[data-topic]')];
  chips.forEach((chip,i)=>chip.style.setProperty('--chip-index',i));
  const launcherLabel=launcher.querySelector('span');
  function setOpen(open,focus=true){
    clearTimeout(closeTimer);panel.classList.remove('chat-closing');
    launcher.setAttribute('aria-expanded',String(open));launcherLabel.textContent=open?'Close chat':"Let's chat";
    if(open){
      panel.inert=false;panel.hidden=false;
      if(!started){started=true;message('Welcome to Elostirion. I’m the automated website guide. Choose a service or ask me a question.',false);}
      if(focus)close.focus({preventScroll:true});
    }else{
      if(focus||panel.contains(document.activeElement))launcher.focus({preventScroll:true});
      panel.inert=true;
      if(noMotion()||panel.hidden){panel.hidden=true;}
      else{panel.classList.add('chat-closing');closeTimer=setTimeout(()=>{panel.hidden=true;panel.classList.remove('chat-closing');},220);}
    }
  }
  function message(value,user,actions=[]){
    const el=document.createElement('div');el.className='elo-message message-new'+(user?' user':'');
    const content=document.createElement('span');content.textContent=value;el.append(content);
    actions.forEach(action=>{
      const a=document.createElement('a');a.href=action.url?siteURL(action.url):action.target==='contact'?contactURL(action.service):siteURL('index.html#'+action.target);a.className='elo-action';a.textContent=action.label;
      a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return; if(action.target==='contact'&&document.getElementById('inquiry')){e.preventDefault();if(action.service){const select=document.getElementById('service-select');if(select)select.value=action.service;}setOpen(false,false);location.hash='contact';document.getElementById('contact')?.scrollIntoView({block:'start',behavior:noMotion()?'instant':'smooth'});}else setOpen(false,false);});
      el.append(a);
    });
    log.append(el);log.scrollTop=log.scrollHeight;
  }
  // Integration seam: replace this local responder with a server-side GHL integration
  // or the approved GHL widget. Never put API credentials in public HTML.
  async function respondLocally(question){
    const q=question.toLowerCase().trim();
    if(/\b(academy|training portal|courses?|learning portal|certificates?|learner dashboard)\b/.test(q))return {text:'Explore Elostirion Academy, our interactive training prototype with sample courses, quizzes and locally saved learning progress. No actual account or paid enrollment is required.',actions:[{label:'Explore Academy',url:'academy/#catalog'},{label:'Demo learner login',url:'academy/#login'}]};
    if(/\b(faqs?|frequently asked questions|common questions|onboarding)\b/.test(q))return {text:'Explore our frequently asked questions for answers about services, pricing, onboarding and technology.',actions:[{label:'View FAQs',url:'contact/faqs/'},contact]};
    if(/\b(price|pricing|cost|budget|quote|rates?|how much|estimate)\b/.test(q))return {text:'Explore à la carte services and indicative monthly pricing packages, from Foundation through Enterprise. Final scope and pricing are subject to agreement.',actions:[{label:'Explore pricing',url:'pricing.html'},{label:'Pricing FAQs',url:'contact/faqs/#topic-pricing'},contact]};
    if(/\b(human|person|support|contact|book|meeting|call|appointment|email|phone|talk|help desk)\b/.test(q))return {text:'You can open our project inquiry form from any page. This demo does not send messages or connect to live staff yet.',actions:[contact]};
    if(/\b(social media|communications?|content calendar|community management|social channels)\b/.test(q))return {text:'Social Media & Communications Management can include channel strategy, content planning, engagement and reporting. Scope is confirmed during discovery.',actions:[services.social,{...contact,service:services.social.service}]};
    if(/\b(advertising|paid media|ppc|google ads|meta ads|ad campaigns?)\b/.test(q))return {text:'Digital Advertising can include campaign strategy, creative testing, conversion tracking and optimization. Budget and scope are confirmed during discovery.',actions:[services.ads,{...contact,service:services.ads.service}]};
    if(/\b(ai|llm|agentic|tech stack|technology management)\b/.test(q))return {text:'Elostirion can scope AI and LLM solutions, agentic AI system management and tech stack management, including integrations, oversight and monitoring. This chatbot itself is a local demo.',actions:[services.crm,services.web,contact]};
    const results=[];
    if(/\b(crm|automation|automate|integrations?|pipeline|workflows?|database)\b/.test(q))results.push(services.crm);
    if(/\b(sales|consulting|leads?|conversion|growth|strategy)\b/.test(q))results.push(services.sales);
    if(/\b(websites?|web|apps?|applications?|development|software|design|build)\b/.test(q))results.push(services.web);
    if(results.length)return {text:results.length>1?'Here are the relevant service areas. You can explore them or open the project inquiry form.':results[0]===services.crm?'Custom CRM is one of our service areas. Explore the service page or open a project inquiry.':results[0]===services.sales?'Sales consulting is one of our service areas. Explore the service page or open a project inquiry.':'Websites and Application Development is one of our service areas. Explore the service page or open a project inquiry.',actions:[...results,{...contact,service:results.length===1?results[0].service:undefined}]};
    if(/\b(case studies|portfolio|examples|work|projects)\b/.test(q))return {text:'You can find the case study layout here. The content is currently illustrative.',actions:[{label:'View case studies',url:'our-customers/case-studies/'}]};
    if(/\b(reviews?|testimonials?|feedback)\b/.test(q))return {text:'The website includes a review section. Approved testimonials have not been added yet.',actions:[{label:'View reviews',url:'our-customers/reviews/'}]};
    if(/\b(careers?|jobs?|hiring|employment)\b/.test(q))return {text:'Explore our careers page. The current role descriptions are draft placeholders, not open vacancies.',actions:[{label:'Explore careers',url:'our-team/careers/'}]};
    if(/\b(team|staff|people|employees)\b/.test(q))return {text:'You can explore the team gallery. The portraits and bios are placeholders for now.',actions:[{label:'Meet the team',url:'our-team/'}]};
    return {text:'Elostirion is a full-service digital solutions agency for businesses of all shapes and sizes. I can help you explore CRM, sales, websites, social media, advertising, AI systems, tech stack management and more. I’m a demo guide, so I can’t answer every question yet.',actions:[{label:'View FAQs',url:'contact/faqs/'},contact]};
  }
  async function send(value){
    const question=value.trim().slice(0,350);if(!question||pending)return;
    pending=true;message(question,true);input.value='';
    const sendButton=root.querySelector('#elo-chat-send');sendButton.disabled=true;chips.forEach(b=>b.disabled=true);
    let typing=null;
    if(!noMotion()){
      typing=document.createElement('div');typing.className='elo-message elo-typing';typing.setAttribute('aria-hidden','true');
      for(let i=0;i<3;i++){const dot=document.createElement('span');dot.style.setProperty('--dot',i);typing.append(dot);}
      log.append(typing);log.scrollTop=log.scrollHeight;
    }
    try{
      const reply=await respondLocally(question);
      if(typing)await new Promise(resolve=>setTimeout(resolve,360));
      if(typing)typing.remove();
      message(reply.text,false,reply.actions||[]);
    }catch{if(typing)typing.remove();message('I couldn’t answer that. You can use the contact section.',false,[contact]);}
    finally{pending=false;sendButton.disabled=false;chips.forEach(b=>b.disabled=false);}
  }
  launcher.addEventListener('click',()=>setOpen(launcher.getAttribute('aria-expanded')!=='true'));
  close.addEventListener('click',()=>setOpen(false));
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&launcher.getAttribute('aria-expanded')==='true'){e.stopPropagation();setOpen(false);}});
  form.addEventListener('submit',e=>{e.preventDefault();send(input.value);});
  root.querySelectorAll('[data-topic]').forEach(btn=>btn.addEventListener('click',()=>send(btn.dataset.topic)));
})();
