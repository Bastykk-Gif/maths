import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skClone} from 'three/addons/utils/SkeletonUtils.js';
import * as F from './flora.js?v=18095677';
import * as At from './atmos.js?v=18095677';
import {PIECES,MATS,plan,batir} from './lieux.js?v=18095677';
import {loadPeople} from './people.js?v=18095677';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const uTime={value:0};
export const A={m:{},t:{},g:{},parts:{},low:1};           // modèles, textures, pièces
const TL=new T.TextureLoader();
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const loadTex=(f,srgb,flip)=>new Promise((ok,ko)=>TL.load('t/'+f,t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;t.flipY=!flip;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;ok(t)},undefined,()=>ko(new Error('texture '+f))));
const KK=/texture|hexagons|colormap/,NM={rock_forest_n:'rock_n',rock_ice_n:'rock_n',rock_tower_n:'rock_n',path_ice_n:'path_n',path_tower_n:'path_n'};
export async function tex(n){return A.t[n]||(A.t[n]=await loadTex(n.replace(/^(\w+_n)\./,(m,a)=>(NM[a]||a)+'.'),!/_n\.|noise|detail|matiere|puff/.test(n),KK.test(n)))}
export async function loadAll(progress){
  const gl=new GLTFLoader(),jobs=[];let done=0;
  const tick=p=>p.then(r=>{done++;progress(done/jobs.length);return r});
  const add=p=>jobs.push(p),add2=p=>p;
  const grab=m=>add2(fetch('m/'+m+'.json').then(r=>{if(!r.ok)throw new Error('modèle '+m);return r.json()}).then(j=>{const t=atob(j.b),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return gl.parseAsync(u.buffer,'')}));
  add(grab('props').then(g=>A.m.props=g));
  for(const t of['colormap','dungeon_texture','halloweenbits_texture','hexagons_medieval'])add(tex(t+'.png'));
  for(const t of['noise.jpg','wood.jpg','wood_n.jpg','brass.jpg','brass_n.jpg','bark.jpg','bark_n.jpg','leaf.png','leafg.png','detail.jpg','matiere.jpg','herbe.png','plantes.png','puff.png','mur.jpg','mur_n.jpg','toit.jpg','toit_n.jpg'])add(tex(t));
  add(loadPeople(gl,m=>{const p=grab(m);add(p);return p}));
  await Promise.all(jobs.map(tick));
  const mats={};
  const fix=(root)=>root.traverse(o=>{if(o.isMesh){const n=(o.material.name||'').replace('tx:','');
    if(A.t[n+'.png']){o.material=mats[n]||(mats[n]=(/texture|hexagons/.test(n)?x=>patch(x,1):x=>x)(new T.MeshStandardMaterial({map:A.t[n+'.png'],roughness:.72,metalness:.05,name:n})))}
    o.castShadow=o.receiveShadow=true;if(o.isSkinnedMesh)o.frustumCulled=false}});
  for(const k in A.m)fix(A.m[k].scene);
  for(const c of A.m.props.scene.children)A.parts[T.PropertyBinding.sanitizeNodeName(c.name).replace(/^P/,'').replace(/^[:_]/,'')]=c;
  A.mats=mats;
}
export const prop=n=>{const p=A.parts[n];if(!p){console.warn('pièce absente',n);return new T.Group}const c=skClone(p);c.position.set(0,0,0);return c};
export const char=n=>skClone(A.m[n].scene);
/* végétaux */
const FL={...PIECES,log1:()=>F.log(3),log2:()=>F.log(9),stump:()=>F.stump(4),column:()=>F.column(5,2),columnT:()=>F.column(8,5),arch:()=>F.arch(),fence:()=>F.fence(),lamp:()=>F.lamp(),rouges:()=>F.rouges(6),vine0:()=>F.vine(3,0),vine1:()=>F.vine(7,2),icicles:()=>F.icicles(5),...Object.fromEntries([0,1,2,3,4,5,6,7].map(q=>['pl'+q,()=>F.plante(q)])),oak:()=>F.broad(3,0),oak2:()=>F.broad(8,0,{h:9.4,R:2.4}),beech:()=>F.broad(5,2,{h:8.6}),maple:()=>F.broad(13,1,{h:9,R:2.3}),maple2:()=>F.broad(21,1),magic1:()=>F.broad(13,1,{h:9,R:2.3}).map(q=>q.k==='leaf'?{...q,k:'leafg'}:q),magic2:()=>F.broad(5,2,{h:8}).map(q=>q.k==='leaf'?{...q,k:'leafg'}:q),pine:()=>F.pine(2),pine2:()=>F.pine(7,{h:10,R:2.6}),dead:()=>F.dead(4),dead2:()=>F.dead(9),bush:()=>F.bush(3,2),bush2:()=>F.bush(6,0),giant1:()=>F.giant(2).map(q=>({...q,k:q.k+'1'})),giant2:()=>F.giant(5).map(q=>({...q,k:q.k+'2'})),giant3:()=>F.giant(9).map(q=>({...q,k:q.k+'3'}))};
const EXTRA={...MATS(A,()=>brass()),
  plante:()=>new T.MeshStandardMaterial({map:A.t['plantes.png'],alphaTest:.34,alphaToCoverage:true,side:T.DoubleSide,roughness:.8}),
  coupe:()=>new T.MeshStandardMaterial({color:'#e2b57a',map:rings(),roughness:.85}),
  mur:()=>new T.MeshStandardMaterial({map:A.t['mur.jpg'],normalMap:A.t['mur_n.jpg'],roughness:.9,vertexColors:true}),
  bois:()=>new T.MeshStandardMaterial({map:A.t['wood.jpg'],normalMap:A.t['wood_n.jpg'],roughness:.85}),
  glace:()=>new T.MeshStandardMaterial({color:'#bfe6ff',roughness:.1,emissive:'#4a9ae0',emissiveIntensity:.25,transparent:true,opacity:.8}),
  fer:()=>new T.MeshStandardMaterial({color:'#3a3f52',metalness:.7,roughness:.42,normalMap:A.t['brass_n.jpg'],envMapIntensity:2.2}),
  verre:()=>new T.MeshStandardMaterial({color:'#ffe2a0',emissive:'#ffb040',emissiveIntensity:2.6,roughness:.3}),
  chapeau:()=>new T.MeshStandardMaterial({color:'#d42a1c',roughness:.34}),pied:()=>new T.MeshStandardMaterial({color:'#fff3e0',roughness:.7})};
const rings=()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);for(let i=1;i<15;i++){g.strokeStyle='rgba(110,66,26,'+(.25+.3*(i%2))+')';g.lineWidth=1.5+(i%3);g.beginPath();g.ellipse(64+Math.sin(i)*2,64,i*4.3,i*4.1,i,0,7);g.stroke()}g.strokeStyle='#5a3a1c';g.lineWidth=7;g.beginPath();g.arc(64,64,61,0,7);g.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const fm={};function flMat(k){if(fm[k])return fm[k];let m;const c=k.slice(-1);
  if(k==='bark')m=new T.MeshStandardMaterial({map:A.t['bark.jpg'],normalMap:A.t['bark_n.jpg'],roughness:.95,vertexColors:true});
  else if(k==='leaf'||k==='leafg'){m=new T.MeshStandardMaterial({map:A.t[k+'.png'],alphaTest:.3,alphaToCoverage:true,side:T.DoubleSide,roughness:.75,vertexColors:true});m.color.setScalar(.95)}
  else if(EXTRA[k])m=patch(EXTRA[k]());
  else{const C_={1:['#27d8e8','#0fb8e0'],2:['#ff5ac8','#d030b0'],3:['#8a6aff','#6038ff']}[c],t=k.slice(0,-1);m=t==='cap'?new T.MeshStandardMaterial({color:C_[0],emissive:C_[1],emissiveIntensity:.55,roughness:.38,map:A.t['detail.jpg']}):t==='gill'?new T.MeshStandardMaterial({color:'#fff',emissive:C_[0],emissiveIntensity:1.5,side:T.DoubleSide}):t==='dots'?new T.MeshStandardMaterial({color:'#fff',emissive:'#e8ffff',emissiveIntensity:1.1}):new T.MeshStandardMaterial({color:'#d8d2e8',map:A.t['bark.jpg'],normalMap:A.t['bark_n.jpg'],roughness:.8,emissive:C_[1],emissiveIntensity:.12});if(t==='stem')m.color.setScalar(1.7)}
  return fm[k]=m}
/* géométrie fusionnée d'une pièce, pour l'instanciation */
const gc={};
export function flat(n){
  if(gc[n])return gc[n];
  if(FL[n])return gc[n]=FL[n]().map(q=>({m:flMat(q.k),g:q.g}));
  if(n==='cactus')return gc[n]=cactus();if(n==='gearpost')return gc[n]=gearpost();
  const p=A.parts[n],by=new Map;p.updateMatrixWorld(true);const inv=p.matrixWorld.clone().invert();
  p.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone();for(const k in g.attributes){if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);else{const a=g.attributes[k];if(!(a.array instanceof Float32Array)||a.isInterleavedBufferAttribute){const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)f[i*a.itemSize+j]=a.getComponent(i,j);g.setAttribute(k,new T.BufferAttribute(f,a.itemSize))}}}
    if(!g.index){g.setIndex([...Array(g.attributes.position.count).keys()])}
    g.applyMatrix4(inv.clone().multiply(o.matrixWorld));(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(g)});
  return gc[n]=[...by].map(([m,gs])=>({m,g:gs.length>1?mergeGeometries(gs):gs[0]}));
}
function cactus(){
  const m=patch(new T.MeshStandardMaterial({color:'#4a9a58',roughness:.8,normalMap:A.t['bark_n.jpg']}),1);const cap=(r,h,x,y,rz=0)=>{const g=new T.CapsuleGeometry(r,h,6,10);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.08*Math.cos(a*5);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();g.rotateZ(rz);g.translate(x,y,0);return g};
  return[{m,g:mergeGeometries([cap(.5,3,0,1.9),cap(.27,.8,.75,2,1.57),cap(.27,1.1,1.2,2.6),cap(.25,.7,-.7,1.5,1.57),cap(.25,.9,-1.1,2)])},{m:new T.MeshStandardMaterial({color:'#ff6fa8',roughness:.6}),g:mergeGeometries([new T.SphereGeometry(.22,8,6).translate(0,4,0),new T.SphereGeometry(.15,8,6).translate(1.2,3.5,0)])}];
}
export function gearGeo(r=1,n=10,h=.3,hole=.35,tooth=.2){
  const s=new T.Shape(),N=n*4;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2+((i%4===1||i%4===2)?0:0),R=(i%4<2)?r:r*(1-tooth);const f=(p,q)=>i?s.lineTo(p,q):s.moveTo(p,q);f(Math.cos(a)*R,Math.sin(a)*R)}
  const o=new T.Path();o.absarc(0,0,r*hole,0,Math.PI*2,true);s.holes.push(o);
  if(r>=.9)for(let i=0;i<5;i++){const a=i/5*Math.PI*2,q=new T.Path();q.absarc(Math.cos(a)*r*.58,Math.sin(a)*r*.58,r*.13,0,Math.PI*2,true);s.holes.push(q)}
  const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.03*r,bevelThickness:.03*r,bevelSegments:2,curveSegments:14});g.translate(0,0,-h/2);{const u=g.attributes.uv,q=.55/Math.max(1,r);for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*q,u.getY(i)*q)}return g;
}
let _brass;export const brass=()=>_brass||(_brass=/*m*/new T.MeshStandardMaterial({map:A.t['brass.jpg'],normalMap:A.t['brass_n.jpg'],metalness:.75,roughness:.34,envMapIntensity:3.6,emissive:'#6a3c04',emissiveIntensity:.3}));
function gearpost(){return[{m:patch(brass().clone()),g:mergeGeometries([new T.CylinderGeometry(.22,.4,4.4,10).toNonIndexed().translate(0,2.2,0),gearGeo(1.3,12,.3).translate(0,4.6,0),gearGeo(.8,9,.3).translate(1.5,3.5,.1)].map(g=>{const q=g.index?g.toNonIndexed():g;q.deleteAttribute('uv1');return q}))}]}

/* ---------- ciel ---------- */
export function makeSky(w){
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color(w.sky[0])},b:{value:new T.Color(w.sky[1])},c:{value:new T.Color(w.sky[2])},s:{value:V(...w.sunDir).normalize()},sc:{value:new T.Color(w.sun)},cl:{value:new T.Color(w.clouds)},n:{value:A.t['noise.jpg']},t:uTime,st:{value:w.stars?1:0},au:{value:w.gfx.aurora?1:0},hi:{value:new T.Color(w.gfx.cloud[0])},lo:{value:new T.Color(w.gfx.cloud[1])}},
  vertexShader:`varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`varying vec3 d;uniform vec3 a,b,c,s,sc,cl;uniform sampler2D n;uniform float t,st,au;uniform vec3 hi,lo;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
  void main(){vec3 v=normalize(d);float y=v.y;vec3 k=mix(c,b,smoothstep(-.08,.22,y));k=mix(k,a,smoothstep(.15,.85,y));
  float q=max(dot(v,s),0.);k+=sc*(pow(q,900.)*3.+pow(q,60.)*.35+pow(q,6.)*.16);
  if(st>.5){float bd=dot(v,normalize(vec3(.55,.5,.3)));float mw=exp(-bd*bd*14.)*(.25+.9*texture2D(n,vec2(atan(v.x,v.z)*.55,y*.9)).r*texture2D(n,vec2(atan(v.x,v.z)*1.7,y*2.3)).g*2.);k+=mix(b,cl,.6)*mw*.55*smoothstep(0.,.3,y);
    float ml=dot(v,s);vec3 mx=normalize(cross(s,vec3(0.,1.,0.))),my=cross(mx,s);vec2 mq=vec2(dot(v,mx),dot(v,my))/.085;float mr=length(mq);if(ml>0.&&mr<1.){float cr=texture2D(n,mq*.21+.3).r*.55+texture2D(n,mq*.6).g*.3;k=mix(k,vec3(1.9,1.95,2.1)*(.45+.75*cr)*sqrt(max(0.,1.-mr*mr*.6)),smoothstep(1.,.96,mr));}k+=sc*pow(max(ml,0.),160.)*.7;}
  if(au>.5){float A_=0.;for(int i=0;i<3;i++){float f=float(i);vec2 p=v.xz/(y+.12)*(.55+f*.12);float c=p.y*.9+sin(p.x*1.3+t*.12+f*2.)*.5+(texture2D(n,p*.05+t*.003).r-.5)*2.2-f*.9+.6;A_+=exp(-c*c*16.)*(.5+.5*texture2D(n,vec2(p.x*.6+t*.02,f*.3)).g);}k+=mix(vec3(.1,.9,.55),vec3(.5,.3,1.),smoothstep(.15,.7,y))*A_*.55*smoothstep(.06,.28,y);}
  if(y>.015){vec2 u=v.xz/(y+.17);vec2 dr=t*vec2(.0016,.0007),ld=normalize(s.xz+1e-3)*.028;
   #define FB(p) (texture2D(n,(p)*.055+dr).r*.52+texture2D(n,(p)*.135-dr*1.4).g*.27+texture2D(n,(p)*.34+dr*2.).b*.14+texture2D(n,(p)*.9).r*.07)
   float f=FB(u),f2=FB(u+ld*8.),o=smoothstep(.50,.66,f)*smoothstep(.015,.17,y);float sh=clamp(.62+(f-f2)*5.5-smoothstep(.6,.85,f)*.35,0.,1.);
   vec3 cc=mix(mix(b,lo,.6),hi*1.12,sh)+sc*(pow(q,10.)*.7*(1.-o*.5)+pow(q,3.)*.12);cc=mix(c,cc,smoothstep(0.,.3,y));k=mix(k,cc,o*.93);}
  if(st>.5){vec2 g=vec2(atan(v.x,v.z)*60.,y*90.);vec2 i=floor(g);float r=h(i);vec2 f=fract(g)-.5;k+=step(.965,r)*smoothstep(.16,.0,length(f))*(.6+.4*sin(t*2.+r*90.))*smoothstep(0.,.3,y)*1.6;}
  float lu=dot(k,vec3(.3,.6,.1));k=mix(vec3(lu),k,1.28)*1.12;gl_FragColor=vec4(max(k,0.),1.);
  #include <colorspace_fragment>
  }`});
  const o=new T.Mesh(new T.SphereGeometry(400,40,24),m);o.frustumCulled=false;o.renderOrder=-10;return o;
}
export function makeSea(w){
  const lava=w.sea==='lava',sand=w.sea==='sand';
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{n:{value:A.t['noise.jpg']},t:uTime,c:{value:new T.Color(lava?'#ff5a14':sand?'#f3cf92':w.clouds)},d:{value:new T.Color(lava?'#5a0f0c':w.fog)},f:{value:new T.Color(w.fog)},l:{value:lava?1:0},lv:{value:lava?A.t['lava.jpg']:null},hi:{value:new T.Color(sand?'#ffe2ac':w.gfx.cloud[0])},lo:{value:new T.Color(sand?'#c98d4c':w.gfx.cloud[1])},sd:{value:V(...w.sunDir).normalize()}},
  vertexShader:`varying vec3 w;uniform sampler2D n;uniform float t,l;void main(){vec4 p=modelMatrix*vec4(position,1.);float k=texture2D(n,p.xz*.004+t*.002).r;p.y+=(k-.5)*(l>.5?3.:16.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`varying vec3 w;uniform sampler2D n,lv;uniform float t,l;uniform vec3 c,d,f,hi,lo,sd;void main(){vec2 u=w.xz;float a=texture2D(n,u*.006+t*.003).r,b=texture2D(n,u*.017-t*.004).g,e=texture2D(n,u*.05+t*.006).b;float k=a*.55+b*.3+e*.15;
  float r=length(w-cameraPosition);vec3 o;if(l>.5){vec2 q=u*.022+vec2(a,b)*.35;vec3 x=texture2D(lv,q+t*.004).rgb,y=texture2D(lv,q*1.7-t*.006).rgb;o=x*y*4.2+vec3(1.,.42,.06)*smoothstep(.6,.8,k)*.9+d*.4;}else{vec2 e1=sd.xz*9.;float k2=texture2D(n,(u+e1)*.006+t*.003).r*.55+texture2D(n,(u+e1)*.017-t*.004).g*.3+texture2D(n,(u+e1)*.05+t*.006).b*.15;float sh=clamp(.5+(k-k2)*5.,0.,1.);o=mix(mix(lo,d,.35),hi*1.05,sh*smoothstep(.25,.6,k)+.12);}
  o=mix(o,f,smoothstep(110.,330.,r));gl_FragColor=vec4(o,(l>.5?1.:smoothstep(.2,.5,k)*.96)*(1.-smoothstep(300.,390.,r)));
  #include <colorspace_fragment>
  }`});
  const g=new T.PlaneGeometry(800,800,90,90);g.rotateX(-Math.PI/2);const o=new T.Mesh(g,m);o.position.y=lava?-20:-24;o.frustumCulled=false;o.renderOrder=-5;return o;
}
/* ---------- matière du sol ---------- */
async function groundMat(w){
  const [a,an,p,pn]=await Promise.all([w.ground+'.jpg',w.ground+'_n.jpg',w.path+'.jpg',w.path+'_n.jpg'].map(tex));
  const m=new T.MeshStandardMaterial({map:a,normalMap:an,roughness:.92,vertexColors:true,normalScale:new T.Vector2(1.15,1.15)});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{pMap:{value:p},pNor:{value:pn},nz:{value:A.t['noise.jpg']}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aPath;varying float vP;varying vec2 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=aPath;vW=(modelMatrix*vec4(position,1.)).xz;');
    s.uniforms.uT=uTime;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uT;uniform sampler2D pMap,pNor,nz;varying float vP;varying vec2 vW;float gP;vec2 gU;')
     .replace('#include <map_fragment>',`float nn=texture2D(nz,vW*.11).g;gP=smoothstep(.44,.54,vP+(nn-.5)*.5);gU=vMapUv;float mx=smoothstep(.35,.65,texture2D(nz,vW*.045+.3).b);vec4 tA=mix(texture2D(map,gU),texture2D(map,mat2(.8,.6,-.6,.8)*gU*.73+.37),${w.ground==='tower'?'0.':'mx'});vec4 tB=texture2D(pMap,gU*${w.ground==='tower'?'1.6':'1.35'});float mac=.74+.52*texture2D(nz,vW*.021).r;float ed=smoothstep(.0,.5,gP)*(1.-smoothstep(.5,1.,gP));diffuseColor*=vec4(mix(tA.rgb*mac,tB.rgb*(.86+.28*nn),gP)*(1.-.5*ed),1.);`).replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(${w.ground==='tower'?'.34+.3*nn':'.96'},${w.ground==='tower'?'.62':'.74'}+.2*nn,gP);`).replace('#include <emissivemap_fragment>',`${w.id==='w5'?`{float q1=texture2D(nz,vW*.055).r+.18*texture2D(nz,vW*.31).g,cr=smoothstep(.030,.0,abs(q1-.60))*(1.-gP)*smoothstep(.45,.62,texture2D(nz,vW*.018+.2).b);totalEmissiveRadiance+=vec3(2.6,.55,.06)*cr*(.75+.35*sin(uT*1.4+vW.x*.4+vW.y*.3));diffuseColor.rgb*=1.-.6*smoothstep(.09,.0,abs(q1-.60))*(1.-gP);}`:w.ice?`{vec3 hv=normalize(vViewPosition);vec2 gc=floor(vW*26.);float rr=fract(sin(dot(gc,vec2(12.98,78.23)))*43758.5);vec2 gf=fract(vW*26.)-.5;totalEmissiveRadiance+=vec3(.9,.97,1.)*step(.985,rr)*smoothstep(.35,.0,length(gf))*pow(max(0.,sin(rr*900.+dot(hv,vec3(37.,51.,43.)))),8.)*(1.-smoothstep(12.,26.,length(vViewPosition)))*2.2;}`:''}`)
     .replace('#include <normal_fragment_maps>',`vec3 mapN=mix(texture2D(normalMap,gU).xyz,texture2D(pNor,gU*${w.ground==='tower'?'1.6':'1.35'}).xyz,gP)*2.-1.;mapN.xy*=normalScale;normal=normalize(tbn*mapN);`);};m.customProgramCacheKey=()=>'sol'+w.id;
  return m;
}
async function cliffMat(w){const[a,n]=await Promise.all([tex(w.cliff+'.jpg'),tex(w.cliff+'_n.jpg')]);return new T.MeshStandardMaterial({map:a,normalMap:n,roughness:.95,vertexColors:true,side:T.DoubleSide,...(w.sea==='lava'?{emissive:'#ff7a30',emissiveMap:a,emissiveIntensity:.8}:{})})}
/* ---------- île volante ---------- */
const N2=(x,z)=>Math.sin(x*.21+1.3)*Math.cos(z*.17-.6)*.6+Math.sin(x*.47+z*.39)*.3+Math.cos(x*.9-z*.7)*.1;
export const bump=(i,x,z)=>{const d=Math.hypot(x-i.x,z-i.z);if(i.flat)return 0;let b=N2(x,z)*.75*smooth(5,i.r*.75,d);if(i.flats)for(const f of i.flats){const q=Math.hypot(x-f.x,z-f.z);if(q<f.r+2.4)b=lerp(f.h,b,smooth(f.r,f.r+2.4,q))}return b};
export const gy=(i,x,z)=>i.y+bump(i,x,z);
const rim=(i,a)=>i.r+1.1+.55*Math.sin(a*3+i.s)+.4*Math.sin(a*7+i.s*2.3)+.25*Math.sin(a*13+i.s*4.1);
/* hauteur réelle du sol, arrondi du bord compris */
export const sol=(i,x,z)=>{const dx=x-i.x,dz=z-i.z,e=smooth(.93,1,Math.hypot(dx,dz)/rim(i,Math.atan2(dz,dx)));return gy(i,x,z)-e*e*.45};
export const niv=(i,x,z,q)=>Math.min(sol(i,x,z),sol(i,x+q,z),sol(i,x-q,z),sol(i,x,z+q),sol(i,x,z-q));
function distSeg(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1,t=clamp(((px-a[0])*dx+(pz-a[1])*dz)/l,0,1);return Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t)}
export function pathAt(i,x,z){let d=distSeg(x,z,[i.x,i.z],[i.x,i.z])-(i.plaza||4.2);for(const s of i.ways)d=Math.min(d,distSeg(x,z,[i.x,i.z],s)-1.5);if(i.trails)for(const t of i.trails)d=Math.min(d,distSeg(x,z,[i.x,i.z],t)-t[2]);let v=1-smooth(-.9,.9,d);if(i.sols)for(const q of i.sols){const e=Math.hypot(x-q[0],z-q[1]);v=Math.max(v,q[3]*(1-smooth(q[2]*.55,q[2],e)))}return v}
function islandGeo(i,w){
  const seg=84,rings=30,P=[],U=[],C=[],W=[],I=[];const lip=new T.Color(w.lip);
  for(let r=0;r<=rings;r++)for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2,q=Math.pow(r/rings,.9),R=rim(i,a)*q,x=i.x+Math.cos(a)*R,z=i.z+Math.sin(a)*R,e=smooth(.93,1,q);P.push(x,gy(i,x,z)-e*e*.45,z);U.push(x/4.6,z/4.6);W.push(pathAt(i,x,z)*(1-smooth(.9,.97,q)*(i.ways.some(b=>Math.hypot(b[0]-x,b[1]-z)<4)?0:1)));const k=.92+.08*N2(x*3,z*3);C.push(k,k,k)}
  for(let r=0;r<rings;r++)for(let s=0;s<seg;s++){const a=r*(seg+1)+s,b=a+seg+1;I.push(a,a+1,b,b,a+1,b+1)}
  const t=new T.BufferGeometry();t.setAttribute('position',new T.Float32BufferAttribute(P,3));t.setAttribute('uv',new T.Float32BufferAttribute(U,2));t.setAttribute('color',new T.Float32BufferAttribute(C,3));t.setAttribute('aPath',new T.Float32BufferAttribute(W,1));t.setIndex(I);t.computeVertexNormals();
  const cp=[],cu=[],cc=[],ci=[],lay=16,D=i.r*1.25;
  for(let r=0;r<=lay;r++)for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2,q=r/lay,sa=s%seg;const prof=q<.06?1.02:Math.pow(1-q,.62)*(1+.1*Math.sin(q*19));const n=1+(.13*Math.sin(sa*1.7+r*2.1+i.s)+.1*Math.sin(sa*.61*2-r*1.3))*smooth(.04,.3,q);const R=rim(i,a)*prof*n,x=i.x+Math.cos(a)*R,z=i.z+Math.sin(a)*R;const y=(r===0?gy(i,x,z)-.4:gy(i,i.x+Math.cos(a)*rim(i,a),i.z+Math.sin(a)*rim(i,a))-.4-Math.pow(q,1.15)*D*(1+.1*Math.sin(sa*.9+i.s)));cp.push(x,y,z);cu.push(Math.round(i.r)*s/seg,q*D/6.2);
    const g=1-smooth(.02,.12,q+.02*Math.sin(sa*2.3)),b=lerp(1,.5,q);const li=.55+.25*Math.max(lip.r,lip.g,lip.b);cc.push(lerp(b,lip.r/li,g*.75),lerp(b,lip.g/li,g*.75),lerp(b,lip.b/li,g*.75))}
  for(let r=0;r<lay;r++)for(let s=0;s<seg;s++){const a=r*(seg+1)+s,b=a+seg+1;ci.push(a,a+1,b,b,a+1,b+1)}
  const c=new T.BufferGeometry();c.setAttribute('position',new T.Float32BufferAttribute(cp,3));c.setAttribute('uv',new T.Float32BufferAttribute(cu,2));c.setAttribute('color',new T.Float32BufferAttribute(cc,3));c.setIndex(ci);c.computeVertexNormals();
  return[t,c];
}
/* ---------- herbe ---------- */
function bladeGeo(){const P=[],C=[],U=[],I=[],N=[];for(let k=0;k<2;k++){const a=k*1.65+.3,cx=Math.cos(a)*.52,cz=Math.sin(a)*.52,b=P.length/3;for(let r=0;r<=2;r++){const y=r/2;P.push(-cx,y*.92,-cz,cx,y*.92,cz);U.push(0,y,1,y);C.push(y,y);N.push(0,1,0,0,1,0)}for(let r=0;r<2;r++){const q=b+r*2;I.push(q,q+1,q+2,q+2,q+1,q+3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('aH',new T.Float32BufferAttribute(C,1));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g}
export const uHero={value:V(0,-99,0)};
function sway(m,amt,hAttr){m.onBeforeCompile=s=>{s.uniforms.uT=uTime;s.uniforms.uH=uHero;
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nuniform float uT;uniform vec3 uH;${hAttr?'attribute float aH;varying float vH;':''}`).replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  vec3 wp=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float sc=length(instanceMatrix[0].xyz);float hh=${hAttr?'aH':'max(0.,position.y*sc)'};
  ${hAttr?'vH=aH;':''}float wv=sin(uT*1.7+wp.x*.35+wp.z*.27)*.6+sin(uT*3.1+wp.x*.9)*.25;transformed.x+=wv*hh*${amt};transformed.z+=wv*hh*${amt}*.6;
  ${hAttr?'vec2 dv=wp.xz-uH.xz;float dl=length(dv);float pu=(1.-smoothstep(.2,1.5,dl))*(1.-smoothstep(0.,2.,abs(wp.y-uH.y)));transformed.xz+=normalize(dv+.001)*pu*aH*.6;transformed.y-=pu*aH*.3;':''}
  #endif`);
  if(hAttr)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.92,1.1,vH);');else dis(s,0,0,m.alphaTest>0)};m.customProgramCacheKey=()=>'sway'+amt+(hAttr||0)+(m.alphaTest>0?'f':'');return m}
export const uCam={value:V()},uSnow={value:0},uCam2={value:V()};
/* les décors deviennent transparents entre la caméra et le héros */
function dis(s,nosnow,det,lf){const LF=lf?'*smoothstep(.04,.3,dot(diffuseColor.rgb,vec3(.4)))*.72':'';s.uniforms.uC=uCam;s.uniforms.uC2=uCam2;s.uniforms.uH2=uHero;s.uniforms.uSn=uSnow;s.uniforms.uDt={value:A.t[det?'matiere.jpg':'detail.jpg']};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;varying float vUp;varying vec3 vOp,vOn;').replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 q=vec4(transformed,1.);vec3 nn=objectNormal;vOp=transformed*length(modelMatrix[0].xyz);vOn=objectNormal;
  #ifdef USE_INSTANCING
  vOp*=length(instanceMatrix[0].xyz);q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
  #endif
  vWp=(modelMatrix*q).xyz;vUp=normalize(mat3(modelMatrix)*nn).y;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vOp,vOn;varying float vUp;float ign(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}uniform vec3 uC,uC2,uH2;uniform float uSn;uniform sampler2D uDt;float mH=0.;').replace('#include <map_fragment>',`#include <map_fragment>
  ${lf?'{float Lh=uC.y>5e4?5.4:max(5.4,distance(uC2,uH2)*.92);if(smoothstep(Lh*.62,Lh,distance(vWp,uC2)-(uC.y>5e4?0.:max(0.,uH2.y+.9-vWp.y)*2.))<ign(gl_FragCoord.xy)*.95+.02)discard;}':''}
  {vec3 a=uH2+vec3(0.,1.2,0.),b=uC-a;float L=length(b),t=dot(vWp-a,b)/(L*L);if(t>.06&&t<1.2){float d=length(vWp-a-b*t);float k=smoothstep(.95,1.75,d+(t>.75?-.5:0.));if(k<ign(gl_FragCoord.xy)*.94+.03)discard;}{float nd=distance(vWp,uC);if(smoothstep(2.2,4.4,nd)<ign(gl_FragCoord.xy)*.95+.02&&vWp.y>uH2.y+.6)discard;}}
  ${det?`{vec3 on=abs(normalize(vOn));vec2 tu=on.y>on.x&&on.y>on.z?vOp.xz:on.x>on.z?vOp.zy:vOp.xy;
   vec3 sc=sqrt(max(diffuseColor.rgb,0.));float mx=max(sc.r,max(sc.g,sc.b)),mn=min(sc.r,min(sc.g,sc.b)),sat=(mx-mn)/(mx+.001);
   float grey=1.-smoothstep(.2,.32,sat),wht=grey*smoothstep(.72,.84,mx);
   float hot=step(sc.b-.02,sc.g)*step(sc.g,sc.r);float bois=(1.-grey)*hot*(1.-smoothstep(.72,.86,sat*(.55+mx*.5)));
   float tui=(1.-grey)*(1.-bois);
   vec3 b1=texture2D(uDt,tu.yx*vec2(.17,.16)).rgb,b2=texture2D(uDt,tu*.42).rgb,b3=texture2D(uDt,tu*.5).rgb;
   mH=b1.b*bois+b2.g*grey*(1.-wht*.7)+b3.r*tui*.8;float base=bois+grey*(1.-wht*.7)+tui*.8;
   float lo=texture2D(uDt,vWp.xz*.07+vWp.y*.05).b;
   diffuseColor.rgb*=max(0.,1.+(mH-.5*base)*(bois*1.9+grey*1.5+tui*1.25))*(.86+lo*.28);
   {float lw=dot(diffuseColor.rgb,vec3(.35,.5,.15));diffuseColor.rgb=mix(diffuseColor.rgb,lw*vec3(1.72,1.0,.52),bois*.85);}}`:''}
  ${nosnow?'':'if(uSn>.5){float sn=smoothstep(.12,.42,vUp+sin(vWp.x*3.+vWp.y*4.)*.05);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.87,.95),sn*uSn'+LF+');}'}`);if(det)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dd=dot(sx,R1);vec3 gg=sign(dd)*(dFdx(mH)*R1+dFdy(mH)*R2);normal=normalize(abs(dd)*normal-gg*.035);}`)}
const patch=(m,det)=>{m.onBeforeCompile=s=>dis(s,0,det);m.customProgramCacheKey=()=>'dis'+(det?1:0);return m};
const swayC=new Map;const swayMat=(m,tint)=>{const k=m.uuid+(tint||'');if(!swayC.has(k)){const c=m.clone();if(tint)c.color.set(tint);swayC.set(k,sway(c,'.012',0))}return swayC.get(k)};
export function instances(name,list,{tint,wind,shadow=true}={}){const G=new T.Group;for(const{m,g}of flat(name)){let mm=wind?swayMat(m,tint):tint?(()=>{const c=m.clone();c.color.set(tint);patch(c,1);return c})():m;const o=new T.InstancedMesh(g,mm,list.length);list.forEach((x,i)=>o.setMatrixAt(i,x));o.castShadow=shadow;o.receiveShadow=true;o.computeBoundingSphere();G.add(o)}return G}
const M4=(x,y,z,ry,s,sy=s)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),ry),V(s,sy,s));

const DRAP={w1:'#4a9cff',w2:'#a06aff',w3:'#ff9a3a',w4:'#6fc8ff',w5:'#ff5a3a',w6:'#ffcf4a'};
const Mx=(x,y,z,ry,s,sy=s,rx=0,rz=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(s,sy,s)),Bx=(x,y,z,ry,a,b,c)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),ry),V(a,b,c));
/* ombre de contact : rien ne flotte */
let _om;function ombres(L){if(!_om){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(10,10,22,.62)');q.addColorStop(.45,'rgba(10,10,22,.42)');q.addColorStop(1,'rgba(10,10,22,0)');g.fillStyle=q;g.fillRect(0,0,64,64);_om=new T.CanvasTexture(c)}
  const o=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:_om,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),L.length);L.forEach(([x,z,d,i],k)=>{const e=.5,nx=sol(i,x-e,z)-sol(i,x+e,z),nz=sol(i,x,z-e)-sol(i,x,z+e),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(nx,1,nz).normalize());o.setMatrixAt(k,new T.Matrix4().compose(V(x,sol(i,x,z)+.035,z),q,V(d,1,d)))});o.renderOrder=1;o.computeBoundingSphere();return o}
/* bâtit les lieux choisis par plan() */
function lieux(w,S,I,obst,breaks,trees,rocks,G,P,ex,r){const add=(n,m)=>(G[n]=G[n]||[]).push(m),pp=(q,m)=>{const t=(w.gfx.plants.find(a=>a[0]===q)||[])[4],k='pl'+q+(t?'|'+t:'');(P[k]=P[k]||[]).push(m)};let cur=null;
  const c={w,I,r,add,obst,sol,niv,rim,feux:ex.feux,mat:Mx,box:Bx,ombre:(x,z,d)=>ex.omb.push([x,z,d,cur]),lueur:(x,y,z,col,s)=>glow(S,V(x,y,z),col,s),fanal:(x,y,z)=>glow(S,V(x,y+2.9,z),'#ffb347',2.3),
    pl:(q,i,x,z,s)=>{if(Math.hypot(x-i.x,z-i.z)<i.r+.4&&pathAt(i,x,z)<.6&&!i.nus.some(n=>Math.hypot(n[0]-x,n[1]-z)<n[2]-.1))pp(q,M4(x,sol(i,x,z)-.05,z,r()*6.28,s))},plY:(q,x,y,z,s)=>pp(q,M4(x,y,z,r()*6.28,s)),
    brk:(i,x,z)=>{if(Math.hypot(x-i.x,z-i.z)>i.r-.8||pathAt(i,x,z)>.9||obst.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.45))return;const o={x,z,r:.6,brk:1};obst.push(o);breaks.push({p:[x,z],i,o,n:w.breaks[Math.floor(r()*w.breaks.length)]});ex.omb.push([x,z,1.7,i])},
    eau:(x,y,z,R,k)=>ex.eaux.push({x,y,z,R,k}),
    moulin:(i,x,z,F)=>{const o=prop('building_windmill_blue');o.scale.setScalar(3.9);o.position.set(x,sol(i,x,z)+.1,z);o.rotation.y=F;S.add(o);i.mill=o},
    rocher:(i,x,z,s,n)=>{(rocks[n]=rocks[n]||[]).push(M4(x,niv(i,x,z,s*.6)+s*.1,z,r()*6.28,s,s*1.15));obst.push({x,z,r:s*.85})},
    cristal:(i,x,z,s)=>{const g=new T.Group,m=CR(w);for(let j=0;j<5;j++){const h=s*lerp(.8,1.9,r()),o=new T.Mesh(new T.CylinderGeometry(.02,s*.2,h,6),m);const a=j*1.3+r(),d=j?s*.32:0;o.position.set(Math.cos(a)*d,h*.4,Math.sin(a)*d);o.rotation.set(j?Math.sin(a)*.45:0,r()*3,j?-Math.cos(a)*.45:0);o.castShadow=true;g.add(o)}g.position.set(x,sol(i,x,z)-.05,z);ex.lum.push(g);glow(S,V(x,sol(i,x,z)+.6*s,z),'#ff7ad0',2.2*s);obst.push({x,z,r:.45*s})},
    roue:(i,x,z,R,F,ry)=>{const m=new T.Mesh(gearGeo(R,Math.round(R*8),.34),brass());m.position.set(x,sol(i,x,z)+R*.93,z);m.rotation.set(-.12,F,.2,'YXZ');m.castShadow=m.receiveShadow=true;ex.lum.push(m);obst.push({x,z,r:R*.7});ex.omb.push([x,z,R*2,i])},
    arbre:(x,y,z,s)=>{(trees.magic1=trees.magic1||[]).push(M4(x,y,z,r()*6.28,s))},
    pendule:(i,x,y,z,F,s,h)=>{const g=new T.Group,k=makeClock(.95*s,true),b=new T.Mesh(new T.BoxGeometry(1.15*s,2.5*s,.72*s),new T.MeshStandardMaterial({map:A.t['wood.jpg'],normalMap:A.t['wood_n.jpg'],color:'#b88a5a',roughness:.7})),t=new T.Mesh(new T.ConeGeometry(1.05*s,.75*s,4),new T.MeshStandardMaterial({color:'#5a4ac0',roughness:.5}));b.position.y=1.25*s;k.position.set(0,2.45*s,.52*s);k.set(h*60);t.position.y=3.75*s;t.rotation.y=Math.PI/4;const v=new T.Mesh(new T.BoxGeometry(.62*s,1.15*s,.06),new T.MeshStandardMaterial({color:'#201a3a',roughness:.2})),p=new T.Mesh(new T.SphereGeometry(.17*s,14,10),brass());v.position.set(0,.85*s,.37*s);p.position.set(0,.65*s,.44*s);g.add(b,k,t,v,p);g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.position.set(x,y,z);g.rotation.y=F;ex.lum.push(g)}};
  for(const i of I){cur=i;batir({...c,I:[i]})}}
const CR=w=>new T.MeshStandardMaterial({color:'#ff8ad8',emissive:'#e0409a',emissiveIntensity:.7,roughness:.12,metalness:.1,flatShading:true});
/* ---------- décor semé partout, sans gêner le jeu ---------- */
function decor(w,S,I,B,obst,seed,stones,RG,far,G,P,ex){
  const r=rng(seed*4241+7),X=w.gfx,D=X.deco,lo=A.low<1,K=lo?.6:1,live={drift:[],spin:[]};const add=(o,n,m)=>(o[n]=o[n]||[]).push(m);
  const free=(i,x,z,m)=>!obst.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+m)&&!i.ways.some(b=>Math.hypot(b[0]-x,b[1]-z)<4.2);
  const put=(i,q0,q1,m)=>{for(let t=0;t<40;t++){const a=r()*6.283,R=lerp(q0,q1,r()),x=i.x+Math.cos(a)*R,z=i.z+Math.sin(a)*R;if(pathAt(i,x,z)<.02&&free(i,x,z,m))return[x,z,a]}return null};
  const near=k=>Math.floor(k)+(r()<k%1?1:0),peb=[[],[],[],[]],cloud=[],beam=[],fly=[];
  for(const i of I){const boss=i.k==='boss',bon=i.k==='bonus',big=boss?0:bon?.5:1;
    // les plantes poussent en massifs : sous-bois, bords de chemin, taches de couleur
    const dens=(x,z)=>{let v=0;for(const b of i.bois||[])v=Math.max(v,1.15-Math.hypot(b.x-x,b.z-z)/(b.q+1.6));const pa=pathAt(i,x+1,z)+pathAt(i,x-1,z)+pathAt(i,x,z+1)+pathAt(i,x,z-1);v=Math.max(v,Math.min(.62,pa*.5));return Math.max(v,smooth(.18,.5,N2(x*1.15+i.s,z*1.15)))};
    const dans=(x,z,m=-.2)=>(i.lieux||[]).some(L=>Math.hypot(L.x-x,L.z-z)<L.ray+m);
    for(const[c,n,sz,q,t]of X.plants){const tache=c*7.3;for(let k=0;k<i.r*n*3.4*K*(boss?.35:1);k++){const a=r()*6.283,R=Math.sqrt(lerp(q*q*.5,1,r()))*(i.r+.3),x=i.x+Math.cos(a)*R,z=i.z+Math.sin(a)*R;if(pathAt(i,x,z)>.05||dans(x,z)||!free(i,x,z,-.12))continue;if(r()>dens(x,z)*(c>=1&&c<=4?.35+.9*smooth(-.2,.45,Math.sin(x*.55+tache)*Math.cos(z*.5-tache)):1)+.06)continue;for(let j=0,m=2+Math.floor(r()*3);j<m;j++){const x2=x+(r()-.5)*1.5*(j?1:0),z2=z+(r()-.5)*1.5*(j?1:0);if(pathAt(i,x2,z2)>.08||dans(x2,z2))continue;const s=sz*lerp(.7,1.2,r());add(P,'pl'+c+(t?'|'+t:''),M4(x2,sol(i,x2,z2)-.05,z2,r()*6.28,s,s*lerp(.85,1.1,r())))}}}
    for(let k=0;k<i.r*2.6*K;k++){const a=r()*6.283,R=Math.sqrt(r())*i.r,x=i.x+Math.cos(a)*R,z=i.z+Math.sin(a)*R,pa=pathAt(i,x,z);if(pa>.6||pa<.05&&r()<.6||w.id==='w6')continue;peb[Math.floor(r()*4)].push(M4(x,sol(i,x,z)+.01,z,r()*6.28,lerp(.05,.17,r()*r())))}
    // bordures de pierres le long des chemins et de la place
    {const W6=w.id==='w6';const bord=(x,z,s,ry=0)=>{const pa=pathAt(i,x,z);if(pa>.6||dans(x,z,-.5)||Math.hypot(x-i.x,z-i.z)>i.r-.2)return;if(W6){const c=Math.cos(ry)*.34,e=-Math.sin(ry)*.34;if(pathAt(i,x+c,z+e)>.72||pathAt(i,x-c,z-e)>.72)return;add(G,'muret',Mx(x,sol(i,x,z)-.05,z,ry,.35,.36));return}peb[Math.floor(r()*4)].push(Mx(x,sol(i,x,z)+s*.1,z,r()*6.28,s*lerp(.85,1.25,r()),s*lerp(.7,1.1,r())))};const pr=(i.plaza||4.2)+.12,m=Math.round(pr*6.283/.62);for(let k=0;k<m;k++){const a=k/m*6.283;bord(i.x+Math.cos(a)*pr,i.z+Math.sin(a)*pr,.2,-a+Math.PI/2)}for(const b of i.ways){const l=Math.hypot(b[0]-i.x,b[1]-i.z),ux=(b[0]-i.x)/l,uz=(b[1]-i.z)/l;for(let d=pr+.2;d<l-1.3;d+=.6)for(const q of[-1,1])bord(i.x+ux*d-uz*q*1.66,i.z+uz*d+ux*q*1.66,.19,Math.atan2(uz,-ux))}if(W6&&!boss){const m=Math.round(i.r*6.283/1.74);for(let k=0;k<m;k++){const a=k/m*6.283,R=Math.min(i.r+.05,rim(i,a)-.28),x=i.x+Math.cos(a)*R,z=i.z+Math.sin(a)*R;if(i.ways.some(q=>Math.hypot(q[0]-x,q[1]-z)<3.5))continue;add(G,'muret',Mx(x,niv(i,x,z,.9)-.05,z,-a+Math.PI/2,1.03,1))}}}
    // lampadaires par paires à l'entrée des ponts
    if(!bon)for(const b of i.ways){const l=Math.hypot(b[0]-i.x,b[1]-i.z),ux=(b[0]-i.x)/l,uz=(b[1]-i.z)/l,sec=B.find(q=>q.bonus&&(q.a===i)&&Math.hypot(q.p[0]-b[0],q.p[1]-b[1])<3);const d=l-(boss?5.2:3.1);for(const q of[-1,1]){const x=i.x+ux*d-uz*q*2.75,z=i.z+uz*d+ux*q*2.75;if(obst.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.4))continue;if(sec){if(q>0){add(G,'panneau',Mx(x,sol(i,x,z)-.05,z,Math.atan2(-ux,-uz),1));obst.push({x,z,r:.25})}continue}add(G,'lamp',Mx(x,sol(i,x,z)-.06,z,0,1.02));obst.push({x,z,r:.32});ex.omb.push([x,z,1.1,i]);glow(S,V(x,sol(i,x,z)+3.05,z),'#ffb347',2.3)}}
    // porte monumentale devant le boss, arène ceinturée
    if(i.i===I.length-3){const b=B.find(q=>q.a===i&&q.b.k==='boss');if(b){const x=b.p[0]-b.ux*1.6,z=b.p[1]-b.uz*1.6,ry=Math.atan2(b.ux,b.uz);add(G,'arch',Mx(x,niv(i,x,z,1)-.25,z,ry,1.5));for(const q of[-1,1]){obst.push({x:x+b.uz*q*2.95,z:z-b.ux*q*2.95,r:.75});const X_=x+b.uz*q*4.6-b.ux*.6,Z_=z-b.ux*q*4.6-b.uz*.6;if(Math.hypot(X_-i.x,Z_-i.z)<i.r+.2){add(G,'hampe',Mx(X_,sol(i,X_,Z_)-.1,Z_,ry+(q>0?Math.PI:0),1));add(G,'drapeau|'+DRAP[w.id],Mx(X_,sol(i,X_,Z_)-.1,Z_,ry+(q>0?Math.PI:0),1));obst.push({x:X_,z:Z_,r:.25})}}}}
    if(boss){const R=i.r+.12,n=12,A_=[];for(let k=0;k<n;k++){const a=k/n*6.283+.26,x=i.x+Math.cos(a)*R,z=i.z+Math.sin(a)*R;A_.push(!i.ways.some(q=>Math.hypot(q[0]-x,q[1]-z)<4));if(!A_[k])continue;const y=niv(i,x,z,1.2);add(G,'fondation',Bx(x,y+.25,z,-a-Math.PI/2,3.1,1.6,2.5));add(G,'pillar_decorated',Mx(x,y+.2,z,-a-Math.PI/2,1.2))}
      const m=Math.round(R*6.283/1.78);for(let k=0;k<m;k++){const a=k/m*6.283,R2=Math.min(R,rim(i,a)-.28),x=i.x+Math.cos(a)*R2,z=i.z+Math.sin(a)*R2;if(i.ways.some(q=>Math.hypot(q[0]-x,q[1]-z)<3.4))continue;add(G,'muret',Mx(x,niv(i,x,z,.9)-.05,z,-a+Math.PI/2,1.03,1.15))}
      for(let k=0;k<n;k+=2){if(!A_[k])continue;const a=(k+.5)/n*6.283+.26,x=i.x+Math.cos(a)*(R-1.1),z=i.z+Math.sin(a)*(R-1.1);if(i.ways.some(q=>Math.hypot(q[0]-x,q[1]-z)<4))continue;add(G,'brasero',Mx(x,sol(i,x,z)-.04,z,0,1.15));ex.feux.push({x,y:sol(i,x,z)+1.32,z,s:1.1});ex.omb.push([x,z,1.4,i])}}
    // l'île secrète : un petit temple autour du coffre
    if(bon){const b=i.ways[0],t=Math.atan2(b[1]-i.z,b[0]-i.x);for(let k=0;k<7;k++){const a=t+Math.PI+(k-3)*.62,x=i.x+Math.cos(a)*7.2,z=i.z+Math.sin(a)*7.2;if(obst.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.5))continue;add(G,k%2?'columnT':'column',Mx(x,niv(i,x,z,.6)-.08,z,a,.85));obst.push({x,z,r:.55});ex.omb.push([x,z,1.7,i])}for(const q of[-1,1]){const x=i.x+Math.cos(t+q*.62)*6.6,z=i.z+Math.sin(t+q*.62)*6.6;add(G,'brasero',Mx(x,sol(i,x,z)-.04,z,0,1));ex.feux.push({x,y:sol(i,x,z)+1.15,z,s:.9});obst.push({x,z,r:.4})}}
    for(const q of i.bacs||[]){add(G,'jardiniere',Mx(q[0],sol(i,q[0],q[1]),q[1],0,1.05));ex.omb.push([q[0],q[1],3.1,i]);for(let j=0;j<7;j++){const a=j*.9;add(P,'pl7',M4(q[0]+Math.cos(a)*.85,sol(i,q[0],q[1])+.36,q[1]+Math.sin(a)*.85,r()*6,.42))}}
    for(const[n,c]of[['vine',D.vine],['icicles',D.icicles]])if(c)for(let k=0;k<c*(bon?.6:1)*(lo?.6:1);k++){const a=r()*6.283,R=rim(i,a)-.05;const x=i.x+Math.cos(a)*R,z=i.z+Math.sin(a)*R;if(i.ways.some(b=>Math.hypot(b[0]-x,b[1]-z)<5))continue;add(G,n==='vine'?'vine'+(k%2):n,M4(x,gy(i,x,z)-.62,z,Math.PI/2-a,lerp(.8,1.35,r())))}
    // rayons entre les arbres
    if(!boss)for(let k=0;k<X.beams;k++){const p=put(i,i.r*.25,i.r*.9,-.4);if(p)beam.push({x:p[0],y:gy(i,p[0],p[1])-.4,z:p[1],w:lerp(1.6,3.6,r()),h:lerp(13,19,r()),s:r()})}
    if(X.wings&&!boss)for(let k=0;k<(bon?5:4);k++){const p=put(i,3,i.r*.8,-.5)||[i.x,i.z];fly.push({x:p[0],y:gy(i,p[0],p[1])+1.1+r()*1.1,z:p[1],R:lerp(1.2,2.8,r()),s:lerp(.13,.2,r()),p:r(),v:lerp(.35,.7,r())*(r()<.5?-1:1),f:lerp(13,19,r()),c:X.wings[Math.floor(r()*X.wings.length)]})}
    // brume accrochée sous l'île et nuages alentour
    if(w.sea!=='lava'||1)for(let k=0;k<(lo?3:6);k++){const a=r()*6.283,R=i.r*lerp(.5,1.35,r());cloud.push({x:i.x+Math.cos(a)*R,y:i.y-i.r*lerp(.75,1.25,r()),z:i.z+Math.sin(a)*R,s:lerp(9,17,r()),r:r()*6,l:.55+.4*r(),a:.5})}}
  for(const i of I)for(let k=0;k<(lo?1:2);k++){const a=r()*6.283,R=lerp(48,120,r()),x=i.x+Math.cos(a)*R,z=i.z+Math.sin(a)*R;if(I.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+16))continue;cloud.push(...At.cumulus(x,i.y+lerp(-16,20,r()*r()),z,lerp(8,17,r()),r,lo?6:10))}
  for(const k of Object.keys(G)){const[n,c]=k.split('|'),t=c||(n.startsWith('vine')&&w.id==='w2'?'#4fb8a8':null);S.add(instances(n,G[k],{tint:t,shadow:!/vine|icicles|bordure|sillon|tapis/.test(n)}))}
  if(ex.omb.length)S.add(ombres(ex.omb));if(ex.feux.length){S.add(At.flammes(ex.feux,uTime,A.t['noise.jpg']));for(const f of ex.feux)glow(S,V(f.x,f.y+.35*f.s,f.z),'#ff8a30',3.1*f.s)}for(const e of ex.eaux)S.add(At.mare(e,w,uTime,A.t['noise.jpg'],A.t['lava.jpg']));for(const o of ex.lum)S.add(o);live.feux=ex.feux;
  for(const k in P){const[n,t]=k.split('|'),g=instances(n,P[k],{wind:1,tint:t,shadow:false});g.children.forEach(o=>{o.material.emissive.set(w.glowGrass||'#000');if(w.glowGrass){o.material.emissive.set('#fff');o.material.emissiveMap=o.material.map;o.material.emissiveIntensity=n==='pl7'?.55:.1}});S.add(g)}
  {const PG=[F.rock(3,{d:1}),F.rock(8,{sx:1.3,sy:.6,d:1}),F.rock(12,{sx:.85,sz:.85,d:1}),F.rock(17,{sx:1.1,sz:.8,d:1})];peb.forEach((L,k)=>L.length&&S.add(stones(PG[k],L,false)))}
  const dir=V(...w.sunDir).normalize(),nz=A.t['noise.jpg'];
  if(cloud.length){const c=At.puffs(cloud,w,A.t['puff.png'],uTime,{op:w.sea==='lava'?.55:.85,near:20});S.add(c);live.heavy=[c]}else live.heavy=[];
  if(beam.length){const q=At.beams(beam,dir,w.sun,uTime,nz,X.beam*1.5);S.add(q);live.heavy.push(q)}
  if(X.birds)for(let k=0;k<3;k++){const q=I[Math.floor(r()*I.length)],R=lerp(28,60,r()),p=r(),y=q.y+lerp(16,30,r()),v=lerp(.09,.15,r())*(r()<.5?-1:1),n=4+Math.floor(r()*4);for(let j=0;j<n;j++)fly.push({x:q.x,y:y+(j%2?.8:-.5)*j*.35,z:q.z,R:R+(j%2?1:-1)*Math.ceil(j/2)*1.8,s:1.1,p:p-Math.sign(v)*Math.ceil(j/2)*1.9/R/6.28,v,f:lerp(6,8,r()),c:w.id==='w4'?'#dfe8f4':'#5a5560'})}
  if(fly.length)S.add(At.wings(fly,uTime,{glow:X.glow||0}));
  const dr=(k,n,c,o)=>{const d=At.drift(Math.round(n*(lo?.5:1)),k,c,uTime,o);live.drift.push(d);S.add(d)};if(X.drift)dr(...X.drift);if(X.dust)dr('grain',X.dust[1],[X.dust[0],'#ffffff'],{size:.075,fall:.1,wind:.35,box:[26,9,26],add:1,op:.85,...(X.dust[2]||{})});
  const mt=At.mountains(w,seed,nz,lo);S.add(mt);live.mt=mt;
  if(X.gears)for(let k=0;k<9;k++){const q=I[Math.floor(r()*I.length)],a=r()*6.283,R=lerp(60,130,r()),g=new T.Mesh(gearGeo(lerp(5,13,r()),14+k%3*4,1.8,.3,.16),brass());g.position.set(q.x+Math.cos(a)*R,q.y+lerp(2,34,r()),q.z+Math.sin(a)*R);if(I.some(o=>Math.hypot(o.x-g.position.x,o.z-g.position.z)<o.r+18))continue;g.rotation.set(r()*.8-.4,r()*6.28,0);S.add(g);live.spin.push([g,(k%2?1:-1)*lerp(.12,.3,r())])}
  return live;
}
/* ---------- construction d'un monde ---------- */
export async function buildWorld(w,seed,P=async()=>{}){
  uSnow.value=w.ice?1:0;const S=new T.Group,r=rng(seed*977+13),I=[],B=[];const obst=[];
  let x=0,z=0,y=0,h=0;const turn=[0,.55,-.5,-.65,.6,.45,-.35,0];
  w.isl.forEach((d,k)=>{if(k){const p=I[k-1];h+=turn[k%8]*(seed%2?1:-1);const a=clamp(h,-1,1),L=p.r+d.r+9.5;x=p.x+Math.sin(a)*L;z=p.z-Math.cos(a)*L;y=p.y+(k===w.isl.length-1?2.5:(r()*3-.8))}I.push({...d,x,z,y,s:r()*50,k:d.k,ways:[],flat:d.k==='boss'||w.id==='w6',plaza:d.k==='boss'?9:4.6,i:k})});
  const mk=(a,b,extra={})=>{const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l;const p=[a.x+ux*(a.r-.6),a.z+uz*(a.r-.6)],q=[b.x-ux*(b.r-.6),b.z-uz*(b.r-.6)];a.ways.push([a.x+ux*(a.r+1),a.z+uz*(a.r+1)]);b.ways.push([b.x-ux*(b.r+1),b.z-uz*(b.r+1)]);const o={a,b,p,q,ux,uz,len:Math.hypot(q[0]-p[0],q[1]-p[1]),open:false,w:1.9,...extra};B.push(o);return o};
  for(let k=1;k<I.length;k++)mk(I[k-1],I[k]);
  { // île secrète
    const p=I[2],n=I[3],q=I[1];let best=null;for(let t=0;t<40;t++){const a=t/40*6.283,X=p.x+Math.cos(a)*(p.r+20),Z=p.z+Math.sin(a)*(p.r+20);let m=99;for(const o of I)if(o!==p)m=Math.min(m,Math.hypot(o.x-X,o.z-Z)-o.r);if(!best||m>best.m)best={m,X,Z}}
    const b={k:'bonus',r:9,x:best.X,z:best.Z,y:p.y+1.5,s:9,ways:[],plaza:3,i:I.length};I.push(b);mk(p,b,{bonus:true});
  }
  plan(w,I,rng(seed*611+3),distSeg);for(const i of I){const F=[];for(const L of i.lieux)F.push({x:L.x,z:L.z,r:L.ray-.2,h:bump({...i,flats:null},L.x,L.z)});i.flats=F;i.sols=[];for(const L of i.lieux){const e=/etang|bassin|cercle|ruine|statue/.test(L.k)?.95:.6;i.trails.push([L.x+L.fx*L.ray*e,L.z+L.fz*L.ray*e,.72]);if(/camp|forge|marche|atelier|bucheron|maison|fouilles|mine|puits|moulin/.test(L.k))i.sols.push([L.x+L.fx*.6,L.z+L.fz*.6,L.ray*.95,.47])}}
  const[gm,cm]=await Promise.all([groundMat(w),cliffMat(w)]);if(w.sea==='lava')await tex('lava.jpg');
  await P(.4);const inner=(i,min,max)=>{for(let t=0;t<60;t++){const a=r()*6.283,R=lerp(min,max,Math.sqrt(r())),X=i.x+Math.cos(a)*R,Z=i.z+Math.sin(a)*R;if(pathAt(i,X,Z)>.02)continue;if(i.ways.some(b=>Math.hypot(b[0]-X,b[1]-Z)<4.5))continue;if(obst.some(o=>Math.hypot(o.x-X,o.z-Z)<o.r+1.4))continue;return[X,Z]}return null};
  const trees={},rocks={},mush=[],breaks=[];const bl=[];const LG={},LP={},ex={feux:[],omb:[],eaux:[],lum:[]};let ici=null;
  const bnu=(i,x,z)=>i.nus&&i.nus.some(n=>Math.hypot(n[0]-x,n[1]-z)<n[2]);
  lieux(w,S,I,obst,breaks,trees,rocks,LG,LP,ex,rng(seed*97+41));
  for(const i of I){
    const[t,c]=islandGeo(i,w);const a=new T.Mesh(t,gm),b=new T.Mesh(c,cm);a.receiveShadow=true;b.receiveShadow=true;S.add(a,b);i.mesh=a;
    const boss=i.k==='boss',edge=i.r-1.2;
    const LX=i.lieux,loin=(x,z,m)=>!i.ways.some(b=>distSeg(x,z,[i.x,i.z],b)<m+1.9)&&!(i.garde||[]).some(g=>distSeg(x,z,...g)<m+1.3)&&!LX.some(L=>Math.hypot(L.x-x,L.z-z)<L.ray+m)&&!obst.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+m);
    if(!boss){ // bosquets : arbres serrés, rochers au pied, sous-bois
      i.bois=[];{const v=i.ways[i.i?1:0]||i.ways[0],l=Math.hypot(v[0]-i.x,v[1]-i.z),ux=(v[0]-i.x)/l,uz=(v[1]-i.z)/l;i.cam=[[i.x-ux*8,i.z-uz*8],[i.x-ux*24+uz*14,i.z-uz*24-ux*14]]}const nb=i.k==='bonus'?2:i.r>15?4:3,tour=w.id==='w6';for(let k=0;k<nb;k++){let best=null;for(let t=0;t<60;t++){const a=r()*6.283,R=i.r-lerp(1.3,2.3,r()),x=i.x+Math.cos(a)*R,z=i.z+Math.sin(a)*R;let m=9;for(const b of i.ways)m=Math.min(m,distSeg(x,z,[i.x,i.z],b)-3.4);for(const L of LX)m=Math.min(m,Math.hypot(L.x-x,L.z-z)-L.ray-1.3);for(const o of i.bois)m=Math.min(m,Math.hypot(o.x-x,o.z-z)-4.2);m=Math.min(m,distSeg(x,z,...i.cam)-4.2);if(m>0&&(!best||m>best.m))best={m,x,z,a}}if(!best)break;const q=Math.min(2.9,1.5+best.m);i.bois.push({x:best.x,z:best.z,q});
        const nt=tour?1:w.id==='w3'?2+Math.floor(r()*2):3+Math.floor(r()*3);let mis=0;for(let t=0;t<40&&mis<nt;t++){const a=r()*6.283,d=mis?Math.sqrt(r())*q:0,x=best.x+Math.cos(a)*d,z=best.z+Math.sin(a)*d;if(Math.hypot(x-i.x,z-i.z)>i.r-.15||distSeg(x,z,...i.cam)<3.6||!loin(x,z,.75))continue;const n=w.trees[Math.floor(r()*w.trees.length)],s=lerp(.72,1.2,r())*(w.treeK||1)*(mis?1:1.12);
          if(tour&&!/gear/.test(n)){(i.bacs=i.bacs||[]).push([x,z]);(trees[n]=trees[n]||[]).push(M4(x,sol(i,x,z)+.36,z,r()*6.28,s));obst.push({x,z,r:1.3})}else{(trees[n]=trees[n]||[]).push(M4(x,niv(i,x,z,.35)-.14,z,r()*6.28,s));obst.push({x,z,r:/giant/.test(n)?.75:.55})}mis++}
        if(!tour){const nr=1+Math.floor(r()*2.4*Math.min(1.4,w.rocks));for(let t=0;t<nr;t++){const a=r()*6.283,x=best.x+Math.cos(a)*q*.8,z=best.z+Math.sin(a)*q*.8;if(Math.hypot(x-i.x,z-i.z)>rim(i,Math.atan2(z-i.z,x-i.x))-.5||!loin(x,z,.5))continue;const s=lerp(.7,1.35,r()),n=Math.floor(r()*4);(rocks[n]=rocks[n]||[]).push(M4(x,niv(i,x,z,s*.6)+s*.08,z,r()*6.28,s));obst.push({x,z,r:s*.82});for(let j=0;j<3;j++){const b=r()*6.283,e=s*lerp(.95,1.35,r()),X=x+Math.cos(b)*e,Z=z+Math.sin(b)*e,k2=lerp(.16,.36,r());if(Math.hypot(X-i.x,Z-i.z)>rim(i,Math.atan2(Z-i.z,X-i.x))-.3)continue;(rocks[(n+j)%4]=rocks[(n+j)%4]||[]).push(M4(X,sol(i,X,Z)+k2*.12,Z,r()*6.28,k2))}}
          if(w.bush)for(let t=0;t<5;t++){const a=r()*6.283,d=q*lerp(.5,1.15,r()),x=best.x+Math.cos(a)*d,z=best.z+Math.sin(a)*d;if(Math.hypot(x-i.x,z-i.z)>i.r+.2||pathAt(i,x,z)>.1||LX.some(L=>Math.hypot(L.x-x,L.z-z)<L.ray))continue;const n=w.bush[t%w.bush.length];(trees[n]=trees[n]||[]).push(M4(x,sol(i,x,z)-.1,z,r()*6.28,lerp(.6,1.1,r())))}
          if(w.mush)for(let t=0;t<4;t++){const a=r()*6.283,d=q*lerp(.4,1.2,r()),x=best.x+Math.cos(a)*d,z=best.z+Math.sin(a)*d;if(Math.hypot(x-i.x,z-i.z)<i.r+.3&&loin(x,z,.1))mush.push(M4(x,sol(i,x,z)-.05,z,r()*6.28,lerp(.5,1.5,r())))}}}
      // les caisses d'une île sans lieu restent groupées près du chemin
      if(i.k==='bonus')for(const a of[.7,1,2.4,2.7]){const b=i.ways[0],t=Math.atan2(b[1]-i.z,b[0]-i.x)+a,x=i.x+Math.cos(t)*5.6,z=i.z+Math.sin(t)*5.6;if(!loin(x,z,.5))continue;const o={x,z,r:.6,brk:1};obst.push(o);breaks.push({p:[x,z],i,o,n:w.breaks[Math.floor(r()*w.breaks.length)]})}
    }
    if(w.fall&&i.k!=='bonus')for(let k=0,c=0;k<14&&c<2;k++){const a=r()*6.283,X=i.x+Math.cos(a)*rim(i,a),Z=i.z+Math.sin(a)*rim(i,a);if(B.some(b=>[b.p,b.q].some(q=>Math.hypot(q[0]-X,q[1]-Z)<7)))continue;c++;const o=F.fall(lerp(2.2,4.2,r()),24,A.t['noise.jpg'],uTime,...w.fall);o.position.set(X,gy(i,X,Z)-.35,Z);o.rotation.y=Math.PI/2-a;o.frustumCulled=false;S.add(o)}
  const den=(w.bladeN===undefined?1:w.bladeN)*(boss?.5:1)*A.low;const nG=Math.round(i.r*i.r*(w.id==='w1'||w.id==='w2'?15:8)*den);const L=[];for(let k=0;k<nG;k++){const a=r()*6.283,R=Math.sqrt(r())*(i.r+.5),X=i.x+Math.cos(a)*R,Z=i.z+Math.sin(a)*R;if(pathAt(i,X,Z)>.3||bnu(i,X,Z)||obst.some(o=>!o.brk&&Math.hypot(o.x-X,o.z-Z)<o.r*.95))continue;{const q=lerp(.5,.95,r())*(.72+.5*smooth(-.5,.7,N2(X*1.7,Z*1.7)));L.push(M4(X,sol(i,X,Z)-.04,Z,r()*6.28,q*1.05,q*(w.id==='w1'?.95:1.1)))}}bl.push([i,L]);
  }
  await P(.55);for(const n in trees)S.add(instances(n,trees[n],{wind:!/gearpost|cactus|giant/.test(n),tint:(w.tints||{})[n]}));
  const rm=patch(new T.MeshStandardMaterial({map:cm.map,normalMap:cm.normalMap,roughness:.93,vertexColors:true,...(w.sea==='lava'?{emissive:'#ff7a30',emissiveMap:cm.map,emissiveIntensity:.5}:{})}));const RG=[F.rock(3),F.rock(8,{sx:1.3,sy:.6}),F.rock(12,{sy:1.25,sx:.8,sz:.85}),F.rock(17,{sx:1.1,sz:.8})];const stones=(g,L,sh=true)=>{const o=new T.InstancedMesh(g,rm,L.length);L.forEach((m,k)=>o.setMatrixAt(k,m));o.castShadow=sh;o.receiveShadow=true;o.computeBoundingSphere();return o};for(const n in rocks)S.add(stones(RG[n],rocks[n]));
  const bm=sway(new T.MeshStandardMaterial({map:A.t['herbe.png'],alphaTest:.36,alphaToCoverage:true,roughness:.85,side:T.DoubleSide,color:new T.Color(2.3,2.3,2.3)}),'.22',1),bg=bladeGeo(),ca=new T.Color(w.blade[0]),cb=new T.Color(w.blade[1]);
  const grass=[];for(const[i,L]of bl){if(!L.length)continue;const o=new T.InstancedMesh(bg,bm,L.length);const col=new T.Color;bm.emissive.set(w.glowGrass||'#000');L.forEach((m,k)=>{o.setMatrixAt(k,m);const e=m.elements,q=clamp(.5+.45*N2(e[12]*2,e[14]*2)+(r()-.5)*.35,0,1);o.setColorAt(k,col.copy(ca).lerp(cb,q))});o.receiveShadow=true;o.computeBoundingSphere();o.userData.i=i;S.add(o);grass.push(o)}
  if(mush.length){const cap=new T.SphereGeometry(.6,18,10,0,6.283,0,1.6).scale(1,.75,1).translate(0,.7,0),stem=new T.CylinderGeometry(.16,.24,.8,10).translate(0,.4,0);const dots=mergeGeometries([[0,1.13,0],[.33,.98,.1],[-.25,1,.24],[.05,.95,-.4],[-.4,.86,-.15]].map(p=>new T.SphereGeometry(.09,7,5).translate(...p)));for(const[g,m]of[[cap,new T.MeshStandardMaterial({color:'#6a5cff',emissive:'#4a3cff',emissiveIntensity:.55,roughness:.5})],[stem,new T.MeshStandardMaterial({color:'#e8e0d0'})],[dots,new T.MeshStandardMaterial({color:'#d8fbff',emissive:'#9ff',emissiveIntensity:1})]]){const o=new T.InstancedMesh(g,m,mush.length);mush.forEach((q,j)=>o.setMatrixAt(j,q));o.castShadow=true;o.computeBoundingSphere();S.add(o)}}
  await P(.7);// îlots lointains

  const SPIRE=F.rock(5,{sy:1.5,spire:1,tile:.8});const far=[];const lo=I[I.length-2];for(let k=0;k<16;k++){const a=k/16*6.283+r()*.3,R=lerp(75,170,r());const cxz=I[Math.floor(r()*I.length)];const X=cxz.x+Math.cos(a)*R,Z=cxz.z+Math.sin(a)*R;if(I.some(i=>Math.hypot(i.x-X,i.z-Z)<i.r+26))continue;const g=new T.Group;{const L=[];for(let j=0;j<4;j++){const a=j*1.7+r(),q=j?5.5:0;L.push(M4(Math.cos(a)*q,j?2.4:5,Math.sin(a)*q,r()*6,j?lerp(2.4,4.4,r()):lerp(5,8,r())))}g.add(stones(SPIRE,L,false));const t=[];for(let j=0;j<7;j++){const a=j*.9+r()*.4,q=7.5+r()*2;t.push(M4(Math.cos(a)*q,.2,Math.sin(a)*q,r()*6,lerp(.7,1.15,r())))}const tn=w.trees[k%w.trees.length];g.add(instances(tn,t,{tint:(w.tints||{})[tn],shadow:false}))}const q={x:0,z:0,y:0,r:11,s:r()*50,ways:[],flat:true};if(k%3===0){const n={w1:['building_windmill_blue','building_home_B_red'],w2:['building_home_B_green','building_tower_B_blue'],w3:['building_market_green','building_tower_A_red'],w4:['building_tower_B_blue','building_church_yellow'],w5:['building_tower_A_red','building_castle_red'],w6:['building_castle_blue','building_tower_B_blue']}[w.id][k%2],o=instances(n,[M4(3.6,.2,4.6,Math.atan2(cxz.x-X,cxz.z-Z),/castle/.test(n)?3:3.6)],{shadow:false});g.add(o)}const c=new T.Mesh(islandGeo(q,w)[1],cm);c.position.y=.3;g.add(c);g.position.set(X,lerp(-10,22,r()),Z);S.add(g);far.push({g,y:g.position.y,s:r()*9})}
  const towers=makeTower();const last=I[w.isl.length-1],pr=I[w.isl.length-2];const dl=Math.hypot(last.x-pr.x,last.z-pr.z);towers.position.set(last.x+(last.x-pr.x)/dl*95,-6,last.z+(last.z-pr.z)/dl*95);if(w.id==='w6')towers.position.set(last.x+(last.x-pr.x)/dl*62,-14,last.z+(last.z-pr.z)/dl*62);towers.lookAt(last.x,-14*(w.id==='w6')-6*(w.id!=='w6'),last.z);S.add(towers);
  // planches des ponts
  const pg=new T.BoxGeometry(3.9,.22,.82),pm=new T.MeshStandardMaterial({map:A.t['wood.jpg'],normalMap:A.t['wood_n.jpg'],roughness:.8});const cm2=new T.MeshStandardMaterial({color:'#ffe9a0',emissive:'#ffb020',emissiveIntensity:.9});
  for(const b of B){b.n=Math.floor(b.len/.95);b.mesh=new T.InstancedMesh(pg,b.bonus?new T.MeshStandardMaterial({color:'#bfa8ff',emissive:'#7a4cff',emissiveIntensity:.7,transparent:true,opacity:.85}):pm,b.n);b.mesh.castShadow=b.mesh.receiveShadow=true;b.mesh.frustumCulled=false;b.mesh.visible=false;S.add(b.mesh);
    b.ya=gy(b.a,...b.p);b.yb=gy(b.b,...b.q);b.yaw=Math.atan2(b.ux,b.uz);b.posts=new T.Group;for(const[e,yy]of[[b.p,b.ya],[b.q,b.yb]])for(const s of[-1,1]){const px=e[0]+b.uz*s*2.3,pz=e[1]-b.ux*s*2.3;const m=new T.Mesh(new T.CylinderGeometry(.18,.24,2,8),pm);m.position.set(px,yy+.8,pz);m.castShadow=true;const l=new T.Mesh(new T.SphereGeometry(.24,12,10),cm2);l.position.set(px,yy+1.95,pz);b.posts.add(m,l)}S.add(b.posts);}
  await P(.82);const live=decor(w,S,I,B,obst,seed,stones,RG,far,LG,LP,ex);
  return{live,S,I,B,obst,breaks,grass,far,tower:towers,w,N:w.isl.length};
}
export function setBridge(b,k){ // k 0..1 : les planches arrivent en volant
  b.mesh.visible=k>0;const m=new T.Matrix4,e=new T.Euler,q=new T.Quaternion;
  for(let i=0;i<b.n;i++){const t=(i+.5)/b.n,u=clamp(k*1.9-t*.9,0,1),o=1-Math.pow(1-u,3),x=lerp(b.p[0],b.q[0],t),z=lerp(b.p[1],b.q[1],t),y=bridgeY(b,t)-.085;const f=(1-o);e.set(f*7*(i%2?1:-1),b.yaw+f*4,f*5);m.compose(V(x+Math.sin(i*2.4)*f*9,y-f*16,z+Math.cos(i*1.7)*f*9),q.setFromEuler(e),V(1,1,1).multiplyScalar(o||.0001));b.mesh.setMatrixAt(i,m)}
  b.mesh.instanceMatrix.needsUpdate=true;
}
export const bridgeY=(b,t)=>lerp(b.ya,b.yb,t)+Math.sin(t*Math.PI)*.5;
/* ---------- la Grande Horloge ---------- */
export function dialTex(size=512,simple){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d'),R=size/2;g.translate(R,R);const gr=g.createRadialGradient(0,0,10,0,0,R);gr.addColorStop(0,'#fffdf2');gr.addColorStop(.8,'#ffeec2');gr.addColorStop(1,'#e8bf6a');g.fillStyle=gr;g.beginPath();g.arc(0,0,R,0,7);g.fill();
  for(let i=0;i<60;i++){g.save();g.rotate(i*Math.PI/30);g.fillStyle=i%5?'#7a5a28':'#3a2008';g.fillRect(-(i%5?R*.006:R*.014),-R*.93,i%5?R*.012:R*.028,i%5?R*.05:R*.1);g.restore()}
  g.fillStyle='#2c1604';g.textAlign='center';g.textBaseline='middle';g.font=`700 ${R*.2}px "Baloo 2",sans-serif`;for(let i=1;i<=12;i++){const a=i*Math.PI/6;g.fillText(i,Math.sin(a)*R*.7,-Math.cos(a)*R*.7)}
  if(!simple){g.fillStyle='#0a3fa8';g.font=`800 ${R*.115}px "Baloo 2",sans-serif`;for(let i=0;i<12;i++){const a=i*Math.PI/6;g.fillText(i*5,Math.sin(a)*R*.5,-Math.cos(a)*R*.5)}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function makeClock(R,simple){
  const G=new T.Group;const face=new T.Mesh(new T.CircleGeometry(R,64),new T.MeshStandardMaterial({map:dialTex(1024,simple),roughness:.6}));face.material=new T.MeshBasicMaterial({map:face.material.map,color:'#c4bba8',fog:false});
  const ring=new T.Mesh(new T.TorusGeometry(R*1.05,R*.09,16,64),brass());const back=new T.Mesh(gearGeo(R*1.22,18,R*.12,.2,.1),brass());back.position.z=-R*.1;
  const hand=(l,w,c)=>{const s=new T.Shape();s.moveTo(-w,-l*.18);s.lineTo(w,-l*.18);s.lineTo(w*1.5,l*.55);s.lineTo(0,l);s.lineTo(-w*1.5,l*.55);const g=new T.ExtrudeGeometry(s,{depth:R*.03,bevelEnabled:true,bevelSize:R*.01,bevelThickness:R*.01,bevelSegments:1});const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.4,metalness:.1,emissive:c,emissiveIntensity:.35}));return m};
  const hh=hand(R*.48,R*.05,'#d9480f'),mh=hand(R*.82,R*.035,'#1f5fc4');hh.position.z=R*.04;mh.position.z=R*.09;const cap=new T.Mesh(new T.SphereGeometry(R*.07,16,12),brass());cap.position.z=R*.12;
  G.add(back,face,ring,hh,mh,cap);G.traverse(o=>{if(o.isMesh)o.castShadow=true});hh.castShadow=mh.castShadow=cap.castShadow=false;G.set=m=>{mh.rotation.z=-(m%60)/60*Math.PI*2;hh.rotation.z=-((m/60)%12)/12*Math.PI*2};G.back=back;G.hh=hh;G.mh=mh;G.set(0);return G;
}
function makeTower(){const G=new T.Group;const c=instances('building_castle_blue',[M4(0,0,0,0,17)],{shadow:false});G.add(c);const k=makeClock(9,true);k.position.set(0,43,19.1);G.add(k);G.clock=k;{const tx=(n,a,b)=>{const q=[n+'.jpg',n+'_n.jpg'].map(k=>{const t=A.t[k].clone();t.repeat.set(a,b);t.needsUpdate=true;return t});return{map:q[0],normalMap:q[1]}};const stone=(a,b,c='#b4b8cc')=>new T.MeshStandardMaterial({...tx('mur',a,b),color:c,roughness:.92}),box=(m,x,y,z,px,py,pz)=>{const o=new T.Mesh(new T.BoxGeometry(x,y,z),m);o.position.set(px,py,pz);G.add(o);return o};
    const sa=stone(3,8),sb=stone(1,8,'#d2d0d8'),sc=stone(5,.6,'#dad6dc'),wi=new T.MeshStandardMaterial({color:'#ffdc90',emissive:'#ffb648',emissiveIntensity:1.5}),dk=new T.MeshStandardMaterial({color:'#2a2c40',roughness:.9});
    box(sa,21,60,15,0,30,8);for(const x of[-10.2,10.2])for(const z of[.8,15.2])box(sb,2.4,61,2.4,x,30.5,z);for(const y of[4,29.2,57.4])box(sc,23.4,1.3,17.6,0,y,8);box(sc,25,1.1,19.4,0,59.4,8);{const m=new T.Mesh(new T.CylinderGeometry(11.4,11.9,2.8,40),stone(9,.7,'#c9c6d2'));m.rotation.x=Math.PI/2;m.position.set(0,43,16.5);G.add(m)}
    for(let k=0;k<11;k++)for(const z of[-.9,16.9])box(sb,1.3,1.7,.9,-11.7+k*2.34,60.7,z);
    const ws=new T.Shape();ws.moveTo(-.8,-1.7);ws.lineTo(.8,-1.7);ws.lineTo(.8,.6);ws.absarc(0,.6,.8,0,Math.PI,false);ws.lineTo(-.8,-1.7);const wg=new T.ShapeGeometry(ws,10);for(const[x,y]of[[-4.6,9],[0,9],[4.6,9],[-4.6,16],[0,16],[4.6,16],[-4.6,23],[0,23],[4.6,23]]){const f=new T.Mesh(wg,dk);f.scale.setScalar(1.35);f.position.set(x,y,15.62);G.add(f);const o=new T.Mesh(wg,wi);o.position.set(x,y,15.68);G.add(o)}
    const rm=c=>new T.MeshStandardMaterial({...tx('toit',5,4),color:c,roughness:.6,side:T.DoubleSide}),rf=new T.Mesh(new T.ConeGeometry(16.6,21,4,6),rm('#4f7ff0'));rf.rotation.y=Math.PI/4;rf.position.set(0,70.4,8);G.add(rf);
    for(const x of[-11.6,11.6])for(const z of[-.6,16.6]){const c=new T.Mesh(new T.CylinderGeometry(1.7,1.5,9,12),stone(2,2,'#d2d0d8'));c.position.set(x,61.5,z);const k=new T.Mesh(new T.ConeGeometry(2.4,6,12),rm('#4f7ff0'));k.position.set(x,68.9,z);const b=new T.Mesh(new T.SphereGeometry(.45,10,8),brass());b.position.set(x,72.1,z);G.add(c,k,b)}
    const fl=new T.Mesh(new T.SphereGeometry(1.1,14,10),brass());fl.position.set(0,81,8);G.add(fl);const sp=new T.Mesh(new T.ConeGeometry(.35,6,8),brass());sp.position.set(0,84,8);G.add(sp)}for(let i=0;i<4;i++){const g=new T.Mesh(gearGeo(4+i%2*2,14,1),brass());g.position.set((i<2?-1:1)*(15.6+i%2*2),[24,41,27,46][i],13);G.add(g);(G.gears=G.gears||[]).push(g)}
  const q={x:0,z:0,y:0,r:34,s:3,ways:[],flat:true};const w={lip:'#8d93b8'};const cc=new T.Mesh(islandGeo(q,w)[1],new T.MeshStandardMaterial({color:'#8d87a8',vertexColors:true,roughness:1,side:T.DoubleSide}));cc.position.y=.5;G.add(cc);return G}
const gt=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return t=new T.CanvasTexture(c)}})();
export const glowTex=gt;
export function glow(S,p,c,s){const o=new T.Sprite(new T.SpriteMaterial({map:gt(),color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.75}));o.position.copy(p);o.scale.setScalar(s);S.add(o);return o}
/* étiquette lisible en 3D */
export function label(txt,{col='#2a2116',bg='#fff8e4',bd='#e0a030',s=1}={}){
  const c=document.createElement('canvas'),g=c.getContext('2d');const f='800 92px "Baloo 2",system-ui,sans-serif';g.font=f;const lines=txt.length>13&&txt.includes(' ')?(()=>{const w=txt.split(' ');let B=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(a.length,b.length);if(!B||m<B[2])B=[a,b,m]}return B.slice(0,2)})():[txt];
  const W=Math.max(...lines.map(l=>g.measureText(l).width))+86,Hh=lines.length*96+44;c.width=W;c.height=Hh;g.font=f;g.beginPath();g.roundRect(8,8,W-16,Hh-16,44);g.fillStyle=bg;g.fill();g.lineWidth=12;g.strokeStyle=bd;g.stroke();g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';lines.forEach((l,i)=>g.fillText(l,W/2,Hh/2+(i-(lines.length-1)/2)*92+6));
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const o=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:true,transparent:true,fog:false,toneMapped:false}));o.scale.set(W/Hh*.0092*Hh*s,.0092*Hh*s,1);o.renderOrder=30;o.material.depthTest=false;o.layers.set(1);o.s0=o.scale.clone();LBS.push(o);return o;
}
export const LBS=[];
