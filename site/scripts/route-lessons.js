/* Список уроков открывается поверх маршрута и не меняет размеры трассы. */
(function(){
  'use strict';
  var route=document.getElementById('route');
  if(!route)return;
  var dialog=route.querySelector('.rt-dialog');
  if(!dialog||typeof dialog.showModal!=='function')return;

  var title=dialog.querySelector('h3'), label=dialog.querySelector('.rt-dialog-label'),
      body=dialog.querySelector('.rt-dialog-body'), trigger, scrollTop, outsideStart;

  route.querySelector('.rt-tip').hidden=false;
  route.querySelectorAll('.rt-module').forEach(function(button){button.disabled=false;});

  route.addEventListener('click',function(event){
    var button=event.target.closest('.rt-module');
    if(!button||dialog.open)return;
    var number=button.dataset.lessons, lessons=document.getElementById('rt-lessons-'+number);
    if(!lessons)return;

    trigger=button;
    scrollTop=window.scrollY;
    label.textContent='Модуль '+number;
    title.textContent=button.querySelector('b').textContent;
    body.replaceChildren(lessons.content.cloneNode(true));
    dialog.showModal();
    body.scrollTop=0;
  });

  dialog.querySelector('.rt-close').addEventListener('click',function(){dialog.close()});

  dialog.addEventListener('pointerdown',function(event){outsideStart=event.target===dialog;});
  dialog.addEventListener('click',function(event){
    if(outsideStart&&event.target===dialog)dialog.close();
    outsideStart=false;
  });
  dialog.addEventListener('close',function(){
    if(!trigger)return;
    trigger.focus({preventScroll:true});
    if(window.scrollY!==scrollTop)window.scrollTo({top:scrollTop,behavior:'instant'});
    trigger=null;
  });
})();
