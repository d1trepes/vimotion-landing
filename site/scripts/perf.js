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

/* Фоновая догрузка картинок. Заполняем очередь по мере приближения снимков к экрану. */
(function(){
  'use strict';
  var root=document.documentElement,slow=root.classList.contains('vm-low-data');
  var margin=Math.round(Math.min(slow?780:1200,(window.vmVH||innerHeight)*(slow?1:1.55)));
  var pending=new Set(),active=0,limit=slow?2:3;
  if(!('IntersectionObserver' in window)){
    document.querySelectorAll('img[data-img-src]').forEach(activate);
    return;
  }
  var media=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting)pending.add(entry.target);
      else pending.delete(entry.target);
    });
    drain();
  },{rootMargin:margin+'px 0px'});

  function drain(){
    if(active>=limit||root.classList.contains('vm-pre-lock')||!pending.size)return;
    var height=window.vmVH||innerHeight;
    var nearest=Array.from(pending,function(img){
      var box=img.getBoundingClientRect();
      return {img:img,distance:Math.max(0,box.top-height,-box.bottom)};
    }).sort(function(a,b){return a.distance-b.distance});
    while(active<limit&&nearest.length){
      var item=nearest.shift();
      if(item.distance>margin)break;
      pending.delete(item.img);media.unobserve(item.img);
      if(!item.img.complete||!item.img.naturalWidth)load(item.img);
    }
  }
  function activate(img){
    if(!img.dataset.imgSrc)return;
    if(img.dataset.imgSrcset)img.srcset=img.dataset.imgSrcset;
    img.src=img.dataset.imgSrc;
    delete img.dataset.imgSrc;
    delete img.dataset.imgSrcset;
  }
  function load(img){
    active++;
    function done(){
      img.removeEventListener('load',done);img.removeEventListener('error',done);
      active--;drain();
    }
    img.addEventListener('load',done);img.addEventListener('error',done);
    img.fetchPriority='auto';
    activate(img);
    img.loading='eager';
  }
  document.querySelectorAll('main img[loading="lazy"]').forEach(function(img){media.observe(img)});
  if(root.classList.contains('vm-pre-lock')){
    var release=new MutationObserver(function(){
      if(root.classList.contains('vm-pre-lock'))return;
      release.disconnect();drain();
    });
    release.observe(root,{attributes:true,attributeFilter:['class']});
  }
})();
