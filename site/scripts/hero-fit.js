/* Общая геометрия живого портрета и постера. Просветы измеряются до силуэта. */
(function(){
  'use strict';
  var hero=document.getElementById('hero');
  if(!hero)return;
  var frame=hero.querySelector('.hero-in'), art=hero.querySelector('.hero-visual'),
      pt=hero.querySelector('.pt'), copy=hero.querySelector('.copy'), stats=hero.querySelector('.stats');
  var stacked=matchMedia('(max-width:740px)');
  var side=matchMedia('(max-width:1180px), (max-aspect-ratio:13/10)');
  var aspect=744/690, markRatio=471/1600;
  /* Границы альфа-канала постера с шагом в 5% высоты. */
  var silhouette=[[.5,.5],[.5,.5],[.386,.625],[.345,.664],[.324,.69],[.31,.706],[.305,.714],
    [.305,.715],[.305,.696],[.321,.687],[.364,.657],[.38,.628],[.36,.649],[.251,.753],
    [.163,.841],[.12,.891],[.095,.911],[.078,.929],[.062,.94],[.055,.949],[.044,.956]];
  var pending=0;

  function extent(start,end,side){
    if(end<.055||start>1)return null;
    start=Math.max(.055,start);
    end=Math.min(1,end);
    function at(y){
      var pos=y*20, row=Math.min(19,Math.floor(pos)), t=pos-row;
      return silhouette[row][side]+(silhouette[row+1][side]-silhouette[row][side])*t;
    }
    var edge=side?Math.max:Math.min;
    var x=edge(at(start),at(end));
    for(var i=Math.ceil(start*20);i<=end*20;i++)x=edge(x,silhouette[i][side]);
    return x;
  }

  function textLines(element){
    var range=document.createRange(), walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT), lines=[], text;
    while((text=walker.nextNode())){
      if(!text.data.trim())continue;
      range.selectNodeContents(text);
      Array.prototype.push.apply(lines,range.getClientRects());
    }
    return lines;
  }

  function setPixels(name,value){frame.style.setProperty(name,Math.round(value)+'px');}
  function clearLayout(){
    ['--hero-mark-top','--hero-mark-width','--hero-portrait-height','--hero-portrait-x'].forEach(function(prop){
      frame.style.removeProperty(prop);
    });
  }

  function compose(){
    clearLayout();
    if(stacked.matches)return;

    var portraitHeight=pt.offsetHeight, box=art.getBoundingClientRect();
    if(!portraitHeight||!box.width)return;
    var tablet=side.matches, text=textLines(copy), rec=stats.getBoundingClientRect();
    if(tablet)text.push(rec);
    var gutter=Math.max(11,box.width*.010), center=box.width*(tablet ? .77 : .50);
    var artFloor=box.bottom, fit;

    for(var scale=1;scale>=.69;scale-=.035){
      var height=portraitHeight*scale, width=height*aspect, x=box.left+center-width/2, y=artFloor-height;
      var leftGap=Infinity;
      text.forEach(function(line){
        var edge=extent((line.top-y)/height,(line.bottom-y)/height,0);
        if(edge!==null)leftGap=Math.min(leftGap,x+edge*width-line.right);
      });
      if(!isFinite(leftGap))leftGap=x+width*.28-copy.getBoundingClientRect().right;
      var low=Math.max(-box.width*.085,gutter-leftGap);
      var high, target;
      if(tablet){
        var faceRight=x+extent(.055,.60,1)*width;
        high=Math.min(box.width*.10,innerWidth-gutter-faceRight);
        target=0;
      }else{
        var right=extent((rec.top-y)/height,(rec.bottom-y)/height,1);
        var rightGap=rec.left-(x+(right===null ? .95 : right)*width);
        high=Math.min(box.width*.16,rightGap-gutter);
        target=(rightGap-leftGap)/2;
      }
      fit={height:height,x:center+Math.min(high,Math.max(low,target))};
      if(low<=high)break;
    }

    setPixels('--hero-portrait-height',fit.height);
    setPixels('--hero-portrait-x',fit.x);
    var copyTop=copy.getBoundingClientRect().top;
    var ceiling=Math.max(24,Math.min(copyTop,rec.top)-box.top-gutter);
    var markWidth=Math.min(box.width,ceiling/markRatio);
    var markHeight=markWidth*markRatio;
    var hairTop=artFloor-fit.height*.945;
    var top=tablet?Math.min(box.height*.24,ceiling-markHeight,Math.max(0,hairTop-box.top-markHeight*.83)):0;
    setPixels('--hero-mark-width',markWidth);
    setPixels('--hero-mark-top',top);
  }

  function sync(){
    pending=0;
    compose();
    hero.style.setProperty('--hero-height',hero.offsetHeight+'px');
    if(window.vmLive&&window.vmLive.relayout)window.vmLive.relayout();
  }
  function queue(){if(!pending)pending=requestAnimationFrame(sync);}
  sync();
  document.documentElement.classList.add('vm-fit');
  if(window.ResizeObserver){
    var observer=new ResizeObserver(queue);
    [hero,copy,stats].forEach(function(element){observer.observe(element);});
  }
  addEventListener('vmviewport',queue);
  addEventListener('resize',queue,{passive:true});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(queue);
})();
