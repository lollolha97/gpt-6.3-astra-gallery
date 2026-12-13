(() => {
  'use strict';
  const $ = id=>document.getElementById(id), all = sel=>[...document.querySelectorAll(sel)];
  const {clamp,smooth,frac,series}=window.Polar;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const chapters=[0,1.65,2.72,5.26,8.74,10.33,12.14,13.83];
  const photosAt=[5.26,6.05,6.84];
  const stops=[0,1.65,2.72,3.87,4.61,...photosAt,8.74,10.33,12.14,12.91,13.83];
  const sceneStart=[0,.56,2.17,4.86,7.3,9.25,11.05,13.24];
  const maxP=chapters.at(-1);
  let height=0,width=0,progress=0,selected=0,currentPhoto=0,queued=false;
  const plate=$('calving'),atlas=$('drift'),photos=$('orbital'),graph=$('collapse'),water=$('below');
  const hero=$('start'),finale=$('finish'),nav=document.querySelector('.track-nav');
  const slider=document.querySelector('.scroll-track');
  const copy=all('.chapter'),panes=all('.plate-photo'),tabs=all('[data-shot]');
  const kframes=[
    [.41,.82,1.88,2.18],
    [1.99,2.36,3.02,3.29],
    [3.18,3.51,4.58,4.92],
    [4.73,5.06,5.49,5.75],
    [5.64,5.9,6.25,6.52],
    [6.41,6.69,7.06,7.36],
    [7.22,7.55,9.01,9.33],
    [9.17,9.48,10.78,11.11],
    [10.97,11.29,13.04,13.34]
  ];
  const exposure=(p,a,b,c,d)=>smooth(p,a,b)*(1-smooth(p,c,d));
  function next(r){return Math.sin(r*19.1143+1.81)*11311%1}
  function makeSky(){
    const frag=document.createDocumentFragment();
    for(let i=0;i<78;i++){
      const dot=document.createElement('i'),x=Math.abs(next(i)),y=Math.abs(next(i+877)),sz=Math.abs(next(i+202));
      const glitter=i>45;
      dot.style.left=(glitter?x*91+4:x*70+1)+'%';
      dot.style.top=(glitter?(width<=height?.836:.742)+y*(width<=height?.12:.19):y*.34)*100+'%';
      dot.style.height=(glitter?.8:sz*1.3+.57)+'px';
      dot.style.width=(glitter?3+sz*17:sz*1.3+.57)+'px';
      dot.style.animationDelay=(-i*.687)+'s';
      dot.style.animationDuration=(glitter?1.5+sz*3:2+sz*6)+'s';
      if(glitter)dot.className='glint';
      frag.append(dot);
    }
    document.querySelector('.flecks').replaceChildren(frag);
  }
  function show(element,opacity,active,dy=0){
    const visible=opacity>.001;
    if(!visible && element.dataset.sleeping==='yes')return false;
    element.dataset.sleeping=visible?'no':'yes';
    element.classList.toggle('show',visible);
    element.style.visibility=visible?'visible':'hidden';
    element.style.opacity=opacity.toFixed(4);
    if(dy!==0 || element.style.transform)
      element.style.transform=dy===0?'none':'translateY('+dy.toFixed(2)+'px)';
    if(element.inert===active || !element.hasAttribute('aria-hidden')){
      element.inert=!active;
      element.setAttribute('aria-hidden',active?'false':'true');
    }
    return visible;
  }
  function layer(el,p,a,b,c,d,active){
    return show(el,exposure(p,a,b,c,d),active);
  }
  function draw(){
    queued=false;
    if(!height)return;
    const p=progress=clamp(window.scrollY/height,0,maxP);
    const fx=!motion.matches;
    selected=sceneStart.reduce((v,t,i)=>t<=p?i:v,0);
    if(show(hero,1-smooth(p,.16,.77),selected===0)){
      const t=fx?frac(p,0,.77):0;
      hero.querySelector('.painting').style.transform='scale('+(1+.146*t)+') translateY('+(-2.2*t)+'%)';
      const title=hero.querySelector('.hero-copy');
      title.style.transform='translateY('+(-14*t)+'svh)';
      title.style.opacity=1-smooth(p,.12,.58);
      hero.querySelector('.intro-base').style.opacity=1-smooth(p,0,.31);
    }
    if(layer(plate,p,.255,.75,2.01,2.42,selected===1))Polar.drawCalving(fx?p:1.78);
    if(layer(atlas,p,1.9,2.37,4.7,5.08,selected===2))Polar.drawMap(p);
    if(layer(photos,p,4.66,5.05,7.12,7.49,selected===3)){
      const first=smooth(p,5.58,5.83),second=smooth(p,6.32,6.61);
      const alpha=[1-first,first*(1-second),second];
      currentPhoto=p<5.706?0:p<6.46?1:2;
      const names=['SUOMI NPP  /  VIIRS','NOAA-20  /  VIIRS','TERRA  /  MODIS'];
      $('sat-caption').textContent='NASA  ·  '+names[currentPhoto];
      for(let i=0;i<panes.length;i++){
        const el=panes[i],t=frac(p,photosAt[i]-.4,photosAt[i]+.53);
        el.style.opacity=alpha[i].toFixed(4);
        el.style.visibility=alpha[i]<.001?'hidden':'visible';
        el.style.transform=fx?'scale('+(1+(t-.51)*.057)+')':'none';
        el.setAttribute('aria-hidden',String(i!==currentPhoto));
        tabs[i].setAttribute('aria-current',i===currentPhoto?'true':'false');
        el.querySelector('.traces').style.opacity=fx?smooth(t,0,.35):1;
        const c=el.querySelector('.berg-outline');
        c.style.strokeDasharray='1 1';
        c.style.strokeDashoffset=fx?(1-smooth(t,.02,.395)):0;
      }
    }
    if(layer(graph,p,7.12,7.49,9.08,9.46,selected===4))Polar.drawPlot(p);
    if(layer(water,p,9.03,9.46,10.86,11.32,selected===5))Polar.drawDepth(fx?p:10.54);
    if(layer($('lateDrift'),p,10.84,11.25,13.09,13.45,selected===6)){
      const day=Math.round(1251+123*frac(p,11.31,12.91));
      Polar.drawFragments(day);
    }
    if(show(finale,smooth(p,13.03,13.47),selected===7)){
      const t=fx?1-smooth(p,13.03,13.83):0;
      finale.querySelector('.painting').style.transform='scale('+(1+.126*t)+')';
      const end=finale.querySelector('.end-copy');
      end.style.opacity=smooth(p,13.21,13.63);
      end.style.transform='translateY('+(8*t)+'svh)';
    }
    for(let i=0;i<copy.length;i++){
      const [a,b,c,d]=kframes[i];
      const op=exposure(p,a,b,c,d);
      const shift=fx?.087*height*(1-smooth(p,a,b)-smooth(p,c,d)):0;
      show(copy[i],op,op>.44,shift);
    }
    $('ch2b').style.setProperty('--bars',smooth(p,3.34,3.96));
    $('ch5').style.setProperty('--reveal',(smooth(p,9.28,10.09)*100)+'%');
    if(show(nav,exposure(p,.52,.81,13.11,13.36),selected>0&&selected<7)){
      const advance=series(p,[[.88,0],[2.17,.2],[4.86,.4],[7.3,.6],[9.25,.8],[11.05,1]]);
      nav.style.setProperty('--advance',advance);
      nav.querySelectorAll('button[data-go]').forEach(btn=>{
        btn.classList.toggle('past',Number(btn.dataset.go)<=selected);
        btn.setAttribute('aria-current',Number(btn.dataset.go)===selected?'true':'false');
      });
    }
  }
  function repaint(){
    if(queued)return;
    queued=true;
    requestAnimationFrame(draw);
  }
  function layout(){
    const before=height?window.scrollY/height:0;
    const oldHeight=height;
    width=window.innerWidth;height=window.innerHeight;
    document.documentElement.style.setProperty('--frame-h',height+'px');
    slider.style.height=Math.ceil(height*(maxP+1))+'px';
    Polar.resize(width,height,window.devicePixelRatio);
    makeSky();
    if(oldHeight && oldHeight!==height)window.scrollTo(0,Math.round(before*height));
    draw();
  }
  function go(target){
    if($('panel').open)$('panel').close();
    if($('viewer').open)$('viewer').close();
    document.documentElement.classList.remove('locked');
    const top=Math.round(clamp(target,0,maxP)*height);
    window.scrollTo({top,left:0,behavior:motion.matches?'instant':'smooth'});
  }
  function turn(forward){
    let step=(forward?stops:stops.slice().reverse()).find(v=>forward?v>progress+.08:v<progress-.08);
    go(step??(forward?maxP:0));
  }
  $('forward').addEventListener('click',()=>turn(true));
  $('back').addEventListener('click',()=>turn(false));
  all('[data-go]').forEach(btn=>btn.addEventListener('click',e=>{
    e.preventDefault();
    go(chapters[Number(btn.dataset.go)]);
  }));
  tabs.forEach((btn,i)=>btn.addEventListener('click',()=>go(photosAt[i])));
  $('scrubber').addEventListener('input',e=>{
    const u=(Number(e.target.value)-1251)/123;
    window.scrollTo({top:Math.round((11.31+1.60*u)*height),behavior:'instant'});
  });
  const panel=$('panel'),viewer=$('viewer');
  function showPanel(mode){
    const title={'menu-list':'목차',sources:'출처와 해설','table-view':'A68A 관측표'};
    $('panel-title').textContent=title[mode];
    all('.dialog-view').forEach(item=>item.hidden=item.id!==mode);
    all('.chapter-list button').forEach(btn=>btn.setAttribute('aria-current',Number(btn.dataset.go)===selected?'true':'false'));
    if(!panel.open)panel.showModal();
    document.documentElement.classList.add('locked');
    panel.querySelector('.dialog-body').scrollTop=0;
    panel.querySelector('.close').focus({preventScroll:true});
  }
  $('contents').onclick=()=>showPanel('menu-list');
  document.querySelector('.skip').onclick=e=>{e.preventDefault();showPanel('menu-list')};
  all('[data-menu]').forEach(b=>b.onclick=()=>showPanel('menu-list'));
  all('[data-sources]').forEach(b=>b.onclick=()=>showPanel('sources'));
  $('numbers').onclick=()=>showPanel('table-view');
  for(const dlg of [panel,viewer]){
    dlg.addEventListener('close',()=>document.documentElement.classList.remove('locked'));
    dlg.addEventListener('click',e=>{
      if(e.target!==dlg)return;
      const rect=dlg.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dlg.close();
    });
  }
  const pictures=[
    ['larsen','2017.09.16','라르센 C 빙붕과 A68A 사이로 벌어진 틈','Joshua Stevens · USGS / Landsat 8 OLI'],
    ['near','2020.12.14','사우스조지아섬 남서쪽의 A68A','Lauren Dauphin · Suomi NPP / VIIRS'],
    ['january','2021.01.11','섬의 남쪽에 남은 본체와 두 조각','Lauren Dauphin · NOAA-20 / VIIRS'],
    ['february','2021.02.12','구름 사이로 드러난 여러 빙산','Lauren Dauphin · Terra / MODIS']
  ];
  let photoIndex=0;
  function setPhoto(i){
    photoIndex=(i+pictures.length)%pictures.length;
    const [file,date,desc,credit]=pictures[photoIndex];
    $('photo-title').textContent='위성사진　'+date;
    $('photo-desc').textContent=desc;
    $('photo-credit').textContent='NASA Earth Observatory · '+credit;
    $('photo-count').textContent=(photoIndex+1)+' / '+pictures.length;
    const img=$('source-photo');
    img.alt=desc;img.src='assets/'+file+'.webp';
    img.classList.remove('zoomed');
    img.setAttribute('aria-pressed','false');
    img.setAttribute('aria-label',desc+' · 확대 또는 축소');
    img.parentElement.scrollTo(0,0);
    if(!viewer.open)viewer.showModal();
    document.documentElement.classList.add('locked');
  }
  function toggleZoom(img,event){
    if(!img.naturalWidth)return;
    const box=img.getBoundingClientRect(),parent=img.parentElement;
    const scale=Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight);
    const fx=event?clamp(.5+(event.clientX-box.left-box.width/2)/(img.naturalWidth*scale)):.5;
    const fy=event?clamp(.5+(event.clientY-box.top-box.height/2)/(img.naturalHeight*scale)):.5;
    const magnify=img.classList.toggle('zoomed');
    img.setAttribute('aria-pressed',String(magnify));
    if(magnify)parent.scrollTo(fx*img.clientWidth-parent.clientWidth/2,fy*img.clientHeight-parent.clientHeight/2);
    else parent.scrollTo(0,0);
  }
  $('source-photo').addEventListener('click',e=>toggleZoom(e.currentTarget,e));
  $('source-photo').addEventListener('keydown',e=>{
    const img=e.currentTarget;
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();toggleZoom(img);return;
    }
    const movement={ArrowUp:[0,-65],ArrowDown:[0,65],ArrowLeft:[-65,0],ArrowRight:[65,0]};
    if(img.classList.contains('zoomed')&&movement[e.key]){
      e.preventDefault();img.parentElement.scrollBy(...movement[e.key]);
    }
  });
  $('prev-photo').onclick=()=>setPhoto(photoIndex-1);
  $('next-photo').onclick=()=>setPhoto(photoIndex+1);
  $('inspect').onclick=()=>setPhoto(currentPhoto+1);
  all('[data-photo]').forEach(btn=>btn.onclick=()=>setPhoto(Number(btn.dataset.photo)));
  addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||panel.open||e.target===$('scrubber'))return;
    const forward=e.key==='ArrowRight',back=e.key==='ArrowLeft';
    if(forward||back){
      e.preventDefault();
      if(viewer.open)setPhoto(photoIndex+(forward?1:-1));
      else turn(forward);
    }
  });
  const sound=$('sound'),audio=$('ambience');
  let soundAction=0;
  function updateSound(){
    const playing=!audio.paused;
    const action=playing?'끄기':'켜기';
    sound.setAttribute('aria-pressed',String(playing));
    sound.setAttribute('aria-label','배경음 '+action);
    $('sound-label').textContent='소리 '+action;
  }
  sound.onclick=async()=>{
    const request=++soundAction;
    if(audio.paused){
      try{await audio.play()}catch(error){
        // A second tap may cancel the pending play() call before decoding finishes.
        if(request!==soundAction)return;
        if(error.name==='AbortError'){updateSound();return;}
        sound.setAttribute('aria-pressed','false');
        $('sound-label').textContent='재생 불가';
        sound.setAttribute('aria-label','배경음을 재생할 수 없습니다');
      }
    } else audio.pause();
  };
  audio.addEventListener('play',updateSound);
  audio.addEventListener('pause',updateSound);
  all('.berg-outline').forEach(e=>e.setAttribute('pathLength','1'));
  addEventListener('resize',layout,{passive:true});
  addEventListener('scroll',repaint,{passive:true});
  addEventListener('pageshow',repaint);
  motion.addEventListener('change',repaint);
  layout();
  Promise.all([Polar.ready,document.fonts.ready]).then(()=>{
    Polar.resize(width,height,window.devicePixelRatio);
    draw();document.body.dataset.ready='true';
  });
})();
