/* Блок 3. Видео + бегущая строка
   1) Вау-момент: обложка при прокрутке вырастает с 88% до 100% (--p от 0 до 1).
      0, когда верх рамки у низа окна; 1, когда карточка поднялась на 45% высоты окна.
   2) Плеер: видео грузится только по клику на play, обложка меняется на <video> с controls.
   При prefers-reduced-motion карточка сразу в полном размере. */
(function(){
  'use strict';
  var card=document.getElementById('les-card');
  if(!card)return;

  /* ---------- плеер ---------- */
  var btn=card.querySelector('.les-play');
  function play(){
    if(card.classList.contains('is-on'))return;
    var v=document.createElement('video');
    v.src=card.getAttribute('data-src');
    v.controls=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
    v.addEventListener('loadeddata',function(){v.classList.add('has-frame')},{once:true});
    v.addEventListener('error',function(){
      v.remove();card.classList.remove('is-on');btn.focus({preventScroll:true});
    },{once:true});
    card.appendChild(v);card.classList.add('is-on');
    var p=v.play();if(p&&p.catch)p.catch(function(){});
    v.focus({preventScroll:true});
  }
  if(btn)btn.addEventListener('click',play);
  card.addEventListener('click',function(e){if(e.target===card)play()});

  var frame=card.parentNode, inset=frame.parentNode, arrow=frame.querySelector('.les-arrow');
  if(arrow){
    function fitArrows(){
      var left=frame.offsetLeft,right=inset.clientWidth-left-frame.offsetWidth;
      // При полном масштабе оставляем место для отступа и поворота стрелки.
      inset.classList.toggle('has-arrow-space',Math.min(left,right)>=arrow.offsetWidth+10);
    }
    fitArrows();
    if('ResizeObserver' in window)new ResizeObserver(fitArrows).observe(inset);
    else addEventListener('vmviewport',fitArrows);
  }

  /* ---------- рост обложки ---------- */
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var tick=0,last=-1;
  function upd(){
    tick=0;
    var r=frame.getBoundingClientRect(),vh=window.vmVH||innerHeight||1;
    if(r.top>vh*1.2||r.bottom<-vh*.2)return;
    var p=(vh-r.top)/(vh*.45);
    p=Math.max(0,Math.min(1,p));
    p=1-Math.pow(1-p,2);
    p=Math.round(p*1000)/1000;
    if(p!==last){last=p;frame.style.setProperty('--p',p)}
  }
  function on(){if(!tick)tick=requestAnimationFrame(upd)}
  addEventListener('scroll',on,{passive:true});addEventListener('vmviewport',on);
  frame.style.setProperty('--p',0);upd();
})();
