/* Экономия ресурсов: секции дальше экрана получают класс is-off,
   в tokens.css он ставит на паузу их бесконечные CSS-анимации (REC, пульс play, бегущая строка). */
(function(){
  'use strict';
  if(!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){e.target.classList.toggle('is-off',!e.isIntersecting)});
  },{rootMargin:'200px 0px'});
  [].forEach.call(document.querySelectorAll('.hero,main>section'),function(s){io.observe(s)});
})();

/* Догружаем портреты и коллажи заранее, в том числе во встроенных браузерах. */
(function(){
  'use strict';
  if(!('IntersectionObserver' in window))return;
  var slow=document.documentElement.classList.contains('vm-low-data');
  var media=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting)return;
      entry.target.querySelectorAll('img[loading="lazy"]').forEach(function(img){img.loading='eager'});
      media.unobserve(entry.target);
    });
  },{rootMargin:slow?'180px 0px':'360px 0px'});
  document.querySelectorAll('#people,#vacancies,#stories,#author').forEach(function(section){media.observe(section)});
})();

/* Фоновая догрузка картинок. В полной версии далёкие изображения остаются в native lazy loading. */
