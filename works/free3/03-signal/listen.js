'use strict';
(()=>{
 const $=q=>document.querySelector(q),canvas=$('canvas'),stage=$('main'),loader=$('#loader');
 const record=new URLSearchParams(location.search).has('studio');
 const {min,max,round,abs}=Math;
 const clamp=x=>max(0,min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
 const raw=PrintReader.fromText(window.NIGHTLINE);
 window.NIGHTLINE=null;
 let pcm=PrintReader.decode(raw),panel=nightPanel(canvas,pcm);
 let small=false,vol=.72,ratio=.5,goal=.5,mode='both',playing=false,source=null,audio=null,buffer,main;
 let marker=0,held='',drag=null,dirty=true,toastTimer,last=performance.now(),routes=[],startTime=0,focusTime=0,startMix=.5;
 const controls=[...document.querySelectorAll('.control')];
 function info(str,duration=3900){
   clearTimeout(toastTimer);$('output').textContent=str;
   toastTimer=setTimeout(()=>$('output').textContent='',duration);
 }
 function size(width=innerWidth,height=innerHeight){
   small=!record&&width/height<1.14;
   const {layout,w,h}=panel.place(small);
   let k=min(width/w,height/h);
   let cw=w*k,ch=h*k;
   if(record){cw=width;ch=height}
   const d=record?1:min(devicePixelRatio*1.2,3,Math.sqrt(3800000/(cw*ch)));
   stage.style.width=cw+'px';stage.style.height=ch+'px';
   canvas.width=round(d*cw);canvas.height=round(ch*d);
   for(let el of controls){
     const v=layout[el.id];
     el.hidden=!v;
     if(!v)continue;
     const [x,y,a,b]=v;
     Object.assign(el.style,{left:x/w*100+'%',top:y/h*100+'%',width:a/w*100+'%',height:b/h*100+'%'});
   }
   $('#glass').title=small?'막차 듣기':'가로로 끌어 풍경 나누기';
   $('#glass').setAttribute('role',small?'button':'slider');
   $('#glass').setAttribute('aria-label',small?'막차 듣기':'두 풍경의 경계');
   dirty=true;
 }
 function createBuffer(){
   if(!audio)return;
   buffer=audio.createBuffer(2,pcm.num,pcm.rate);
   buffer.copyToChannel(pcm.l,0);buffer.copyToChannel(pcm.r,1);
 }
 function graph(){
   if(!audio){
     audio=new AudioContext();
     // Matrix rows are the two output channels. At the midpoint this is the identity.
     // The end stops are (L+R)/2 and (L-R)/2 with side listening gain compensation.
     const split=audio.createChannelSplitter(2),merge=audio.createChannelMerger(2);
     for(let i=0;i<2;i++)for(let j=0;j<2;j++){
        const a=audio.createGain();split.connect(a,j);a.connect(merge,0,i);routes.push(a);
     }
     main=audio.createGain();merge.connect(main).connect(audio.destination);
     graph.input=split;createBuffer();monitor();
   }
   audio.resume().catch(()=>info('재생 버튼을 다시 눌러 주세요.'));
 }
 function monitor(){
   if(!audio)return;
   const a=max(0,(ratio-.5)*2),b=max(0,(.5-ratio)*2),c=1-a-b;
   const p=.5*a+.735*b,q=.5*a-.735*b;
   [p+c,q,p,q+c].forEach((n,i)=>routes[i].gain.setTargetAtTime(n,audio.currentTime,.019));
   main.gain.setTargetAtTime(vol,audio.currentTime,.024);
 }
 function timestamp(){
   return playing?((audio.currentTime-startTime)%pcm.duration+pcm.duration)%pcm.duration:marker;
 }
 function stopSource(){
   if(source){source.stop();source.disconnect();source=null}
 }
 function trigger(){
   graph();stopSource();
   source=audio.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(graph.input);
   startTime=audio.currentTime-marker;source.start(0,marker);playing=true;
 }
 function toggle(){
   if(playing){marker=timestamp();stopSource();playing=false}
   else trigger();
   sync();
 }
 function seek(v){
   marker=min(pcm.duration-1/pcm.rate,max(0,v));
   if(playing)trigger();
   dirty=true;
 }
 function sync(){
   $('#play').setAttribute('aria-label',playing?'일시 정지':'재생');
   $('#play').title=(playing?'일시 정지':'재생')+' · Space';
   $('#seek').setAttribute('aria-valuemax',pcm.duration.toFixed(3));
   $('#volume').setAttribute('aria-valuenow',round(vol*100));
   for(let k of ['city','both','sea'])$('#'+k).setAttribute('aria-pressed',mode===k);
   dirty=true;
 }
 function dial(v){
   vol=clamp(v);monitor();sync();
 }
 function choose(name,andPlay=true){
   mode=name;goal=name==='city'?1:name==='sea'?0:.5;
   focusTime=performance.now();startMix=ratio;
   if(andPlay&&!playing)trigger();sync()
 }
 function fraction(e,el){
   const b=el.getBoundingClientRect();return clamp((e.clientX-b.left)/b.width)
 }
 function manual(v){
   ratio=goal=clamp(v);
   mode=ratio>.995?'city':ratio<.005?'sea':'both';monitor();sync();
 }
 function move(e){
   if(!drag)return;
   const f=fraction(e,drag.el);
   if(drag.id==='seek'){seek(pcm.duration*f)}
   else if(drag.id==='glass')manual(f);
   else if(drag.id==='volume')dial(drag.prev+(e.clientX-drag.x-e.clientY+drag.y)/drag.el.offsetWidth*.84);
 }
 function reset(data){
   stopSource();playing=false;pcm=data;panel.set(data);createBuffer();
   marker=0;manual(.5);sync();
 }
 function tick(now){
   if(drag===null&&goal!==ratio){
     const u=(now-focusTime)/680;
     ratio=u>=1?goal:startMix+(goal-startMix)*ease(u);monitor();dirty=true;
   }
   if((playing||dirty)&&!document.hidden){
     const t=timestamp();
     panel.draw(t,ratio,playing,vol,held);dirty=false;
     $('#seek').setAttribute('aria-valuenow',t.toFixed(2));
     $('#glass').setAttribute('aria-valuenow',round(ratio*100));
   }
   last=now;requestAnimationFrame(tick);
 }
 window.exhibit={canvas,panel,size,paint:panel.draw,movie:panel.film,duration:pcm.duration,
    get view(){return {mode,ratio,playing,vol,time:timestamp(),rate:pcm.rate,channels:pcm.channels,graph:audio?.state||'idle',levels:routes.map(x=>x.gain.value)}}};
 size();loader.hidden=true;sync();
 if(record){panel.film(0);return}
 $('#play').onclick=toggle;$('#back').onclick=()=>seek(0);
 for(let key of ['city','both','sea'])$('#'+key).onclick=()=>choose(key);
 $('#below').onclick=()=>choose('sea');
 $('#glass').onclick=()=>{if(small)choose('city')};
 for(let id of ['seek','glass','volume']){
   const el=$('#'+id);
   el.onpointerdown=e=>{
     if(small&&id==='glass')return;
     el.setPointerCapture(e.pointerId);drag={id,el,x:e.clientX,y:e.clientY,prev:vol};move(e);
   };
   el.onpointermove=move;el.onlostpointercapture=()=>drag=null;
   el.onkeydown=e=>{
     if(id==='glass'&&small&&['Space','Enter'].includes(e.code)){e.preventDefault();choose('city');return}
     if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.code))return;
     e.preventDefault();
     const d=['ArrowLeft','ArrowDown'].includes(e.code)?-1:1;
     if(id==='volume')dial(vol+.05*d);
     if(id==='glass')manual(ratio+.05*d);
     if(id==='seek')seek(timestamp()+d);
   }
 }
 for(let el of controls){
    el.addEventListener('pointerdown',()=>{held=el.id;dirty=true});
 }
 addEventListener('pointerup',()=>{held='';dirty=true});
 addEventListener('pointercancel',()=>{held='';dirty=true;drag=null});
 $('#open').onclick=()=>{$('#file').value='';$('#file').click()};
 $('#file').onchange=async e=>{
   const f=e.target.files[0];if(!f)return;
   try{
      if(f.size>25*1024**2)throw Error('1분 이내의 16비트 WAV 파일을 선택하세요.');
      loader.hidden=false;await new Promise(done=>requestAnimationFrame(done));
      const next=PrintReader.decode(await f.arrayBuffer());reset(next);
      info(f.name+' 열림 · R 키로 원본 복원'+(next.channels===1?' · 모노라 차신호는 비어 있습니다.':''));
   }catch(err){info(err.message,5600)}
   finally{loader.hidden=true}
 };
 const originalURL=URL.createObjectURL(new Blob([raw],{type:'audio/wav'}));
 $('#download').href=originalURL;
 $('#download').onclick=()=>info('원본 WAV를 다시 열면 두 풍경을 재현할 수 있습니다.');
 addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented)return;
   if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();toggle()}
   if(e.code==='Digit0'||e.code==='Home')seek(0);
   const d={Digit1:'city',Digit2:'both',Digit3:'sea'}[e.code];if(d)choose(d);
   if(e.code==='KeyR'){reset(PrintReader.decode(raw));info('원본을 다시 읽었습니다.')}
 });
 addEventListener('resize',()=>size());
 requestAnimationFrame(tick);
 info(small?'재생을 누르거나 풍경 하나를 골라 들어 보세요.':'화면을 좌우로 끌거나 막차와 심해를 번갈아 눌러 보세요.',5500);
})();
