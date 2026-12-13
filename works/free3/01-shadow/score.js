/* Two projections of a single point set. Each row has a fixed population.
   Parametric paths have a common vertical extent, but no shared horizontal data.
   The only geometry sent to either wall is the result (x, y, z, radius). */
'use strict';
const ShadowScore=(()=>{
 const TAU=Math.PI*2, {sin,cos,floor,ceil,abs,min,max,sqrt}=Math;
 const frac=n=>n-floor(n), tri=t=>1-abs(frac(t)*2-1);
 const random=i=>frac(Math.sin(i*127.13+1234.8)*40319.093);
 // Path sampling happens once. Cuts are punched using the even-odd rule.
 function path(text){
   const values=text.match(/[MLCQZ]|-?\d*\.?\d+/g), out=[];
   let p=0,curve=[],x,y;
   while(p<values.length){
     const op=values[p++];
     if(op==='Z'){ if(curve.length)out.push(curve);curve=[];continue }
     if(op==='M'||op==='L'){x=+values[p++];y=+values[p++];curve.push([x,y]);continue}
     const x1=+values[p++],y1=+values[p++],x2=+values[p++],y2=+values[p++];
     const x3=op==='Q'?x2:+values[p++],y3=op==='Q'?y2:+values[p++];
     const steps=max(5,ceil((Math.hypot(x-x1,y-y1)+Math.hypot(x1-x2,y1-y2)+Math.hypot(x2-x3,y2-y3))/4));
     for(let k=1;k<=steps;k++){
        const a=k/steps,b=1-a;
        curve.push(op==='Q'?[b*b*x+2*a*b*x1+a*a*x2,b*b*y+2*a*b*y1+a*a*y2]:
         [b*b*b*x+3*a*b*b*x1+3*a*a*b*x2+a*a*a*x3,b*b*b*y+3*a*b*b*y1+3*a*a*b*y2+a*a*a*y3]);
     }
     x=x3;y=y3;
   }
   return out;
 }
 const whale=path(
 'M-255 43 C-248 31 -226 32 -201 29 C-158 19 -105 11 -49 27 C-10 37 14 58 44 66 Q58 68 72 58 Q78 57 74 66 Q69 75 78 80 C116 96 147 105 181 77 C178 67 158 64 149 44 Q140 25 116 10 C157 10 177 18 200 47 Q226 17 277 31 C252 34 250 68 216 77 Q207 79 205 87 C185 116 157 128 116 133 C66 144 38 155 1 157 Q21 183 65 210 C46 227 14 209 -18 192 Q-39 176 -52 156 L-69 155 C-156 144 -218 99 -247 69 Q-259 55 -255 43 Z'+
 // pectoral fin has its own contour, inset where it crosses the belly
 'M-92 103 C-52 96 -20 117 -4 146 C-30 123 -52 111 -92 103 Z M-89 109 Q-68 116 -55 150 Q-77 131 -89 109 Z'+
 'M-250 50 Q-206 54 -182 69 Q-163 82 -143 85 Q-175 89 -194 74 Q-215 59 -250 56 Z'+
 'M-144 93 C-144 78 -121 77 -121 91 C-122 104 -144 104 -144 93 Z'+
 'M-216 77 Q-187 94 -146 99 Q-172 106 -216 77 Z'+
 'M-205 91 Q-164 112 -113 110 Q-166 124 -205 91 Z'+
 'M-176 109 Q-142 126 -96 122 Q-129 138 -176 109 Z'+
 'M-140 128 Q-108 137 -85 133 Q-105 145 -140 128 Z'+
 'M-76 34 Q-29 38 13 68 Q-37 45 -76 34 Z');
 const wing=path(
 'M4 91 C32 57 95 7 178 4 Q203 5 183 30 Q184 42 175 47 Q174 62 164 67 Q164 83 151 86 Q148 101 123 106 Q154 129 136 143 Q145 163 124 165 Q128 183 105 183 L101 208 Q94 228 87 205 L86 185 Q67 204 56 186 Q41 196 35 172 Q20 181 13 146 L4 118 Z'+
 'M18 89 Q75 29 158 17 Q143 38 75 67 Q55 80 18 89 Z'+
 'M69 80 C89 65 123 53 144 48 Q140 70 113 77 L52 93 Z'+
 'M69 97 Q104 88 132 85 Q127 97 115 99 Z'+
 'M14 110 C42 103 64 107 78 123 C58 130 35 126 14 110 Z'+
 'M17 118 Q44 134 56 162 Q31 170 17 118 Z'+
 'M66 151 C47 128 93 118 104 142 C115 166 76 176 66 151 Z'+
 'M77 147 C77 132 97 138 95 148 C91 160 78 158 77 147 Z'+
 'M118 116 Q137 125 124 134 Q111 130 118 116 Z'+
 'M150 48 Q151 36 163 37 Q162 48 150 48 Z'+
 'M160 23 Q165 8 177 13 Q177 24 160 23 Z');
 const insect=path(
 'M0 68 C12 68 14 77 7 87 Q16 100 9 115 Q12 154 0 177 Q-12 154 -9 115 Q-16 100 -7 87 C-14 77 -12 68 0 68 Z');
 const feel=path('M0 79 Q7 45 42 29 Q50 23 54 31 Q55 40 42 36 Q13 49 3 79 Z');
 function animal(id,t){
  const p=t*TAU/12, lines=[];
  let xLo=1e4,yLo=xLo,xHi=-xLo,yHi=-xLo;
  function add(curves,fn){
    for(let c of curves){
      const line=[];
      for(let point of c){
        let [x,y]=fn(...point);
        xLo=min(x,xLo);xHi=max(x,xHi);yLo=min(y,yLo);yHi=max(y,yHi);
        line.push([x,y]);
      }
      lines.push(line);
    }
  }
  if(!id){
   add(whale,(x,y)=>{
     const tail=max(0,(x+10)/283),fin=max(0,(y-134)/83)*max(0,1-abs(x)/184);
     y+=sin(p*2-x*.006)*9 + sin(p*3-x*.007+2)*50*tail**1.35 + cos(p*2-.6)*12*fin;
     x+=cos(p*3-.25)*13*tail*tail+sin(p*2-.45)*35*fin;
     return [x,y];
   });
  }else{
    add(insect,(x,y)=>[x+sin(p*4)*max(0,(y-119)/12),y]);
    for(let side of [-1,1]){
      add(feel,(x,y)=>[side*x+sin(p*4+side)*4*(1-y/83),y]);
      add(wing,(x,y)=>{
        const w=x/190;
        const a=.65+.63*sin(p*5+side*.09-w*.7)+.12*sin(p*10+.65-w*.8);
        x=(x-4)*(1-.37*a*a)+4;
        x+=w*(y-95)*sin(p*3)*.13;
        return [x*side,y+w*(sin(p*5-w*.61)*9+sin(p*2+side*.45)*7)];
      });
    }
  }
  const height=id?2.74:2.74, width=id?4.46:5.72;
  const sx=width/(id?380:532),sy=height/(yHi-yLo);
  const offset=(id?-.08:-.16)*sin(p*2)+ (id?0:-.06);
  return lines.map(c=>c.map(([x,y])=>[(x-(id?0:10))*sx+offset,(y-yLo)*sy]));
 }
 function scan(id,t,n){
   const contours=animal(id,t),lines=Array.from({length:n},()=>[]);
   for(const poly of contours){
     for(let j=0,k=poly.length-1;j<poly.length;k=j++){
       const a=poly[k],b=poly[j];
       let y0=(a[1]*n/2.74)-.5,y1=(b[1]*n/2.74)-.5;
       const dy=y1-y0,dx=b[0]-a[0];
       for(let h=ceil(min(y0,y1));h<max(y0,y1);h++)lines[h].push(a[0]+dx*(h-y0)/dy);
     }
   }
   for(let row of lines){
     row.sort((a,b)=>a-b);
     row.lengthAll=0;
     for(let i=0;i<row.length;i+=2)row.lengthAll+=row[i+1]-row[i];
   }
   return lines;
 }
 function sample(row,u){
   u*=row.lengthAll;
   for(let k=0;k<row.length;k+=2){
     const d=row[k+1]-row[k];
     if(u<=d || k>=row.length-2)return min(row[k+1],row[k]+u);
     u-=d;
   }
   throw Error('A shape has an empty slice');
 }
 function build(n=61){
   const pops=new Uint16Array(n), step=2.74/n;
   for(let a=0;a<=30;a++)for(let i=0;i<2;i++){
     const state=scan(i,a*12/30,n);
     state.forEach((s,j)=>pops[j]=max(pops[j],ceil(s.lengthAll/(step*1.07))));
   }
   const count=pops.reduce((a,b)=>a+b,0);
   const result=new Float32Array(count*4);
   function frame(t){
     const x=scan(0,t,n), z=scan(1,t,n),p=t*TAU/12;
     let index=0;
     for(let j=0;j<n;j++){
       const v=(j+.5)/n,y=(.5-v)*2.74+3.0+.093*sin(p*2);
       const k=pops[j],tide=.10*sin(9*v+p*2)+.055*sin(v*19-p);
       for(let a=0;a<k;a++){
         const rn=index*.25;
         const phase=(a+.25+.045*(random(j)-.5))/k;
         const angle=phase;
         const ux=tri(angle);
         const uz=tri(angle+.035+tide+.0017*(random(rn*3.6)-.5));
         result[index++]=sample(x[j],ux);
         result[index++]=y+step*(random(rn+1.6)-.5)*.26;
         result[index++]=sample(z[j],uz);
         result[index++]=step*(.57+.23*random(rn+2.9));
       }
     }
     return result;
   }
   return {frame,count,n};
 }
 return {build,animal,scan};
})();
if(typeof module!=='undefined')module.exports=ShadowScore;
