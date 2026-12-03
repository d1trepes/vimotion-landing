/* Карточка переворачивается по нажатию. На компьютере работает и наведение. */
(function(){
  'use strict';
  var sec=document.getElementById('fears');if(!sec)return;
  var fine=matchMedia('(hover: hover) and (pointer: fine)');
  sec.querySelectorAll('.fr-c').forEach(function(card){
    card.addEventListener('click',function(){
      card.setAttribute('aria-pressed',card.getAttribute('aria-pressed')==='true'?'false':'true');
    });
    card.addEventListener('pointerleave',function(event){
      if(fine.matches&&event.pointerType==='mouse')card.setAttribute('aria-pressed','false');
    });
  });
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  sec.classList.add('is-pre');
  var io=new IntersectionObserver(function(entries){
    if(!entries[0].isIntersecting)return;
    io.disconnect();
    sec.classList.remove('is-pre');
  },{rootMargin:'0px 0px -24% 0px'});
  io.observe(sec.querySelector('.fr-g'));
})();
