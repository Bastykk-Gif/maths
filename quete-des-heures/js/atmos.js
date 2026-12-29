// Atmosphère : occlusion, rayons de lumière, brume, montagnes, nuages, feuilles, ailes.
import * as T from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LZ='uniform sampler2D D;uniform vec2 nf;float lz(float d){return nf.x*nf.y/(nf.y-(nf.y-nf.x)*d);}';
/* ---------- passe d'image ---------- */
export class Atmo extends Pass{
  constructor(cam,noise,time,hi){super();this.cam=cam;this.needsSwap=true;this.hi=hi;
    this.rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false});this.rt.texture.minFilter=this.rt.texture.magFilter=T.LinearFilter;
    const base=()=>({D:{value:null},nf:{value:new T.Vector2(cam.near,cam.far)},tf:{value:new T.Vector2(1,1)},of:{value:new T.Vector2},px:{value:new T.Vector2(1,1)},t:time});
    this.a=new T.ShaderMaterial({depthTest:false,depthWrite:false,defines:{NS:hi?10:6,NR:hi?18:10},uniforms:{...base(),su:{value:V()},rad:{value:.85}},vertexShader:VS,fragmentShader:`varying vec2 u;${LZ}uniform vec2 tf,px,of;uniform vec3 su;uniform float rad;
      float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      vec3 P(vec2 q){float z=lz(texture2D(D,q).r);return vec3((q*2.-1.+of)*tf*z,-z);}
      void main(){float d0=texture2D(D,u).r;vec3 p=P(u);float z=-p.z,ao=1.,j=ign(gl_FragCoord.xy);
        if(d0<1.&&z<90.){vec3 r=P(u+vec2(px.x,0.)),l=P(u-vec2(px.x,0.)),t=P(u+vec2(0.,px.y)),b=P(u-vec2(0.,px.y));
          vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));
          float R=clamp(rad/(z*tf.y*2.),px.y*3.,.16),s=0.;float as=tf.y/tf.x;
          for(int i=0;i<NS;i++){float k=(float(i)+j)/float(NS),a=(float(i)*2.4+j*6.283);vec2 q=u+vec2(cos(a)*as,sin(a))*R*(.12+.88*k);vec3 v=P(q)-p;float vv=dot(v,v);s+=max(0.,dot(v,n)-.02-z*.0016)/(vv+.05)*smoothstep(rad*rad*2.4,rad*rad*.4,vv);}
          ao=clamp(1.-s*1.15*rad/float(NS)*1.6,0.,1.);ao=mix(ao,1.,smoothstep(45.,90.,z));}
        float g=0.;if(su.z>0.){vec2 e=su.xy-u;float w=0.;for(int i=0;i<NR;i++){float k=(float(i)+j)/float(NR);vec2 q=clamp(u+e*k*.92,.002,.998);float f=1.-k*.75;g+=step(.99999,texture2D(D,q).r)*f;w+=f;}g=g/w*su.z;}
        gl_FragColor=vec4(ao,g,min(z,900.),1.);}`});
    this.b=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{...base(),C:{value:null},A:{value:this.rt.texture},n:{value:noise},iv:{value:new T.Matrix4},cp:{value:V()},sd:{value:V(0,1,0)},sc:{value:new T.Color},mc:{value:new T.Color},hx:{value:new T.Vector2(1,1)},k:{value:new T.Vector4(1,.5,.25,.5)},y0:{value:0},gr:{value:new T.Vector4(1.06,1.06,0,0)},sh:{value:new T.Color('#fff')},hl:{value:new T.Color('#fff')}},vertexShader:VS,fragmentShader:`varying vec2 u;${LZ}uniform sampler2D C,A,n;uniform vec2 tf,px,hx,of;uniform mat4 iv;uniform vec3 cp,sd,sc,mc,sh,hl;uniform vec4 k,gr;uniform float t,y0;
      vec3 ok(vec3 c){return(c.r<1e4&&c.g<1e4&&c.b<1e4&&c.r>-1.&&c.g>-1.&&c.b>-1.)?clamp(c,0.,40.):vec3(0.);}
      void main(){float d=texture2D(D,u).r;float z=lz(d);vec3 c=ok(texture2D(C,u).rgb);
        ${hi?`vec3 b=ok(texture2D(C,u+vec2(px.x,0.)).rgb)+ok(texture2D(C,u-vec2(px.x,0.)).rgb)+ok(texture2D(C,u+vec2(0.,px.y)).rgb)+ok(texture2D(C,u-vec2(0.,px.y)).rgb);vec3 e=min(c,vec3(2.))-min(b*.25,vec3(2.));c=max(c*.4,c+e*.2);`:''}
        float ao=0.,g=0.,w=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec4 a=texture2D(A,u+vec2(float(i),float(j))*hx);float q=1./(.03+abs(a.b-z)/(.4+z*.02));ao+=a.r*q;w+=q;g+=a.g;}ao/=w;g/=9.;
        vec3 ray=normalize(mat3(iv)*vec3((u*2.-1.+of)*tf,-1.));float len=z/max(.2,dot(ray,normalize(mat3(iv)*vec3(0.,0.,-1.))));vec3 wp=cp+ray*len;
        float near=d<1.?1.-smoothstep(170.,215.,z):0.;
        float L=dot(c,vec3(.25,.6,.15));
        c*=mix(vec3(1.),mix(vec3(.24,.26,.36),vec3(1.),ao),k.x*near*(1.-smoothstep(1.2,3.,L)));
        float cs=smoothstep(.44,.6,texture2D(n,wp.xz*.0065+vec2(t*.006,t*.003)).r*.65+texture2D(n,wp.xz*.021+t*.007).g*.35);c*=1.-cs*k.w*near*(1.-smoothstep(1.2,3.,L));
        float q=max(dot(ray,sd),0.),f=1.-exp(-len*.011);
        float my=smoothstep(y0-3.,y0-26.,wp.y)*(1.-exp(-len*.02));c=mix(c,mc,my*.78*near);
        c+=sc*(pow(q,7.)*.26+pow(q,2.)*.05)*f*k.z*near;
        {vec3 ad=sc*g*k.y*(.07+.36*pow(q,3.)+.35*pow(q,24.));c+=ad*(1.-.55*clamp(dot(c,vec3(.33)),0.,1.));}
        float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,gr.y);c=pow(max(c,0.)/.2,vec3(gr.x))*.2;c*=mix(sh,hl,smoothstep(.02,.8,l));
        vec2 v=u-.5;c*=1.-dot(v,v)*.62;gl_FragColor=vec4(c,1.);}`});
    this.fa=new FullScreenQuad(this.a);this.fb=new FullScreenQuad(this.b);this.v=V();this.sun=V(0,1,0)}
  setSize(w,h){const s=this.hi?.5:.4;this.rt.setSize(Math.max(2,Math.round(w*s)),Math.max(2,Math.round(h*s)));this.a.uniforms.px.value.set(1/this.rt.width,1/this.rt.height);this.b.uniforms.px.value.set(1/w,1/h);this.b.uniforms.hx.value.copy(this.a.uniforms.px.value)}
  world(w,y){const g=w.gfx,b=this.b.uniforms;this.sun.set(...w.sunDir).normalize();b.sd.value.copy(this.sun);b.sc.value.set(w.sun).multiplyScalar(g.sun||1);b.mc.value.set(g.mist||w.fog);b.k.value.set(...g.k);b.gr.value.set(...g.gr,0,0);b.sh.value.setRGB(...g.sh);b.hl.value.setRGB(...g.hl);b.y0.value=y}
  render(r,out,inp){const c=this.cam,h=Math.tan(c.fov*Math.PI/360),a=this.a.uniforms,b=this.b.uniforms;for(const u of[a,b]){u.D.value=inp.depthTexture;u.tf.value.set(h*c.aspect,h);const vw=c.view;if(vw&&vw.enabled)u.of.value.set(2*vw.offsetX/vw.fullWidth,-2*vw.offsetY/vw.fullHeight);else u.of.value.set(0,0);u.nf.value.set(c.near,c.far)}
    this.v.copy(this.sun).transformDirection(c.matrixWorldInverse);const z=-this.v.z,x=this.v.x/Math.max(.12,z)/(h*c.aspect)*.5+.5-a.of.value.x*.5,y=this.v.y/Math.max(.12,z)/h*.5+.5-a.of.value.y*.5;a.su.value.set(cl(x,-1.2,2.2),cl(y,-1,1.9),cl(z*3-.1,0,1));
    b.iv.value.copy(c.matrixWorld);b.cp.value.setFromMatrixPosition(c.matrixWorld);b.C.value=inp.texture;
    r.setRenderTarget(this.rt);this.fa.render(r);r.setRenderTarget(this.renderToScreen?null:out);this.fb.render(r)}
  dispose(){this.rt.dispose();this.a.dispose();this.b.dispose();this.fa.dispose();this.fb.dispose()}
}
/* ---------- chaînes de montagnes ---------- */
function lattice(seed){const r=rng(seed),A=new Float32Array(4096);for(let i=0;i<4096;i++)A[i]=r();return(x,y,p)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>A[(((a%p)+p)%p*57+b*131+7)&4095];return lerp(lerp(h(X,Y),h(X+1,Y),u),lerp(h(X,Y+1),h(X+1,Y+1),u),v)}}
export function mountains(w,seed,noise,low){
  const M=w.gfx.mt,n=lattice(seed*31+5),G=[],seg=low?200:320,rows=12;
  for(let l=0;l<3;l++){const R=[225,285,350][l],D=[46,56,40][l],H=M.h*[.52,.8,1.15][l],P=[],I=[],L=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=seg;i++){const a=i%seg/seg*6.28318,q=j/rows,x=i%seg/seg;let h=0,am=1,s=0;for(let o=0;o<5;o++){const p=(M.f||14)*(1<<o);const v=n(x*p,q*(p*.12)+o*9+l*40,p);h+=am*(M.t==='dune'?v:1-Math.abs(v*2-1));s+=am;am*=.5}h/=s;
      const big=n(x*7+3,l*11+.5,7);let e=Math.pow(Math.sin(Math.PI*cl(q*.92+.04,0,1)),.75);
      if(M.t==='mesa'){const m=cl((big*.8+h*.4-.62)*5,0,1),t=cl((big+h*.4-.92)*7,0,1);h=m*.45+t*.4+h*.10}
      else if(M.t==='volcan'){h=Math.pow(h,1.7)*.62;for(let k=0;k<3;k++){const c=(k*.333+l*.11+.06)%1;let dx=Math.abs(x-c);dx=Math.min(dx,1-dx)*R*6.28/ (M.h*1.35);const r=Math.hypot(dx,(q-.5)*D/(M.h*.9));const co=Math.max(0,1-r)*1.35;h=Math.max(h,co>1?1-(co-1)*.45:Math.pow(co,1.25)*(1+(h-.4)*.12))}}
      else h=Math.pow(h,M.p||1.5)*(.45+.8*big);
      const rr=R+(q-.5)*D+(n(x*40,j*.7,40)-.5)*7;P.push(Math.sin(a)*rr,-34+h*H*e*1.5+(M.lift||0),Math.cos(a)*rr);L.push(l/2,h*e)}
    for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;I.push(a,a+1,b,b,a+1,b+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('q',new T.Float32BufferAttribute(L,2));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<=rows;j++){const a=j*(seg+1),b=a+seg;N.setXYZ(b,N.getX(a),N.getY(a),N.getZ(a))}G.push(g)}
  const c=x=>({value:new T.Color(x)});
  const m=new T.ShaderMaterial({side:T.DoubleSide,fog:false,uniforms:{n:{value:noise},s:{value:V(...w.sunDir).normalize()},sc:c(w.sun),a:c(M.c[0]),b:c(M.c[1]),d:c(M.c[2]),f:c(M.fog||w.fog),am:c(w.hemi[0]),k:{value:new T.Vector4(M.snow??9,M.haze??.35,M.lava||0,M.t==='mesa'?1:0)}},
    vertexShader:'attribute vec2 q;varying vec3 N,P;varying vec2 Q;void main(){N=normal;Q=q;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 N,P;varying vec2 Q;uniform sampler2D n;uniform vec3 s,sc,a,b,d,f,am;uniform vec4 k;void main(){vec3 nn=normalize(N);if(dot(nn,normalize(P))>0.&&nn.y<.0)nn=-nn;float an=atan(P.x,P.z)*4.;
      vec2 u1=vec2(an*1.5,P.y*.012+Q.x*.37),u2=vec2(an*5.,P.y*.05+Q.x);float t1=texture2D(n,u1).r,t2=texture2D(n,u2).g,t3=texture2D(n,u2*3.1).b;
      vec3 q=normalize(nn+vec3(t2-.5,(t3-.5)*.6,t1-.5)*.95);float sl=nn.y+(t2-.5)*.5;
      vec3 c=mix(b,a,smoothstep(.35,.72,sl)*(1.-smoothstep(.35,.62,Q.y)));if(k.w>.5){float st=sin(P.y*.8+t1*3.);c=mix(c,d,smoothstep(-.2,.6,st)*.65*(1.-smoothstep(.6,.9,nn.y)));}
      c*=.62+.5*t3+.3*t2;float sn=smoothstep(k.x-.05,k.x+.06,Q.y+(t2-.5)*.22)*smoothstep(.18,.5,sl);c=mix(c,vec3(.93,.96,1.),sn);
      float l=max(dot(q,s),0.);vec3 o=c*(sc*l*1.45+am*(.34+.26*q.y));
      if(k.z>0.){float r=smoothstep(.035,.0,abs(texture2D(n,vec2(an*.9+(t2-.5)*.06,P.y*.0035+Q.x)).r-.5))*smoothstep(.5,.9,Q.y);o+=vec3(3.4,.72,.08)*r*k.z;}
      float h=smoothstep(26.,-32.,P.y);o=mix(o,f,clamp(k.y*(.45+Q.x*1.05)+h*.75,0.,.97));gl_FragColor=vec4(o,1.);
      #include <colorspace_fragment>
      }`});
  const o=new T.Mesh(mergeGeometries(G),m);o.frustumCulled=false;o.renderOrder=-8;return o;
}
/* ---------- volutes : cumulus et brume ---------- */
export function puffs(list,w,tex,time,{op=1,near=16,wind=.6}={}){const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);const a=new Float32Array(list.length*4),b=new Float32Array(list.length*4);
  list.forEach((p,i)=>{a.set([p.x,p.y,p.z,p.s],i*4);b.set([p.r||0,p.l??1,p.a??1,p.w??0],i*4)});g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.setAttribute('b',new T.InstancedBufferAttribute(b,4));g.instanceCount=list.length;
  const c=x=>({value:new T.Color(x)}),K=w.gfx.cloud||['#ffffff','#9fb6d6'];
  const o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:tex},t:time,hi:c(K[0]),lo:c(K[1]),f:c(w.fog),k:{value:V(op,near,wind)}},
    vertexShader:`attribute vec4 a,b;uniform float t;uniform vec3 k;varying vec2 u;varying vec3 z;void main(){vec3 p=a.xyz;p.x+=sin(t*.05*k.z+b.x*3.)*a.w*.35+b.w*t*k.z;p.y+=sin(t*.17+b.x*5.)*a.w*.03;vec4 v=viewMatrix*modelMatrix*vec4(p,1.);float d=-v.z,s=sin(b.x),c=cos(b.x);vec2 q=position.xy;u=uv;v.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*a.w*vec2(1.25,.9);z=vec3(b.y,b.z*k.x*smoothstep(k.y*.35,k.y,d)*(1.-smoothstep(300.,390.,d)),smoothstep(60.,330.,d));gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform sampler2D m;uniform vec3 hi,lo,f;varying vec2 u;varying vec3 z;void main(){vec4 q=texture2D(m,u);float l=clamp((q.r-.35)*1.5*(.55+.45*z.x)+z.x*.25-.05,0.,1.);vec3 c=mix(mix(lo,hi,l),f,z.z*.55);float a=q.a*z.y;if(a<.004)discard;gl_FragColor=vec4(c,a);
      #include <colorspace_fragment>
      }`}));o.frustumCulled=false;o.renderOrder=2;return o}
export function cumulus(x,y,z,R,r,n=9){const L=[];for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r())*R*1.25,h=r()*(1-d/(R*1.3))*R*.75;L.push({x:x+Math.cos(a)*d*1.5,y:y+h-R*.1,z:z+Math.sin(a)*d*.8,s:R*lerp(.75,1.3,r())*(1-.35*d/(R*1.3)),r:(r()-.5)*1.1,l:cl(.35+h/(R*.6),0,1),a:.8})}return L.sort((a,b)=>a.y-b.y)}
/* ---------- faisceaux de lumière ---------- */
export function beams(list,dir,col,time,noise,op=.13){const g=new T.PlaneGeometry(1,1,1,6),N=list.length;const G=new T.InstancedBufferGeometry();G.index=g.index;G.setAttribute('position',g.attributes.position);G.setAttribute('uv',g.attributes.uv);const a=new Float32Array(N*4),b=new Float32Array(N*2);list.forEach((p,i)=>{a.set([p.x,p.y,p.z,p.w],i*4);b.set([p.h,p.s],i*2)});G.setAttribute('a',new T.InstancedBufferAttribute(a,4));G.setAttribute('b',new T.InstancedBufferAttribute(b,2));G.instanceCount=N;
  const o=new T.Mesh(G,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:time,n:{value:noise},d:{value:dir},c:{value:new T.Color(col)},o:{value:op}},
    vertexShader:`attribute vec4 a;attribute vec2 b;uniform vec3 d;varying vec3 z;varying vec2 u;void main(){u=uv;vec3 p=a.xyz+d*(uv.y*b.x);vec3 e=normalize(cross(d,cameraPosition-p));p+=e*position.x*a.w*(.75+.5*(1.-uv.y));vec4 v=viewMatrix*vec4(p,1.);z=vec3(b.y,smoothstep(2.,9.,-v.z)*(1.-smoothstep(45.,95.,-v.z)),0.);gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform sampler2D n;uniform float t,o;uniform vec3 c;varying vec2 u;varying vec3 z;void main(){float e=smoothstep(0.,.35,u.x)*smoothstep(1.,.65,u.x)*smoothstep(0.,.18,u.y)*smoothstep(1.,.45,u.y);float k=texture2D(n,vec2(u.x*.35+z.x,t*.012+z.x)).r;gl_FragColor=vec4(c*e*(.35+1.3*smoothstep(.3,.7,k))*z.y*o,1.);}`}));o.frustumCulled=false;o.renderOrder=3;return o}
/* ---------- feuilles, flocons, poussière dans l'air : boîte qui suit le héros ---------- */
export function drift(n,kind,cols,time,{size=.16,fall=.9,wind=1.2,box=[38,16,38],op=1,add=0}={}){const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);const a=new Float32Array(n*4),c=new Float32Array(n*3),k=new T.Color;for(let i=0;i<n;i++){a.set([Math.random(),Math.random(),Math.random(),Math.random()],i*4);k.set(cols[i%cols.length]);c.set([k.r,k.g,k.b],i*3)}g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.setAttribute('c',new T.InstancedBufferAttribute(c,3));g.instanceCount=n;
  const F={feuille:'float w=.36*sin(3.1416*u.x)*(1.-.35*u.x);float y=abs(u.y-.5);if(y>w)discard;float a=1.;vec3 k=c*(.75+.5*step(.5,u.y)-.4*smoothstep(.03,.0,y));',flocon:'float r=length(u-.5);float a=smoothstep(.5,.12,r);vec3 k=c;',grain:'float r=length((u-.5)*vec2(1.,1.));float a=smoothstep(.5,.0,r);a*=a;vec3 k=c*(.6+.6*sin(t*2.+s*40.));'}[kind];
  const o=new T.Mesh(g,new T.ShaderMaterial({transparent:kind!=='feuille',depthWrite:kind==='feuille',side:T.DoubleSide,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{t:time,h:{value:V()},b:{value:V(...box)},k:{value:new T.Vector4(size,fall,wind,op)},li:{value:1}},
    vertexShader:`attribute vec4 a;attribute vec3 c;uniform float t;uniform vec3 h,b;uniform vec4 k;varying vec2 u;varying vec3 C;varying float s,A;void main(){u=uv;C=c;s=a.w;vec3 p=a.xyz*b;p.y-=t*k.y*(.6+.8*a.w);p.x+=t*k.z*(.5+a.z)+sin(t*(.7+a.w)+a.x*20.)*.9;p.z+=cos(t*(.6+a.x)+a.y*20.)*.7;p=h-b*.5+mod(p-h+b*.5,b);p.y+=b.y*.28;
      ${kind==='feuille'?'float q=t*(1.2+a.w*2.)+a.x*30.,r=t*(.8+a.z)+a.y*30.;vec3 X=vec3(cos(r),sin(q)*.5,sin(r)),Y=normalize(cross(X,vec3(sin(q),cos(q),.3)));vec4 v=viewMatrix*vec4(p+(X*position.x+Y*position.y)*k.x*(.7+.6*a.w),1.);':'vec4 v=viewMatrix*vec4(p,1.);v.xy+=position.xy*k.x*(.5+a.w);'}
      A=smoothstep(.7,2.4,-v.z);gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying vec2 u;varying vec3 C;varying float s,A;uniform float t,li;uniform vec4 k;void main(){vec3 c=C;${F}gl_FragColor=vec4(k*li,a*A*__o);if(gl_FragColor.a<.01)discard;
      #include <colorspace_fragment>
      }`.replace('uniform vec4 k;','uniform vec4 k;\n#define __o OP\n').replace('__o OP','__o '+op.toFixed(3)).replace('uniform vec4 k;','')}));o.frustumCulled=false;o.renderOrder=4;return o}
/* ---------- papillons et oiseaux ---------- */
export function wings(list,time,{glow=0}={}){const g=new T.InstancedBufferGeometry(),P=[],U=[];for(const s of[-1,1])P.push(0,0,-.5,s,0,-.5,s,0,.5, 0,0,-.5,s,0,.5,0,0,.5),U.push(0,0,1,0,1,1,0,0,1,1,0,1);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));const n=list.length,a=new Float32Array(n*4),b=new Float32Array(n*4),c=new Float32Array(n*3),k=new T.Color;list.forEach((p,i)=>{a.set([p.x,p.y,p.z,p.R],i*4);b.set([p.s,p.p,p.v,p.f],i*4);k.set(p.c);c.set([k.r,k.g,k.b],i*3)});g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.setAttribute('b',new T.InstancedBufferAttribute(b,4));g.setAttribute('c',new T.InstancedBufferAttribute(c,3));g.instanceCount=n;
  const o=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,fog:false,uniforms:{t:time,G:{value:1+glow}},vertexShader:`attribute vec4 a,b;attribute vec3 c;uniform float t;varying vec2 u;varying vec3 C;varying float B;void main(){u=uv;C=c;B=step(2.,a.w/ b.x*.02);float q=t*b.z+b.y*6.283;vec3 o=a.w>9.?vec3(cos(q)*a.w,sin(q*2.+b.y*9.)*a.w*.04,sin(q)*a.w):vec3(cos(q)+.5*sin(q*2.3+b.y*4.),.35*sin(q*3.1)+.25*sin(q*1.3),sin(q*1.2)+.4*cos(q*2.7))*a.w*vec3(1.,.5,1.);float q2=q+.05;vec3 o2=a.w>9.?vec3(cos(q2)*a.w,0.,sin(q2)*a.w):vec3(cos(q2)+.5*sin(q2*2.3+b.y*4.),0.,sin(q2*1.2)+.4*cos(q2*2.7))*a.w;vec3 d=normalize(vec3(o2.x-o.x,0.,o2.z-o.z)*sign(b.z));vec3 e=vec3(d.z,0.,-d.x);float fl=a.w>9.?sin(t*b.w+b.y*30.)*.55*smoothstep(-.3,.5,sin(t*.7+b.y*20.))+.12:sin(t*b.w+b.y*30.)*1.1+.25;vec3 p=a.xyz+o+(e*position.x*cos(fl)+vec3(0.,1.,0.)*abs(position.x)*sin(fl)+d*position.z*(a.w>9.?.45:1.))*b.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 u;varying vec3 C;varying float B;uniform float G;void main(){float x=u.x,y=u.y;if(B>.5){if(abs(y-.5+ .35*x*x)>.32*(1.-x)+.04)discard;gl_FragColor=vec4(C*.6,1.);}else{float a=length((vec2(x,y)-vec2(.52,.70))*vec2(1.15,1.7)),b=length((vec2(x,y)-vec2(.42,.24))*vec2(1.5,2.1));float m=min(a,b);if(m>.5&&x>.05)discard;vec3 c=mix(C*1.15,vec3(.03,.02,.03),smoothstep(.36,.46,m)+step(x,.05));c=mix(c,vec3(1.),smoothstep(.07,.04,length(vec2(x,y)-vec2(.8,.78))));gl_FragColor=vec4(c*G,1.);}
      #include <colorspace_fragment>
      }`}));o.frustumCulled=false;return o}

/* ---------- flammes ---------- */
export function flammes(list,time,noise){const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1.5).translate(0,.68,0);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);const a=new Float32Array(list.length*4);list.forEach((p,i)=>a.set([p.x,p.y,p.z,p.s],i*4));g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=list.length;
  const o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:time,n:{value:noise}},vertexShader:'attribute vec4 a;varying vec2 u;varying float s;void main(){u=uv;s=a.x*3.1+a.z;vec3 e=normalize(vec3(cameraPosition.x-a.x,0.,cameraPosition.z-a.z)),r=vec3(e.z,0.,-e.x);vec3 p=a.xyz+(r*position.x+vec3(0.,position.y,0.))*a.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:'uniform sampler2D n;uniform float t;varying vec2 u;varying float s;void main(){float y=u.y,k=texture2D(n,vec2(u.x*.55+s,y*.5-t*.75)).r*.6+texture2D(n,vec2(u.x*1.1-s,y*.9-t*1.25)).g*.4;float x=abs(u.x-.5+(k-.5)*.34*y)*2.;float f=1.-smoothstep(.0,.82*(1.-y*.86)+.02,x);f*=smoothstep(.0,.08,y)*smoothstep(1.,.25,y+ (k-.45)*.9);vec3 c=mix(vec3(1.,.22,.02),vec3(1.,.78,.22),smoothstep(.25,.8,f));c=mix(c,vec3(1.,.97,.75),smoothstep(.72,1.,f)*(1.-y));gl_FragColor=vec4(c*f*1.9,1.);}'}));o.frustumCulled=false;o.renderOrder=3;return o}
/* ---------- mares : eau, glace ou lave ---------- */
export function mare({x,y,z,R,k},w,time,noise,lave){const c=q=>({value:new T.Color(q)}),g=new T.CircleGeometry(R,40).rotateX(-Math.PI/2),L=k==='lave',G=k==='glace';
  const o=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:time,n:{value:noise},l:{value:L?lave:noise},a:c(G?'#6db8ea':w.id==='w2'?'#0f4a7a':'#1f7fa8'),b:c(G?'#c4e8ff':w.id==='w2'?'#58e0ff':'#7fe0e8'),h:c(w.sky[1]),s:{value:V(...w.sunDir).normalize()},sc:c(w.sun),R:{value:R}},vertexShader:'varying vec3 P;varying vec2 q;void main(){q=position.xz;vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 P;varying vec2 q;uniform sampler2D n,l;uniform float t,R;uniform vec3 a,b,h,s,sc;void main(){float r=length(q)/R;vec2 u=P.xz;${L?`vec2 d=vec2(texture2D(n,u*.09+t*.02).r,texture2D(n,u*.11-t*.017).g);vec3 c=texture2D(l,u*.16+d*.35+t*.01).rgb;c=c*c*3.6+vec3(1.,.35,.04)*smoothstep(.55,.8,d.x+d.y*.3)*.8;c*=1.-.65*smoothstep(.82,1.,r);`:G?`float k=texture2D(n,u*.13).r,m=texture2D(n,u*.5).g;vec3 c=mix(a,b,.35+.5*k);float cr=smoothstep(.02,.0,abs(texture2D(n,u*.21+3.).b-.5));c+=cr*.35;vec3 v=normalize(cameraPosition-P);c=mix(c,h*1.2,.35*pow(1.-v.y,2.));c+=sc*pow(max(dot(reflect(-v,normalize(vec3((m-.5)*.1,1.,(k-.5)*.1))),s),0.),60.);c=mix(c,vec3(.92,.96,1.),smoothstep(.8,1.,r+(m-.5)*.3));`:`float e=.02;vec2 p1=u*.55+t*vec2(.05,.03),p2=u*.9-t*vec2(.03,.06);float H=texture2D(n,p1*.35).r+texture2D(n,p2*.35).g;vec3 N=normalize(vec3((texture2D(n,(p1+vec2(e,0.))*.35).r-texture2D(n,(p1-vec2(e,0.))*.35).r)*5.,1.,(texture2D(n,(p2+vec2(0.,e))*.35).g-texture2D(n,(p2-vec2(0.,e))*.35).g)*5.));vec3 v=normalize(cameraPosition-P);float f=.04+.96*pow(1.-max(dot(N,v),0.),4.);vec3 c=mix(b*.75,a,smoothstep(1.,.3,r));c+=b*smoothstep(1.02,1.2,H)*.18;c=mix(c,h*1.1,f*.8);c+=sc*pow(max(dot(reflect(-v,N),s),0.),90.)*1.6;c=mix(c,vec3(.9,1.,1.),smoothstep(.93,.985,r+sin(atan(q.y,q.x)*14.+t*1.5)*.012)*.5);`}gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`}));o.position.set(x,y,z);o.renderOrder=0;return o}
