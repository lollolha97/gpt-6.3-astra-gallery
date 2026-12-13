'use strict';
(()=>{
const $=q=>document.querySelector(q),canvas=$('#race'),audio=$('audio');
const record=new URLSearchParams(location.search).has('studio');
const stage=makeStadium(canvas);
const samples=['운동회','달려라','호랑이','눈사람','기쁨','앗싸','화이팅','껑충','행복','신난다','고양이','힘내','토요일','팥빙수','꽃피다','좋아해','서울숲','꿈틀꿈틀','달팽이','우당탕탕'];
let word='운동회',t=.16,last=performance.now(),playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let sound=false,color=0,starts=[],wins=[],shower=-10,dirty=true,elapsed=0,ac,composing=false;
function size(w=innerWidth,h=innerHeight){
 const d=record?1:Math.min(devicePixelRatio,2.8,Math.sqrt(3500000/(w*h)));
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);dirty=true;
}
size();
function paint(time,index=0){return stage.draw(time,samples[index]||word,{photo:true})}
window.exhibit={paint,movie:stage.film,size,canvas,stage,duration:24,get word(){return word},get wins(){return wins.slice()}};
if(record){document.body.classList.add('record');stage.film(t);return}
const logo=makeStadium($('#logo'));logo.logo(110,165,1.9);
function controls(){
 $('#pause').setAttribute('aria-pressed',!playing);$('#pause').setAttribute('aria-label',playing?'일시 정지':'재생');
 $('#sound').setAttribute('aria-pressed',sound);$('#sound').setAttribute('aria-label',sound?'소리 끄기':'소리 켜기');
 if(sound&&playing&&!$('#photo').open){
   if(audio.paused){audio.currentTime=t%24;audio.play().catch(()=>{sound=false;controls()})}
 }else audio.pause();
}
function chime(i){
 if(!sound)return;
 ac=ac||new AudioContext();
 const at=ac.currentTime;
 const osc=ac.createOscillator(),amp=ac.createGain();
 osc.type='sine';osc.frequency.setValueAtTime(360*Math.pow(1.19,i),at);
 osc.frequency.exponentialRampToValueAtTime(910*Math.pow(1.19,i),at+.12);
 osc.frequency.exponentialRampToValueAtTime(570*Math.pow(1.19,i),at+.24);
 amp.gain.setValueAtTime(.0001,at);amp.gain.linearRampToValueAtTime(.105,at+.009);
 amp.gain.exponentialRampToValueAtTime(.0001,at+.27);
 osc.connect(amp).connect(ac.destination);osc.start(at);osc.stop(at+.29);
}
function hint(text){$('#note').textContent=text}
function submit(){
 const value=$('#word').value.normalize('NFC').trim().replace(/\s+/g,'');
 if(!/^[가-힣]{1,4}$/.test(value)){
   hint('받침이 있어도 없어도 좋아요. 한글 1~4글자를 입력하세요.');return;
 }
 $('#word').value=word=value;$('#word').blur();
 starts=Array.from(word,(_,i)=>elapsed+i*.125);
 wins=Array.from(word,()=>false);shower=-10;
 color=(color+1)%6;dirty=true;chime(1);
 hint([...word].map(c=>c+' '+RunningType.decode(c).name).join('　·　'));
}
$('#word').oncompositionstart=()=>composing=true;
$('#word').oncompositionend=()=>composing=false;
$('#word').onfocus=e=>e.target.select();
$('#entry').onsubmit=e=>{e.preventDefault();if(!composing)submit()};
$('#random').onclick=()=>{
 const pool=samples.filter(s=>s!==word);$('#word').value=pool[Math.floor(Math.random()*pool.length)];submit();
};
function cheer(i){
 if(!Number.isInteger(i)||i<0||i>=word.length)return;
 starts[i]=elapsed;wins[i]=true;dirty=true;chime(i);
 const code=RunningType.decode(word[i]);
 hint(word[i]+'　·　'+code.heading);
 if([...word].every((_,k)=>wins[k])){
   shower=elapsed;hint('모두 완주!　기념사진에 금메달이 생겼어요.');
 }
}
canvas.onclick=e=>{if(document.body.classList.contains('clean')){document.body.classList.remove('clean');return}cheer(stage.hit(e.clientX,e.clientY))};
canvas.onpointermove=e=>canvas.style.cursor=stage.hit(e.clientX,e.clientY)>=0?'pointer':'default';
$('#pause').onclick=()=>{playing=!playing;controls()};
$('#sound').onclick=()=>{sound=!sound;controls()};
function snapshot(){
 const c=document.createElement('canvas');c.width=2560;c.height=1440;
 makeStadium(c).draw(t,word,{photo:true,medal:wins,color,confetti:wins.length&&[...word].every((_,k)=>wins[k])?.47:-1});
 const src=c.toDataURL('image/png');
 $('#photo img').src=src;$('#save').href=src;$('#save').download='받침운동회-'+word+'.png';
 $('#photo').showModal();controls();
}
$('#snap').onclick=snapshot;$('#again').onclick=()=>$('#photo').close();
$('#photo').onclose=controls;
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing||$('#photo').open||e.target.matches('input'))return;
 if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();$('#pause').click()}
 if(e.code==='KeyM')$('#sound').click();
 if(e.code==='KeyH')document.body.classList.toggle('clean');
 if(e.code==='Escape')document.body.classList.remove('clean');
 if(e.code==='KeyP')snapshot();
 if(/^[1-4]$/.test(e.key))cheer(+e.key-1);
});
function tick(now){
 const dt=Math.min(.08,(now-last)/1000);last=now;
 if(!document.hidden&&!$('#photo').open){
   elapsed+=dt;if(playing)t+=dt;
   const jumps=Array.from(word,(_,i)=>{
     const q=(elapsed-(starts[i]??-5))/.66;
     return q>0&&q<1?4*q*(1-q):0;
   });
   const confetti=(elapsed-shower)/2.58;
   if(playing||dirty||confetti<1||starts.some(x=>elapsed-x<.73)){
     stage.draw(t,word,{color,jumps,medal:wins,confetti});dirty=false;
   }
 }
 requestAnimationFrame(tick);
}
addEventListener('resize',()=>size());controls();requestAnimationFrame(tick);
})();
