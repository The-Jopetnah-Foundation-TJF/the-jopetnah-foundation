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
