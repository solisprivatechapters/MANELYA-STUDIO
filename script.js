/* =====================================================
   MANELYA STUDIO — 100% Mariage · multi-page · FR/EN
   ===================================================== */
(function(){
  var body=document.body;
  body.classList.remove('no-js');

  var y=document.querySelector('[data-year]');
  if(y) y.textContent=new Date().getFullYear();

  /* Legal links in footer (added on every page) */
  var colo=document.querySelector('.colophon');
  if(colo && !colo.querySelector('.colophon__legal')){
    var legal=document.createElement('span');
    legal.className='colophon__legal';
    legal.innerHTML='<a href="mentions-legales.html"><span class="fr">Mentions légales</span><span class="en">Legal notice</span></a>'
                  +'<a href="cgv.html"><span class="fr">CGV</span><span class="en">Terms</span></a>';
    colo.appendChild(legal);
  }

  /* ---------------- MOBILE MENU (burger) ---------------- */
  var mh=document.querySelector('.masthead');
  if(mh && !mh.querySelector('.burger')){
    var burger=document.createElement('button');
    burger.className='burger';
    burger.setAttribute('aria-label','Menu');
    burger.innerHTML='<span></span><span></span><span></span>';
    mh.appendChild(burger);
    function closeNav(){body.classList.remove('nav-open');burger.setAttribute('aria-expanded','false');}
    burger.addEventListener('click',function(){
      var open=body.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded',open?'true':'false');
    });
    // close when a menu link or language button is tapped
    mh.querySelectorAll('.tabs a, .lang button').forEach(function(el){
      el.addEventListener('click',closeNav);
    });
    // close on Escape
    addEventListener('keydown',function(e){if(e.key==='Escape')closeNav();});
  }

  /* ---------------- ART DIRECTION: curtain + cursor + header ---------------- */
  // Transition curtain (covers on load, lifts up — elegant reveal on every page)
  var curtain=document.createElement('div');
  curtain.className='curtain';
  curtain.setAttribute('data-curtain','');
  curtain.innerHTML='<span class="curtain__mark">Manelya<em>Studio</em></span>';
  document.body.appendChild(curtain);
  requestAnimationFrame(function(){ requestAnimationFrame(function(){
    curtain.classList.add('is-up');
    setTimeout(function(){curtain.classList.add('is-idle');},900);
  });});

  // Intercept internal navigation -> lower curtain, then go
  function samePageLink(a){
    var href=a.getAttribute('href')||'';
    if(!/\.html($|#)/.test(href)) return false;
    if(a.target==='_blank'||a.hasAttribute('download')) return false;
    return true;
  }
  document.querySelectorAll('a[href]').forEach(function(a){
    if(!samePageLink(a)) return;
    a.addEventListener('click',function(e){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0) return;
      var url=a.getAttribute('href');
      if(url.indexOf('#')===0) return;
      e.preventDefault();
      curtain.classList.remove('is-idle','is-up');
      curtain.classList.add('is-down');
      setTimeout(function(){window.location.href=url;},620);
    });
  });

  // Custom cursor (desktop, fine pointer only)
  if(window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    document.body.classList.add('has-cursor');
    var ring=document.createElement('div'); ring.className='mcursor';
    var dot=document.createElement('div'); dot.className='mcursor-dot';
    document.body.appendChild(ring); document.body.appendChild(dot);
    var mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
    addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;dot.style.transform='translate('+mx+'px,'+my+'px) translate(-50%,-50%)';});
    (function loop(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;ring.style.transform='translate('+rx+'px,'+ry+'px) translate(-50%,-50%)';requestAnimationFrame(loop);})();
    document.querySelectorAll('a,button,.tab,[data-magnetic],.cal__day--free,.opt,.gitem').forEach(function(el){
      el.addEventListener('mouseenter',function(){ring.classList.add('is-hover');});
      el.addEventListener('mouseleave',function(){ring.classList.remove('is-hover');});
    });
  }

  // Header refine on scroll
  var mast=document.querySelector('.masthead');
  if(mast){
    var onScroll=function(){ mast.classList.toggle('is-scrolled',window.scrollY>40); };
    onScroll(); addEventListener('scroll',onScroll,{passive:true});
  }

  /* ---------------- LANGUAGE (persists across pages) ---------------- */
  function saveLang(l){try{localStorage.setItem('manelya_lang',l);}catch(e){}}
  function loadLang(){try{return localStorage.getItem('manelya_lang')||'fr';}catch(e){return 'fr';}}
  function setLang(lang){
    body.classList.remove('lang-fr','lang-en');
    body.classList.add('lang-'+lang);
    document.documentElement.lang=lang;
    document.querySelectorAll('.lang button').forEach(function(b){
      b.classList.toggle('is-active',b.getAttribute('data-lang')===lang);
    });
    document.querySelectorAll('option[data-fr]').forEach(function(o){
      o.textContent=lang==='en'?o.getAttribute('data-en'):o.getAttribute('data-fr');
    });
    document.querySelectorAll('[data-cal-title]').forEach(function(t){
      t.textContent=lang==='en'?t.getAttribute('data-en'):t.getAttribute('data-fr');
    });
    saveLang(lang);
  }
  document.querySelectorAll('.lang button').forEach(function(b){
    b.addEventListener('click',function(){setLang(b.getAttribute('data-lang'));});
  });

  /* ---------------- GALLERY FILTERS ---------------- */
  var chips=document.querySelectorAll('.chip');
  chips.forEach(function(c){
    c.addEventListener('click',function(){
      chips.forEach(function(x){x.classList.remove('is-active');});
      c.classList.add('is-active');
      var f=c.getAttribute('data-filter');
      document.querySelectorAll('.gitem').forEach(function(it){
        it.classList.toggle('is-hidden',!(f==='all'||it.getAttribute('data-cat')===f));
      });
    });
  });

  /* ---------------- CALL BOOKING CALENDAR 2026–2027 ---------------- */
  /* All future dates are selectable (no blocked dates — managed manually). */
  /* Picking a date = choosing when to have the discovery call.            */
  (function callCalendar(){
    var mount=document.querySelector('[data-call-calendar]');
    if(!mount) return;
    var monthsFR=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
    var monthsEN=['January','February','March','April','May','June','July','August','September','October','November','December'];
    var dow=['L','M','M','J','V','S','D'];
    var today=new Date(); today.setHours(0,0,0,0);
    var END=new Date(2027,11,31);
    var cur=new Date(today.getFullYear(),today.getMonth(),1);
    var html='';
    while(cur<=END){
      var yr=cur.getFullYear(), mo=cur.getMonth();
      var first=(new Date(yr,mo,1).getDay()+6)%7;
      var days=new Date(yr,mo+1,0).getDate();
      html+='<div class="cal__month"><div class="cal__title" data-cal-title data-fr="'+monthsFR[mo]+' '+yr+'" data-en="'+monthsEN[mo]+' '+yr+'">'+monthsFR[mo]+' '+yr+'</div><div class="cal__grid">';
      for(var w=0;w<7;w++) html+='<div class="cal__dow">'+dow[w]+'</div>';
      for(var e=0;e<first;e++) html+='<div class="cal__day cal__day--empty"></div>';
      for(var dnum=1;dnum<=days;dnum++){
        var dt=new Date(yr,mo,dnum);
        var iso=yr+'-'+String(mo+1).padStart(2,'0')+'-'+String(dnum).padStart(2,'0');
        if(dt<today){ html+='<div class="cal__day cal__day--past">'+dnum+'</div>'; }
        else { html+='<div class="cal__day cal__day--free" data-date="'+iso+'" role="button" tabindex="0">'+dnum+'</div>'; }
      }
      html+='</div></div>';
      cur.setMonth(cur.getMonth()+1);
    }
    mount.innerHTML=html;
    setLang(loadLang());
    mount.querySelectorAll('[data-date]').forEach(function(cell){
      function pick(){
        var field=document.querySelector('[data-call-field]');
        if(field){ field.value=cell.getAttribute('data-date');
          var b=document.querySelector('.book'); if(b) b.scrollIntoView({behavior:'smooth'});
        } else {
          try{localStorage.setItem('manelya_call',cell.getAttribute('data-date'));}catch(e){}
          window.location.href='reservation.html#book';
        }
      }
      cell.addEventListener('click',pick);
      cell.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();pick();}});
    });
  })();

  /* prefill call date on form */
  (function prefillCall(){
    var field=document.querySelector('[data-call-field]');
    if(!field) return;
    try{var d=localStorage.getItem('manelya_call'); if(d){field.value=d; localStorage.removeItem('manelya_call');}}catch(e){}
  })();

  /* ---------------- BOOKING / CONTACT FORM -> EMAIL ---------------- */
  var form=document.querySelector('[data-form]');
  if(form){
    form.addEventListener('submit',function(e){
      // On a real host, a Netlify form submits natively (email notification). Only
      // fall back to the pre-filled email when testing locally (file:// protocol).
      if(form.hasAttribute('data-netlify') && location.protocol!=='file:') return;
      e.preventDefault();
      var f=form, en=body.classList.contains('lang-en');
      function v(n){return (f.elements[n]&&f.elements[n].value.trim())||'—';}
      var L=en
        ? {sub:'Call request — Manelya Studio',name:'Name',email:'Email',phone:'Phone',call:'Preferred call date',date:'Wedding date',service:'Package / Service',guests:'Guests',venue:'Venue / Room',budget:'Budget',options:'Options',msg:'Your story'}
        : {sub:'Demande d\'appel — Manelya Studio',name:'Nom',email:'Email',phone:'Téléphone',call:'Date d\'appel souhaitée',date:'Date du mariage',service:'Prestation / Pack',guests:'Invités',venue:'Salle / Lieu',budget:'Budget',options:'Options',msg:'Votre histoire'};
      var opts=[];
      f.querySelectorAll('input[name="options"]:checked').forEach(function(c){opts.push(c.value);});
      var lines=[L.name+': '+v('name'),L.email+': '+v('email'),L.phone+': '+v('phone'),
        L.call+': '+v('calldate'),L.date+': '+v('date'),L.service+': '+v('service'),
        L.guests+': '+v('guests'),L.venue+': '+v('venue'),L.budget+': '+v('budget'),
        L.options+': '+(opts.length?opts.join(', '):'—'),'',L.msg+':',v('message')].join('\n');
      window.location.href='mailto:contact@manelyastudio.com?subject='+encodeURIComponent(L.sub)+'&body='+encodeURIComponent(lines);
    });
  }

  setLang(loadLang());

  /* ---------------- ANIMATIONS ---------------- */
  if(typeof gsap==='undefined') return;
  if(typeof ScrollTrigger!=='undefined') gsap.registerPlugin(ScrollTrigger);

  var lenis=null;
  if(typeof Lenis!=='undefined'){
    lenis=new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t));},smoothWheel:true});
    function raf(t){lenis.raf(t);requestAnimationFrame(raf);}requestAnimationFrame(raf);
    if(typeof ScrollTrigger!=='undefined') lenis.on('scroll',ScrollTrigger.update);
  }

  if(document.querySelector('.cover')){
    gsap.from('.cover__title .l',{yPercent:115,duration:1.2,stagger:.1,ease:'expo.out'});
    gsap.from('.cover__lead > *',{opacity:0,y:20,duration:1,stagger:.1,ease:'expo.out',delay:.3});
    gsap.from('.cover__image img',{scale:1.2,duration:1.5,ease:'expo.out'});
  }

  if(typeof ScrollTrigger==='undefined') return;

  gsap.utils.toArray('.kicker, .note__text, .note__sign, .work__intro h2, .spread__caption > *, .pull p, .services__head h2, .service, .avail__head > *, .gallery__head > *, .studio-cta > *, .contact__intro > *, .field, .price, .step, .book__head > *, .wcal__month, .statement p, .process__head h2, .testi__item, .exp__item, .pf-hero__title, .pf-hero__lead, .story__cap, .about-hero__text > *, .about-body p, .about-meet > *, .about-statement p').forEach(function(el){
    gsap.fromTo(el,{opacity:0,y:30},{opacity:1,y:0,duration:1.05,ease:'expo.out',
      scrollTrigger:{trigger:el,start:'top 92%'}});
  });
  gsap.utils.toArray('.cover__image, .spread__main, .duo__item, .learn__image, .story__img, .about-hero__img, .about-duo figure').forEach(function(fig){
    gsap.fromTo(fig,{clipPath:'inset(12% 7% 12% 7%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.3,ease:'expo.out',
      scrollTrigger:{trigger:fig,start:'top 92%'}});
  });
  gsap.utils.toArray('[data-parallax]').forEach(function(img){
    gsap.fromTo(img,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:img,start:'top bottom',end:'bottom top',scrub:true}});
  });

  document.querySelectorAll('[data-magnetic]').forEach(function(btn){
    btn.addEventListener('mousemove',function(ev){var r=btn.getBoundingClientRect();
      gsap.to(btn,{x:(ev.clientX-r.left-r.width/2)*.3,y:(ev.clientY-r.top-r.height/2)*.4,duration:.6,ease:'power3.out'});});
    btn.addEventListener('mouseleave',function(){gsap.to(btn,{x:0,y:0,duration:.7,ease:'elastic.out(1,.4)'});});
  });

  window.addEventListener('load',function(){ScrollTrigger.refresh();});
})();
