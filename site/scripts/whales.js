/* Сцена остаётся на месте, пока прокрутка проходит вступление и три подписи. */
(function(){
  'use strict';
  var section=document.getElementById('how');
  if(!section||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var run=section.querySelector('.wh-run'), content=section.querySelector('.wh-in'),
      picture=section.querySelector('.wh-pic'), image=section.querySelector('.wh-img'),
      header=document.querySelector('.hdr');
  var captions=[section.querySelector('.wh-sub')].concat([].slice.call(section.querySelectorAll('.wh-it')));
  var centers=[48,15.5,48,80], active=0, pinned=false, frame=0, headerHeight=0;

  function viewport(){return window.vmVH||innerHeight}
  function update(){
    frame=0;
    if(!pinned)return;
    var box=run.getBoundingClientRect();
    var distance=Math.max(1,box.height-viewport()+headerHeight);
    var progress=(headerHeight-box.top)/distance;
    var index=progress<.31?0:progress<.55?1:progress<.78?2:3;
    if(index===active)return;
    active=index;
    captions.forEach(function(caption,i){caption.classList.toggle('on',i===index)});
    image.style.setProperty('--sx',centers[index]);
    image.classList.toggle('is-lit',index>0);
  }
  function schedule(){if(pinned&&!frame)frame=requestAnimationFrame(update)}
  function layout(){
    picture.style.removeProperty('--wh-width');
    section.classList.add('js');
    headerHeight=header?header.offsetHeight:0;
    var compact=matchMedia('(max-width:720px), (max-height:680px)').matches;
    var available=viewport()-headerHeight-(compact?20:52)-2;
    var size=picture.getBoundingClientRect();
    var width=(available-content.offsetHeight+size.height)*1100/585;
    if(width>=Math.min(180,size.width)&&width<size.width){
      picture.style.setProperty('--wh-width',Math.floor(width)+'px');
    }
    pinned=content.offsetHeight<=available;
    if(!pinned)picture.style.removeProperty('--wh-width');
    section.classList.toggle('pin',pinned);
    section.classList.toggle('js',pinned);
    schedule();
  }
  layout();
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('vmviewport',layout);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
})();
