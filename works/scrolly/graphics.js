/* Projection, animated ice drawings, and an accessible, observation-by-observation chart. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {PI, cos, sin, min, max, abs, pow} = Math;
  const clamp = (t,a=0,b=1) => min(b,max(a,t));
  const mix = (a,b,u) => a+(b-a)*u;
  const frac = (p,a,b) => clamp((p-a)/(b-a));
  const ease = t => t*t*(3-2*t);
  const smooth = (p,a,b) => ease(frac(p,a,b));
  function series(p,keys) {
    for(let i=1;i<keys.length;i++){
      const [x1,y1]=keys[i-1], [x2,y2]=keys[i];
      if(p<x2) return mix(y1,y2,frac(p,x1,x2));
    }
    return keys[keys.length-1][1];
  }
  function random(seed){
    return () => ((seed=Math.imul(seed,1664525)+1013904223>>>0) / 4294967296);
  }
  const rng=random(2068);
  const seaParticles=Array.from({length:247},()=>[rng(),rng(),rng(),rng(),rng()]);
  let w=1,h=1,small=false,pr=1,ui=14;
  const ink='#06192f', peach='#ff9f68', white='#f7f7ed', cyan='#90e7f6';
  const serif='PolarSerif, "AppleMyungjo", serif';
  const sans='PolarSans, "Apple SD Gothic Neo", sans-serif';
  const mono='"SFMono-Regular", Consolas, monospace';
  const ice=window.ICE, epoch=Date.parse(ice.start+'T00:00:00Z');
  const dateOf=d=>new Date(epoch+Math.round(d)*86400000).toISOString().slice(0,10).replaceAll('-','.');
  const textures={relief:$('relief')};
  const loaded = ['snowfield','swell','crystal'].map(key=>{
    const pic=new Image();
    pic.src='assets/'+key+'.webp';
    textures[key]=pic;
    return pic.decode().catch(()=>{});
  });
  $('relief').hidden=true;
  $('relief').style.display='none';
  const ready=Promise.all([...loaded,$('relief').decode().catch(()=>{}),document.fonts.ready]);
  function board(id){
    let c=$(id);
    if(c.width!==Math.round(w*pr)||c.height!==Math.round(h*pr)){
      c.width=Math.round(w*pr);c.height=Math.round(h*pr);
    }
    const g=c.getContext('2d');
    g.setTransform(pr,0,0,pr,0,0);g.clearRect(0,0,w,h);
    g.textBaseline='middle';g.lineJoin='round';g.lineCap='round';
    return g;
  }
  function image(g,key,x,y,a,b) {
    const img=textures[key];
    if(img?.naturalWidth)g.drawImage(img,x,y,a,b);
  }
  function dot(g,x,y,r,fill,stroke,lw=1){
    g.beginPath();g.arc(x,y,r,0,2*PI);
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}
  }
  function line(g,pts,col,lw=1,closed=false){
    g.beginPath();
    pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    if(closed)g.closePath();
    g.strokeStyle=col;g.lineWidth=lw;g.stroke();
  }
  function poly(g,pts,fill,stroke,lw=1){
    g.beginPath();
    pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.closePath();g.fillStyle=fill;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}
  }
  function label(g,s,x,y,size=ui,col=white,align='center',type=sans,weight=500,halo=0) {
    g.font=weight+' '+size+'px '+type;g.textAlign=align;g.fillStyle=col;
    if(halo){g.lineWidth=halo;g.strokeStyle='#06172acc';g.strokeText(s,x,y)}
    g.fillText(s,x,y);
  }
  function gradient(g,xy,stops) {
    const gr=g.createLinearGradient(...xy);for(const [t,c] of stops)gr.addColorStop(t,c);return gr;
  }
  function veil(g,xy,stops) {
    g.fillStyle=gradient(g,xy,stops);g.fillRect(0,0,w,h);
  }
  function rough(path,scatter,seed,step=6){
    const r=random(seed),out=[];
    for(let i=1;i<path.length;i++){
      let [x0,y0]=path[i-1], [x1,y1]=path[i];
      const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/step);
      for(let j=0;j<n;j++){
        const amp=j?scatter:0;
        out.push([mix(x0,x1,j/n)+(r()-.5)*amp,mix(y0,y1,j/n)+(r()-.5)*amp]);
      }
    }
    return [...out,path.at(-1)];
  }
  // Contour traced by hand from Landsat 8, 16 Sep 2017. The gap and timing are schematic.
  const cleft=rough([[137,47],[119,80],[114,117],[110,140],[114,166],[113,205],[123,226],[126,267],[123,305],[132,344],[153,393],[161,420],[182,438],[205,467],[215,485],[234,497],[247,513],[257,511]],3,771,3);
  const edge=rough([[257,511],[269,490],[279,475],[293,450],[274,437],[278,409],[288,374],[290,338],[297,318],[286,266],[282,253],[272,247],[255,245],[248,226],[230,208],[225,184],[231,133],[215,96],[185,88],[175,42],[151,41],[137,47]],4.1,702,3);
  const shelf=[...cleft,...rough([[257,511],[245,527],[207,530],[178,524],[145,517],[137,530],[145,553],[142,624],[70,720],[-1200,760],[-1200,-710],[147,-710],[199,-152],[188,-99],[193,-36],[167,-10],[181,20],[159,34],[137,47]],6,2888,8)];
  const berg=[...cleft,...edge];
  const floe=rough([[184,36],[210,29],[228,36],[222,50],[191,57],[184,36]],3,3054,2);
  function drawCalving(p){
    const g=board('iceArt');
    const peel=smooth(p,.94,1.99), progress=frac(p,.43,1.93);
    const s=small?min(w*.79/500,h*.385/508):min(w*.53/530,h*.712/515);
    const cx=w*(small?.505:.675),cy=h*(small?.651:.492);
    const rot=-.128-.065*peel;
    const ox=186+peel*32;
    g.save();
    g.translate(cx,cy);g.rotate(rot);
    g.scale(s,s);g.translate(-ox,-272);
    g.globalAlpha=.82;
    image(g,'swell',-650,-620,1820,1820);
    g.globalAlpha=1;
    // Fine rings of brash ice and pack ice parallel to the edge.
    for(let i=0;i<24;i++){
      g.save();
      g.translate(peel*100+8+i*9,0);
      g.scale(1.,1.+.002*i);
      g.globalAlpha=.21/(1+i*.22);
      line(g,edge,'#b5f9ff',.95/s);
      g.restore();
    }
    for(const [u,v,sz,d,t] of seaParticles){
      let x=130+u*540+sin(d*12)*peel*26,y=(v-.5)*1050+268+peel*22;
      const n=1.5+pow(sz,5)*9;
      g.globalAlpha=.22+d*.54;
      poly(g,[[x-n,y],[x+n*t,y-.6*n],[x+n,y+.56*n],[x-n*.24,y+.61*n]],'#b1e3e7');
    }
    g.globalAlpha=1;
    function block(pts,sz,primary){
      g.save();
      g.translate(1.5,5);
      poly(g,pts,'#194766','#4d92a6',3);
      g.translate(-1.5,-5);
      poly(g,pts,'#e7f2f2','#edf9f8',2);
      g.clip(); image(g,'snowfield',...sz);
      if(!primary){
        const shade=gradient(g,[-150,0,150,0],[[0,'#184062bf'],[1,'#37678f1c']]);
        g.fillStyle=shade;g.fillRect(-1600,-990,2900,2040);
      }
      const r=random(primary?773:881);
      for(let i=0;i<(primary?56:185);i++){
        const xx=(primary?90:-460)+r()*(primary?210:685),yy=-65+r()*750;
        const len=8+pow(r(),4)*100;
        let pts=rough([[xx,yy],[xx+len*.022,yy+len*.47],[xx+len*.1,yy+len*.9],[xx+len*.17,yy+len]],.88,i*21+88,2.8);
        g.globalAlpha=.085+r()*.26;
        line(g,pts,'#447088',.8);g.translate(1,0);line(g,pts,'white',.9);g.translate(-1,0);
      }
      g.restore();
    }
    block(shelf,[-653,-299,1050,1130],false);
    const gap=peel*98;
    for(let i=0;i<87;i++){
      let [u,v,sz,d,t]=seaParticles[i];
      const base=cleft[Math.floor((cleft.length-1)*u)];
      const x=base[0]+v*gap, y=base[1]+t*26*peel;
      const n=(pow(sz,5)*11+1)*peel;
      if(!n)continue;
      g.globalAlpha=.22+d*.75;
      poly(g,[[x-n,y],[x-n*.24,y-n],[x+.85*n,y-.41*n],[x+n,y+n],[x-n*.3,y+.43*n]],'#ddf6f6');
    }
    g.globalAlpha=1;
    g.save();
    g.translate(gap,peel*9);g.translate(175,262);g.rotate(.104*peel);g.translate(-175,-262);
    block(berg,[-70,-165,800,930],true);
    g.save();g.translate(200,264);g.rotate(-rot-.104*peel);
    label(g,'A68A',0,0,clamp(ui*1.17/s,14,26),'#0e3448','center',mono,650);
    g.restore();
    g.translate(peel*52,-peel*32);block(floe,[-10,-170,660,720],true);
    if(peel>.25){
      g.save();g.globalAlpha=frac(peel,.25,.83);g.translate(219,42);g.rotate(-rot-.104*peel);
      line(g,[[0,0],[34,0],[46,14],[62,14]],'#f2fafd',.9/s);
      label(g,'A68B',70,14,max(12,ui*.9/s),white,'left',mono,520);
      g.restore();
    }
    g.restore();
    // The advancing crack follows the shared edge, opening from its southern tip.
    const n=Math.floor(1+smooth(p,.39,1.1)*(cleft.length-1));
    if(n>1 && peel<.61){
      g.save();g.globalAlpha=1-smooth(peel,.1,.61);
      line(g,cleft.slice(-n),'#15435b',3.5/s);
      line(g,cleft.slice(-n),peach,1.75/s);
      const end=cleft.at(-n);
      dot(g,...end,5/s,peach,'#fff4e5',1.5/s);
      g.restore();
    }
    g.save();g.translate(14,297);g.rotate(-rot);
    label(g,'라르센 C 빙붕',0,0,ui*1.03/s,'#123851','center',sans,670);
    label(g,'LARSEN C',0,ui*1.63/s,ui*.72/s,'#265065','center',mono,520);
    g.restore();g.restore();
    if(small){
      veil(g,[0,0,0,h],[[0,ink],[.378,ink],[.48,'#06192f00'],[.823,'#06192f00'],[.944,ink],[1,ink]]);
    }else{
      veil(g,[0,0,w,0],[[0,ink],[.258,ink],[.365,'#06192ff2'],[.525,'#06192f00']]);
      veil(g,[0,0,0,h],[[0,'#04162ab8'],[.14,'#04162a00'],[.82,'#04162a00'],[1,'#04162ac9']]);
    }
  }

  // South-polar Lambert azimuthal equal area, reference meridian 47°W.
  const project=([lat,lon])=>{
    let r=12742*sin((90+lat)*PI/360),a=(lon+47)*PI/180;
    return [r*sin(a),-r*cos(a)];
  };
  const path=ice.track.map(pt=>pt&&project(pt));
  const islands=project([-54.32,-36.51]);
  const shore=ice.coast.map(ring=>ring.map(project));
  const points=ice.track;
  const angle=x=>x*PI/180;
  function drawMap(p){
    const g=board('atlas'),zoom=smooth(p,2.44,4.03);
    const startS=min(w*(small?.85:.455)/410,h*(small?.405:.683)/460);
    const endS=min(w*(small?.735:.425)/1315,h*(small?.35:h<530?.54:.625)/1475);
    const scale=1/mix(1/startS,1/endS,zoom);
    const focusX=mix(-562,65,zoom),focusY=mix(-2478,-3110,zoom);
    const panX=w*(small?.5:.67)-focusX*scale,panY=h*(small?.654:.495)-focusY*scale;
    const pos=([x,y])=>[panX+x*scale,panY+y*scale];
    let day=Math.round(series(p,[[2.12,0],[2.72,365],[3.05,715],[3.47,923],[3.97,1149],[4.36,1227],[4.6,1251],[4.98,1252]]));
    const stamp=$('map-date');
    let here=points[day],where=path[day];
    stamp.textContent=dateOf(day);
    $('coords').textContent=here?abs(here[0]).toFixed(2)+'° S   '+abs(here[1]).toFixed(2)+'° W':'위치 기록 없음';
    image(g,'relief',panX-3250*scale,panY-4700*scale,6500*scale,3250*scale);
    // Meridians and parallels use the same projection as the ETOPO plate.
    g.save();g.translate(panX,panY);
    g.lineWidth=.7;g.strokeStyle='#b0d7e237';
    for(let lat=-75;lat<=-42;lat+=5){
      let r=12742*sin((lat+90)*PI/360)*scale;
      g.beginPath();g.arc(0,0,r,PI,2*PI);g.stroke();
    }
    for(let l=-115;l<16;l+=10){
      const a=angle(l+47);
      line(g,[[0,0],[sin(a)*6000*scale,-cos(a)*6000*scale]],'#c9e6ee33',.7);
    }
    g.restore();
    const marker=where&&pos(where);
    function place(text,x,y,alpha=1,size=ui,clr='#d9e8f0',align='center',rotation=0,major=false){
      const [a,b]=pos([x,y]);
      if(a<-35||a>w+35||b<0||b>h||alpha<=0)return;
      g.save();g.translate(a,b);g.rotate(rotation);
      if(marker && abs(marker[0]-a)<ui*4.2 && abs(marker[1]-b)<ui*1.8)alpha*=.21;
      g.globalAlpha=alpha;
      label(g,text,0,0,size,clr,align,major?serif:sans,major?550:520,clr==='#224562'?0:2.6);
      g.restore();
    }
    const size=small?clamp(w/34,11,17):ui;
    place('웨 델 해',mix(-449,-8,zoom),mix(-2362,-2521,zoom),.79,size*1.26,'#c5e1ef','center',0,true);
    place('스 코 샤 해',182,-3448,smooth(zoom,.58,.99)*.89,size*1.17,'#ceeaf2','center',0,true);
    place('남극 반도',-736,-2556,.95,size*.97,'#e7f0f8','center',-1.26);
    const [a,b]=pos(islands),[sx,sy]=pos(path[0]);
    if(a<w && b>0){
      g.save();
      const above=small?2.1*size:2.58*size;
      g.globalAlpha=smooth(zoom,.57,.93);
      const tx=clamp(a+size*1.3,4*size,w-5*size);
      line(g,[[a,b-size*.17],[a+size*.82,b-above+size*.8],[tx,b-above+size*.8]],'#e4f6ffba',1);
      label(g,'사우스조지아섬',tx,b-above,size,'#fcffff','center',sans,550,3);
      g.restore();
    }
    const breakBefore=366, breakAfter=372;
    function trail(i0,i1,opts={}){
      if(i1<=i0)return;
      const list=[];
      for(let i=i0;i<=i1;i++)if(path[i])list.push(pos(path[i]));
      g.save();
      if(opts.dash)g.setLineDash([1.6,3]);
      line(g,list,'#141e317f',small?3.3:4.5);
      line(g,list,peach,small?1.8:2.45);g.restore();
    }
    trail(0,min(day,breakBefore));
    if(day>=breakAfter) {
      trail(breakBefore,breakAfter,{dash:true});
      trail(breakAfter,day);
    }
    for(const d of [365,923,1149]){
      if(day<=d || !path[d])continue;
      const [x,y]=pos(path[d]);
      if(marker && Math.hypot(marker[0]-x,marker[1]-y)<size*1.5)continue;
      dot(g,x,y,small?2.2:3,peach,ink,1.15);
    }
    if(day>80){
      dot(g,sx,sy,3.7,ink,peach,1.65);
      if(sy<h*.867){
        let y0=sy+size*1.65;
        line(g,[[sx,sy+4],[sx,y0],[sx+size,y0]],'#fee1cbcc',1);
        label(g,'라르센 C 빙붕',sx+1.34*size,y0,size,'#f9fbf4','left',sans,550,3);
      }
    }
    if(marker){
      let [x,y]=marker;
      let ring=size*(1.13+.16*sin(p*12));
      dot(g,x,y,ring,'#ff955f2f','#ffc799b3',1);
      dot(g,x,y,size*.42,'#ff8c46','#fff2dc',1.7);
      const above=zoom<.72;
      let xx=x+size*1.7, yy=y+(above?-1:1)*size*1.55;
      if(x>w-6*size)xx=x-size*1.7;
      let sign=xx>x?1:-1;
      line(g,[[x+sign*size*.44,y+(above?-1:1)*size*.44],[xx,yy],[xx+sign*size*.65,yy]],'#ffc192',1.15);
      label(g,'A68A',xx+sign*size,yy,size*1.02,white,sign>0?'left':'right',mono,620,3);
    }
    // Local nominal scale (the projection scale changes as the camera moves).
    if(!small){
      const span=scale>.77?100:200,len=scale*span;
      const x=w*.94-len,y=h*.766;
      line(g,[[x,y-4],[x,y],[x+len,y],[x+len,y-4]],'#dfecf7bc',1);
      label(g,span+' km',x+len/2,y-size*.98,size*.79,'#ecf6fd','center',mono,450,2);
    }
  }

  function drawDepth(p){
    const g=board('water');
    const u=frac(p,8.94,10.96),split=smooth(p,9.18,10.43),melt=smooth(p,9.45,10.96);
    const seaLevel=h*(small?.554:.351);
    const x0=w*(small?.485:.665);
    const s=small?min(w*.838/640,h*.389/490):min(w*.55/695,h*.71/585);
    const sky=gradient(g,[0,0,0,seaLevel],[[0,'#07172e'],[.4,'#0b3254'],[.78,'#246690'],[.958,'#e6b496'],[1,'#ebd5b7']]);
    g.fillStyle=sky;g.fillRect(0,0,w,seaLevel+1);
    let sun=g.createRadialGradient(w*.82,seaLevel*.88,0,w*.82,seaLevel*.88,w*.32);
    sun.addColorStop(0,'#ffbe876b');sun.addColorStop(.5,'#ffb88316');sun.addColorStop(1,'#ffac7700');
    g.fillStyle=sun;g.fillRect(0,0,w,seaLevel);
    for(let j=0;j<3;j++){
      const r=random(2012+j);
      const ridges=[];
      for(let x=0;x<=w+10;x+=8){
        let ht=abs(sin(8.1*x/w+j)*cos(3.7*x/w-.2));
        ridges.push([x,seaLevel-(.025+(ht+r()*.18)*.185/(1+j*.35))*seaLevel]);
      }
      const snow=rough(ridges,2.1,123+j,3);
      poly(g,[[0,seaLevel],...snow,[w,seaLevel]],['#8b9fa7','#527894','#23567b'][j]);
      line(g,snow,['#ffe7cf77','#fcf6dd45','#dbf6f544'][j],2);
    }
    g.save();g.beginPath();g.rect(0,seaLevel,w,h);g.clip();
    g.fillStyle=gradient(g,[0,seaLevel,0,h],[[0,'#2b93ad'],[.11,'#127292'],[.35,'#0b4e72'],[.68,'#07294c'],[1,'#031426']]);
    g.fillRect(0,seaLevel,w,h);
    for(let i=0;i<39;i++){
      const [a,b,c,d]=seaParticles[i];
      const x=(a+.07)*w+u*d*w*.039;
      const dx=(c*.52+.05)*s*339;
      const grad=gradient(g,[x,seaLevel,x-dx,h],[[0,'#b0f8ff39'],[.36,'#6adaf125'],[1,'#48b4cc00']]);
      g.globalAlpha=.19+b*.47;
      poly(g,[[x,seaLevel],[x+2+26*d,seaLevel],[x-dx+67*d,h],[x-dx,h]],grad);
    }
    g.globalAlpha=.45;g.globalCompositeOperation='soft-light';
    image(g,'swell',0,seaLevel,w,h-seaLevel);
    g.restore();
    g.save();g.translate(x0,seaLevel);g.scale(s,s);
    const bottom=358-melt*79;
    const leftWall=rough([[-266,-49],[-272,-33],[-270,-29],[-270,8],[-283,46],[-268,91],[-258,104],[-259,119],[-240,155],[-228,215],[-219,bottom*.83],[-205,bottom-32]],6,462,4);
    const bed=rough([[-205,bottom-32],[-174,bottom-22],[-131,bottom-25],[-100,bottom-10],[-72,bottom],[-40,bottom-8],[20,bottom-9],[41,bottom-18],[76,bottom-16],[101,bottom-29],[121,bottom-64]],6,979,4);
    const fracture=rough([[121,bottom-64],[129,187],[119,169],[136,147],[127,95],[144,43],[138,23],[142,14],[129,-10],[138,-38],[132,-63]],5,20,4);
    const lid=rough([[132,-63],[70,-66],[44,-57],[24,-60],[-10,-57],[-34,-65],[-86,-62],[-129,-70],[-156,-60],[-211,-61],[-240,-54],[-266,-49]],6,409,4);
    const part=rough([[132,-63],[164,-65],[193,-61],[218,-67],[230,-52],[232,-15],[241,3],[237,40],[249,61],[245,147],[238,167],[232,206],[206,231],[191,234],[176,245],[141,263],[121,bottom-64]],6,694,4);
    function chunk(side,roof,isChip){
      g.save();
      const fill=gradient(g,[-210,0,170,88],[[0,'#83d9ec'],[.57,'#ccf0ef'],[1,'#e3f9ef']]);
      poly(g,side,fill,'#d9f6f4',1.8);
      g.clip();
      image(g,'crystal',isChip?-176:-299,-118,630,565);
      // Below the water the saturated ice fades into the blue, keeping its cut edge distinct.
      g.save();g.beginPath();g.rect(-422,0,962,600);g.clip();
      g.fillStyle=gradient(g,[0,0,0,365],[[0,'#1080ac69'],[.22,'#0d759c68'],[.51,'#08688f85'],[1,'#02395bcf']]);
      g.fillRect(-412,0,870,480);g.restore();
      const r=random(7614);
      for(let i=0;i<38;i++){
        const left=-290+540*r();
        const sh=rough([[left,-82],[left-6,8],[left+23*r(),90],[left+83*r(),287],[left+65*r(),399]],3.5,427+i,15);
        g.globalAlpha=.07+.14*r();
        poly(g,[...sh,[left+40*r(),399],[left-23*r(),-81]],i%3?'#083f7e':'#ddf9ff');
      }
      g.globalAlpha=1;
      if(!isChip){
        const blast=gradient(g,[0,bottom-100,0,bottom],[[0,'#93f3ff00'],[1,'#92f5fa67']]);
        g.fillStyle=blast;g.fillRect(-250,bottom-100,420,130);
      }
      g.restore();
      line(g,roof,'#d2fafa9e',4.25);
      line(g,roof,'#fff7e1',2.5);
    }
    // Melt plume. The lit filaments grow towards the current and disappear into deep water.
    for(let i=0;i<93;i++){
      let [a,b,c,d,e]=seaParticles[i],x=-190+a*277;
      const length=60+165*c;
      const y1=bottom-61+length*.48;
      g.save();g.beginPath();
      g.moveTo(x,bottom-65);
      g.bezierCurveTo(x-d*70,y1, x+100*b,y1+38,x+200*e+(u*115),bottom+length-25);
      g.lineWidth=.45+4*c;
      g.globalAlpha=.18+melt*.62;
      g.strokeStyle=gradient(g,[0,bottom-25,0,bottom+length-39],[[0,'#62e3f861'],[.55,'#7ee9ff1f'],[1,'#98ebff00']]);
      g.stroke();g.restore();
    }
    chunk([...leftWall,...bed,...fracture,...lid],lid,false);
    line(g,bed,'#89eaf198',1.3);
    g.save();
    g.translate(94*split,9*split);g.translate(186,44);g.rotate(split*.148);g.translate(-186,-44);
    chunk([...part,...fracture],part.slice(0,25),true);
    g.restore();
    for(let i=0;i<19;i++){
      let [a,b,c,d,e]=seaParticles[i];
      let x=143+94*a*split,y=-12+b*36,t=(1+8*d)*split;
      poly(g,[[x-t,y],[x+t,y-.68*t],[x+t*.7,y+t],[x-t*.6,y+t*.5]],'#d5fbf5b9');
    }
    g.restore();
    g.save();
    // Surface seen edge-on.
    for(let i=0;i<6;i++){
      const r=random(1574+i);
      const pts=[];
      for(let x=0;x<w+7;x+=5){
        pts.push([x,seaLevel+sin(x*.043+8*u+i*.4)*1.8*s+(r()-.5)*3.8*s+i*1.1*s]);
      }
      line(g,pts,['#e1fcfcf2','#5cc9e4bf','#ddfdffd9','#b5f7ff78','#31678299','#8ec5cb90'][i],s*(1+.3*i));
    }
    for(let i=0;i<seaParticles.length;i++){
      const [a,b,c,d,e]=seaParticles[i];
      const floating=(b-u*.21*d+1)%1;
      let x=w*((a+.05*u*c)%1), y=mix(seaLevel,h,floating);
      g.globalAlpha=(1-floating)*(.25+d*.62);
      dot(g,x,y,(.32+1.65*e*e)*max(.66,s),'#c8fbff');
    }
    g.restore();
    if(small){
      veil(g,[0,0,0,h],[[0,ink],[.35,ink],[.533,'#06192f00'],[.865,'#06192f00'],[.98,ink]]);
    }else{
      veil(g,[0,0,w,0],[[0,ink],[.205,'#06192ff9'],[.352,'#06192fe6'],[.543,'#06192f00']]);
    }
    const fs=small?clamp(w/33,11,17):ui;
    const tx=x0+(177+split*107)*s,ty=seaLevel-47*s;
    g.save();g.globalAlpha=smooth(p,9.21,9.66);
    line(g,[[tx,ty],[tx-12*s,ty-37*s],[tx-62*s,ty-37*s]],'#eefaf9cc',1);
    dot(g,tx,ty,3,peach,white);
    label(g,'분리된 조각',tx-70*s,ty-37*s,fs,white,'right',sans,550,2);
    g.globalAlpha=smooth(p,9.52,10.05);
    const bx=x0-48*s,by=seaLevel+(bottom+7)*s;
    line(g,[[bx,by],[bx+20*s,by+33*s],[bx+77*s,by+33*s]],'#b9f5fdcf',1);
    dot(g,bx,by,3.3,cyan,white);
    label(g,'바닥에서 녹은 물',bx+88*s,by+33*s,fs,white,'left',sans,550,2);
    g.restore();
  }

  const family={A:path.map((coord,day)=>coord&&[day,...coord]).filter(pt=>pt&&pt[0]>=1251)};
  for(const [id,entries] of Object.entries(ice.fragments)){
    family[id]=entries.map(([d,lat,lon])=>[d,...project([lat,lon])]);
  }
  // The last daily coordinates are shown as open circles. Split polylines at missing days.
  function drawFragments(day){
    const g=board('fragment-map');
    const s=min(w*(small?.73:.44)/505,h*(small?.38:.67)/620);
    const cx=w*(small?.49:.678),cy=h*(small?.663:.501);
    const x0=cx-760*s,y0=cy+3778*s;
    const at=([x,y])=>[x0+x*s,y0+y*s];
    const fs=small?clamp(w*.028,10,16):clamp(w*.009,11,17);
    image(g,'relief',x0-3250*s,y0-4700*s,6500*s,3250*s);
    for(const ring of shore)poly(g,ring.map(at),'#e9f8ff44','#c9f5fbca',.76);
    g.save();
    for(let lat=-62;lat<=-48;lat++){
      g.beginPath();g.strokeStyle='#adced934';g.lineWidth=.68;
      g.arc(x0,y0,12742*sin((90+lat)*PI/360)*s,PI,2*PI);g.stroke();
    }
    for(let lon=-65;lon<=-10;lon+=2){
      const a=angle(lon+47);
      line(g,[[x0,y0],[x0+sin(a)*5500*s,y0-cos(a)*5500*s]],'#c9e6ee2b',.66);
    }
    g.restore();
    const [islX,islY]=at(islands),lx=islX-97*s,ly=islY-72*s;
    const used=[{x:lx,y:ly,w:fs*8.6,h:fs*1.78}];
    const pins=[];
    for(const [id,pts] of Object.entries(family)){
      const sequence=pts.filter(([d])=>d<=day);
      if(!sequence.length)continue;
      const last=sequence.at(-1),present=last[0]===day;
      const ended=day>=pts.at(-1)[0];
      const color=id==='A'?peach:id==='E'?'#fff3bd':'#95f0fb';
      const segments=[];
      let prev=-1;
      for(const [d,x,y] of sequence){
        if(prev+1!==d)segments.push([]);
        segments.at(-1).push(at([x,y]));
        prev=d;
      }
      const [x,y]=segments.at(-1).at(-1);
      pins.push({x,y,id,color,present,ended,segments});
    }
    for(let {segments,id,color,present} of pins.slice().reverse()){
      const emph=id==='A'||id==='E';
      const size=(emph?2.15:1.21)*(small?.83:1);
      g.save();g.globalAlpha=emph?.98:present?.87:.63;
      for(let pts of segments){
        if(pts.length===1)dot(g,...pts[0],size,color);
        else{line(g,pts,'#0419327a',size+1.7);line(g,pts,color,size)}
      }
      g.restore();
    }
    line(g,[[islX,islY],[lx+fs*3,ly+fs*.81]],'#e6f2f7bb',1);
    label(g,'사우스조지아섬',lx,ly,fs*1.02,'#edf8f9','center',sans,540,3.5);
    // Place each callout in a nearby open space, favouring the two named in the text.
    const sorted=pins.slice().sort((a,b)=>rank(b)-rank(a));
    function rank(p){return (p.id==='A'?8:p.id==='E'?6:p.present?2:1)}
    const lo=small?w*.038:w*.415,hi=w*(small?.961:.965);
    const top=small?h*.435:h*.137,bottom=h*(small?.896:.877);
    for(const {x,y,id,color,present,ended} of sorted){
      if(!present&&!ended)continue;
      const main=id==='A'||id==='E',size=main?fs*1.15:fs;
      const r=(main?4.9:3.3)*(small?.82:1);
      if(present&&!ended)dot(g,x,y,r*2.35,color+'32',color+'a0',.8);
      dot(g,x,y,r,ended?'#061e32':color,ended?color:'#f8fce5',1.4);
      const side=x>=cx?1:-1;
      let pos;
      for(const distance of [3.45,5.15,7.1,9.5,11.8]){
        for(const dir of [side,-side]){
          for(const rise of [-.45,.45,0,-.86,.86]){
            const tx=x+dir*fs*distance,ty=y+rise*fs*distance;
            const bb={x:tx,y:ty,w:3.5*size,h:size*1.65};
            if(tx<lo+bb.w/2||tx>hi-bb.w/2||ty<top||ty>bottom)continue;
            if(used.some(b=>abs(tx-b.x)<.5*(bb.w+b.w)&&abs(ty-b.y)<.5*(bb.h+b.h)))continue;
            if(pins.some(b=>abs(tx-b.x)<bb.w*.5+5&&abs(ty-b.y)<bb.h*.5+4))continue;
            pos=bb;break;
          }
          if(pos)break;
        }
        if(pos)break;
      }
      if(!pos)continue;
      used.push(pos);
      const lead=pos.x+(x>pos.x?1:-1)*1.52*size;
      const dx=lead-x,dy=pos.y-y,length=Math.max(1,Math.hypot(dx,dy));
      line(g,[[x+dx*(r+1)/length,y+dy*(r+1)/length],[lead,pos.y]],color+'a0',.85);
      label(g,'A68'+id,pos.x,pos.y,size,main?color:'#e7faff','center',mono,main?620:480,2.6);
    }
    $('trail-day').textContent=dateOf(day);
    $('trail-count').textContent='누적 '+pins.length+'개';
    const slider=$('scrubber');
    slider.value=day;
    slider.style.setProperty('--elapsed',100*(day-1251)/123+'%');
    slider.setAttribute('aria-valuetext',dateOf(day)+', 누적 '+pins.length+'개 항로');
  }

  // Area is reported only for SAR acquisition dates. Connectors between them are guides.
  const fmt = n=>Math.round(n).toLocaleString('en-US');
  let plot=null,plotProgress=0,manual=null,lastIndex=-1;
  const NS='http://www.w3.org/2000/svg';
  function svgEl(parent,name,attrs={},txt){
    const e=document.createElementNS(NS,name);
    for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
    if(txt!=null)e.textContent=txt;
    parent.append(e);return e;
  }
  function setupPlot(){
    const svg=$('plot'),width=svg.clientWidth,height=svg.clientHeight;
    if(width<10 || height<10)return;
    svg.replaceChildren();
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    const fs=small?clamp(w*.027,10,15):clamp(w*.0095,10,18);
    const left=fs*3.82,end=width-fs*.73,top=fs*.86,base=height-fs*2.32;
    const data=ice.area,start=data[0][0],stop=data.at(-1)[0];
    const x=d=>mix(left,end,(d-start)/(stop-start)),y=v=>mix(base,top,v/5000);
    const pts=data.map(([d,v])=>[x(d),y(v)]);
    const defs=svgEl(svg,'defs');
    const grad=svgEl(defs,'linearGradient',{id:'aquaFill',x1:'0%',x2:'0%',y1:'0%',y2:'100%'});
    svgEl(grad,'stop',{offset:'0%','stop-color':'#8fe2ef','stop-opacity':'.54'});
    svgEl(grad,'stop',{offset:'100%','stop-color':'#2687ac','stop-opacity':'.045'});
    const clip=svgEl(defs,'clipPath',{id:'growPlot'});
    const rect=svgEl(clip,'rect',{x:0,y:0,height,width:1});
    for(let v=0;v<=5000;v+=1000){
      svgEl(svg,'line',{x1:left,y1:y(v),x2:end,y2:y(v),stroke:v?'#9cbfd13c':'#b7dce37d','stroke-width':1,'stroke-dasharray':v?'2 4':'none'});
      svgEl(svg,'text',{x:left-.79*fs,y:y(v)+fs*.33,fill:'#b5cedf','font-family':mono,'font-size':fs,'text-anchor':'end'},fmt(v));
    }
    for(let m=8;m<=13;m++){
      const d=(Date.UTC(2020,m,m===8?3:1)-epoch)/86400000;
      svgEl(svg,'text',{x:x(d),y:base+fs*1.77,fill:'#c1d7e4','font-family':sans,'font-size':fs,'text-anchor':m===8?'start':'middle'},m%12+1+'월');
    }
    const pathStr='M'+pts.map(v=>v.join(' ')).join(' L');
    svgEl(svg,'path',{d:pathStr,fill:'none',stroke:'#b0dae752','stroke-width':1.55,'stroke-linejoin':'round'});
    const bg=svgEl(svg,'g',{'clip-path':'url(#growPlot)'});
    svgEl(bg,'path',{d:pathStr+' L'+end+' '+base+' H'+left+' Z',fill:'url(#aquaFill)'});
    svgEl(bg,'path',{d:pathStr,fill:'none',stroke:'#adedf5','stroke-width':small?2:2.6,'stroke-linecap':'round','stroke-linejoin':'round'});
    const band=svgEl(svg,'g',{opacity:0});
    const [a,b]=[pts[8],pts[9]];
    svgEl(band,'rect',{x:a[0],y:top,width:b[0]-a[0],height:base-top,fill:'#ff9a6233'});
    svgEl(band,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:peach,'stroke-width':small?2.25:3.45});
    const tagY=top+fs*1.08,tagX=end-fs*.4;
    svgEl(band,'path',{d:'M'+a[0]+' '+(a[1]-10)+' V'+(tagY+fs*.81),fill:'none',stroke:peach});
    svgEl(band,'text',{x:tagX,y:tagY,fill:'#ffb78f','font-size':fs*1.16,'font-family':sans,'font-weight':600,'text-anchor':'end'},'8일 동안 −63%');
    const guide=svgEl(svg,'line',{x1:0,y1:0,x2:0,y2:base,stroke:'#e7f9ff91','stroke-width':1.15,'stroke-dasharray':'3 4'});
    const dots=pts.map(([cx,cy])=>svgEl(svg,'circle',{cx,cy,r:small?3.5:4.5,fill:ink,stroke:cyan,'stroke-width':1.7}));
    const halo=svgEl(svg,'circle',{r:small?9:12,stroke:'#ffb885b3','stroke-width':1.1,fill:'#ff965f2a'});
    plot={pts,rect,band,guide,dots,halo,x,start,stop,end,width};
    lastIndex=-1;
  }
  function drawPlot(p,force=false){
    if(!plot)return;
    if(p!==plotProgress && !force)manual=null;
    plotProgress=p;
    const {pts,rect,guide,dots,band,halo,x,start,stop,end}=plot;
    const day=series(p,[[7.32,start],[8.12,1259],[8.46,1294],[8.67,1302],[8.79,1302],[8.96,stop]]);
    let active=0;
    for(let i=0;i<ice.area.length;i++)if(day>=ice.area[i][0])active=i;
    if(manual!==null)active=manual;
    rect.setAttribute('width',manual===null?x(day)+1:end+3);
    band.setAttribute('opacity',manual===null?smooth(day,1294,1301):1);
    if(lastIndex===active && !force)return;
    lastIndex=active;
    const [d,v]=ice.area[active];
    const [cx,cy]=pts[active];
    $('area-date').textContent=dateOf(d);
    $('area-value').textContent=fmt(v);
    $('plot-hit').setAttribute('aria-valuenow',active+1);
    $('plot-hit').setAttribute('aria-valuetext',dateOf(d)+', '+fmt(v)+'제곱킬로미터');
    halo.setAttribute('cx',cx);halo.setAttribute('cy',cy);
    guide.setAttribute('x1',cx);guide.setAttribute('x2',cx);guide.setAttribute('y1',cy);
    dots.forEach((dot,i)=>{
      dot.setAttribute('stroke',i===active?white:i===8||i===9?peach:cyan);
      dot.setAttribute('opacity',i>active && manual===null?.57:1);
      dot.setAttribute('fill',i===active?peach:'#0f344e');
      dot.setAttribute('r',i===active?(small?5:6):(small?3.2:4.15));
    });
  }
  function bindPlot(){
    $('area-rows').replaceChildren();
    for(let [day,v,a,b] of ice.area){
      const row=document.createElement('tr');
      for(const txt of [dateOf(day),v.toLocaleString('en-US',{minimumFractionDigits:3}),a.toFixed(3),b.toFixed(3)]){
        const td=document.createElement('td');td.textContent=txt;row.append(td);
      }
      $('area-rows').append(row);
    }
    const hit=$('plot-hit');
    function selectAt(e){
      if(!plot)return;
      const box=hit.getBoundingClientRect();
      const x=(e.clientX-box.left)*plot.width/box.width;
      let next=0;
      plot.pts.forEach((pt,i)=>{if(abs(x-pt[0])<abs(x-plot.pts[next][0]))next=i});
      manual=next;drawPlot(plotProgress,true);
    }
    hit.addEventListener('pointermove',selectAt);
    hit.addEventListener('pointerdown',selectAt);
    hit.addEventListener('pointerleave',e=>{
      if(e.pointerType!=='mouse')return;
      manual=null;drawPlot(plotProgress,true);
    });
    hit.addEventListener('keydown',e=>{
      const changes={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,Home:-11,End:11};
      if(!(e.key in changes))return;
      e.preventDefault();
      manual=clamp(lastIndex+changes[e.key],0,ice.area.length-1);drawPlot(plotProgress,true);
    });
  }
  bindPlot();
  function resize(width,height,pixelRatio){
    w=width;h=height;small=w<=h;pr=clamp(pixelRatio,1,1.7);
    ui=small?clamp(w/30,11,18):clamp(w*.011,12,20);
    setupPlot();
  }
  window.Polar={ready,resize,drawPlot,drawCalving,drawMap,drawDepth,drawFragments,clamp,series,smooth,frac};
})();
