const node=typeof window==="undefined", make=(w,h)=>node?require('@napi-rs/canvas').createCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h})
const W=1920,H=1080,film=make(W,H),back=make(W,H),pi=Math.PI,tau=2*pi,{sin,cos,pow,abs,sqrt}=Math
let c=back.getContext("2d"),seed=42,t,hot=1
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const range=(a,b)=>a+(b-a)*rand(),sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x)),s=(a,b)=>smooth((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k
function grad(g,cols){cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
const L=(x,y,X,Y,...a)=>grad(c.createLinearGradient(x,y,X,Y),a),R=(x,y,r,...a)=>grad(c.createRadialGradient(x,y,0,x,y,r),a)
function save(x=0,y=0,a=0,k=1,l=k){c.save();c.translate(x,y);c.rotate(a);c.scale(k,l)}
function end(){c.restore()}
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function paint(f,b,w){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
function oval(x,y,rx,ry,f,b,w,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);paint(f,b,w)}
function path(d,f,b,w){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}}
function line(p,b,w){c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);paint(null,b,w)}
function glow(x,y,r,col){box(x-r,y-r,2*r,2*r,R(x,y,r,col,col.slice(0,7)+'00'))}
function star(x,y,k){if(k<=0)return;save(x,y,0,k);glow(0,0,88,'#ffb71a8f');path('M0 -50 Q3 -3 33 0 Q3 3 0 50 Q-3 3 -33 0 Q-3 -3 0 -50','#ffffda');end()}
function background(){
box(0,0,W,H,L(0,0,0,800,'#071636','#103356','#9a5273'))
for(let i=0;i<28;i++){
let x=i*80,y=range(30,415);box(x,y,100,700,'#082039')
for(let j=0;j<8;j++)if(rand()<.6)box(x+15,y+50*j,range(25,60),19,rand()<.5?'#1c5770':'#ed9060')}
for(let i=0;i<120;i++){
let x=range(0,W),y=range(10,680),r=range(6,53),col=['#ffa33a','#ff5262','#54fff6','#98e7ff','#ffd998'][i%5]
glow(x,y,r*3,col+'48');oval(x,y,r,r,col+'83',col+'8c',2)}
for(let x of [265,1480,1550])box(x,0,39,760,'#071630')
box(0,613,W,85,'#170f24')
box(0,680,W,400,L(0,680,0,1080,'#7b3240','#2d1420','#582327'))
for(let i=0;i<280;i++)box(rand()*W,range(680,H),range(5,410),range(1,4),'#ff894521')
glow(1750,180,620,'#ff5a4777');glow(230,326,500,'#09edff44')
let b=make(W,H),q=b.getContext('2d');q.filter='blur(9px)';q.drawImage(back,0,0);c.drawImage(b,0,0)
}
if(node)global.Path2D=require('@napi-rs/canvas').Path2D
background(); c=film.getContext('2d'); c.lineCap=c.lineJoin='round'
const ink='#45121c',shine='#fffbd9'
function pot(){
save(960,740)
const gold=L(-790,0,790,0,'#471d2b','#ffa326','#ffef9d','#bb4614','#86221a','#ffbd32','#fff2a2','#722022','#ffc85e')
for(let d of [-1,1]){
save(0,0,0,d,1);let h='M726 58 Q938 -12 943 74 L927 161 Q921 197 714 243'
path(h,null,ink,73);path(h,null,'#be4620',58);path(h,null,'#ff9f27',38);path(h,null,'#fff2ac',9);end()}
path('M-797 0 L-750 245 C-696 652 690 652 750 245 L797 0Z',gold,ink,10)
oval(0,14,810,370,'#802625',ink,9)
oval(0,0,812,367,gold,'#fff6b3',6)
oval(0,0,787,344,L(0,-345,0,-170,'#6a2020','#bc531e','#ffcd6c'),'#52111a',7)
oval(0,20,764,310,'#54111b','#ff9a17',8)
oval(0,27,758,304,R(-110,-116,856,'#ff7110','#ec3107','#941116','#5e0a17'))
c.clip()
seed=840
for(let i=0;i<360;i++){
let x=range(-760,760)+sin(t*2+i)*12,y=range(-307,350)+cos(i+t*3)*6,r=range(3,52)
oval(x,y,r,r*.48,['#ffcb362e','#84051855','#ff860d82','#ff410fc9'][i%4],i%6?'#ff8c0955':'#ffe16a98',1.6)}
end()
}
function strand(p,w,d=1){
for(let [a,col,y] of [[1.18,'#751b0b',.13],[1.04,'#dc5610',.04],[.87,'#ffab19',0],[.59,'#ffda59',-.08],[.13,'#fff5a6',-.22]]){
save(-y*w*.7,y*w);line(p,col,w*a);end()}
for(let i=4;i<p.length-1;i+=11)if((i+d)%4)line([p[i],p[i+1]],'#fffee5',w*.115)
}
function noodles(){
seed=121
save(960,761)
oval(0,0,735,289);c.clip()
for(let i=0;i<58;i++){
let x=range(-700,700),y=range(-242,252),a=rand()*tau,w=range(14,23)
let p=[]
for(let j=0;j<=62;j++){
let f=j/62,u=f*460-230+12*cos(j*.58),v=49*sin(f*7+i+t*.8)+24*sin(j*.59+i+t*1.8)
p.push([x+u*cos(a)-v*sin(a),y+(.73*v*cos(a)+u*sin(a)*.59)+6*cos(i+t*4)])}
let q=[p[0]]
for(let j=1;j<p.length-1;j++){
q.push([(p[j-1][0]+4*p[j][0]+p[j+1][0])/6,(p[j-1][1]+4*p[j][1]+p[j+1][1])/6])}
q.push(p[p.length-1])
strand(q,w,i)}
seed=389
for(let i=0;i<111;i++){
let x=range(-772,766)+8*sin(t*2+i),y=range(-290,281)+4*cos(t*2+i),r=range(2,19)
oval(x,y,r,r*.56,'#cd23082d','#ff9a1859',1.5)
oval(x-r*.32,y-r*.29,r*.33,r*.087,'#fffbd688')}
end()
}
function bubble(x,y,r){
oval(x,y,r,r*.8,'#ff94268c','#ffb830',1.8)
oval(x-r*.32,y-r*.34,r*.36,r*.145,'#fffbc8',null,0,-.5)
oval(x+r*.55,y+r*.23,r*.18,r*.089,'#ffe689')
}
function boil(){
seed=919
for(let i=0;i<174;i++){
let a=rand()*tau,u=sqrt(rand()),x=960+738*cos(a)*u,y=770+292*sin(a)*u
let f=(t*range(.8,2)+rand())%1,r=range(4,30)*hot
if(f<.78)bubble(x,y,r*sqrt(f+.01))
else oval(x,y,r*f*1.45,r*f*.62,null,'#fff9b6aa',9*(1-f))}
}
function egg(x,y,k,a){
save(x,y,a,k)
oval(4,20,171,144,'#83100bad')
oval(0,4,168,144,L(0,-50,0,150,'#fffae3','#ffc74f','#b04013'),ink,6)
oval(-6,-15,162,131,R(-80,-87,275,'#fffef2','#fff9dc','#ffcb66'),'#ffffe1',5)
oval(2,-10,108,93,'#ffcc26','#ffefac',7)
oval(2,-10,99,86,R(26,37,143,'#ffb600','#ff8000','#e43500','#9e1500'),'#dc4703',4)
oval(-42,-64,33,11,'#fff4ac',null,0,-.46)
oval(-77,-37,9,7,shine);oval(45,40,23,6,'#ffe657',null,0,-.67)
seed=176
for(let i=0;i<72;i++){
let a=rand()*tau,d=range(.61,.96),r=range(.8,3.1)
oval(157*d*cos(a)-5,129*d*sin(a)-16,r,r*.69,['#5d160583','#ba3217c4','#ffecd580'][i%3],null,0,a)}
star(-18,-75,.48+.2*cos(t*6));end()
}
function scallion(x,y,a,k){
save(x,y,a,k)
oval(0,8,35,22,null,'#27441a',15);oval(0,4,35,22,null,'#4c9b0c',14);oval(0,0,35,22,null,'#b4e52a',12);oval(0,-2,31,20,null,'#edff94',4);end()}
function garnish(f){
seed=8274
for(let i=0;i<88;i++){
let a=rand()*tau,r=sqrt(rand()),x=960+665*cos(a)*r,y=765+263*sin(a)*r+sin(i+t*3)*5,k=range(.4,1),j=smooth(f*1.65-.63*rand())
y-=1250*(1-j)
if(i%3===0)scallion(x,y,a+4*j,k)
else{save(x,y,a+3*j,k);path('M-32 -20 L32 -14 L26 18 L-26 16Z',i%3===1?'#d62e11':'#15621b',i%3===1?'#811009':'#163816',4);box(-29,-17,54,7,i%3===1?'#ff7440':'#93d825');end()}}
for(let i=0;i<115;i++){let a=rand()*tau,r=sqrt(rand());oval(960+666*r*cos(a),762+267*r*sin(a)-1250*(1-f),range(4,10),3.8,i%4?'#fff2ae':ink,null,0,a*7)}
}
function drop(x,y,r){
save(x,y,0,r/20)
path('M0 -42 Q6 -21 16 -5 A19 19 0 1 1 -16 -5Z',L(0,-39,0,20,'#ffc221','#ff5a00','#ffb714'),'#ffcf32',2)
oval(-8,-4,4,10,shine,null,0,.24);end()
}
function splash(f,x,y,k){
if(f<0||f>1.4)return
seed=311
save(x,y,0,k)
for(let i=0;i<70;i++){
let a=rand()*tau,u=f*range(.85,1.7),v=range(95,485),r=range(3,23)
if(u<1){
let x=cos(a)*(300+u*355),y=sin(a)*(130+u*135)
save(x,y-4*v*u*(1-u),.83*cos(a)*(1-2*u));drop(0,0,r*sin(pi*u));end()
}}
end()}
function cake(f){
save(955,685-1230*(1-f)+sin(t*12)*7,.36-.6*f,1.21-.22*f,.568)
for(let i=0;i<4;i++){
save(0,110-i*35)
c.beginPath();c.roundRect(-432,-340,864,680,85);paint(i===3?'#ef9322':'#e97d17','#943211',9)
for(let j=-358;j<390;j+=32)oval(j,326,18,35,'#ffbd32','#ae4b0a',5)
end()}
for(let i=0;i<20;i++){
let p=[]
for(let j=0;j<124;j++){
let a=j*.62,x=j*6.5-400,y=i*33-313+19*cos(a)+6*sin(i*3+j*.16)
p.push([x+7*sin(a),y])}
strand(p,24,i)}
end()}
function nori(x,y,a,k){
save(x,y,a,k);path('M-110 135 L-102 -149 L110 -156 L100 134Z',L(-110,-150,110,124,'#365344','#122933','#090e23'),'#120e1e',5)
seed=73
for(let i=0;i<360;i++){
let x=range(-99,95),y=range(-146,116)
line([[x,y],[x+range(-6,6),y+range(3,21)]],['#aeb87a55','#050f27a0','#56947666'][i%3],range(1,6))}
line([[-102,-147],[107,-155]],'#ffe293',3);end()}
function toppings(F){
let dy=sin(t*3)*6
save(0,-(1-smooth(F*2))*1240+dy)
nori(596,562,-.56,.98);nori(733,512,-.14,.88);nori(836,536,.26,.75)
end()
garnish(smooth((F-.28)*1.5))
let fall=smooth((F-.02)*1.94)
egg(1322,704+dy-1160*(1-fall),1.07,.52+1.6*(1-fall))
egg(1461,794+dy-1240*(1-fall),.87,-.66-1.3*(1-fall))
seed=23
for(let i=0;i<26;i++){
let a=rand()*tau,r=rand()*160
scallion(588+cos(a)*r,755+sin(a)*r*.47+dy-1250*(1-smooth((F-.42)*2.1-i*.005)),a+t*.03,range(.71,1.2))
}}
function stick(x,y,angle,k){
save(x,y,angle,k)
path('M0 -12 Q-14 0 0 12 L1460 36 L1460 -36Z',L(0,-28,0,31,'#fff8af','#ee9045','#8a3218','#31101b'), '#32101b',5)
path('M1 -8 L1190 -25 L1190 -17 L-1 -4Z','#ffdb86')
path('M30 4 L1190 0 L1190 5Z','#ffb963')
path('M622 -23 L1570 -37 L1570 37 L622 23Z',L(0,-27,0,31,'#ff6244','#a10d12','#570d19','#210b18'),'#33101a',4)
for(let i of [631,647,676,687,738])box(i,-22,8,44,'#ffce63')
line([[627,-18],[1430,-28]],'#ffa88c',4)
end()
}
function hand(){
path('M1200 -165 Q1120 -192 1002 -173 Q969 -167 912 -136 Q851 -114 822 -83 C774 -30 807 4 849 -9 L962 -51 L1040 -20 Q900 58 884 128 Q880 181 953 165 Q977 212 1060 225 L1230 334Z',L(935,-150,1034,207,'#ffd183','#f99052','#a8392b','#70202c'),ink,7)
path('M809 -54 Q843 -102 918 -123 L999 -161 Q914 -147 837 -102Z','#fff1b3')
path('M1190 -65 Q1144 0 1055 -39 L936 -70 C865 -78 857 -8 911 26 Q989 80 1049 82 L1092 150 L1260 242Z',L(930,-70,897,55,'#ffe19a','#ffa565','#e45832'),ink,6)
path('M931 -56 Q886 -65 893 -25 Q910 10 957 10 L978 -22 Q975 -49 931 -56','#ffb592','#d77851',4)
line([[903,-41],[920,-47],[949,-40]],'#ffecca',6)
}
function pick(x,y,k,level,open,bite){
save(x,y,-.06+.055*sin(t*3),k)
stick(-198,12+open*123,-.19-open*.105,1)
seed=904
let n=20;save();c.globalAlpha*=1-open
for(let i=0;i<n;i++){
let ph=rand()*tau,a=range(12,32),u=range(-118,117),w=range(19,29),len=(level-y)/k+range(-40,81)
let lift=smooth((bite-.42*rand())/.55)
if(i===5||i===11||i===16)lift=smooth((bite-.35-i*.015)/.34)
if(lift>=.999)continue
let p=[]
let tail= Math.max(14,len*(1-lift))
for(let j=0;j<=68;j++){
let v=j/68,l=v*tail,h=l*.026+ph+t*3+bite*26
let dx=u*(1+v*.32)+v*46*lift*sin(28*t+i)+v*32*sin(t*4+ph)+a*sin(h)+11*cos(h*2.2)+v*28*sin(t*6)+sin(v*pi)*24
p.push([dx,l-7-21*cos(v*pi*.5)+15*sin(ph)+9*cos(h*1.6)])}
if(bite<.11&&len>0){let [X,Y]=p[68];for(let m=1;m<=15;m++)p.push([X+(u>0?1:-1)*m*5*(1-bite/.11),Y+12*sin(m*.44)*(1-bite/.11)])}
strand(p,w,i)
if(bite<.03&&tail>290&&i%6===0){
let f=(i*.134+t*1.55)%1
drop(p[23][0],p[23][1]+f*f*tail*.7,13*(1-f))}}
end();stick(-213,-14-open*60,-.112+open*.024,1)
save();c.globalAlpha*=1-open;seed=900
for(let i=0;i<13;i++){
let u=-138+i*20,w=range(17,26),v=range(9,52),f=smooth((bite-.28*rand())/.72)
if(f>.999)continue
let p=[]
for(let j=0;j<=28;j++){
let a=pi*j/28
p.push([u-12*cos(a)+8*sin(3*a+i), -41-u*.105-24*sin(a)+(v+53)*(1-cos(a))*.5+4*sin(i+t*5+a*3)])}
strand(p,w*(1-f),i)}
end()
let g=smooth((level-y-210)/111)*(1-smooth(bite*5))
if(g>0){scallion(-50,90,.5,.76*g);scallion(86,200,-.46,.58*g)}
save(-115,-111);hand();end()
end()
}
function steam(){
seed=469;c.globalCompositeOperation='screen'
for(let i=0;i<26;i++){
let x=range(310,1630),f=(rand()+t*range(.23,.41))%1,y=720-920*f,r=range(115,259)
save(x+61*sin(t*2+i+f*4),y,.22*cos(t+i),.68,1.6);c.globalAlpha=sin(pi*f)*.189
glow(0,0,r,'#ffe7c9cc');end()}
for(let i=0;i<10;i++){
let x=range(350,1610),y=range(526,891),h=range(300,750),a=i*5+t*2.4
let b=L(0,y,0,y-h,'#fff3dc00','#fff5de31','#fff5e000')
c.beginPath()
for(let j=0;j<=100;j++){
let f=j<=50?j/50:2-j/50
c.lineTo(x+41*sin(f*7+a)+f*44*cos(f*12+a)+(j>50?1:-1)*sin(pi*f)*12+100*f,y-f*h)}
paint(b)}
for(let i=0;i<109;i++){
let x=rand()*W,y=850-((rand()+t*.25)%1)*920,r=range(1,5)
oval(x+47*sin(i+t*3),y,r,r*1.4,'#ffcf68ac')}
c.globalCompositeOperation='source-over'
}
function scene(time){
t=time;seed=1
let intro=t<1.8,throwing=t>=1.8&&t<4.1,macro=t>=4.1&&t<6.2,finish=t>=11.6
let zoom=1,angle=0,cx=960,cy=540
if(intro){zoom=1.13+.21*s(0,2);angle=-.07+.08*t;cy=501-35*t;cx=956+34*t}
else if(throwing){zoom=1.05+.21*s(2.4,4.1);cy=660+56*s(2.4,4);angle=-.18+.11*s(2,4);cy+=sin(60*t)*16*Math.exp(-13*abs(t-2.55))}
else if(macro){zoom=1.83-.32*s(4.1,6.2);cx=1175-135*s(4.8,6.2);cy=704;angle=.18-.12*s(4.1,6.2)}
else {zoom=1.17-.16*s(6.2,8.6)+.43*s(9,11.3)-.31*s(11.3,11.84);cy=642-135*s(6.5,8.5)+84*s(9,11.25);angle=.036*sin(t*2)}
if(t>=11.98){hot=.8;title();return}
box(0,0,W,H,'#120e1a');save(960,540,angle*.45,1.18);c.drawImage(back,-960+sin(t)*15,-540);end()
save(960,540,angle,zoom);c.translate(-cx,-cy)
pot()
hot=throwing?1.46:.8
if(t<1.8||t>=4.1)noodles()
if(throwing){
let f=sat((t-1.97)/.58)**2
save()
c.globalAlpha=1-s(3.13,3.96)
cake(f);end()
if(t>2.54){
save(960,765);oval(0,0,752,298);c.clip()
for(let i=0;i<4;i++){
let f=((t-2.54)*1.47+i*.11)%1
oval(0,0,371+f*570,171+f*249,null,'#ffad234a',48*(1-f))
oval(0,0,375+f*570,179+f*249,null,'#ffec918d',6*(1-f))}
end()}
splash((t-2.53)/.86,960,760,1)
if(t>3.06){save();c.globalAlpha=s(3.06,3.94);noodles();end()}}
boil()
if(throwing||macro){
seed=800
for(let i=0;i<52;i++){
let a=rand()*tau,r=range(.65,.99),x=960+714*r*cos(a),y=772+284*r*sin(a)
let f=(rand()+t*range(1.3,2.4))%1,h=range(40,162),k=range(3,14)
if(f<.67){let v=f/.67
bubble(x+cos(a)*v*60,y-h*4*v*(1-v),k*sin(v*pi))}
else oval(x+cos(a)*60,y,(f-.66)*110,(f-.66)*46,null,'#ffd261ac',(1-f)*12)}
}
if(!throwing){toppings(macro?(t-4.1)/1.71:1);if(macro)splash((t-4.92)/.83,1310,707,.59)}
if(intro){
pick(885+30*t,393-195*s(-.3,1.65),1.1,826,0,0)
star(762,307-154*s(0,1.65),sin(pi*t/1.8)*1.45)
splash((t+.29)/1.62,940,814,1.1)
}
if(t>=6.2&&t<11.6){
let enter=s(6.2,7.14),lift=s(7.25,8.98),reach=s(9.18,10.54),eat=s(9.7,10.99)
let x=795+1490*(1-enter)+67*lift+94*reach+13*sin(t*4),y=710-524*lift+120*reach-187*(1-enter)-910*eat+12*sin(t*5)
pick(x,y,1+lift*.14+reach*1.24,812,1-s(7.04,7.29),eat)
if(t>7.3&&t<8.4)splash((t-7.3)/1.08,933,777,.58)
star(731,153+15*sin(t*5),1.33*sin(pi*s(8.49,9.54)))
}
steam();end()
box(0,0,W,H,R(960,480,1190,'#00000000','#00000000','#24041888'))
glow(1647,0,795,'#ff993230')

let rush=sin(pi*s(9.49,10.84))**2*.86+sin(pi*s(-.2,.62))**2*.52+sin(pi*s(2.38,2.91))**2*.5
if(rush>.01){
seed=438;save(960,432);c.globalAlpha=rush
for(let i=0;i<96;i++){
let a=rand()*tau,f=(rand()+t*.63)%1,x=range(463,900)+f*328,r=range(100,500)
save(0,0,a);c.scale(1,1)
path('M'+x+' 0 l'+r+' -7 v14 Z',L(x,0,x+r,0,'#ffffdf00','#ffecaf77'));end()}
end()}
if(t>=9.62&&t<10.73){
let f=s(9.62,10.73)
seed=568
for(let i=0;i<24;i++){
let h=(f*1.7+rand())%1,x=range(-820,820)
let k=sin(h*pi)*sin(f*pi)*range(.4,1.45)
if(k>0){save(960+x*(1-h*.6),1000-h*1110,-x*.00062,k);drop(0,0,16);end()}}
}
if(t>10.73&&t<11.54){
seed=38;let b=sin(pi*s(10.73,11.54))**2
box(0,0,W,H,R(960,540,1680-1180*b,'#ff480900','#e341060a','#be2114a2'))
glow(1050,412,780,'#fff3ce'+Math.round(b*152).toString(16).padStart(2,'0'))
for(let i=0;i<7;i++)star(420+i*180,range(270,710)-110*s(10.73,11.54),b*range(.4,1.5))}
if(finish)title()
}
if(node)module.exports={film,scene}
function letters(i,f,w){
let p=(a)=>line(a,f,w)
if(i===0){
p([[87,-31],[149,-31]])
p([[11,26],[222,21]])
oval(111,106,72,44,null,f,w)
}else{
p([[19,-34],[190,-34],[188,35],[30,39],[28,116],[205,108]])
}
p([[-19,i?180:202],[245,i?171:194]])
p([[119,i?190:210],[116,i===2?237:310]])
if(i===2)p([[2,253],[210,248],[210,340]])
}
function title(){
let q=s(11.6,11.98),a=s(12,12.6)
save(0,0)
c.globalAlpha=q
box(0,0,W,H,L(0,0,1400,1080,'#810422','#eb2312','#ff7611'))
glow(1054,447,925,'#ffb31396')
seed=797
for(let i=0;i<110;i++){
let angle=i*2.4,dist=range(420,1100),dw=range(.002,.048)
let p=a=>[1040+2000*cos(a),512+2000*sin(a)]
c.beginPath();c.moveTo(1040+dist*cos(angle),512+dist*sin(angle));c.lineTo(...p(angle+dw));c.lineTo(...p(angle-dw));paint(i%2?'#ffe28013':'#74001c16')}
for(let y=0;y<1080;y+=18)for(let x=0;x<1920;x+=18){
let r=5*(1-smooth((x+y*.83)/790))
if(r>0)oval(x+(y%36?9:0),y,r,r,'#58051746')}
end()
if(!q)return
save(1492+1490*(1-q),740,-.14,1.07);c.translate(-960,-534)
pot();noodles();boil();toppings(1)
pick(928,60+sin(t*3)*15,1.36,798,0,0)
steam();end()
save(-1200*(1-q),0)
path('M-100 0 L1186 0 L945 1080 L-100 1080Z',L(80,0,783,966,'#740317','#ce140e','#fa4608'))
path('M1132 0 L1200 0 L914 1080 L903 1080Z','#ffc12a')
path('M1146 0 L1163 0 L909 1080Z','#ffef9a')
seed=228
for(let i=0;i<3200;i++){
let x=range(0,1120),y=rand()*1080
if(x+y*.23<1110)box(x,y,rand()*7,rand()*4,'#ffcf572b')}
for(let i=0;i<8;i++) {
let y=range(90,1010)
save(i<4?-20:1050-y*.2,y,(i<4?0:pi)+range(-.43,.43))
path('M0 -15 L207 0 L0 12Z','#ff911c77');end()}
save(124,463,-.146,1.05);c.transform(1,0,-.18,1,0,0)
for(let i=0;i<4;i++){
let b=s(11.69+i*.113,11.97+i*.113)
if(b===0)continue
save(i*268+110,123+(1-b)*227,.024*sin(3*t+i),b+.24*sin(b*pi))
c.translate(-110,-123)
for(let j=0;j<3;j++){
save(0,[18,0,0][j]);let f=['#63041b','#840817','#fff6ca'][j],w=[73,68,50][j]
if(i<3)letters(i,f,w)
else{line([[26,-16],[9,189]],f,w+12);oval(3,290,w*.74,w*.74,f)}
end()}
end()}
end()
save(470,190-200*(1-a),-.1,.87)
if(a>0){
path('M-115 0 Q-102 81 -23 87 L-27 103 L55 103 L51 86 Q116 62 119 -7Z','#ffdf65')
path('M-79 18 Q-56 65 -16 63',null,'#b31b10',9)
for(let i=0;i<3;i++){save(-49+55*i,-19+7*cos(i+t*4));path('M0 0 C26 -38 -39 -39 2 -84',null,'#fffad3',13);end()}
}
end()
star(218,297,1.21*sin(pi*s(12.2,13)));star(784,748,1.31*sin(pi*s(12.6,13.6)))
end()
}
