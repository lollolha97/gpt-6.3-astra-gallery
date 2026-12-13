/* All scenery is drawn from paths and a seeded screen-print grain. */
'use strict';
function makeStadium(canvas){
 const g=canvas.getContext('2d',{alpha:canvas.id==='logo'});
 const art=athletes(g);
 const {min,max,cos,sin,sqrt,PI,abs,pow,floor}=Math,tau=2*PI;
 const frac=n=>n-floor(n),rand=i=>frac(sin(i*345.856+7.63)*21483.93);
 const wrap=(n,s)=>n-s*floor(n/s);
 const clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const ink='#172034',cream='#fff5d3',blue='#126acb',red='#ed432b',gold='#ffcd32';
 const hues=[red,cream,gold,blue,'#24887e','#fec39c'];
 function tr(x,y,a=0,s=1,d=s){g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(s,d)}
 function back(){g.restore()}
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function oval(x,y,r,ry,c,s=null,l=2,a=0){
   g.beginPath();g.ellipse(x,y,r,ry,a,0,tau);g.fillStyle=c;g.fill();if(s){g.lineWidth=l;g.strokeStyle=s;g.stroke()}
 }
 function line(x,y,a,b,c,l=2){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=l;g.strokeStyle=c;g.stroke()}
 function path(p,c,s=null,l=3){
   if(typeof p==='string')p=new Path2D(p);
   if(c){g.fillStyle=c;g.fill(p)}if(s){g.lineWidth=l;g.strokeStyle=s;g.stroke(p)}
 }
 function type(text,x,y,size,color,align='center',font='900'){
   g.font=font+' '+size+'px "Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
   g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(text,x,y);
 }
 function round(x,y,w,h,r,c,s=null,l=2){const p=new Path2D();p.roundRect(x,y,w,h,r);path(p,c,s,l)}
 const pattern=document.createElement('canvas');pattern.width=512;pattern.height=512;
 const cg=pattern.getContext('2d'),pixels=cg.createImageData(512,512);
 let state=371158;
 for(let p=0;p<pixels.data.length;p+=4){
   state=(1664525*state+1013904223)>>>0;
   const v=state>>>24;
   pixels.data[p]=pixels.data[p+1]=pixels.data[p+2]=v;pixels.data[p+3]=24;
 }
 cg.putImageData(pixels,0,0);
 const grain=g.createPattern(pattern,'repeat');
 function texture(){
   g.save();g.resetTransform();g.globalCompositeOperation='overlay';g.fillStyle=grain;g.fillRect(0,0,canvas.width,canvas.height);g.restore();
 }
 function clouds(x,y,scale){
   tr(x,y,0,scale);
   path('M-180 9 Q-180 1-164-1 L-91-5 Q-77-39-42-34 C-32-103 68-113 81-49 Q117-60 130-25 Q160-29 166-8 L215-7 Q247-4 232 7Z','#fff5d7');
   path('M-89 8 Q-77-5-54-3 Q-31-36 1-28 C-2-5 72-13 86 1 L164 2 Q177 3 171 9Z','#ffebc4');
   line(-126,24,80,24,'#fff6d4',7);line(-159,24,-144,24,cream,6);
   line(142,-58,207,-58,cream,5);line(221,-58,228,-58,cream,5);
   back();
 }
 function sun(x,y,t,scale){
   tr(x,y,0,scale);
   for(let j=0;j<18;j++){
     const dir=tau*j/18+.035*sin(t);
     line(92*cos(dir),92*sin(dir),109*cos(dir),109*sin(dir),'#fff8d0',6);
   }
   oval(0,0,78,78,'#ffdd50','#fff4a8',6);
   oval(-21,-4,5.6,11,ink);oval(21,-4,5.6,11,ink);
   path('M-15 13 Q-2 39 15 13',null,ink,5);
   oval(-41,14,11,5,'#ff9161');oval(41,14,11,5,'#ff9161');
   back();
 }
 function flags(width,y,t,s){
   const gap=117*s,drop=63*s,period=width*.85;
   const yy=x=>y+drop*(1-((x/period-.58)*1.52)**2);
   const cord=new Path2D();cord.moveTo(0,yy(0));
   for(let x=0;x<width+8;x+=5)cord.lineTo(x,yy(x));path(cord,null,'#285575',3.4*s);
   for(let idx=0;idx<Math.ceil(width/gap)+1;idx++){
     const x=(idx+.35)*gap,y0=yy(x);
     tr(x,y0,.12*wave(x,t),s);
     const color=hues[(idx*31+1)%4];
     path('M-32 -1 L29 1 Q22 9 '+(4+22*wave(x,t))+' 62 Q-13 41-32-1Z',color,'#285575',2.5);
     line(-21,5,17,6,'#fff3d3',3);
     back();
   }
 }
 function wave(x,t){return sin(x*.022+t*3.2)}
 function mountain(x,y,s,flip=1){
   tr(x,y,0,s*flip,s);
   path('M-400 0 C-320-72-280-32-231-74 C-163-111-137-56-90-105 C-14-199 13-137 79-157 C135-168 204-80 271-102 Q312-97 431 2Z','#6dc7c3');
   path('M-205-1 Q-143-41-124-78 L-103-62 Q-65-135 16-137 Q-43-103-41-76 L-23-83 Q-66-54-62 0Z','#88d3bd');
   path('M-275 0 C-241-26-147-58-94-42 Q-6-85 63-56 Q147-91 192-35 Q283-66 356 2Z','#45a9a9');
   back();
 }
 function tower(x,y,s){
   tr(x,y,0,s);
   const b='#357d9b',w='#fff7d5',r='#ef6040';
   path('M-13 0 L-6-115 L6-115 L13 0Z',w,b,3.25);
   box(-10,-184,20,59,b);box(-6,-194,12,40,w);
   line(0,-197,0,-238,r,5);line(0,-220,0,-245,r,2.6);
   for(let i=0;i<4;i++)box(-4,-202-i*8,8,4,w);
   path('M-27-157 L27-157 L19-117 L-19-117Z',w,b,3.2);
   box(-23,-146,46,12,b);box(-28,-164,56,10,r);box(-16,-176,32,6,r);
   for(let i=-2;i<3;i++)box(i*9-1,-146,2.4,13,'#bcf0ed');
   box(-18,-29,36,6,r);
   back();
 }
 function city(width,y,t,scale){
   const s=scale;
   const per=width+1000,tx=wrap(width*.726-t*12+500,per)-500;
   mountain(tx,y+14,s*1.38);mountain(tx-per,y+14,s*1.38);
   mountain(tx-width*.72,y-6,s*.79,-1);mountain(tx+per-width*.72,y-6,s*.79,-1);
   tower(tx+5,y-184*s,s*.76);
   for(let a=0;a<2;a++){
     const b=(a?58:42)*s, extent=Math.ceil(width/b+2)*b;
     for(let j=0;j<Math.ceil(extent/b);j++){
       const r=rand(j+70*a),q=rand(j*65+3);
       const x=wrap(j*b-t*(a?42:27),extent)-b,h=(28+pow(r,2)*(a?97:130))*s;
       const c=a?['#79c6c0','#94d2be','#4bacae'][j%3]:['#84cbcc','#98dcd0','#7dc9cf'][j%3];
       box(x,y-h,b-.5,h+3,c);
       box(x,y-h,b*.22,h,'#64b6b8');
       if(q>.46)box(x+b*.25,y-h-8*s,b*.55,8*s,c);
       if(q>.89)line(x+b*.34,y-h,x+b*.34,y-h-29*s,c,3*s);
       for(let k=0;k<h/(17*s)-.8;k++){
         box(x+b*.37,y-h+7*s+k*17*s,b*.5,3.4*s,k%3===1?'#d3e8bc':'#afe1ca');
       }
     }
   }
 }
 function stands(w,y,t,s){
   const h=74*s;
   box(0,y-h,w,h,'#78bfaf');box(0,y-h-3,w,6*s,cream);
   for(let n=0;n<2;n++){
     const step=36*s,extent=Math.ceil(w/step+2)*step;
     for(let j=0;j<Math.ceil(extent/step);j++){
       const r=rand(j+n*100),b=rand(5*j+11+n*63);
       const xx=wrap(j*step+n*13-171*t,extent)-step;
       const yy=y-(n?35:64)*s+(r-1)*10*s;
       const face=['#f9c794','#ffde86','#fff3ca','#f59b76'][floor(4*b)];
       const hat=['#2c769c','#f55d38','#fff3ca','#ffa722','#3f9d96'][floor(5*r)];
       if(j%4===2&&n===0){
         tr(xx,yy,-.4+.34*sin(t*6+r*5),s);
         line(0,0,0,-63,'#347589',3);
         path('M1-64 L37-49 L0-38Z',j%8===2?red:gold);
         back();
       }
       oval(xx,yy+12*s,17*s,13*s,hat);
       oval(xx,yy,12*s,12*s,face);
       if(r>.24){
         oval(xx,yy-8*s,13*s,8*s,hat);
         box(xx-11*s,yy-9*s,32*s,3.5*s,hat);
       }
       if(n)box(xx+4*s,yy,3*s,3*s,'#305a78');
     }
   }
   box(0,y-23*s,w,24*s,'#f9ecbd');
   const b=235*s,ext=Math.ceil(w/b+2)*b;
   for(let i=0;i<Math.ceil(ext/b);i++){
     const xx=wrap(i*b-t*206,ext)-b;
     box(xx,y-22*s,b-6*s,20*s,i%2?'#2960aa':'#da422c');
     for(let j=0;j<4;j++)line(xx+(31+j*45)*s,y-6*s,xx+(44+j*45)*s,y-18*s,cream,5*s);
   }
 }
 function track(width,y,h,t,s){
   box(0,y,width,h,'#ef7554');
   box(0,y,width,h*.14,'#ef985d');
   box(0,y+h*.14,width,h*.5,'#ffac5c');
   box(0,y+h*.64,width,h*.36,'#f26b40');
   for(let [q,w] of [[.013,8],[.14,7],[.64,10],[.95,13]]){
     const z=y+q*h;
     box(0,z,width,w*s,cream);
     const d=190*s*(1+q*.76),ext=Math.ceil(width/d+2)*d;
     for(let j=0;j<Math.ceil(ext/d);j++){
       const x=wrap(j*d-t*(370+q*190),ext)-d;
       if(q>.3&&j%2===1)path('M'+x+' '+(z-6*s)+' l'+(29*s)+' '+(-27*s)+' h'+(9*s)+' l'+(-29*s)+' '+(27*s)+' Z',cream);
     }
   }
   const step=625*s,ext=Math.ceil(width/step+3)*step;
   for(let j=0;j<Math.ceil(ext/step);j++){
     const x=wrap(j*step-640*t,ext)-step;
     tr(x,y+h*.8,0,s);
     g.transform(1,0,-.7,1,0,0);
     type(String(j+1).padStart(2,'0'),0,0,57,'#ffd999','center','900');
     for(let k=-2;k<=2;k++)box(k*52+160,-23,25,46,k%2?'#df5f3e':'#ffc681');
     back();
   }
   for(let i=0;i<105;i++){
     const r=rand(i+411),a=rand(i+10),len=5+rand(i)*42;
     const x=wrap(width*r-t*(313+270*a),width+100)-55;
     box(x,y+h*a,len*s,2.2*s,(i%2===0?'#f49353':'#fbd18b'));
   }
 }
 function stadium(w,h,t,split=false){
   const tall=w/h<1.12;
   const s=min(1.26,max(.84,w/1580)),y=h*(split?.385:tall?.467:.554);
   const sky=g.createLinearGradient(0,0,0,y);
   sky.addColorStop(0,'#55c3dc');sky.addColorStop(.6,'#91dce0');sky.addColorStop(1,'#ffeeaf');
   box(0,0,w,h,sky);
   sun(w*.856,y*.466,t,s*.73);
   for(let [x,ht,z] of [[.09,.55,.91],[.77,.65,.72],[.47,.42,.49],[.92,.67,.68],[.2,.8,.7]]){
     let extent=w+550;
     clouds(wrap(w*x+280-t*8*z,extent)-280,y*ht,z*s);
   }
   city(w,y-34*s,t,s);
   stands(w,y,t,s);
   const veil=g.createLinearGradient(0,y-199*s,0,y);veil.addColorStop(0,"#d8eece00");veil.addColorStop(.6,"#fff1cb42");veil.addColorStop(1,"#ffefca32");box(0,y-199*s,w,199*s,veil);
   track(w,y,h-y,t,s);
   flags(w,-36*s,t,1.04*s);
   return {s,y,tall};
 }
 function logo(x,y,s){
   tr(x,y,-.075,s);
   g.transform(1,0,-.14,1,0,0);
   for(let j=0;j<3;j++)line(-37+j*9,15+j*25,111+j*5,15+j*25,ink,10);
   path('M-13-19 L376-19 L393-5 L377 21 L383 86 L-7 86 L-5 56Z',cream,ink,6);
   RunningType.label(g,'받침',11,2,137,63,ink,ink,3);
   RunningType.label(g,'운동회',154,0,207,66,red,red,3);
   tr(380,-7,.18);
   line(0,2,0,-48,ink,5);
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(i*13,-47+j*13,13.5,13.5,(i+j)%2?cream:ink);
   back();back();
 }
 function shower(w,h,t,p){
  for(let i=0;i<125;i++){
    const a=rand(i+111),b=rand(i*7),speed=rand(i*41+65);
    const y=h*(-.12+1.38*p*(.62+.68*speed))-(1-p)*h*.4*b;
    const x=w*(a+.06*sin(b*5+t*3))-(p-.43)*133;
    tr(x,y,t*7+33*b,min(1,p*20)*min(1,(1-p)*3));
    if(i%7===0)art.spark(0,0,13+7*a,i%3===1?cream:gold);
    else box(-6,-9,10*cos(t*7+i),22,hues[i%6]);
    back();
  }
 }
 function finish(w,floorY,p,s){
   const x=w*(1.28-p*1.7);
   tr(x,floorY,0,s);
   box(-11,-419,22,421,cream);box(-11,-413,10,413,ink);
   oval(0,-423,15,15,red,ink,4);
   tr(-6,-395,.04);
   for(let i=0;i<8;i++)for(let j=0;j<5;j++)box(i*22,-20+j*22+7*sin(i*.72),22.4,22.4,(i+j)%2?ink:cream);
   back();
   for(let i=0;i<10;i++)for(let j=0;j<3;j++){
     const y=-132+i*26,x=-y*.78+j*27;
     path('M'+x+' '+y+' h27 l-21 26 h-27Z',(i+j)%2?cream:ink);
   }
   back();
 }
 const cache=new Map();
 function glyph(c){if(!cache.has(c))cache.set(c,RunningType.compose(c));return cache.get(c)}
 let rects=[],view,step=0;
 function draw(t,word='운동회',options={}){
   const {jumps=[],medal=[],color=0,movie=false,photo=false,confetti=-1,cross=-1}=options;
   const letters=[...word].map(glyph),n=letters.length;
   const ratio=canvas.width/canvas.height;
   let h=ratio<1.12?1000/ratio:900,w=h*ratio;
   if(ratio>2.4){w=2160;h=w/ratio}
   view={h,w};const k=canvas.width/w;
   g.setTransform(k,0,0,k,0,0);g.lineCap='round';g.lineJoin='round';
   const split=n>2&&ratio<.82;
   const {s,y,tall}=stadium(w,h,t,split);
   const rows=split?2:1;
   rects=[];
   for(let r=0;r<rows;r++){
     const row=split?letters.slice(2*r,2*r+2):letters,m=row.length;
     const gap=min(w*.92/m,n===1?840:644);
     const size=min(gap/457, (h*(split?.242:tall?.455:.516))/403)*(options.zoom||1);
     const mid=tall?(split?.45+.31*r:.657):.747;
     const Y=h*mid;
     if(cross>=0&&r===0)finish(w,Y,cross,s);
     for(let j=0;j<m;j++){
       const i=r*2+j,c=row[j];
       const x=w*.5+gap*(j-(m-1)*.5)+size*(8*sin(t*4+i*4)+13*sin(t*2+i*6));
       const floorY=Y+size*((i%2)*12-3);
       const amp=jumps[i]||0;
       rects.push(art.draw(c,x,floorY,size,t,i,{jump:amp*min(113,h*.139/size),medal:medal[i],palette:(i+color)%6}));
       if((movie||photo)&&!tall){
         tr(x,Y+h*.092,0,.9*s);
         const text=c.t?c.t+'  ·  '+c.name:'받침 없음  ·  날개';
         const W=text.length*21+48;
         round(-W*.5,-26,W,52,26,ink,cream,3.2);
         oval(-W*.5+24,0,6.5,6.5,art.palettes[(i+color)%6][0]);
         type(text,9,1,23,cream);
         back();
       }
     }
   }
   if((movie||photo)&&!tall){
      logo(77,90,.82);
      tr(w-80,92,0,1);
      const ww=word.length*63+68;
      round(-ww,-21,ww,78,12,ink,cream,4);
      for(let j=0;j<n;j++){
         round(-ww+39+j*63,-11,53,58,5,'#2e3d55');
         type(word[j],-ww+65+j*63,22,38,cream);
      }
      back();
   }
   if(confetti>=0&&confetti<=1)shower(w,h,t,confetti);
   if(options.wipe!==undefined){
     const a=options.wipe;
     tr(w*(1.57-a*3.5),0,0,1);g.transform(1,0,-.48,1,0,0);
     const d=w/10;
     for(let x=0;x<15;x++)for(let y=0;y<=h/d+1;y++)box(x*d,y*d,d+1,d+1,(x+y)%2?ink:cream);
     back();
   }
   texture();return rects;
 }
 function film(t){
   const words=['운동회','달려라','앗싸','껑충','골인'];
   const stops=[0,5.2,10,14.2,18.8,24];
   let k=0;while(k<words.length-1&&t>=stops[k+1])k++;
   const u=t-stops[k],d=stops[k+1]-stops[k],n=words[k].length;
   const jumps=Array.from({length:n},(_,i)=>{
     const j=clamp((u-.8-.32*i)/.76);
     return 4*j*(1-j);
   });
   const wipe=k>0&&u<.33?.5+u/.66:k<words.length-1&&d-u<.33?.5-(d-u)/.66:undefined;
   const finale=k===4;
   return draw(t,words[k],{jumps,color:[0,2,4,1,0][k],movie:true,wipe,
     medal:finale&&u>2.6?[true,true]:[],zoom:1+.037*sin(u*PI/d),cross:finale&&u>1.95&&u<3.6?(u-1.95)/1.65:-1,
     confetti:finale&&u>2.22?(u-2.22)/3.12:-1});
 }
 function hit(x,y){
   let best=Infinity,index=-1;
   const rect=canvas.getBoundingClientRect(),a=(x-rect.left)/rect.width*view.w,b=(y-rect.top)/rect.height*view.h;
   rects.forEach((r,i)=>{
     if(abs(a-r.x)<r.w*.54&&b>=r.y-35&&b<r.y+r.h+30&&abs(a-r.x)<best){
       best=abs(a-r.x);index=i;
     }
   });
   return index;
 }
 return {draw,film,hit,logo};
}
