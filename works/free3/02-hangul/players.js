/* Rigs use the strokes, including their final consonants, as mechanical parts. */
'use strict';
function athletes(g){
 const {sin,cos,max,min,abs,PI,sqrt}=Math,tau=PI*2;
 const ink='#172034',paper='#fff5d5',white='#fffdec',yellow='#ffcd32',red='#ef4029';
 const palettes=[
  ['#f8462d','#b52825','#ff9661'],['#2467dc','#173f94','#75c7ff'],
  ['#ffc72c','#ed781c','#fff494'],['#28b885','#11786b','#8ff7aa'],
  ['#fd7294','#ca315e','#ffbe9c'],['#9869e6','#623cad','#e7a5ff']];
 const {trace}=RunningType;
 function tr(x,y,angle=0,b=1,d=b){g.save();g.translate(x,y);g.rotate(angle);g.scale(b,d)}
 function back(){g.restore()}
 function oval(x,y,w,h,color,outline=null,l=4,a=0){
   g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fillStyle=color;g.fill();
   if(outline){g.lineWidth=l;g.strokeStyle=outline;g.stroke()}
 }
 function path(data,fill=null,stroke=null,l=4){
   let p=typeof data==='string'?new Path2D(data):data;
   if(fill){g.fillStyle=fill;g.fill(p)}if(stroke){g.lineWidth=l;g.strokeStyle=stroke;g.stroke(p)}
 }
 function line(a,b,c,d,col=ink,l=4){
   g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineWidth=l;g.strokeStyle=col;g.stroke()
 }
 function spark(x,y,s,col=yellow,a=0){
   tr(x,y,a,s);path('M0-1 Q.16-.25 1 0 Q.22 .09 0 1 Q-.15 .2-1 0 Q-.15-.13 0-1Z',col,ink,.1);back();
 }
 function letter(paths,pal){
   for(const [off,c,extra] of [[6,ink,10],[0,ink,9],[5,pal[1],1],[0,pal[0],0]]){
     g.save();g.translate(0,off);g.strokeStyle=c;
     for(let p of paths){g.lineWidth=p.thick+extra;trace(g,p);g.stroke()}
     g.restore();
   }
   for(let p of paths){
     let [x,y]=p.q[0],r=p.thick*.5;
     if(p.ring){x-=r*.82;y+=r*.4}
     if(p.thick>22){
       oval(x-r*.37,y-r*.39,r*.31,r*.142,pal[2],null,0,-.72);
       oval(x+r*.23,y-r*.5,1.6,1.7,pal[2]);
     }
   }
 }
 function eyes(x,y,mood,t,phase,jump,pal,idx){
   const blink=abs(sin(1.17*t+idx*7.25+.55)),open=min(1,.07+blink*14);
   tr(x,y,-.047+.037*sin(phase*.5));
   for(let a of [-1,1]){
     tr(a*16.85,1+.85*a,-.065*a+.085,1,open);
     oval(0,-3,17.25,25.8,white,ink,4.4);
     const ox=(jump>0?2:6.5)+1.4*sin(phase*.5+1.1),oy=(jump>0?-9:-3)+1.65*cos(phase);
     if(mood===2&&sin(t*3)>.963){
       path('M-6 -1 Q3 -14 11 -2',null,ink,4.6);
     }else{
       oval(ox,oy,8.35,14.7,ink);
       oval(ox+2,oy-6,3,3.65,white);
     }
     back();
   }
   tr(0,-2-26*open-3-.075*jump);
   if(mood===0&&jump<2){
     path('M-31 -9 Q-20 -10 -6 1 M7 -1 Q22 -12 31 -10',null,ink,6.75);
   }else if(mood===1){
     path('M-31 -3 Q-24 -13 -10 -10 M9 -9 Q21 -14 29 -5',null,ink,5.4);
   }else{
     path('M-28 -5 Q-16 -11 -8 -4 M9 -5 Q20 -14 29 -5',null,ink,5);
   }
   back();
   oval(-32,13,9,4.4,'#fe8870',ink,2,-.28);
   back();
 }
 function glove(x,y,a,s=1,side=1){
   tr(x,y,a,s*side,s);
   path('M-16 7 Q-24 3-24-4 Q-27-13-17-15 Q-13-24-5-23 Q1-30 10-25 Q20-25 22-16 Q31-12 27-4 Q31 6 17 14 Q11 20-8 17Z',white,ink,4.4);
   path('M-19-13 Q-8-18-2-10 Q1-6-4-3 Q-8 0-13-2 M-6-22 Q1-21 3-15 M9-24 Q16-23 16-17',null,ink,3.1);
   path('M-25-4 Q-20-12-10-7 Q-2-4 0 1 Q2 8-7 9 L-15 6 Q-13 12-9 14 Q-26 13-25-4Z',paper,ink,3.75);
   path('M-18 8 Q-6 13 3 16 Q6 21 0 26 Q-14 26-24 18 Q-24 11-18 8Z',paper,ink,4.3);
   back();
 }
 function shoulder(c,side,top,lean){
   let best=1e10,anchor;
   const ax=side*c.width*.5,ay=c.h*.54;
   for(const p of c.top)for(let i=1;i<p.q.length;i++){
     const [x,y]=p.q[i-1],dx=p.q[i][0]-x,dy=p.q[i][1]-y;
     const t=min(1,max(0,((ax-x)*dx+(ay-y)*dy)/(dx*dx+dy*dy||1)));
     const xx=x+t*dx,yy=y+t*dy;
     const w=(xx-ax)**2+.5*(yy-ay)**2;
     if(w<best){
       best=w;
       anchor=[cos(lean)*xx-sin(lean)*(yy-c.h),top+c.h+sin(lean)*xx+cos(lean)*(yy-c.h)];
     }
   }
   return anchor;
 }
 function arm(x,y,side,phase,lev){
   const s=sin(phase)*side,k=cos(phase)*side;
   const ex=side*(51+8*k)+s*10,ey=45+20*k-lev*.23;
   const dx=side*(81+20*s),dy=-9+51*k-lev*.5;
   tr(x,y);
   const arc='M0 0 Q'+ex+' '+ey+' '+(ex+side*2)+' '+(ey-5)+' Q'+(ex+side*14)+' '+(ey-7)+' '+dx+' '+dy;
   path(arc,null,ink,15);
   path('M0 0 Q'+ex*.64+' '+ey*.74+' '+ex*.76+' '+ey*.78,null,'#485168',2.4);
   glove(dx+side*4,dy-8,side*(.41+.56*k),1,side);
   back();
 }
 function shoe(x,y,angle,pal,scale=1){
   tr(x,y,angle,scale);
   path('M-29-29 Q-28-43-16-39 L1-33 Q14-28 21-23 Q34-24 43-16 Q51-8 44-3 Q42 2 18 1 L-22 1 Q-34-1-33-9Z',white,ink,4.8);
   path('M-30-25 L-25-33 L0-28 L20-16 Q6-10-31-14Z',pal[0],ink,3.3);
   path('M-30-10 Q8-3 45-12 M-15-31 L-22-22 M-2-27 L-11-18 M13-21 L6-14',null,ink,3.4);
   line(-21,-35,-5,-31,white,4.2);
   back();
 }
 function wing(x,y,a,size,side){
   tr(x,y,a*side,side*size,size);
   path('M0 0 C-24-43-63-48-115-104 Q-134-123-140-103 Q-146-82-114-53 Q-155-72-158-49 Q-158-32-121-18 Q-152-19-149 0 Q-142 16-95 16 Q-118 30-105 38 Q-90 53-56 39 Q-23 28 0 0Z',white,ink,5.2);
   path('M-136-96 Q-91-35-42-25 M-146-45 Q-116-19-70-12 M-139 0 Q-120 7-76 3 M-96 31 Q-69 31-38 10',null,'#f1b548',5.4);
   path('M-121-18 Q-104-13-95-12 M-114-53 Q-105-45-93-39 M-95 16 Q-86 13-79 9',null,ink,4);
   back();
 }
 function bearing(x,y,r,t,pal){
   tr(x,y,t);
   oval(0,0,r,r,ink);
   oval(0,0,r*.77,r*.77,paper);
   oval(0,0,r*.49,r*.49,pal[1],ink,2.8);
   oval(0,0,r*.2,r*.2,yellow);
   for(let k=0;k<3;k++){
     g.rotate(tau/3);
     oval(0,-.646*r,r*.08,r*.075,ink);
   }
   back();
 }
 function rollerWheel(c,pal,t,phase){
   const r=c.fh/2;
   tr(0,-r,t*9.3);
   letter(c.low.map(q=>({...q,q:q.q.map(([x,y])=>[x,y+r])})),pal);
   for(let i=0;i<3;i++){
     g.rotate(tau/3);
     const p=new Path2D();p.arc(0,0,r-12,-1.54,-1.05);
     path(p,null,white,5);
     line(0,-r+c.low[0].thick+2,0,-9,ink,5);
   }
   bearing(0,0,16,phase*.4,pal);back();
 }
 function runningLegs(c,pal,phase){
   const oo=sin(phase),lift=cos(phase);
   const legs=c.low.map(p=>({...p,q:p.q.map(([x,y],i)=>{
     const f=(y+c.fh)/c.fh,w=f*f,d=x<0?-1:1;
     const turn=(x<0?oo:-oo);
     return [x+turn*23*w-(1-f)*f*38, y-max(0,d*lift)*30*w];
   })}));
   letter(legs,pal);
   for(let side of [-1,1]){
     const dist=c.fw*.5-c.low[0].thick*.5;
     shoe(side*dist-side*23*oo,36-30*max(0,lift*side),-.24*oo*side-.09,pal,1);
   }
 }
 function dust(x,y,t,seed,amp=1){
   for(let i=0;i<9;i++){
     const h=(t*1.47+i/9)%1,rnd=sin(144.3*(i+1+seed)),r=(3+i%4*2.3)*(1-h)*amp;
     const px=x-h*135+rnd*14,py=y-14-33*h*(1+.54*rnd)+sin(h*13+i)*6;
     if(r<.15)continue;
     oval(px,py,r*1.6,r,paper,null,0,-.12);
   }
 }
 function draw(c,x,floor,scale,t,index,options={}){
   const {mode,id}=c;
   const pal=palettes[options.palette??index%palettes.length];
   const phase=t*tau*(mode==='run'?2.28:mode==='fly'?2.48:1.95)+id*.12+index*.74;
   const wave=sin(phase),lift=abs(cos(phase));
   const bounce=options.jump||0;
   const hop=mode==='pogo'?max(0,wave+.15)*64:mode==='run'?lift*12:mode==='fly'?35+12*cos(phase-1.1)+7*sin(t*4):mode==='skate'?6*lift:0;
   const roll=mode==='roll',skate=mode==='skate';
   const drop=roll?2:mode==='pogo'?34:skate?47:mode==='fly'?11:36;
   const stretch=mode==='pogo'?.87+.27*sin(phase-.83):1;
   const bottom=-(bounce+hop+drop);
   const top=bottom-c.h-(c.fh?14+c.fh*stretch:0);
   const sway=mode==='pogo'?sin(phase+.9)*.075:mode==='fly'?wave*.06:skate?wave*.092:roll?.042*wave:.035*wave;
   const lean=(mode==='fly'?.06:.035)+sway-.0011*bounce;
   tr(x,floor,0,scale);
   g.lineJoin='round';g.lineCap='round';
   // Ground contact and small heel puffs come before the support.
   g.save();g.globalAlpha=.3-.00078*min(210,bounce+hop);
   oval(0,3,126-(bounce+hop)*.24,15,ink);g.restore();
   if(!options.clean&&mode!=='fly'&&bounce<70)dust(roll?-40:-97,0,t,index,mode==='pogo'?1.5:1);
   if(bounce>8){
      for(let j=0;j<3;j++){
        const a=t*4+j*4.75;
        spark(-120+108*j,top+c.h+44+sin(a)*42,12+5*cos(4*t+j),j===1?white:yellow,a);
      }
   }
   if(mode==='fly'){
     wing(67,top+96,.36+.52*sin(phase-.71),.88,-1);
     wing(-73,top+108,.43+.64*wave,1,1);
     if(!options.clean)for(let j=0;j<3;j++){
       const d=(t*2+j/3)%1;
       spark(-135-54*d,top+180+33*sin(d*4+j),8*(1-d),paper,phase);
     }
   }else{
     arm(...shoulder(c,-1,top,lean),-1,phase,bounce);
   }
   tr(0,bottom,mode==='pogo'?-.034*wave:skate?sway*.45:0);
   if(roll)rollerWheel(c,pal,t,phase);
   else if(skate){
     bearing(-76,27,21,t*20,pal);bearing(77,27,21,t*20,pal);
     path('M-111-2 L91-2 Q106-5 113-14 Q119-16 120-10 Q118 14 92 14 L-108 14Z',paper,ink,4.8);
     line(-88,6,44,6,pal[1],4.8);
     letter(c.low,pal);
   }else if(mode==='pogo'){
     for(let k of [-1,1])shoe(k*67,34-k*wave*4,k*wave*.068,pal,.96);
     tr(0,0,0,1,stretch);letter(c.low,pal);back();
   }else if(mode==='run')runningLegs(c,pal,phase);
   back();
   const dy=mode==='roll'?2*sin(phase*2):0;
   tr(0,top+c.h+dy,lean);
   g.translate(0,-c.h);
   letter(c.top,pal);
   // The irises sit above the uppermost ink and never replace an initial.
   let left=Infinity,right=-Infinity;
   for(let p of c.top)for(let [x,y] of p.q)if(y<p.thick*.5+16){left=min(left,x);right=max(right,x)}
   const ox=min(50,max(-33,.36*left+.64*right));
   eyes(ox,('ㅊㅎ'.includes(c.l)?-16:-6)+3*cos(phase+.4),index%3,t,phase,bounce,pal,index);
   if(options.medal){
     tr(c.width*.42,c.h*.71,.18*sin(phase));
     path('M-14-25 L-2-25 L2-5 L11-24 L22-24 L6 3 L-8 3Z',red,ink,3);
     oval(0,8,18,18,yellow,ink,4);spark(0,8,12,white);back();
   }
   back();
   if(mode!=='fly')arm(...shoulder(c,1,top,lean),1,phase,bounce);
   if(!options.clean&&scale>1){
     for(let j=0;j<3;j++){
       const u=(t*2.8+index*.17+j*.328)%1;
       const x=-221-(mode==='fly'?20:0)-u*46,y=top+18+j*39;
       line(x,y,x-14-48*sin(PI*u),y+1,white,6.3*(1-u)+1);
     }
   }
   back();return {x,y:floor+scale*(top-50),w:scale*420,h:scale*(52-top)};
 }
 return {draw,spark,palettes,glove,ink,paper,yellow};
}
if(typeof module!=='undefined')module.exports=athletes;
