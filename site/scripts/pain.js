/* Блок 4. Боль + мысль Валентина
   Вау-момент: карточки чуть приподняты (.is-sk), когда альбом заметно вошёл в экран,
   маркер проводит по фразе Мамы и фото по очереди «прижимаются» к булавке (.is-on). Фото сразу цветные, без набросков. Задержки и переходы в 04-pain.css.
   Без JS и при prefers-reduced-motion сразу финальное состояние. */
(function(){
  'use strict';
  var sec=document.getElementById('pain');
  if(!sec||!('IntersectionObserver' in window))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var story=sec.querySelector('.story');if(!story)return;
  /* если блок уже на экране (перезагрузка посреди страницы), не прячем фото */
  var r=story.getBoundingClientRect();
  if(r.top<innerHeight*.75&&r.bottom>0)return;
  sec.classList.add('is-sk');
  /* Фото подгружаются, когда альбом приближается к экрану. */
  var pre=new IntersectionObserver(function(es){
    if(es[0].isIntersecting){[].forEach.call(sec.querySelectorAll('.story-pin img'),function(i){i.loading='eager'});pre.disconnect()}
  },{rootMargin:'1600px 0px'});
  pre.observe(story);
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      io.disconnect();
      sec.classList.add('is-on');
    });
  },{threshold:.35});
  io.observe(story);
})();
