/* A little stroke font. A unit is a polyline, rounded ring or cubic curve.
   Letter placement uses all 19 × 21 × 28 modern Hangul syllable combinations. */
'use strict';
const RunningType=(()=>{
const L='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const T=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const doubled={'ㄲ':'ㄱㄱ','ㄸ':'ㄷㄷ','ㅆ':'ㅅㅅ','ㅉ':'ㅈㅈ','ㅃ':'ㅂㅂ','ㄳ':'ㄱㅅ','ㄵ':'ㄴㅈ','ㄶ':'ㄴㅎ','ㄺ':'ㄹㄱ','ㄻ':'ㄹㅁ','ㄼ':'ㄹㅂ','ㄽ':'ㄹㅅ','ㄾ':'ㄹㅌ','ㄿ':'ㄹㅍ','ㅀ':'ㄹㅎ','ㅄ':'ㅂㅅ'};
const compounds={'ㅘ':'ㅗㅏ','ㅙ':'ㅗㅐ','ㅚ':'ㅗㅣ','ㅝ':'ㅜㅓ','ㅞ':'ㅜㅔ','ㅟ':'ㅜㅣ','ㅢ':'ㅡㅣ'};
const kind={fly:'날개',roll:'외바퀴',run:'달리기',pogo:'용수철',skate:'롤러스케이트'};
const heading={fly:'받침 없이 날기',roll:'ㅇ으로 구르기',run:'두 획으로 뛰기',pogo:'접었다 펴기',skate:'바퀴로 달리기'};
function decode(letter){
 const m=letter.codePointAt(0)-44032;
 if(m<0||m>=11172)throw Error('완성형 한글 한 글자를 입력해 주세요.');
 const l=L[Math.floor(m/588)],v=V[Math.floor(m/28)%21],t=T[m%28];
 const mode=!t?'fly':t==='ㅇ'?'roll':'ㅅㅆㅈㅊ'.includes(t)?'run':'ㄹㅁㅂㅌㅍㅎㄻㄼㄾㄿㅀㄶ'.includes(t)?'pogo':'skate';
 return {letter,l,v,t,mode,id:m,name:kind[mode],heading:heading[mode]};
}
const {min,max,sin,cos,PI}=Math;
function shape(ch,x,y,w,h,weight=37){
 if(doubled[ch]){
   const d=doubled[ch],gap=10;
   return [0,1].flatMap(i=>shape(d[i],x+i*(w+gap)*.5,y,(w-gap)*.5,h,weight*.91));
 }
 let thick=min(weight,h*.41,w*.395);
 switch(ch){
   case 'ㅡ':thick=min(weight,h);break;
   case 'ㅣ':thick=min(weight,w);break;
   case 'ㅇ':thick=min(weight,h*.287,w*.272);break;
   case 'ㅎ':thick=min(weight,h*.175,w*.234);break;
   case 'ㄹ':case 'ㅂ':case 'ㅌ':thick=min(weight,w*.35,h*.232);break;
   case 'ㅍ':thick=min(weight,w*.185,h*.324);break;
   case 'ㄱ':case 'ㄴ':thick=min(weight,h*.53,w*.47);break;
   case 'ㄷ':case 'ㅁ':case 'ㅋ':thick=min(weight,h*.358,w*.343);break;
   case 'ㅅ':thick=min(weight,h*.39,w*.302);break;
   case 'ㅈ':case 'ㅊ':thick=min(weight,w*.31,h*(ch==='ㅊ'?.237:.345));break;
   case 'ㅏ':case 'ㅓ':case 'ㅑ':case 'ㅕ':thick=min(weight,w*.50,h*.26);break;
   case 'ㅐ':case 'ㅔ':case 'ㅒ':case 'ㅖ':thick=min(weight,w*.238,h*.236);break;
   case 'ㅗ':case 'ㅜ':thick=min(weight,h*.515);break;
   case 'ㅛ':case 'ㅠ':thick=min(weight,w*.225,h*.515);break;
 }
 const paths=[],r=thick*.5,dx=w-thick,dy=h-thick;
 function pt(a,b){return [x+r+dx*a/10,y+r+dy*b/10]}
 function line(...coords){
   const q=[];for(let i=0;i<coords.length;i+=2)q.push(pt(coords[i],coords[i+1]));
   paths.push({q,thick});
 }
 function oval(a,b,rx,ry){
   const q=[];for(let i=0;i<=64;i++){
     const angle=PI*2*i/64;
     q.push(pt(a+rx*sin(angle),b-ry*cos(angle)));
   }
   paths.push({q,thick,ring:true});
 }
 function legs(top,split){
   line(5,top,4.3,split-.6,3.6,split+.8,2.4,split+1.8,0,10);
   line(5,top,5.6,split-.6,6.4,split+.8,7.65,split+1.8,10,10);
 }
 switch(ch){
   case 'ㄱ':line(0,0,10,0,10,10);break;
   case 'ㄴ':line(0,0,0,10,10,10);break;
   case 'ㄷ':line(10,0,0,0,0,10,10,10);break;
   case 'ㄹ':line(0,0,10,0,10,5,0,5,0,10,10,10);break;
   case 'ㅁ':line(0,0,10,0,10,10,0,10,0,0);break;
   case 'ㅂ':line(0,0,0,10,10,10,10,0);line(0,4.4,10,4.4);break;
   case 'ㅅ':legs(0,4.9);break;
   case 'ㅇ':oval(5,5,5,5);break;
   case 'ㅈ':line(0,0,10,0);legs(0,5.35);break;
   case 'ㅊ':line(3.4,0,6.6,0);line(0,4,10,4);legs(4,6.2);break;
   case 'ㅋ':line(0,0,10,0,10,10);line(.35,4.95,10,4.95);break;
   case 'ㅌ':line(10,0,0,0,0,10,10,10);line(0,5,9.4,5);break;
   case 'ㅍ':line(0,0,10,0);line(0,10,10,10);line(2.35,0,2.35,10);line(7.65,0,7.65,10);break;
   case 'ㅎ':line(3.5,0,6.5,0);line(0,2.9,10,2.9);oval(5,7.86,4.12,2.14);break;
   case 'ㅏ':line(0,0,0,10);line(0,4.9,10,4.9);break;
   case 'ㅑ':line(0,0,0,10);line(0,3.1,10,3.1);line(0,6.9,10,6.9);break;
   case 'ㅓ':line(10,0,10,10);line(0,4.9,10,4.9);break;
   case 'ㅕ':line(10,0,10,10);line(0,3.1,10,3.1);line(0,6.9,10,6.9);break;
   case 'ㅐ':case 'ㅒ':case 'ㅔ':case 'ㅖ':{
      const left='ㅐㅒ'.includes(ch);const p=left?0:4.1;
      line(p,0,p,10);line(10,0,10,10);
      for(let b of ('ㅒㅖ'.includes(ch)?[3,7]:[5]))line(0,b,left?5.7:4.1,b);
      break;
   }
   case 'ㅗ':case 'ㅛ':case 'ㅜ':case 'ㅠ':{
     const base='ㅗㅛ'.includes(ch)?10:0;
     line(0,base,10,base);
     for(let a of ('ㅛㅠ'.includes(ch)?[3.12,6.88]:[5]))line(a,0,a,10);
     break;
   }
   case 'ㅡ':line(0,5,10,5);break;
   case 'ㅣ':line(5,0,5,10);break;
   default:throw Error('Unknown letter '+ch);
 }
 return paths;
}
function upper(c,x,y,w,h,wt){
 let list=[];
 const add=(...a)=>{list.push(...shape(...a))};
 function stack(v,width){
   const vh=v==='ㅡ'?min(h*.26,wt):min(h*.363,wt*2.05);
   const h1=h-vh-12;
   add(c.l,x+width*.082,y,width*.836,h1,wt);
   add(v,x,y+h1+12,width,vh,wt);
 }
 const comp=compounds[c.v];
 if(comp){
   const thin=comp[1]==='ㅣ',double='ㅐㅔ'.includes(comp[1]),vw=w*(thin?.165:double?.384:.30);
   stack(comp[0],w-vw-14);
   add(comp[1],x+w-vw,y,vw,h,wt);
 }else if('ㅗㅛㅜㅠㅡ'.includes(c.v))stack(c.v,w);
 else{
   const vw=c.v==='ㅣ'?w*.18:'ㅐㅒㅔㅖ'.includes(c.v)?w*.41:w*.30;
   const offset=h*.064;
   add(c.l,x,y+offset,w-vw-15,h-2*offset,wt*1.07);
   add(c.v,x+w-vw,y,vw,h,wt);
 }
 return list;
}
function compose(letter){
 const c=decode(letter),wheel=c.mode==='roll';
 const fh=c.t?(wheel?108:'ㄹㅂㅌㅍㅎㅊㅅㅆㅈ'.includes(c.t)?99:86):0;
 const height=c.t?281:229,width=c.t?235:218;
 const h=height-(c.t?fh+14:0);
 const top=upper(c,-width*.5,0,width,h,39);
 const fw=wheel?fh:c.t==='ㅅ'?197:213;
 const low=c.t?shape(c.t,-fw/2,-fh,fw,fh,37):[];
 return {...c,top,low,width,height,h,fh,fw};
}
function trace(ctx,path){
 const q=path.q;ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);
 for(let i=1;i<q.length;i++)ctx.lineTo(q[i][0],q[i][1]);
 if(path.ring)ctx.closePath();
}
function label(ctx,str,x,y,w,h,fill,outline=null,border=6){
 const chars=[...str],n=chars.reduce((a,c)=>a+(c===' '?.44:1),0),step=w/n;
 const paths=[];
 for(let c of chars){
   if(c===' '){x+=step*.44;continue}
   let d=decode(c),width=step*.85,wt=min(width,h)*.24,fh=d.t?h*.35:0,space=d.t?h*.078:0;
   const off=x+.075*step;
   ctx.save();ctx.translate(off,y);
   const sx=width/230,sy=h/275;
   const top=upper(d,0,0,230,(h-fh-space)/sy,wt/sx);
   const low=d.t?shape(d.t,20,(h-fh)/sy,190,fh/sy,wt/sx):[];
   for(let p of top.concat(low))paths.push({thick:p.thick*min(sx,sy),q:p.q.map(([a,b])=>[a*sx+off,b*sy+y])});
   ctx.restore();
   x+=step;
 }
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 for(let color of [outline,fill]){
  if(!color)continue;
  ctx.strokeStyle=color;
  for(let p of paths){trace(ctx,p);ctx.lineWidth=p.thick+(color===outline?border:0);ctx.stroke()}
 }
 ctx.restore();
}
return {decode,shape,compose,trace,label,kind};
})();
if(typeof module!=='undefined')module.exports=RunningType;
