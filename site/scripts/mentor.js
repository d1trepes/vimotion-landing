/* Положение команды и пройденный отрезок следуют за прокруткой. */
(function(){
  'use strict';
  var track=document.querySelector('.mn-track');
  if(!track||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var line=track.querySelector('.mn-line'),marker=track.querySelector('.mn-car'),
      header=document.querySelector('.hdr'),frame=0,visible=false;
  function update(){
    frame=0;
    var height=window.vmVH||innerHeight;
    var box=track.getBoundingClientRect();
    var middle=box.top+line.offsetTop;
    // Более длинный ход даёт постоянную скорость от появления шкалы до финиша.
    var start=height*.98;
    var finish=Math.max(height*.16,(header?header.offsetHeight:0)+marker.offsetHeight*.68);
    var progress=(start-middle)/Math.max(1,start-finish);
    track.style.setProperty('--progress',Math.max(0,Math.min(1,progress)));
  }
  function schedule(){if(visible&&!frame)frame=requestAnimationFrame(update)}
  var observer=new IntersectionObserver(function(entries){
    visible=entries[0].isIntersecting;
    if(visible)update();
    else track.style.setProperty('--progress',entries[0].boundingClientRect.bottom<0?1:0);
  });
  update();observer.observe(track);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('vmviewport',schedule);
})();
