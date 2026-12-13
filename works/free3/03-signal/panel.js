/* Nightline · a small stereo monitor. All light on the two phosphor screens
   comes from the coefficient arrays returned by PrintReader.decode(). */
'use strict';
function nightPanel(canvas,pcm){
 const g=canvas.getContext('2d',{alpha:false});
 const {sin,cos,PI,pow,abs,max,min,floor,round,exp}=Math,tau=PI*2;
 const mix=(a,b,x)=>a*(1-x)+b*x;
 const clamp=(x,a=0,b=1)=>max(a,min(x,b));
 const ease=u=>clamp(u)**3*(10+clamp(u)*(6*clamp(u)-15));
 const bronze='#eb9e48',lime='#aaf8df',silver='#edebda',cyan='#52e6d9',ember='#ffad50',black='#111516';
 const mono='"SFMono-Regular",Menlo,Consolas,monospace',sans='"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif';
 const layout={},meters=[];
 let w=1600,h=900,mobile=false,frame,plates,noiseMix,face,cache=null;
 const tex=document.createElement('canvas');tex.width=540;tex.height=540;
 let state=110001;
 function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 function grain(){
   const c=tex.getContext('2d'),px=c.createImageData(tex.width,tex.height);
   for(let j=0;j<tex.height;j++){
     const row=rand()*120;
     for(let i=0;i<tex.width;i++){
       const p=(i+tex.width*j)*4,v=rand()*135+row;
       px.data[p]=px.data[p+1]=px.data[p+2]=v;px.data[p+3]=49;
     }
   }
   c.putImageData(px,0,0);noiseMix=g.createPattern(tex,'repeat');
 }
 grain();
 function tr(x,y,a=0,s=1,sy=s){g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(s,sy)}
 function pop(){g.restore()}
 function gradient(x,y,a,b,stops){
   const gr=g.createLinearGradient(x,y,a,b);for(const [k,q] of stops)gr.addColorStop(k,q);return gr;
 }
 function fadeY(y,d,colors){
   return gradient(0,y,0,y+d,colors.map((c,i)=>[i/(colors.length-1),c]));
 }
 function rect(x,y,a,b,col){
   g.fillStyle=col;g.fillRect(x,y,a,b)
 }
 function roundbox(x,y,a,b,r,col,edge=null,l=1){
   g.beginPath();g.roundRect(x,y,a,b,r);
   if(col){g.fillStyle=col;g.fill()}if(edge){g.lineWidth=l;g.strokeStyle=edge;g.stroke()}
 }
 function oval(x,y,rad,col,edge=null,weight=1){
   g.beginPath();g.arc(x,y,rad,0,tau);if(col){g.fillStyle=col;g.fill()}if(edge){g.lineWidth=weight;g.strokeStyle=edge;g.stroke()}
 }
 function path(d,fill=null,stroke=null,line=1){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.lineWidth=line;g.strokeStyle=stroke;g.stroke(p)}
 }
 function line(x,y,a,b,col,width=1){
   g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=col;g.lineWidth=width;g.stroke()
 }
 function type(str,x,y,size,ink,weight=600,align='center',family=sans,space=0){
   g.font=weight+' '+size+'px '+family;g.fillStyle=ink;g.textAlign=align;g.textBaseline='middle';
   if('letterSpacing' in g)g.letterSpacing=space+'px';
   g.fillText(str,x,y);if('letterSpacing' in g)g.letterSpacing='0px'
 }
 function radial(x,y,r,color){
    const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'#00000000');
    rect(x-r,y-r,r*2,r*2,grad)
 }
 function screw(x,y,ang){
    tr(x,y,ang);oval(0,1,9,'#080a0b','#757b7866');
    oval(0,0,7.2,fadeY(-7,14,['#9a9b8f','#555954','#363b38','#828784']));
    roundbox(-5.6,-1,11.2,2.6,1.3,'#151916','#9d9f9277',.45);pop();
 }
 function led(x,y,col,on,rad=5){
    oval(x,y+1,rad+2,'#121414','#c9c9bd66',1);
    if(on){
      radial(x,y,rad*4,col+'68');oval(x,y,rad,col);
      oval(x-1.5,y-1.7,rad*.35,'#ffffffdd')
    }else oval(x,y,rad,'#303834');
 }
 function plate(pixels,k){
   const image=document.createElement('canvas');image.width=pcm.w;image.height=pcm.h;
   const c=image.getContext('2d'),out=c.createImageData(pcm.w,pcm.h);
   for(let i=0;i<pixels.length;i++){
     const v=pixels[i]/255;
     const x=pow(v,.88),p=4*i;
     if(k===0){
       out.data[p]=11+350*x;out.data[p+1]=5+196*x+56*pow(x,3.1);out.data[p+2]=3+68*x+101*pow(x,4);
     }else{
       out.data[p]=2+81*x+132*pow(x,3);out.data[p+1]=10+322*x;out.data[p+2]=18+272*x;
     }
     out.data[p+3]=255;
   }
   c.putImageData(out,0,0);
   // Diffuse the very same measured intensities at two scales for phosphor bloom.
   const base=document.createElement('canvas');base.width=pcm.w;base.height=pcm.h;
   base.getContext('2d').drawImage(image,0,0);
   c.globalCompositeOperation='screen';
   for(const [blur,alpha] of [[1.3,.30],[5,.21],[12,.105]]){
     c.globalAlpha=alpha;c.filter='blur('+blur+'px)';c.drawImage(base,0,0)
   }
   c.globalCompositeOperation='source-over';c.globalAlpha=1;c.filter='none';
   return image;
 }
 function set(data){
   pcm=data;plates=data.planes.map(plate);cache=null;
 }
 set(pcm);
 function badge(x,y,s){
   tr(x,y,0,s);
   path('M-24 2 H-17 L-12 -13 L-7 13 L-2 -21 L3 21 L9 -12 L14 12 L18 2 H24',null,ember,3);
   pop();
 }
 function caption(){
   const x=mobile?73:87,y=mobile?58:44;
   badge(x,y,mobile?1.25:.93);
   type('밤 열차의 B면',x+(mobile?55:43),y+1,mobile?38:31,silver,820,'left',sans,-1.08);
   if(!mobile){
     line(347,29,347,58,'#bfbdb15e',1.3);
     type('NIGHTLINE',371,45,15,'#acb0a6',590,'left',mono,3.1);
   }
   type('좌우를 더하면 막차가, 빼면 바다가 나타납니다.',mobile?w*.5:832,mobile?119:45,mobile?27:20,'#dbded2',540);
   for(const key of ['open','download','home']){
     const [a,b,c,d]=layout[key];
     roundbox(a,b,c,d,7,'#151c1e','#686e69',1.4);
     const small=mobile?1.3:1;
     tr(a+c*.5,b+d*.5,0,small);
     if(key==='home'){
       path('M-10 -9 H-6 V9 H-10Z M-2 -9 H2 V9 H-2Z M6 -9 H10 V9 H6Z',null,'#cdd2c9',1.7);
     }else{
       type('WAV',-12,1,16,'#d7dacf',680,'center',mono,.7);
       tr(21,0,0,1,key==='download'?1:-1);
       path('M0 -9 V5 M-5 0 L0 6 L5 0',null,'#e5e7de',2);
       if(key==='open')path('M-8 -8 V-11 H8 V-8',null,'#e5e7de',1.5);
       else path('M-8 6 V10 H8 V6',null,'#e5e7de',1.5);
       pop();
     }
     pop();
   }
 }
 function place(small=false){
    mobile=small;w=small?800:1600;h=small?1432:900;
    Object.keys(layout).forEach(k=>delete layout[k]);meters.length=0;
    if(!mobile){
      Object.assign(layout,{
        open:[1242,24,104,40],download:[1356,24,104,40],home:[1471,24,50,40],
        glass:[69,95,1462,549],seek:[70,650,1460,49],
        play:[72,754,93,81],back:[178,754,79,81],city:[293,754,151,81],both:[452,754,134,81],sea:[594,754,151,81],
        volume:[1386,729,140,139]});
      meters.push([819,748,159,99],[993,748,159,99]);
    }else{
      Object.assign(layout,{
        open:[410,29,126,58],download:[551,29,126,58],home:[692,29,64,58],
        glass:[42,177,716,292],below:[42,558,716,292],seek:[42,876,716,71],
        play:[44,1015,99,94],back:[152,1015,82,94],city:[262,1015,161,94],both:[433,1015,144,94],sea:[587,1015,166,94],
        volume:[593,1181,151,154]});
      meters.push([47,1200,224,140],[289,1200,224,140]);
    }
    cache=null;return {w,h,layout};
 }
 place();
 function bezel([x,y,a,b]){
   roundbox(x-14,y-14,a+28,b+29,21,fadeY(y,b,['#070a0a','#080b0c','#5b5f5b']),'#323636',2);
   roundbox(x-7,y-8,a+14,b+17,16,'#090c0c','#5c635d',1.2);
   roundbox(x-3,y-3,a+6,b+6,13,'#050708');
 }
 function frameArt(){
   rect(0,0,w,h,gradient(0,0,w,h,[[0,'#333834'],[.26,'#242b2c'],[.66,'#1f272a'],[1,'#363730']]));
   // Brushed front panel, rounded outer rails.
   rect(0,0,w,h,fadeY(0,h,['#d6c6a518','#00000000','#06080900','#03040646']));
   g.save();g.globalCompositeOperation='overlay';rect(0,0,w,h,noiseMix);g.restore();
   line(0,2,w,2,'#c8c5b143',3);line(0,h-4,w,h-4,'#0007',6);
   for(const x of [mobile?15:27,w-(mobile?15:27)]){
     for(const y of [mobile?62:44,h-(mobile?35:39)])screw(x,y,(x*1.274+y)*.528)
   }
   caption();bezel(layout.glass);if(mobile)bezel(layout.below);
   const y=mobile?970:709;
   line(0,y,w,y,'#080a0b',3.3);line(0,y+2.1,w,y+2.1,'#d3e3d82d',1.5);
   if(!mobile){
     for(const x of [275,785,1360]){
       line(x,742,x,855,'#080b0b',2);line(x+1.8,742,x+1.8,855,'#afb8b539',1.3);
     }
     type('TRANSPORT',165,861,13,'#aab3ae',530,'center',mono,2.3);
     type('MONITOR',523,861,13,'#aab3ae',530,'center',mono,2.3);
   }else{
     type('두 화면을 눌러 각각의 소리만 들어 보세요',w*.5,511,22,'#c7ccc3',560);
     type('MONITOR',502,1145,18,'#c7cdc8',530,'center',mono,3);
     type('TRANSPORT',137,1145,18,'#c7cdc8',530,'center',mono,3);
   }
   type(mobile?'LEVEL':'OUTPUT',mobile?278:985,mobile?1378:870,mobile?17:12,'#bbbdb4',530,'center',mono,2.3);
 }
 function staticLayer(){
   if(cache&&cache.width===canvas.width&&cache.height===canvas.height)return;
   frameArt();
   cache=document.createElement('canvas');cache.width=canvas.width;cache.height=canvas.height;
   cache.getContext('2d').drawImage(canvas,0,0);
 }
 function scope([x,y,a,b],position,ratio,solo=-1){
   g.save();roundbox(x,y,a,b,11,'#100d0a');g.clip();g.imageSmoothingQuality='high';
   const d=ratio*a+x,playhead=x+position*a;
   const show=idx=>g.drawImage(plates[idx],x,y,a,b);
   if(solo>=0){
     g.save();g.globalAlpha=solo===0?.41+.59*min(1,ratio*2):.41+.59*min(1,(1-ratio)*2);
     show(solo);g.restore();
   }else{
     if(ratio>0)show(0);
     if(ratio<1){
        g.save();g.beginPath();g.rect(d,y,a*(1-ratio),b);g.clip();show(1);g.restore()
     }
   }
   rect(x,y,a,b,fadeY(y,b,['#00000044','#251c1200','#00000000','#06070803','#00000058']));
   for(let j=0;j<b;j+=3.6)rect(x,y+j,a,.72,'#00000023');
   for(let j=0;j<3;j++){
      roundbox(x+1+j*2,y+1+j*2,a-2-4*j,b-2-4*j,11,null,'#05050626',5)
   }
   // A moving read head. Its travel is exactly the PCM sample clock.
   if(position>=0){
      const k=solo<0?(playhead<d?0:1):solo;
      const col=k?lime:'#fff1ba';
      const shift=a*.064;
      rect(playhead-shift,y,shift,b,gradient(playhead-shift,0,playhead,0,[[0,'#00000000'],[.75,k?'#26bbd51b':'#ffc46b18'],[1,k?'#6affed41':'#ffde8847']]));
      line(playhead,y,playhead,y+b,col+'a8',1.46);
      path('M'+(playhead-8)+' '+y+'h16l-8 11Z',col);
      path('M'+(playhead-8)+' '+(y+b)+'h16l-8 -11Z',col);
   }
   // The lacquer preserves a small amount of light at grazing angles.
   rect(x,y,a,b,gradient(x,y,x+a*.34,y+b,[[0,'#f2f2dd0c'],[.43,'#aab1ad03'],[.44,'#00000000'],[1,'#ffffff00']]));
   if(solo<0&&ratio>.001&&ratio<.999){
     line(d,y,d,y+b,'#040809cb',5);line(d,y,d,y+b,'#cbcfc2',1.4);
     for(let j of [y+19,y+b-19]){
       roundbox(d-15,j-13,30,26,4,'#1b2224','#d8d7c6',1.5);
       for(let i of [-4,0,4])line(d+i,j-6,d+i,j+6,'#ebedda',1.35);
     }
   }
   if(mobile){
     roundbox(x+9,y+11,114,34,4,'#050c0fd6');
     type(solo?'L − R':'L + R',x+66,y+29,20,solo?cyan:ember,590,'center',mono,2);
   }
   g.restore();
 }
 function ruler(position){
   const [x,y,a,b]=layout.seek;
   const c=y+b*.51;
   roundbox(x,y+6,a,b-10,6,'#111718','#70736766',1.5);
   const lw=mobile?3:2.35;
   for(let i=4;i<a-4;i+=lw){
     const j=min(pcm.w-1,floor((i-3)/(a-6)*pcm.w));
     const up=min(1,pcm.level[0][j]*3.6),down=min(1,pcm.level[1][j]*6.6);
     const active=i/a<position;
     line(x+i,c-1,x+i,c-1-b*.337*up,active?ember:'#a87e52',lw*.65);
     line(x+i,c+1,x+i,c+1+b*.34*down,active?cyan:'#347872',lw*.65);
   }
   for(let j=0;j<=pcm.duration;j+=1){
     const u=x+a*j/pcm.duration;
     line(u,c-2,u,c+(j%4?3:7),'#e5e8d997',1.3);
   }
   const px=x+position*a;
   line(px,y+4,px,y+b-1,'#edebda',3.25);
   roundbox(px-5,y+2,10,5,1,'#e7e3cf');
 }
 function key(name,selected,text,tag,color,hold){
   const [x,y,a,b]=layout[name];
   const hot=selected||hold;
   const z=hot?4:0;
   roundbox(x-4,y-4,a+8,b+10,9,'#090b0c','#a3a49a60',1.6);
   roundbox(x,y+6,a,b,5,'#121718');
   const orange=name==='play'&&!selected;
   const grad=orange?['#ffb254','#f68535','#d65e25']:hot?['#333b3b','#182022','#222b2b']:['#59605e','#38403f','#2e3534'];
   roundbox(x,y+z,a,b-z,6,fadeY(y,b,grad),hot?'#131a1a':'#919285',1.22);
   line(x+5,y+z+1.45,x+a-5,y+z+1.45,hot?'#606965':'#fffbd574',1.6);
   const cx=x+a*.5,cy=y+b*.5+z*.53;
   if(name==='play'||name==='back'){
     tr(cx,cy,0,mobile?1.13:1);
     if(name==='back'){
       path('M11 -12 L-7 0 L11 12Z M-12 -11 H-8 V11 H-12Z',silver);
     }else if(selected){
       roundbox(-10,-13,7,26,1.4,ember);roundbox(3,-13,7,26,1.4,ember);
     }else path('M-8 -16 L16 0 L-8 16Z',black);
     pop();
     return;
   }
   const col=hot?color:'#aeb8b2';
   if(hot){
     radial(cx,cy,55,color+'12');
     roundbox(x+16,y+z+3,a-32,3,1.5,color);
   }
   type(text,cx,cy-10,mobile?26:23,hot?color:silver,760);
   type(tag,cx,cy+16,mobile?18:14.5,col,560,'center',mono,1.35);
 }
 function meter([x,y,a,b],index,level){
    tr(x,y,0,a/160,b/100);
    roundbox(-4,-4,168,108,8,'#0e1111','#7b7d73',1.3);
    roundbox(0,0,160,100,4,fadeY(0,100,index?['#7c9e8e','#b9d8bc','#84ada1']:['#91744e','#efcf84','#bb9563']));
    g.save();roundbox(0,0,160,100,4);g.clip();
    const ox=80,oy=105,R=78;
    const start=-.965,end=.965;
    const pt=(angle,r)=>[ox+r*sin(angle),oy-r*cos(angle)];
    for(let i=0;i<=28;i++){
      let angle=mix(start,end,i/28);
      const col=i>=22?'#97382b':'#302e24';
      line(...pt(angle,R-(i%4===0?8:4)),...pt(angle,R+1),col,i%4===0?2:1);
      if(i<28)line(...pt(angle,R),...pt(mix(start,end,(i+1)/28),R),col,i>=22?3:1);
    }
    for(const [a,q] of [[-.77,'20'],[-.44,'10'],[-.06,'5'],[.44,'0'],[.79,'3']]){
       const [xx,yy]=pt(a,89);type(q,xx,yy,9,'#37352b',640,'center',mono)
    }
    type(index?'SIDE':'MID',80,58,13,'#514c36',710,'center',mono,1.6);
    const angle=mix(start,end,level);
    line(81,104,pt(angle,87)[0]+1.3,pt(angle,87)[1]+1.8,'#302d2570',2.5);
    line(80,105,...pt(angle,88),'#240f0e',2.1);
    oval(80,103,19,'#272b28','#615339',1.3);oval(80,103,12,'#151715');
    rect(0,0,160,100,fadeY(0,100,['#00000059','#fff5de0f','#fff3e128','#0e141120']));
    g.restore();pop();
 }
 function dial(volume){
   const [x,y,a,b]=layout.volume;
   tr(x+a*.5,y+b*.5,0,mobile?1.2:1);
   for(let i=0;i<=24;i++){
     const q=-2.36+4.72*i/24;
     line(59*sin(q),-59*cos(q),(i%4?62:67)*sin(q),-(i%4?62:67)*cos(q),i<=volume*24?'#d5d8c8':'#70796f',1.62)
   }
   oval(1,5,55,'#070b0d');oval(0,0,53,'#272e2f','#090e10',2);
   for(let j=0;j<84;j++){
     const a=j*tau/84;
     line(42*sin(a),42*cos(a),51*sin(a),51*cos(a),j>29&&j<68?'#686e6b':'#363f40',1.35)
   }
   const cr=g.createConicGradient?g.createConicGradient(-PI/2,0,0):g.createLinearGradient(0,-50,0,50);
   ['#81867d','#e4e1ce','#868d87','#525956','#b5b7a9','#f2e9d5','#646c65','#737e76','#81867d'].forEach((q,i)=>cr.addColorStop(i/8,q));
   oval(0,0,45,cr,'#b0b1a7',1.6);
   for(let r=7;r<46;r+=2.1)oval(0,0,r,null,'#00000019',.58);
   g.rotate(-2.36+4.72*volume);roundbox(-2.5,-43,5,19,2,'#1b201d');pop();
   type('VOLUME',x+a*.5,y+b+(mobile?32:1),mobile?18:12,'#d0d2c9',530,'center',mono,1.46);
 }
 function clock(t){
   const x=mobile?445:1254,y=mobile?0:800;
   const stamp=n=>String(floor(n)).padStart(2,'0');
   const value=stamp(t/60)+':'+stamp(t%60);
   if(mobile)return;
   roundbox(x-76,y-28,152,56,6,'#101513','#878a7e',1.18);
   type(value,x,y+1,33,'#ffe3a4',640,'center',mono,2.03);
   type((pcm.rate/1000).toFixed(1)+' kHz  ·  16 bit',x,y-50,13,'#bbbaaf',520,'center',mono,.7);
   type('PCM   /   '+(pcm.channels===1?'MONO':'STEREO'),x,y+49,13,'#a9b3ab',540,'center',mono,.62);
 }
 function draw(t=0,ratio=.5,playing=true,volume=.72,hold='',zoom=1){
   g.save();g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   g.lineJoin='round';g.lineCap='round';
   const cx=w*.5,cy=mobile?495:376;
   if(zoom!==1){g.translate(cx,cy);g.scale(zoom,zoom);g.translate(-cx,-cy)}
   staticLayer();g.drawImage(cache,0,0,w,h);
   const pos=clamp(t/pcm.duration);
   scope(layout.glass,pos,ratio,mobile?0:-1);
   if(mobile)scope(layout.below,pos,ratio,1);
   ruler(pos);
   key('play',playing,'','',ember,hold==='play');key('back',false,'','',silver,hold==='back');
   key('city',ratio>.995,'막차','L + R',ember,hold==='city');
   key('both',ratio<=.995&&ratio>=.005,'나란히','STEREO',silver,hold==='both');
   key('sea',ratio<.005,'심해','L − R',cyan,hold==='sea');
   const sample=min(pcm.w-1,floor(pos*pcm.w));
   for(let k=0;k<2;k++){
     let avg=0;
     for(let j=0;j<6;j++)avg+=pcm.level[k][(sample-j+pcm.w)%pcm.w]*(6-j)/21;
     const v=clamp((20*Math.log10(avg+.00002)+43)/38,.008,.998);
     meter(meters[k],k,playing?v:.02);
   }
   dial(volume);clock(t);g.restore();
 }
 function film(t){
   // Replay the physical selectors, then bring the listening cursor home.
   const span=(a,d)=>ease((t-a)/d);
   const v=1-span(4.12,2.24)+.5*span(9.3,1.32)+.5*span(13,1.46)-span(16.4,1.64)+span(21.55,2.29);
   const z=1+.099*(span(.4,2.83)-span(3.31,1.67))+.092*(span(6.6,1.6)-span(8.3,1.15))+
     .15*(span(14.1,1.58)-span(19.71,1.72));
   draw(t,clamp(v),true,.72,'',z);
 }
 return {place,set,draw,film,get layout(){return layout},get pcm(){return pcm}};
}
