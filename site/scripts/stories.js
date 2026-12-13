/* Блок 14. Истории учеников: косой аккордеон.
   20.11 (правка клиента): полосы больше не ссылки, это просто раскрывающиеся карточки. По умолчанию ничего не раскрыто,
   сами не листаются. На компьютере наведение раскрывает сразу, курсор ушёл
   с ряда — всё снова закрыто. На телефоне тап раскрывает, повторный тап закрывает, тап по другой полосе переключает.
   С клавиатуры Enter/пробел раскрывают и закрывают. Ссылки #alena и т. п. раскрывают нужного человека.
   Переход ко всем историям — кнопкой «Читать истории полностью». При prefers-reduced-motion без въезда. */
(function(){
  'use strict';
  var sec=document.querySelector('.st');if(!sec)return;
  var list=sec.querySelector('.st-list');
  var items=[].slice.call(sec.querySelectorAll('.st-it'));if(!items.length)return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur=-1,hovered=false,lastX,lastY,lastTouch;
  items.forEach(function(li){li.classList.remove('is-on')});

  function set(i,byHover){
    if(i===cur)return;
    if(cur>-1){items[cur].classList.remove('is-on');items[cur].querySelector('.st-b').setAttribute('aria-expanded','false')}
    cur=i;hovered=Boolean(byHover);
    if(cur>-1){items[cur].classList.add('is-on');items[cur].querySelector('.st-b').setAttribute('aria-expanded','true')}
  }

  items.forEach(function(li,i){
    var b=li.querySelector('.st-b');
    var pressedWith;
    b.addEventListener('pointerdown',function(event){pressedWith=event.pointerType});
    b.addEventListener('click',function(event){
      // WebKit может пометить click после касания как мышь. Берём тип из pointerdown.
      var type=pressedWith||event.pointerType;
      pressedWith=undefined;
      if(cur===i&&hovered&&event.detail>0&&(!type||type==='mouse'))return;
      set(cur===i?-1:i);
    });
  });

  document.addEventListener('pointerup',function(event){
    if(event.pointerType==='touch')lastTouch={x:event.clientX,y:event.clientY};
  },{passive:true,capture:true});

  /* Сами полосы сдвигаются при раскрытии. Переключаем их только при движении мыши,
     иначе соседняя полоса под неподвижным курсором может перехватить наведение.
     После касания WebKit может прислать mouse pointermove в ту же точку при скролле. */
  sec.addEventListener('pointermove',function(event){
    if(event.pointerType!=='mouse'||(event.clientX===lastX&&event.clientY===lastY))return;
    if(lastTouch&&event.clientX===lastTouch.x&&event.clientY===lastTouch.y)return;
    lastTouch=undefined;
    lastX=event.clientX;lastY=event.clientY;
    if(list.contains(event.target)){
      var index=items.indexOf(event.target.closest('.st-it'));
      if(index>-1)set(index,true);
    }else if(hovered){
      set(-1);
    }
  });
  sec.addEventListener('pointerleave',function(event){
    if(event.pointerType!=='mouse')return;
    lastX=lastY=undefined;
    if(hovered)set(-1);
  });

  function fromHash(){
    var id=location.hash.slice(1),i=items.findIndex(function(li){return li.id===id});
    if(i>-1)set(i);
  }
  window.addEventListener('hashchange',fromHash);fromHash();

  if(reduce||!('IntersectionObserver' in window))return;
  var first=sec.getBoundingClientRect().top>innerHeight;
  if(!first)return;
  sec.classList.add('is-wait');
  var io=new IntersectionObserver(function(es){
    if(!es[0].isIntersecting)return;
    io.disconnect();
    sec.classList.add('is-in');sec.classList.remove('is-wait');
  },{rootMargin:'0px 0px -25% 0px'});
  io.observe(sec);
})();
