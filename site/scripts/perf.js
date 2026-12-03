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
  var media=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting)return;
      entry.target.querySelectorAll('img[loading="lazy"]').forEach(function(img){img.loading='eager'});
      media.unobserve(entry.target);
    });
  },{rootMargin:'70% 0px'});
  document.querySelectorAll('#people,#vacancies,#stories,#author').forEach(function(section){media.observe(section)});
})();

/* Фоновая догрузка картинок. Встроенный браузер Telegram начинает грузить loading="lazy" только у самого края экрана,
   поэтому фото появлялись с задержкой уже на глазах. После загрузки первого экрана снимаем lazy по порядку страницы,
   по 3 картинки за раз, чтобы к моменту прокрутки всё было в кеше. Обложка урока (фон) подключается так же. */
(function(){
  'use strict';
  var root=document.documentElement;
  if(root.classList.contains('vm-touch')||root.classList.contains('vm-low-data')){
    var pain=document.getElementById('pain');
    if(pain&&window.IntersectionObserver){
      var nearby=new IntersectionObserver(function(entries){
        if(entries[0].isIntersecting){pain.classList.add('cav');nearby.disconnect()}
      },{rootMargin:'160px'});
      nearby.observe(pain);
    }
    return;
  }
  function start(){
    var list=[].slice.call(document.querySelectorAll('img[loading="lazy"]'));
    document.documentElement.classList.add('cav');
    var i=0,active=0;
    function next(){
      while(active<3&&i<list.length){
        var img=list[i++];
        if(img.complete&&img.naturalWidth)continue;
        active++;
        var done=function(){
          img.removeEventListener('load',done);img.removeEventListener('error',done);
          active--;next();
        };
        img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});
        img.loading='eager';
      }
    }
    next();
  }
  function later(){(window.requestIdleCallback||function(f){setTimeout(f,300)})(start,{timeout:1500})}
  if(document.readyState==='complete')later();else addEventListener('load',later);
})();
