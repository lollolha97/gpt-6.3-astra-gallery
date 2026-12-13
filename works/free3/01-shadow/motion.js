'use strict';
(()=>{
const $=s=>document.querySelector(s), canvas=$('canvas'), audio=$('audio');
const params=new URLSearchParams(location.search),record=params.has('studio');
const {sin,cos,PI,min,max,abs}=Math;
const clamp=x=>min(1,max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const ease=x=>clamp(x)**3*(10+clamp(x)*(6*clamp(x)-15));
const field=ShadowScore.build();
let gl;
function error(e){
 console.error(e);
 const box=$('#fail');box.innerHTML='이 브라우저에서 WebGL 2를 시작할 수 없습니다.<br><br><a href="../media/01-shadow.mp4">대신 영상으로 보기 ↗</a>';
 box.hidden=false;box.style.display='grid';
}
try{gl=makeGrotto(canvas)}catch(e){error(e);return}
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,sound=false,time=0,clock=0;
let angle=.5,goal=angle,drag=null,solo=0,jump=-12,jumpScale=0;
let dirty=true,locked=false,track=false,selected=Math.round(field.count*.495),lastView,stacked;
function size(w=innerWidth,h=innerHeight){
 const d=record?1:min(devicePixelRatio,2.7,Math.sqrt(3800000/(w*h)));
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);dirty=true;
 stacked=null;
 if(!record&&h>1.38*w+185){
   const hh=Math.floor(min(.685*w,(h-200)/3)*d);
   const base=Math.round((h*d-3*hh)*.5+23*d);
   stacked={h:hh,base};
   document.body.classList.add('portrait');
 }else document.body.classList.remove('portrait');
}
size();
const fx=new Float32Array(field.count*4);
const frac=x=>x-Math.floor(x);
for(let i=0;i<fx.length;i+=4){
 const r=frac(37.2371*sin(i*191.52+5.04)),a=i*45.13;
 fx[i]=cos(a)*(1.3+2.4*r);
 fx[i+1]=2.1*sin(141.1*i+2.4);
 fx[i+2]=sin(a)*(.8+2.74*r);fx[i+3]=r;
}
function scatter(points,t,d){
 for(let i=0;i<points.length;i+=4){
   const a=d*(.42+.58*fx[i+3]),r=fx[i+3]*2+t*1.1;
   points[i]=points[i]*(1-.72*d)+a*(cos(r)*fx[i]-sin(r)*fx[i+2]);
   points[i+1]=3+(points[i+1]-3)*(1-.48*d)+a*(fx[i+1]+sin(t*3+fx[i])*.57);
   points[i+2]=points[i+2]*(1-.72*d)+a*(sin(r)*fx[i]+cos(r)*fx[i+2]);
 }
}
function paint(t,a=.5,d=0,zoom=1,el=0,beam=track?1:0){
 const aspect=canvas.width/(stacked?.h||canvas.height);
 const wave=t*PI/6;
 const reveal=sin(a*PI)**1.55;
 const A=a*PI*.5,E=(.127+.028*sin(wave)+el)*reveal;
 const span=max(7.26+8.55*reveal,(4.6+3.25*reveal)*aspect)*zoom;
 const points=field.frame(t);
 if(d>0.0001)scatter(points,t,d);
 const base=3+(E*.88-.094)*reveal;
 lastView={points,A,E,span,base};
 if(stacked){
   const {h,base:y}=stacked;
   gl.render(t,points,A,E,span,base,beam,selected,{h,y:y+h});
   gl.render(t,points,PI*.5,0,max(6,3.67*aspect),3,beam,selected,{h,y:y+2*h+2,again:true});
   gl.render(t,points,0,0,max(6.83,3.67*aspect),3,beam,selected,{h,y:y-2,again:true});
 }else gl.render(t,points,A,E,span,base,beam,selected);
 return field.count;
}
function movie(t){
 let a=.5+.009*sin(t*PI/6);
 const g=(start,duration)=>ease((t-start)/duration);
 a=a*(1-g(2.35,2.6))+(g(2.35,2.6)-g(6.85,3.15))+.5*(g(6.85,3.15)-g(11,3.2))+(.5+.009*sin(t*PI/6))*g(16.15,2.75);
 const burst=ease((t-19.05)/1.24)*(1-ease((t-20.45)/2.6));
 const z=1-.13*(g(4.75,1.7)-g(6.5,1.6))-.10*(g(13.75,1.62)-g(15.8,1.6));
 return paint(t,a,burst,z,.028*sin(t*PI/3),smooth((t-9.35)/.46)*(1-smooth((t-11.12)/.54)));
}
window.exhibit={paint,movie,size,canvas,field,renderer:gl,duration:24};
if(record){document.body.classList.add('record');paint(0);return}
function updateButtons(){
 document.querySelectorAll('[data-a]').forEach(btn=>btn.setAttribute('aria-pressed',Math.abs(+btn.dataset.a-goal)<.125));
 for(const [s,p,v] of [['#pause',!playing,playing?'일시 정지':'재생'],['#sound',sound,sound?'소리 끄기':'소리 켜기']]){
   const button=$(s);button.setAttribute('aria-pressed',p);button.setAttribute('aria-label',v);
 }
 if(playing&&sound){if(audio.paused){audio.currentTime=time%24;audio.play().catch(()=>{sound=false;updateButtons()})}}
 else audio.pause();
}
function turn(a){
 goal=clamp(a);locked=true;dirty=true;updateButtons();$('.hint').classList.add('hide');
}
document.querySelectorAll('[data-a]').forEach(btn=>btn.onclick=()=>turn(+btn.dataset.a));
$('#track').onclick=()=>{
 track=!track;dirty=true;$('#track').setAttribute('aria-pressed',track);
 if(track){
   $('.hint').textContent='구슬을 눌러 두 그림자에서 같은 점을 찾으세요';$('.hint').classList.remove('hide');
   setTimeout(()=>$('.hint').classList.add('hide'),4800);
 }else $('.hint').classList.add('hide');
};
function pick(x,y){
 if(!lastView)return;
 let {points,A,E,span,base}=lastView,mid=innerHeight*.5;
 if(stacked){
   const {h,base:yy}=stacked,r=canvas.height/innerHeight;
   const row=min(2,max(0,Math.floor((canvas.height-y*r-yy)/h)));
   mid=innerHeight-(yy+(row+.5)*h)/r;
   if(row!==1){base=3;E=0;A=row===2?PI*.5:0;span=max(row===2?6:6.83,3.67*canvas.width/h)}
 }
 const u=(x/innerWidth-.5)*span,v=(mid-y)*span/innerWidth;
 let best=.32**2;
 for(let j=0;j<points.length;j+=4){
   const dx=points[j]*cos(A)-points[j+2]*sin(A)-u;
   const dy=(points[j+1]-base)*cos(E)-sin(E)*(points[j]*sin(A)+points[j+2]*cos(A))-v;
   const cost=dx*dx+dy*dy;
   if(cost<best){selected=j/4;best=cost;dirty=true}
 }
}
function burst(){
 if(clock-jump<.35)return;
 jump=clock;jumpScale=solo;dirty=true;
}
$('#burst').onclick=burst;
$('#pause').onclick=()=>{playing=!playing;updateButtons()};
$('#sound').onclick=()=>{sound=!sound;updateButtons()};
$('#full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>document.body.classList.toggle('clean'));else document.body.classList.toggle('clean')};
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest('button,a')&&['Enter','Space'].includes(e.code))return;
 const map={Space:'#pause',KeyF:'#full',KeyM:'#sound',KeyL:'#track',Enter:'#burst'};
 if(map[e.code]){e.preventDefault();$(map[e.code]).click()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();turn(Math.round((goal+(e.code==='ArrowLeft'?.5:-.5))*2)/2)}
 if(e.code==='KeyH')document.body.classList.toggle('clean');
 if(e.code==='Escape')document.body.classList.remove('clean');
});
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,a:angle};turn(angle);if(track)pick(e.clientX,e.clientY)};
canvas.onpointermove=e=>{if(drag)turn(drag.a+(e.clientX-drag.x)/innerWidth*1.44)};
canvas.onlostpointercapture=()=>{drag=null};
canvas.onclick=()=>{document.body.classList.remove('clean')};
canvas.ondblclick=burst;
addEventListener('resize',()=>size());
canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
canvas.addEventListener('webglcontextrestored',()=>{gl=makeGrotto(canvas);dirty=true});
let last=performance.now();
function tick(now){
 const dt=min(.09,(now-last)*.001);last=now;
 if(!document.hidden){
  if(playing)time+=dt;clock+=dt;
  if(abs(goal-angle)>.0001){
    angle+=(goal-angle)*(1-Math.exp(-dt*(drag?23:5.3)));dirty=true;
  }else angle=goal;
  if(clock-jump<4.3){
    const r=clock-jump;
    solo=(jumpScale+(1-jumpScale)*smooth(r/1.2))*(1-ease((r-1.26)/2.86));dirty=true;
  }
  if(playing||dirty){
    paint(time,angle+(locked?0:.008*sin(PI*time/6)),solo);
    dirty=false;
  }
 }
 requestAnimationFrame(tick);
}
updateButtons();setTimeout(()=>$('.hint').classList.add('hide'),7000);requestAnimationFrame(tick);
})();
