/* WebGL 2 · pearl impostors, two light-space shadow maps and a reflecting basin.
   All three draws instance the very same vec4 buffer. */
'use strict';
function makeGrotto(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false, antialias:false, preserveDrawingBuffer:true, depth:true,powerPreference:'high-performance'});
 if(!gl)throw Error('이 작품은 WebGL 2가 필요합니다.');
 const hi=!!gl.getExtension('EXT_color_buffer_float') && !!gl.getExtension('OES_texture_float_linear');
 const common=`#version 300 es
 precision highp float;
 precision highp int;
 uniform vec3 eye,up,right;
 uniform vec2 res,view;
 uniform float time,baseline,axis,focus;
 uniform sampler2D map0;
 uniform sampler2D map1;
 const float TAU=6.28318530718;
 const float D=6.98;
 float saturate(float x){return clamp(x,0.,1.);}
 float sq(float a){return a*a;}
 float hash(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
 }
 float noise(vec2 x){
    vec2 p=floor(x),w=fract(x);w=w*w*(3.-2.*w);
    return mix(mix(hash(p),hash(p+vec2(1,0)),w.x),mix(hash(p+vec2(0,1)),hash(p+1.),w.x),w.y);
 }
 float fbm(vec2 x){
    mat2 a=mat2(1.63,-1.27,1.27,1.63);
    return .52*noise(x)+.28*noise(a*x)+.14*noise(a*a*x)+.06*noise(a*a*a*x);
 }
 vec2 project(vec3 v){
   vec3 p=v-vec3(0,baseline,0);
   return 2.*vec2(dot(right,p),dot(up,p))/view;
 }
 vec3 unproject(vec2 uv){return vec3(0,baseline,0)+right*uv.x*view.x+up*uv.y*view.y;}
 `;
 const corner=`
 vec2 quad(){return vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;}
 `;
 const screen=corner+`
 out vec2 uv;
 void main(){vec2 q=quad();uv=q*.5+.5;gl_Position=vec4(q,0,1);}
 `;
 const quadV=corner+`
 layout(location=0)in vec4 drop;
 out vec2 local;
 flat out float key;
 flat out vec3 center;
 flat out float radius;
 uniform int pass;
 void main(){
  vec2 q=quad();
  float idx=float(gl_InstanceID)+.131;
  key=hash(vec2(idx,idx*1.761));center=drop.xyz;
  radius=drop.w;
  local=q*1.18;
  if(pass<2){
    vec2 b=vec2(pass==0?center.x:center.z,center.y-3.);
    b+=local*radius;
    gl_Position=vec4(b.x/8.6+(pass==0?-.5:.5),b.y/4.3,0,1);
    return;
  }
  if(pass==3)center.y=-center.y;
  vec2 pos=project(center);
  float size=radius;
  if(pass==4){
    float sh=.5+.5*cos(TAU*(time/6.*(1.+floor(key*4.))+key*193.2+dot(eye,center)*.15));
    size*=mix(3.,8.,key);
    if(key<.936||sh<.72)size=0.;
    radius=pow(sh,18.);
    local=q;
  }
  gl_Position=vec4(pos+local*size*2./view,-dot(center,eye)/25.,1.);
 }`;
 const sphereIO=`
 in vec2 local;
 flat in float key;
 flat in vec3 center;
 flat in float radius;
 out vec4 outColor;`;
 const maskF=sphereIO+`
 void main(){
   float f=length(local);
   outColor=vec4(1.,1.,1.,1.-smoothstep(.91,1.16,f));
 }`;
 const sphereF=sphereIO+`
 uniform int pass;
 float expo(vec3 a,vec3 b,float k){return pow(max(dot(a,normalize(b)),0.),k);}
 void main(){
    float r2=dot(local,local);
    if(r2>1.)discard;
    float z=sqrt(1.-r2);
    vec3 n=local.x*right+local.y*up+z*eye;
    vec3 refl=reflect(-eye,n);
    if(pass==3){ n.y=-n.y;refl.y=-refl.y; }
    float gleam=.38+.62*sq(sin(key*230.+time*TAU/12.+center.y));
    vec3 gold=mix(vec3(.94,.235,.041),vec3(1.,.622,.18),smoothstep(.05,.86,key));
    if(key<.048)gold=vec3(.62,.86,.9);
    float shade=.12+.36*smoothstep(-.4,.8,n.y)+.8*expo(n,vec3(-1,1,.25),9.);
    float edge=pow(1.-z,3.);
    float strip=smoothstep(.6,.84,refl.y)+.75*exp(-sq((refl.y+.35)*8.));
    vec3 env=vec3(.016,.021,.026)+
       vec3(1.45,.56,.19)*expo(refl,vec3(-1,.05,.08),3.)+
       vec3(.43,1.1,1.75)*expo(refl,vec3(.09,.12,-1.),3.);
    float shine=expo(n,normalize(eye+vec3(-.55,1,.42)),27.)*4.+
                expo(n,normalize(eye+vec3(.72,.37,-.48)),46.)*2.;
    float facing=1.+.26*dot(eye,center*vec3(1.,0.,1.));
    vec3 c=gold*(shade*.78+strip*.49+env*.61+edge*.47)*gleam*clamp(facing,.55,1.35)+
           mix(gold,vec3(1.),.32)*shine*(.19+gleam*.69);
    outColor=vec4(c,1.);
 }`;
 const flareF=sphereIO+`
 void main(){
    vec2 q=mat2(.989,-.148,.148,.989)*local;
    float d=length(q);
    float falloff=max(0.,1.-d);
    float rays=(exp(-abs(q.y*71.))+exp(-abs(q.x*75.)))*pow(falloff,1.8);
    vec3 c=mix(vec3(1,.47,.12),vec3(1,.88,.51),key*4.-3.);
    outColor=vec4(radius*c*(2.3*rays+.24*falloff*falloff),1);
 }`;
 const wallF=`
 in vec2 uv;
 out vec4 outColor;
 float ring(float r,float R,float w){
   float aa=fwidth(r)*.75;return 1.-smoothstep(max(.0,w-aa),w+aa,abs(r-R));
 }
 float shadow(vec2 p,float side, float lod){
   vec2 q=vec2(p.x/17.2+.25+.5*side,p.y/8.6+.5);
   return (abs(p.x)>4.16||abs(p.y)>4.16)?0.:textureLod(map0,q,lod).r;
 }
 void main(){
   vec3 origin=unproject(uv-.5);
   vec3 d=(origin+D)/max(eye,vec3(1e-6));
   float side=d.x<d.z?1.:0.;
   float dist=min(d.x,d.z);
   vec3 hit=origin-eye*dist;
   float y=abs(hit.y);
   vec2 xy=vec2(mix(hit.x,hit.z,side),y-3.);
   vec2 units=vec2(mix(3.48,3.24,side),2.49);
   vec2 u=xy/units;
   float r=length(u);
   float theta=atan(u.y,u.x);
   float s=time*TAU/12.;
   vec2 sky=xy*.72;
   vec2 tide=vec2(cos(s),sin(s));
   float air=fbm(sky*1.83+tide*.37);
   float dent=fbm(xy*12.+air*.74);
   float pores=noise(xy*57.);
   float paper=(dent-.52)*.074+(pores-.5)*.046;
   float grain=(hash(floor(xy*240.))-.5)*.07;
   // The splayed lamps carve two oval pools out of the ribbed stone.
   vec3 dye=mix(vec3(.09,.53,.74),vec3(1.,.30,.066),side);
   vec3 wall=mix(vec3(.011,.025,.048),vec3(.036,.021,.03),side);
   float edge=smoothstep(0.,2.6,xy.x+D);
   float ribs=fract(xy.x*3.05);
   float rib=(.54+.34*smoothstep(.03,.95,ribs)-.42*smoothstep(.92,.995,ribs));
   float seams=smoothstep(0.,.018,min(ribs,1.-ribs));
   float spill=exp(-max(r-1.,0.)*2.9);
   float rim=exp(-abs(r-1.)*14.);
   vec3 color=wall*(.19+.44*edge+rib*.2)*(.63+paper+grain)
             +dye*edge*(.14*spill+.048*rim)*(rib+.3)*(.64+.36*seams);
   color+=dye*.014*(1.-smoothstep(.003,.018,abs(fract((xy.x+.32)*.55)-.5)))*edge;
   // Etched circles, precise minute marks, and a few brass indexing pins.
   float notches=abs(fract(theta*120./TAU+.5)-.5);
   float big=1.-smoothstep(.045,.15,abs(fract(theta*24./TAU+.5)-.5));
   float tick=(1.-smoothstep(.018,.098,notches))*smoothstep(1.048,1.056,r)*(1.-smoothstep(1.069+.02*big,1.079+.02*big,r));
   float guide=ring(r,1.03,.0019)*.74+ring(r,1.041,.001)*.48+
               ring(r,1.115,.0015)*.32+tick*.58;
   float lo=abs(fract(theta*12./TAU+.5)-.5);
   float pin=exp(-sq(lo*25.)-sq((r-1.115)*71.));
   color+=mix(dye,vec3(.99,.72,.36),.49)*(guide*.43+pin*.93);
   // Sunlit pigment and a shallow scumbled wash.
   float f=saturate(.45-.43*u.y+.45*(air-.5)+.16*cos(2.*theta+air));
   vec3 deep=mix(vec3(.005,.108,.28),vec3(.61,.072,.008),side);
   vec3 pale=mix(vec3(.28,.9,1.31),vec3(1.45,.79,.28),side);
   vec3 light=mix(deep,pale,.2+.79*f);
   light*=1.33-.89*r*r+.22*air+paper+grain;
   float cloud=fbm(vec2(xy.x*.9,xy.y*3.5)+tide*.54+air*.65);
   light*=.84+.31*cloud;
   float pock=hash(floor(sky*12.));
   vec2 dust=fract(sky*12.)-.5;
   float mote=exp(-dot(dust,dust)*110.)*smoothstep(.93,1.,pock);
   light+=mote*.31;
   float sh=shadow(xy,side,1.25), soft=shadow(xy,side,2.9);
   float opacity=smoothstep(.15,.70,sh*.86+.14*soft);
   vec3 ink=mix(vec3(.006,.019,.049),vec3(.068,.018,.01),side);
   ink=ink*(.8+air*.58+paper*6.+grain)+.019*dye*(1.-soft);
   light=mix(light*(1.-.25*soft),ink,opacity);
   float mask=1.-smoothstep(.993,1.004,r);
   color=mix(color,light,mask);
   color+=dye*.13*exp(-abs(r-.999)*100.);
   float nearFloor=1.-smoothstep(.015,.46,y);
   color*=1.-.43*nearFloor;
   color+=dye*.19*exp(-y*83.)*spill;
   // The two edges and the narrow brass joint meet in deep shadow.
   float rail=exp(-abs(xy.x+D-.013)*95.);
   color+=vec3(.61,.39,.15)*rail*smoothstep(1.,4.,y)*.11;
   color+=exp(-sq((uv.x-.5)*5.)-sq((uv.y-.54)*5.))*vec3(.021,.021,.015);
   outColor=vec4(color,1.);
 }`;
 // A selected point and its two orthogonal footpoints are drawn in world space.
 const rayV=corner+`
 layout(location=0)in vec4 drop;
 uniform vec3 start;
 uniform int wing;
 out vec2 pos;
 flat out vec2 from;
 flat out vec2 dest;
 void main(){
   vec3 end=wing==0?vec3(start.x,start.y,-D):vec3(-D,start.y,start.z);
   vec2 a=project(start),b=project(end),q=quad();
   vec2 rad=vec2(0.41)/view;
   vec2 xy=mix(min(a,b)-rad,max(a,b)+rad,(q+1.)*.5);
   from=a*view*.5;dest=b*view*.5;pos=xy*view*.5;
   gl_Position=vec4(xy,0.,1.);
 }`;
 const rayF=`
 in vec2 pos;
 flat in vec2 from;
 flat in vec2 dest;
 uniform int wing;
 out vec4 outColor;
 void main(){
   vec2 v=dest-from;
   float h=clamp(dot(pos-from,v)/max(1e-6,dot(v,v)),0.,1.);
   float d=length(pos-(from+h*v));
   float end=length(pos-dest),src=length(pos-from);
   float sw=clamp(length(v)*.9,0.,1.)*focus;
   float aa=max(view.x/res.x,.002);
   float wave=.5+.5*cos(TAU*(h*6.-time*2.));
   float line=exp(-sq(d/max(.008,aa*.80)))*(.23+.65*pow(wave,8.))+.125*exp(-sq(d/.062));
   float dotR=abs(end-.094);
   float marker=1.-smoothstep(.012,.015+aa,dotR);
   float center=exp(-sq(src/.065))+.8*exp(-sq((src-.133)/.008));
   vec3 gold=wing==0?vec3(.36,.93,1.45):vec3(1.25,.53,.12);
   vec3 light=gold*line*1.6+mix(gold,vec3(1.),.57)*(marker+2.*center+exp(-sq(end/.046)));
   outColor=vec4(light*sw,1.);
 }`;
 const blurF=`
 in vec2 uv;
 out vec4 outColor;
 uniform vec2 dir;
 void main(){
  vec3 a=texture(map0,uv).rgb*.227027;
  vec2 q=dir;
  a+=(texture(map0,uv+q*1.385).rgb+texture(map0,uv-q*1.385).rgb)*.316216;
  a+=(texture(map0,uv+q*3.2308).rgb+texture(map0,uv-q*3.2308).rgb)*.07027;
  outColor=vec4(a,1.);
 }`;
 const finishF=`
 in vec2 uv;
 out vec4 outColor;
 vec3 tone(vec3 x){
   x=max(vec3(0.),x);
   vec3 v=(x*(2.16*x+.12))/(x*(2.07*x+.93)+.17);
   return pow(clamp(v,0.,1.),vec3(.46));
 }
 void main(){
   vec3 source=unproject(uv-.5);
   vec3 ds=(source+D)/max(eye,vec3(1e-6));
   float h=source.y-eye.y*min(ds.x,ds.z);
   vec2 p=uv;
   float t=time*TAU/12.;
   vec2 wave=vec2(0.);
   float water=0.,pool=0.;
   if(h<0.){
     water=smoothstep(0.,.09,-h);
     vec2 q=source.xz-eye.xz*(source.y/max(eye.y,.07));
     float r=length(q);
     float a=sin(r*10.-t*9.+.21*q.y);
     float b=sin(r*21.-t*11.+a);
     vec2 g=vec2(dot(right.xz,q)*2.9,dot(eye.xz,q)*8.);
     float f=noise(g+vec2(2.*cos(t),sin(t)));
     float wind=noise(g*2.1+f+vec2(1.2*sin(t),.75*cos(t)));
     wave=water*vec2(.015*(wind-.5)+.003*a, .008*a+.005*b+.074*(f-.5)+.052*(wind-.5));
     p+=wave*min(1.,-h*.98);
     float rings=r+.19*(wind-.5)+.10*sin(2.*q.x+t)+.06*sin(5.*q.y+3.*t);
     float peaks=sin(rings*15.8-10.*t)*.5+.5;
     float arcs=pow(peaks,8.)*smoothstep(.32,.75,f)*(.5+.5*sin(7.*r-5.*t));
     pool=exp(-r*.49)*(.029+.58*arcs)*smoothstep(.06,.118,eye.y);
     pool+=exp(-sq(q.x*.93))*(.003+.036*pow(f,5.));
   }
   vec3 c=texture(map0,p).rgb;
   vec3 scatter=texture(map1,p).rgb;
   if(water>0.){
     c=mix(c,mix(c,scatter,.10+.11*min(1.,-h))*.37*vec3(.73,.86,1.)+vec3(.003,.009,.011),water);
   }
   c+=max(scatter-.092,vec3(.0))*(.13+.04*water);
   c+=vec3(1.,.44,.087)*pool*water;
   // A few drifting, out-of-focus caustic specks in the dark volume.
   vec2 motes=source.xy+source.zy*vec2(-.73,0.);
   for(int ix=0;ix<2;ix++){
     float i=float(ix);
     vec2 q=motes*(1.62+.73*i)+vec2(.16*sin(t+2.*i),.16*cos(t*2.+i*4.));
     vec2 cell=floor(q);
     float key=hash(cell);
     vec2 delta=fract(q)-vec2(.14+.71*key,.16+.68*hash(cell+4.7));
     float power=sin(t*(2.+i)+key*68.)*.5+.5;
     float spot=exp(-dot(delta,delta)*(460.+830.*i));
     c+=vec3(.92,.61,.19)*spot*power*smoothstep(.68,.96,key)*.24*(1.-water);
   }
   vec2 duv=uv-.5;
   c*=1.04-.88*dot(duv,duv);
   vec3 v=tone(c);
   float grain=hash(gl_FragCoord.xy+mod(floor(time*24.),288.));
   v+=vec3((grain-.47)*.028);
   outColor=vec4(v,1.);
 }`;
 function program(vs,fs){
   const handle=gl.createProgram();
   for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
     const shader=gl.createShader(type);
     gl.shaderSource(shader,common+src);gl.compileShader(shader);
     if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
     gl.attachShader(handle,shader);gl.deleteShader(shader);
   }
   gl.linkProgram(handle);
   if(!gl.getProgramParameter(handle,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(handle));
   const u={};
   for(let i=0;i<gl.getProgramParameter(handle,gl.ACTIVE_UNIFORMS);i++){
     const {name}=gl.getActiveUniform(handle,i);
     u[name]=gl.getUniformLocation(handle,name);
   }
   return {handle,u};
 }
 const mask=program(quadV,maskF),body=program(quadV,sphereF),spark=program(quadV,flareF);
 const ray=program(rayV,rayF),room=program(screen,wallF),blur=program(screen,blurF),finish=program(screen,finishF);
 const points=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,points);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(0,1);
 function target(w,h,depth=false,mip=false){
   const f=gl.createFramebuffer(),tex=gl.createTexture();
   gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.bindTexture(gl.TEXTURE_2D,tex);
   const fp=hi&&!mip;
   gl.texImage2D(gl.TEXTURE_2D,0,fp?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,fp?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
   for(let wr of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wr,gl.CLAMP_TO_EDGE);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
   let rb=null;
   if(depth){
     rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
     gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
     gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
   }
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('GPU 버퍼를 만들 수 없습니다.');
   return {tex,f,w,h,free(){gl.deleteTexture(tex);gl.deleteFramebuffer(f);if(rb)gl.deleteRenderbuffer(rb)}};
 }
 const shades=target(2048,1024,false,true);
 let scene,sm1,sm2;
 function resize(h){
   if(scene)[scene,sm1,sm2].forEach(o=>o.free());
   const w=canvas.width;
   scene=target(w,h,true);sm1=target(Math.ceil(w/7),Math.ceil(h/7));sm2=target(sm1.w,sm1.h);
 }
 function bind(o){
   gl.bindFramebuffer(gl.FRAMEBUFFER,o?o.f:null);
   gl.viewport(0,0,o?o.w:canvas.width,o?o.h:canvas.height);
 }
 function render(t,coords,angle,elevation,span,baseline,focus=0,selected=0,pane=null){
   const paneH=pane?.h||canvas.height;
   if(!scene||scene.w!==canvas.width||scene.h!==paneH)resize(paneH);
   const c=Math.cos(angle),s=Math.sin(angle),e=Math.sin(elevation),k=Math.cos(elevation);
   gl.bindBuffer(gl.ARRAY_BUFFER,points);gl.bufferData(gl.ARRAY_BUFFER,coords,gl.DYNAMIC_DRAW);
   const width=canvas.width,height=paneH,count=coords.length/4;
   function use(p,tex,tex1){
     gl.useProgram(p.handle);
     const u=p.u;
     if(u.view)gl.uniform2f(u.view,span,span*height/width);
     if(u.res)gl.uniform2f(u.res,width,height);
     if(u.eye)gl.uniform3f(u.eye,s*k,e,c*k);
     if(u.up)gl.uniform3f(u.up,-s*e,k,-c*e);
     if(u.right)gl.uniform3f(u.right,c,0,-s);
     if(u.time)gl.uniform1f(u.time,t);
     if(u.baseline)gl.uniform1f(u.baseline,baseline);
     if(u.focus)gl.uniform1f(u.focus,focus);
     if(tex){
       gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex.tex);
       gl.uniform1i(u.map0,0);
     }
     if(tex1){
       gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex1.tex);
       gl.uniform1i(u.map1,1);
     }
   }
   function drawPoints(p,pass){
     gl.uniform1i(p.u.pass,pass);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);
   }
   const fullscreen=()=>gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   if(!pane?.again){
   bind(shades);gl.disable(gl.DEPTH_TEST);
   gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   use(mask);drawPoints(mask,0);drawPoints(mask,1);gl.disable(gl.BLEND);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shades.tex);gl.generateMipmap(gl.TEXTURE_2D);
   }
   bind(scene);gl.clear(gl.DEPTH_BUFFER_BIT);use(room,shades);fullscreen();
   gl.enable(gl.DEPTH_TEST);use(body);drawPoints(body,3);drawPoints(body,2);
   gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   use(spark);drawPoints(spark,4);
   if(focus>.001){
     use(ray);const ix=selected*4;
     gl.uniform3f(ray.u.start,coords[ix],coords[ix+1],coords[ix+2]);
     gl.uniform1i(ray.u.wing,0);fullscreen();gl.uniform1i(ray.u.wing,1);fullscreen();
   }
   gl.disable(gl.BLEND);
   bind(sm1);use(blur,scene);gl.uniform2f(blur.u.dir,1/sm1.w,0);fullscreen();
   bind(sm2);use(blur,sm1);gl.uniform2f(blur.u.dir,0,1/sm2.h);fullscreen();
   bind(null);
   if(pane){
     if(!pane.again){gl.clearColor(.038,.045,.07,1.);gl.clear(gl.COLOR_BUFFER_BIT)}
     gl.viewport(0,pane.y,width,pane.h);
   }
   use(finish,scene,sm2);fullscreen();
 }
 return {render,gl,hi};
}
