// Stereo score & foley. Every voice starts as an oscillator or a noise source.
function soundtrack(){
const hz=48000,n=hz*14, left=new Float32Array(n),right=new Float32Array(n),pi=Math.PI,T=pi*2,{sin,exp,pow}=Math
let seed=33627
const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296),noise=()=>rand()*2-1
function voice(start,d,pan,sample){
let a=Math.sqrt(.5-pan*.48),b=Math.sqrt(.5+pan*.48),j=Math.round(start*hz)
for(let i=0;i<hz*d&&i+j<n;i++){
let x=sample(i/hz,i/hz/d);if(i+j<0)continue
left[i+j]+=x*a;right[i+j]+=x*b
}}
function tone(start,d,fr,amp,pan=0,kind=0){
voice(start,d,pan,(t,u)=>{
let p=fr*T*t
let v=kind===0?sin(p+exp(-25*t)*1.2*sin(2*p))+.31*sin(2.007*p)+.14*sin(3*p):
kind===1?sin(p)+.44*sin(2*p)+.25*sin(3*p)+.15*sin(4*p):sin(p)+.38*sin(2.75*p)+.19*sin(5.31*p)
return amp*v*exp(-4*u)*Math.min(1,1200*t)*(1-u*u)})}
const note=i=>440*pow(2,(i-69)/12)
function chime(t,p,v){
for(let i=0;i<3;i++)tone(t+.061*i,.69,note(p+[0,7,12][i]),v*(1-.2*i),i*.55-.55,2)}
function kick(t,v){voice(t,.38,0,(a,u)=>v*sin(308*a+12*(1-exp(-49*a)))*exp(-5*u))}
function snare(t,v){
let l=0
voice(t,.19,-.2,(a,u)=>{l+=.38*(noise()-l);return (l+.46*sin(1291*a)*exp(-27*u))*v*exp(-5*u)})
}
function hat(t,v){
let l=0
voice(t,.076,.38,(a,u)=>{let w=noise(),k=w-l;l=w;return k*v*exp(-6*u)})}
for(let i=0;i<31;i++){
let at=i*.45;if(at>9.5&&at<11.6)continue
let v=at>=1.8&&at<=5.4?.74:1
if(i%2===0)kick(at,.42*v)
if(i%2)snare(at,.36*v)
hat(at+.241,.082*v);hat(at,.038*v)
let root=[38,34,36,33,38,34,36,38][i>>2]
if(i%4!==1)tone(at,.54,note(root+(i%4===2?12:0)),v*.21,0,1)
if(i%4===1||i%4===3){
for(let [j,p] of [12,19,22,root===38?27:28].entries())tone(at+.008*j,.29,note(root+p),.066*v,(j-2)*.35,0)
tone(at+.235,.23,note(root+7),.15*v,0,1)
}}
for(let [i,p] of [[0,74],[.48,77],[.75,81],[1.33,84],[1.55,81],[3.31,72],[3.55,74],[4.09,76],[5.4,69],[5.64,72],[6.28,74],[7.61,69],[7.88,72],[8.08,74],[8.54,81],[8.81,84],[9,86],[11.71,74],[11.83,77],[11.96,81],[12.11,86],[12.6,84],[12.84,81],[13.05,86]]){
tone(i,.49,note(p),.136,-.23);tone(i+.16,.47,note(p+12),.033,.46,2)}
function swish(t,d,amp,pan=0){
let l=0,h=0
voice(t,d,pan,(a,u)=>{l+=(noise()-l)*(.03+.25*u);h+=(l-h)*.018;return (l-h)*amp*pow(sin(u*pi),2)})}
function pop(at,fr,d,v,pan){
voice(at,d,pan,(a,u)=>v*sin(T*fr*a*(1+.69*u))*Math.min(1,u*25)*exp(-5*u))}
function splash(at,v){
swish(at-.09,.42,.47*v)
for(let i=0;i<117;i++)pop(at+rand()**2*.43,130+1700*rand()**2,.02+.087*rand(),v*.109,noise())
}
for(let [a,d] of [[0,.35],[1.57,.4],[2.23,.41],[3.9,.32],[4.21,.53],[6.05,.51],[7.23,.61],[9.01,.93],[11.35,.54]])swish(a,d,.42)
for(let [a,v] of [[.08,.67],[2.54,1.1],[4.89,.88],[5.42,.43],[7.37,.63]])splash(a,v)
for(let i=0;i<1900;i++){
let at=rand()*9.35,v=at>1.8&&at<6.3?1:.32
pop(at,120+rand()**2*1400,rand()*.082+.011,(.015+.068*rand())*v,noise())}
for(let i=0;i<2;i++){
let low=0
voice(0,9.62,i?1:-1,(a,u)=>{let w=noise();low+=(w-low)*.04;return (low*2+.23*w)*Math.min(1,(1-u)*8)*(a>1.8&&a<6.18?.131:.038)})}
for(let i of [6.68,7.164,7.206]){
tone(i,.105,1220,.23,.42,2);tone(i,.09,754,.23,.38,2);hat(i,.14)}
chime(.35,88,.092);chime(8.68,86,.095);chime(12.51,86,.088)
// Moving resonances and liquid clicks converge on the last noodle.
for(let j=0;j<3;j++){
let p=0,b=0,t0=9.69+j*.036
voice(t0,.99-j*.028,(j-1)*.45,(a,u)=>{
let pulse=sin(46*a+2*sin(a*12)+.39*sin(156*a)),f=(j===0?418:j===1?1390:3160)*(1+.74*u+.066*pulse+.22*sin(a*26))
let k=2*sin(pi*f/hz);p+=k*b;b+=k*(noise()-p-b*.23)
return b*[.58,.36,.22][j]*(.81+.19*pulse)*Math.min(1,u*11,(1-u)*18)})
}
for(let i=0;i<149;i++)pop(9.77+rand()*.92,136+rand()*864,.041+rand()*.044,.134,noise()*.52)
pop(10.73,385,.1,.42,0);pop(10.81,194,.158,.28,0)
voice(10.93,.24,0,(a,u)=>.26*sin(810*a+9*sin(15*a))*sin(pi*u)**2)
swish(11.06,.55,.37)
kick(11.68,.53);chime(13.03,81,.086)
let pcm=new Int16Array(n*2)
for(let i=0;i<n;i++)for(let j=0;j<2;j++){
let src=j?right:left,v=src[i]+.14*(src[i-4121]||0)+.06*(src[i-8317]||0)
pcm[i*2+j]=Math.round(29800*Math.tanh(v*1.81)*Math.min(1,i/280,(n-i)/13600))}
return pcm
}
if(typeof module!=='undefined')module.exports=soundtrack
if(typeof require!=='undefined' && require.main===module)require('fs').writeFileSync('mix.pcm',Buffer.from(soundtrack().buffer))
