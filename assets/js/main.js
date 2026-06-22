/* ===== reveal on scroll ===== */
const reveals = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
},{threshold:.15});
reveals.forEach(r=>io.observe(r));

/* ===== mobile nav ===== */
const burgerBtn=document.getElementById('burgerBtn');
const mobileNav=document.getElementById('mobileNav');
if(burgerBtn && mobileNav){
  burgerBtn.addEventListener('click',()=>mobileNav.classList.toggle('open'));
}

/* ===== chatbot ===== */
const chatFab=document.getElementById('chatFab');
const chatPanel=document.getElementById('chatPanel');
const chatClose=document.getElementById('chatClose');
if(chatFab && chatPanel){
  chatFab.addEventListener('click',()=>{
    chatPanel.classList.toggle('open');
    const a11yPanelEl=document.getElementById('a11yPanel');
    if(a11yPanelEl) a11yPanelEl.classList.remove('open');
  });
  if(chatClose) chatClose.addEventListener('click',()=>chatPanel.classList.remove('open'));
}
const chatInput=document.querySelector('.chat-input input');
const chatSendBtn=document.querySelector('.chat-input button');
const chatBody=document.querySelector('.chat-body');
function sendChatMessage(){
  if(!chatInput || !chatInput.value.trim()) return;
  const text=chatInput.value.trim();
  const bubble=document.createElement('div');
  bubble.className='chat-bubble';
  bubble.style.justifyContent='flex-end';
  bubble.innerHTML=`<div><div class="chat-msg" style="background:var(--teal);color:#fff;">${text}</div><div class="chat-time" style="text-align:right;">Just Now</div></div>`;
  chatBody.appendChild(bubble);
  chatInput.value='';
  chatBody.scrollTop=chatBody.scrollHeight;
  setTimeout(()=>{
    const reply=document.createElement('div');
    reply.className='chat-bubble';
    reply.innerHTML=`<div class="chat-avatar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="9.5" cy="9.5" r="1"/><circle cx="14.5" cy="9.5" r="1"/><path d="M9 14a3.5 3.5 0 0 0 6 0"/></svg></div><div><div class="chat-msg">Thanks for reaching out! A PUNB advisor will follow up shortly with more details.</div><div class="chat-time">Just Now</div></div>`;
    chatBody.appendChild(reply);
    chatBody.scrollTop=chatBody.scrollHeight;
  },700);
}
if(chatSendBtn) chatSendBtn.addEventListener('click',sendChatMessage);
if(chatInput) chatInput.addEventListener('keydown',(e)=>{ if(e.key==='Enter') sendChatMessage(); });

/* ===== accessibility panel ===== */
(function(){
  const panel=document.getElementById('a11yPanel');
  const trigger=document.getElementById('a11yBtn');
  if(!panel || !trigger) return;

  const closeBtn=document.getElementById('a11yClose');
  const resetBtn=document.getElementById('a11yReset');
  const html=document.documentElement;
  const STORAGE_KEY='punb_a11y_settings';

  const SLIDERS={
    scale:        { min:100, max:150, step:10, unit:'%', default:100 },
    fontsize:     { min:-2,  max:8,   step:1,  unit:'px', default:0 },
    lineheight:   { min:0,   max:1,   step:0.25, unit:'', default:0 },
    letterspacing:{ min:0,   max:3,   step:0.5, unit:'px', default:0 },
  };
  const TOGGLE_EFFECTS=['invert','mono','darkcontrast','lightcontrast','lowsat','highsat',
    'highlightlinks','highlightheadings','screenreader','readmode'];
  const GROUPS={ contrast:['darkcontrast','lightcontrast'], saturation:['lowsat','highsat'] };

  let state={
    scale:SLIDERS.scale.default,
    fontsize:SLIDERS.fontsize.default,
    lineheight:SLIDERS.lineheight.default,
    letterspacing:SLIDERS.letterspacing.default,
    toggles:[],
  };

  function loadState(){
    try{
      const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));
      if(saved) state=Object.assign(state,saved);
    }catch(e){ /* ignore corrupt storage */ }
  }
  function saveState(){
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }catch(e){ /* storage unavailable */ }
  }

  function applySlider(key){
    const cfg=SLIDERS[key];
    const row=panel.querySelector(`.a11y-slider-row[data-key="${key}"]`);
    if(!row) return;
    const value=state[key];
    const pct=((value-cfg.min)/(cfg.max-cfg.min))*100;
    row.querySelector('.a11y-fill').style.width=pct+'%';
    const display = key==='scale' ? value+'%'
      : key==='lineheight' ? (value>0?'+':'')+value
      : (value>0?'+':'')+value+(cfg.unit||'');
    row.querySelector('.a11y-slider-value').textContent=display;

    if(key==='scale'){
      document.body.style.zoom = (value/100);
    }
    if(key==='fontsize'){
      html.style.setProperty('--a11y-fs-delta', value+'px');
      html.classList.toggle('a11y-fontsize-active', value!==0);
    }
    if(key==='lineheight'){
      html.style.setProperty('--a11y-lh-delta', value);
      html.classList.toggle('a11y-lineheight-active', value!==0);
    }
    if(key==='letterspacing'){
      html.style.setProperty('--a11y-ls-delta', value+'px');
      html.classList.toggle('a11y-letterspacing-active', value!==0);
    }
  }

  function applyAllSliders(){ Object.keys(SLIDERS).forEach(applySlider); }

  function applyToggles(){
    TOGGLE_EFFECTS.forEach(eff=>{
      const btn=panel.querySelector(`.a11y-toggle[data-effect="${eff}"]`);
      const active=state.toggles.includes(eff);
      if(btn) btn.classList.toggle('active', active);
      html.classList.toggle('a11y-'+eff, active);
    });
  }

  function setToggle(effect, group){
    const isActive=state.toggles.includes(effect);
    if(isActive){
      state.toggles=state.toggles.filter(e=>e!==effect);
    }else{
      if(group && GROUPS[group]){
        state.toggles=state.toggles.filter(e=>!GROUPS[group].includes(e));
      }
      state.toggles.push(effect);
    }
    applyToggles();
    saveState();
  }

  function applyAll(){ applyAllSliders(); applyToggles(); }

  /* wire sliders */
  Object.keys(SLIDERS).forEach(key=>{
    const cfg=SLIDERS[key];
    const row=panel.querySelector(`.a11y-slider-row[data-key="${key}"]`);
    if(!row) return;
    row.querySelector('.minus').addEventListener('click',()=>{
      state[key]=Math.max(cfg.min, +(state[key]-cfg.step).toFixed(2));
      applySlider(key); saveState();
    });
    row.querySelector('.plus').addEventListener('click',()=>{
      state[key]=Math.min(cfg.max, +(state[key]+cfg.step).toFixed(2));
      applySlider(key); saveState();
    });
  });

  /* wire toggles */
  panel.querySelectorAll('.a11y-toggle').forEach(btn=>{
    btn.addEventListener('click',()=>setToggle(btn.dataset.effect, btn.dataset.group));
  });

  /* open / close */
  trigger.addEventListener('click',()=>{
    panel.classList.toggle('open');
    if(chatPanel) chatPanel.classList.remove('open');
  });
  if(closeBtn) closeBtn.addEventListener('click',()=>panel.classList.remove('open'));

  /* reset */
  if(resetBtn){
    resetBtn.addEventListener('click',()=>{
      state={
        scale:SLIDERS.scale.default, fontsize:SLIDERS.fontsize.default,
        lineheight:SLIDERS.lineheight.default, letterspacing:SLIDERS.letterspacing.default,
        toggles:[],
      };
      document.body.style.zoom='';
      applyAll();
      saveState();
    });
  }

  loadState();
  applyAll();
})();

/* ===== header shadow on scroll ===== */
const header=document.querySelector('header');
if(header){
  window.addEventListener('scroll',()=>{
    header.style.boxShadow = window.scrollY>10 ? '0 4px 16px rgba(15,27,61,.08)' : 'none';
  });
}

/* ===== quick-link / card tilt-free hover lift handled in CSS ===== */
