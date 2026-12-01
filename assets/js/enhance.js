/* TJF scroll-reveal for all pages. Hides only elements that start below the fold, so nothing
   flashes on load; if JavaScript or IntersectionObserver is missing, everything simply shows. */
(function(){
  try{
    if(!('IntersectionObserver' in window)) return;
    if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var vh=window.innerHeight||800;
    var sel='main section .wrap > *, section .wrap .card, section .wrap .program-card, section .wrap .stat, .stats-strip .stat, .pillar-row, article.card';
    var els=[].slice.call(document.querySelectorAll(sel)).filter(function(el){
      return !el.closest('.reveal,.hero,header,nav,footer,details') && !el.classList.contains('reveal');
    });
    var seen=new Set(),list=[];
    els.forEach(function(el){
      if(seen.has(el)) return;
      // skip a container if one of its children is already in the list (animate the leaves, not both)
      seen.add(el);list.push(el);
    });
    list=list.filter(function(el){return !list.some(function(o){return o!==el&&el.contains(o);});});
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('rv-in');io.unobserve(e.target);}});
    },{threshold:0.12,rootMargin:'0px 0px -6% 0px'});
    list.forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.top<vh*0.92) return;            // already on screen: leave visible
      if(r.left<-1||r.right>(window.innerWidth||1280)+2) return;  // sideways-scrolling rows: never hide
      var sib=el.parentElement?[].indexOf.call(el.parentElement.children,el):0;
      el.style.setProperty('--rv-d',Math.min(sib,5)*70+'ms');
      el.classList.add('rv');io.observe(el);
    });
    // safety net: never leave content hidden
    setTimeout(function(){document.querySelectorAll('.rv:not(.rv-in)').forEach(function(el){
      var r=el.getBoundingClientRect();if(r.top<vh&&r.bottom>0)el.classList.add('rv-in');});},4000);
  }catch(e){document.querySelectorAll('.rv').forEach(function(el){el.classList.add('rv-in');});}
})();

/* ---------- v6 additions: photo frames, clickable hero diagram, compact header, back-to-top, stage badge ---------- */
(function(){
  try{
    // 5. Photo frames for illustrative banner images
    document.querySelectorAll('figure.hero-banner img').forEach(function(img){
      if(img.parentElement.classList.contains('photo-frame')) return;
      var d=document.createElement('div');d.className='photo-frame';
      img.parentNode.insertBefore(d,img);d.appendChild(img);
    });

    // 3. Hero diagram: each pillar circle + label becomes a link to its programme section
    var NS='http://www.w3.org/2000/svg';
    var targets=[['Education & Youth Development','programs.html#education'],['Health & Wellbeing','programs.html#health'],
                 ['Poverty Alleviation & Livelihoods','programs.html#livelihoods'],['Environment & Community Development','programs.html#environment']];
    document.querySelectorAll('svg.converge').forEach(function(svg){
      var nodes=[].slice.call(svg.querySelectorAll('circle.node')).sort(function(a,b){
        return (+a.getAttribute('cy')-+b.getAttribute('cy'))||(+a.getAttribute('cx')-+b.getAttribute('cx'));});
      // visual order: top-left, top-right, bottom-left, bottom-right = Education, Health, Livelihoods, Environment
      nodes.forEach(function(c,i){
        if(!targets[i]||c.parentNode.tagName.toLowerCase()==='a') return;
        var cx=c.getAttribute('cx'),cy=+c.getAttribute('cy');
        var label=[].slice.call(svg.querySelectorAll('text')).filter(function(t){
          return t.getAttribute('x')===cx&&Math.abs(+t.getAttribute('y')-cy)<12;})[0];
        var a=document.createElementNS(NS,'a');
        a.setAttribute('href',targets[i][1]);a.setAttribute('aria-label',targets[i][0]+': read more');
        var t=document.createElementNS(NS,'title');t.textContent=targets[i][0];a.appendChild(t);
        c.parentNode.insertBefore(a,c);a.appendChild(c);if(label)a.appendChild(label);
      });
    });

    // 7. Compact header on scroll + back-to-top button
    var nav=document.querySelector('nav[aria-label="Primary"]');
    var btn=document.createElement('button');btn.type='button';btn.className='to-top';btn.setAttribute('aria-label','Back to top');
    btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(btn);
    var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    btn.addEventListener('click',function(){window.scrollTo({top:0,behavior:rm?'auto':'smooth'});});
    var tick=false;
    function onScroll(){
      var y=window.pageYOffset||document.documentElement.scrollTop;
      if(nav) nav.classList.toggle('nav-compact',y>40);
      btn.classList.toggle('show',y>700);tick=false;
    }
    window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll);}},{passive:true});
    onScroll();

    // 4. Mark the current stage on the homepage roadmap (Stage 1 is "Current" on the Programmes page)
    var k=document.querySelector('.roadmap .grid-3 > .card:first-child .kicker');
    if(k&&!k.querySelector('.stage-now')){var s=document.createElement('span');s.className='stage-now';s.textContent='Current stage';k.appendChild(s);}
  }catch(e){}
})();
