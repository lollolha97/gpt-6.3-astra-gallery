/* Local PCM decoder. No images or waveform thumbnails are shipped to the display.
   A sine-windowed block of 2048 samples advances by 1024 samples.
   Fold to 1024 entries, compute DCT-IV using a 2048-point complex FFT.
*/
'use strict';
const PrintReader=(()=>{
 const N=1024,H=N>>1,F=2*N,ROWS=432,START=112,SCALE=.0041;
 const {cos,sin,PI,abs,sqrt}=Math;
 const aa=new Float64Array(F),bb=aa.slice(),windowFn=aa.slice();
 const re=aa.slice(),im=aa.slice(),preC=aa.slice(),preS=aa.slice(),postC=aa.slice(),postS=aa.slice();
 const rev=new Uint16Array(F);
 for(let j=0;j<F;j++){
   aa[j]=cos(PI*j/N);bb[j]=-sin(PI*j/N);
   windowFn[j]=sin(PI*(j+.5)/F);
   preC[j]=cos(PI*j/F);preS[j]=-sin(PI*j/F);
   postC[j]=cos(PI*(j+.5)/F)*sqrt(2/N);
   postS[j]=sin(PI*(j+.5)/F)*sqrt(2/N);
   rev[j]=(rev[j>>1]>>1)|((j&1)*N);
 }
 function cosine(x,buf,width,col,boost=1){
   for(let j=0;j<H;j++){
     const a=-x[N+H-1-j]-x[N+H+j],b=x[j]-x[N-1-j];
     const i=rev[j],k=rev[j+H];
     re[i]=a*preC[j];im[i]=a*preS[j];
     re[k]=b*preC[j+H];im[k]=b*preS[j+H];
     re[k+1]=re[i+1]=im[k+1]=im[i+1]=0;
   }
   for(let n=2;n<=F;n*=2){
     const half=n>>1,stride=F/n;
     for(let z=0;z<F;z+=n){
       for(let j=z,t=0;j<z+half;j++,t+=stride){
         const k=j+half,x=aa[t]*re[k]-bb[t]*im[k],y=aa[t]*im[k]+bb[t]*re[k];
         re[k]=re[j]-x;im[k]=im[j]-y;re[j]+=x;im[j]+=y;
       }
     }
   }
   for(let k=START;k<START+ROWS;k++){
     const v=abs(postC[k]*re[k]+postS[k]*im[k]);
     buf[(START+ROWS-1-k)*width+col]=v*boost;
   }
 }
 function parse(data){
   const v=new DataView(data);
   const str=p=>String.fromCharCode(v.getUint8(p),v.getUint8(p+1),v.getUint8(p+2),v.getUint8(p+3));
   if(data.byteLength<44||str(0)!=='RIFF'||str(8)!=='WAVE')throw Error('PCM WAV 파일을 선택하세요.');
   const u16=i=>v.getUint16(i,true),u32=i=>v.getUint32(i,true);
   let format,channels,rate,bits,start,bytes;
   for(let p=12;p+8<=v.byteLength;){
      const label=str(p),n=u32(p+4),lo=p+8;
      if(lo+n>v.byteLength)throw Error('WAV 데이터가 끊겼습니다.');
      if(label==='fmt '&&n>=16){format=u16(lo);channels=u16(lo+2);rate=u32(lo+4);bits=u16(lo+14)}
      if(label==='data'){start=lo;bytes=n}
      p=lo+n+(n&1);
   }
   if(format!==1||bits!==16||![1,2].includes(channels)||!start||rate<8000||rate>96000)throw Error('16비트 PCM WAV 파일을 열 수 있습니다.');
   const num=Math.floor(bytes/(2*channels));
   if(num/N<18||num>rate*60)throw Error('1분 이내의 WAV 파일을 선택하세요.');
   const l=new Float32Array(num),r=new Float32Array(num);
   for(let j=0;j<num;j++){
     let offset=start+2*channels*j;
     l[j]=v.getInt16(offset,true)/32767;r[j]=channels===2?v.getInt16(offset+2,true)/32767:l[j];
   }
   return {l,r,rate,num,duration:num/rate,channels};
 }
 function decode(data){
   const pcm=parse(data),{l,r,num,rate}=pcm,blocks=Math.floor(num/N);
   const pix=[new Float32Array(blocks*ROWS),new Float32Array(blocks*ROWS)];
   const level=[new Float32Array(blocks),new Float32Array(blocks)];
   const mid=aa.slice(),side=aa.slice();
   for(let col=0;col<blocks;col++){
     let p=col*N,m=0,s=0;
     for(let j=0;j<F;j++){
       if(p===num)p=0;
       const a=(l[p]+r[p])*.5,b=(l[p]-r[p])*.5;
       const w=windowFn[j];
       mid[j]=a*w;side[j]=b*w;p++;
       if(j<N){m+=a*a;s+=b*b}
     }
     level[0][col]=sqrt(m/N);level[1][col]=sqrt(s/N);
     cosine(mid,pix[0],blocks,col);cosine(side,pix[1],blocks,col);
   }
   const planes=pix.map(arr=>{
     const b=new Uint8ClampedArray(arr.length);
     let s=0;
     for(let i=0;i<arr.length;i+=4)s+=arr[i];
     const mean=s*4/arr.length,raw=mean>SCALE*.62;
     const gain=raw?1/(mean*6):1/SCALE;
     for(let j=0;j<arr.length;j++){
       const n=arr[j]*gain;
       b[j]=255*(raw?Math.pow(n,.59):n);
     }
     return b;
   });
   return {...pcm,w:blocks,h:ROWS,planes,level,binHz:rate/(2*N),offset:START};
 }
 function fromText(str){
   const s=atob(str),a=new Uint8Array(s.length);
   for(let j=0;j<a.length;j++)a[j]=s.charCodeAt(j);return a.buffer;
 }
 return {parse,decode,fromText};
})();
if(typeof module!=='undefined')module.exports=PrintReader;
