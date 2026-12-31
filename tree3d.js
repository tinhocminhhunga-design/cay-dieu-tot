// Dựng cây 3D: cành mọc theo thuật toán "space colonization", có vỏ, lá, cỏ, nắng và bóng đổ.
import * as T from './three.module.min.js';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

export function makeTree(canvas,{phone,feelColors}){
 let sd=4242;const R=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+(b-a)*sd/2147483647};
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 let pr=Math.min(devicePixelRatio||1,phone?1.75:2);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,40),U={uG:{value:0},uT:{value:0}};
 scene.add(new T.HemisphereLight('#dcebff','#4a5a26',1.25));
 const sun=new T.DirectionalLight('#ffe0a6',3.6);sun.position.set(-2.6,4.6,3);sun.target.position.set(0,.8,0);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.5,far:11});sun.shadow.mapSize.setScalar(phone?1024:2048);sun.shadow.bias=-.0015;sun.shadow.normalBias=.012;scene.add(sun,sun.target);
 const rim=new T.DirectionalLight('#ffd08a',1.5);rim.position.set(3,2.4,-4);scene.add(rim);

 /* ----- nhiễu cho vân vỏ cây và đất ----- */
 const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
 const noise=(x,y,px,py)=>{const w=(a,p)=>((a%p)+p)%p,i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(p,q)=>hash(w(p,px),w(q,py));
  return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b};
 const tex=(n,fn,srgb)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const p=fn(i/n,j/n),k=(j*n+i)*4;d.data[k]=p[0];d.data[k+1]=p[1];d.data[k+2]=p[2];d.data[k+3]=255}
  x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
 const bark=(u,v)=>{const w=noise(u*6,v*5,6,5)*.9,a=Math.abs(noise(u*11+w,v*3+w*.5,11,3)*2-1),b=Math.abs(noise(u*23+w,v*7,23,7)*2-1),f=noise(u*64,v*40,64,40);return clamp(Math.pow(a,.55)*.62+b*.28+f*.16)};
 const N=phone?256:512,mapB=tex(N,(u,v)=>{const h=bark(u,v),g=.35+h*.85;return[118*g,94*g,70*g]},1),bmpB=tex(N,(u,v)=>{const h=bark(u,v)*255;return[h,h,h]});

 /* ----- khung cành ----- */
 const D=.042,lobes=phone?[[-.4,1.3,0,.43,.52,.46],[.4,1.34,0,.43,.54,.46],[0,1.72,0,.42,.38,.42]]:[[-.56,1.1,0,.6,.44,.56],[.56,1.14,0,.6,.46,.56],[0,1.36,0,.54,.38,.52]];
 const pts=[];while(pts.length<1250){const l=lobes[Math.floor(R(0,3))],a=R(0,6.283),z=R(-1,1),r=Math.pow(R(),.42),q=Math.sqrt(1-z*z);const p=V(l[0]+Math.cos(a)*q*r*l[3],l[1]+z*r*l[4],l[2]+Math.sin(a)*q*r*l[5]);if(p.y>.68)pts.push({p,n:0,d:9})}
 const nd=[];const add=(p,par)=>{nd.push({p,par,ch:[]});if(par>=0)nd[par].ch.push(nd.length-1);return nd.length-1};
 let i0=add(V(0,-.06,0),-1);for(let i=1;i<14;i++)i0=add(V(Math.sin(i*.42)*.012,-.06+i*D,Math.cos(i*.3)*.01),i0);
 for(const s of[-1,1]){let k=i0;for(let i=1;i<9;i++){const b=nd[k].p;k=add(V(b.x+s*D*(.55+i*.03),b.y+D*(.86-i*.03),b.z+s*D*.12+R(-.006,.006)),k)}}
 let from=0;for(let it=0;it<140;it++){const to=nd.length;
  for(const q of pts)for(let i=from;i<to;i++){const d=q.p.distanceTo(nd[i].p);if(d<q.d){q.d=d;q.n=i}}
  from=to;const pull=new Map();for(let i=pts.length-1;i>=0;i--){const q=pts[i];if(q.d<.075){pts.splice(i,1);continue}if(q.d>.62)continue;const v=pull.get(q.n)||V(0,0,0);v.add(q.p.clone().sub(nd[q.n].p).normalize());pull.set(q.n,v)}
  if(!pull.size)break;let any=0;
  for(const[i,v]of pull){v.normalize().add(V(R(-.28,.28),R(-.12,.3),R(-.28,.28))).normalize().multiplyScalar(D);const p=nd[i].p.clone().add(v);if(nd[i].ch.some(c=>nd[c].p.distanceTo(p)<D*.45)||nd[i].ch.length>3)continue;add(p,i);any++}
  if(!any)break}
 for(const n of nd)n.r=0;for(let i=nd.length-1;i>=0;i--){const n=nd[i];n.q=n.ch.length?n.ch.reduce((a,c)=>a+nd[c].q,0):1;n.tip=n.ch.length?Math.max(...n.ch.map(c=>nd[c].tip))+1:0}
 const q0=nd[0].q;for(const n of nd)n.r=.0032+.078*Math.pow((n.q-.6)/q0,.52)+Math.min(n.tip,6)*.0003;
 let far=0;for(const n of nd){n.len=n.par<0?0:nd[n.par].len+n.p.distanceTo(nd[n.par].p);far=Math.max(far,n.len)}
 for(const n of nd){n.g=.02+.72*n.len/far;n.main=n.ch.length?n.ch.reduce((a,c)=>nd[c].q>nd[a].q?c:a):-1}
 for(let k=0;k<3;k++){const c=nd.map((n,i)=>n.par<0||n.main<0?n.p:n.p.clone().multiplyScalar(.5).addScaledVector(nd[n.par].p,.25).addScaledVector(nd[n.main].p,.25));nd.forEach((n,i)=>n.p=c[i])}

 /* ----- da cành: ống thuôn dần, gốc xoè rễ ----- */
 const A={p:[],n:[],u:[],c:[],g:[],k:[],i:[]};
 const tube=chain=>{const r0=chain[1].r,S=r0>.03?18:r0>.012?9:5,rep=Math.max(1,Math.round(r0/.03));let nx=V(1,0,0),v=R();
  chain.forEach((n,i)=>{const a=chain[Math.max(0,i-1)].p,b=chain[Math.min(chain.length-1,i+1)].p,t=b.clone().sub(a).normalize();nx.addScaledVector(t,-nx.dot(t)).normalize();const by=t.clone().cross(nx);
   const r=i?n.r:Math.min(n.r,chain[1].r*1.1);if(i)v+=n.p.distanceTo(chain[i-1].p)*1.7;const base=A.p.length/3,y=n.p.y+.06,fl=Math.exp(-y/.085);
   for(let j=0;j<=S;j++){const th=j/S*6.28318,d=nx.clone().multiplyScalar(Math.cos(th)).addScaledVector(by,Math.sin(th));
    let q=r;if(r0>.03)q*=1+.07*Math.sin(th*3+n.p.y*7)+.045*Math.sin(th*7-n.p.y*13)+fl*(1.05+.6*Math.cos(th*5+.7));
    A.p.push(n.p.x+d.x*q,n.p.y+d.y*q,n.p.z+d.z*q);A.n.push(d.x,d.y,d.z);A.u.push(j/S*rep,v);A.c.push(n.p.x,n.p.y,n.p.z);A.g.push(n.g);
    const m=clamp((.42-n.p.y)*1.5)*clamp(.35+.65*Math.sin(th*2+1.2))*.6,ao=.62+.38*clamp(1.25-n.p.y*.42);A.k.push(ao*(1-m*.45),ao*(1+m*.18),ao*(1-m*.62));
    if(i&&j<S){const p=base-(S+1)+j,q2=base+j;A.i.push(p,p+1,q2,q2,p+1,q2+1)}}})};
 const start=[[-1,0]];while(start.length){const[pa,s]=start.pop(),ch=pa<0?[]:[{...nd[pa],p:nd[pa].p}];for(let k=s;k>=0;k=nd[k].main){ch.push(nd[k]);for(const c of nd[k].ch)if(c!==nd[k].main)start.push([k,c])}if(ch.length>1)tube(ch)}
 const geo=new T.BufferGeometry();for(const[n,a,s]of[['position',A.p,3],['normal',A.n,3],['uv',A.u,2],['aC',A.c,3],['aG',A.g,1],['color',A.k,3]])geo.setAttribute(n,new T.Float32BufferAttribute(a,s));geo.setIndex(A.i);

 const WIND='sin(uT*1.1+O.y*2.+O.x)*.009*O.y*O.y';
 const patch=(m,kind)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);const inst=kind!=='bark';
   s.vertexShader='uniform float uG,uT;attribute float aG;'+(inst?'':'attribute vec3 aC;')+'\n'+s.vertexShader.replace('#include <begin_vertex>',inst?
    `vec3 transformed=position*smoothstep(aG,aG+.1,uG);${kind==='grass'?'transformed.x+=sin(uT*1.4+instanceMatrix[3].x*3.+instanceMatrix[3].z*2.)*position.y*position.y*.16;':'transformed.z+=sin(uT*2.1+instanceMatrix[3].x*17.+instanceMatrix[3].y*11.)*position.x*.1;'}`
    :`vec3 O=aC;vec3 transformed=aC+(position-aC)*smoothstep(aG,aG+.1,uG)*(.14+.86*uG);transformed.x+=${WIND};`);
   if(kind==='leaf')s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=instanceMatrix*vec4(transformed,1.);vec3 O=instanceMatrix[3].xyz;mvPosition.x+=${WIND};mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
   if(kind==='grass')s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
   if(m.userData.near)s.vertexShader=s.vertexShader.replace('gl_Position=projectionMatrix*mvPosition;','gl_Position=projectionMatrix*mvPosition;gl_Position.z-=.012*gl_Position.w;');
   if(m.userData.lit)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.96,.5)*(max(0.,dot(-normal,directionalLights[0].direction))*.5+max(0.,dot(-normal,directionalLights[1].direction))*.35)+diffuseColor.rgb*${m.userData.lit.toFixed(2)};`)};
  m.customProgramCacheKey=()=>kind+(m.userData.near||'')+(m.userData.lit||'')+m.type;return m};
 const depth=k=>patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}),k);
 const wood=new T.Mesh(geo,patch(new T.MeshStandardMaterial({map:mapB,bumpMap:bmpB,bumpScale:5,roughness:.95,vertexColors:true}),'bark'));
 wood.castShadow=wood.receiveShadow=true;wood.customDepthMaterial=depth('bark');wood.frustumCulled=false;scene.add(wood);

 /* ----- hình chiếc lá: gập theo gân giữa, cong nhẹ ----- */
 const leafGeo=(n=7)=>{const p=[],u=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,w=Math.pow(Math.sin(Math.PI*Math.pow(t,.78)),.85)*.25+(i===n?0:.004);for(const s of[-1,0,1]){p.push(t,s*w,Math.abs(s)*w*.34-t*t*.2+.04*t);u.push(t,.5+s*w*1.8)}if(i<n){const a=i*3;for(const k of[0,1])ix.push(a+k,a+3+k,a+1+k,a+1+k,a+3+k,a+4+k)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g};
 const lc=document.createElement('canvas');lc.width=lc.height=256;{const x=lc.getContext('2d');x.fillStyle='#dedede';x.fillRect(0,0,256,256);
  for(let i=0;i<700;i++){x.fillStyle=i%2?'#ffffff12':'#00000010';x.beginPath();x.arc(R(0,256),R(0,256),R(2,12),0,7);x.fill()}
  for(let i=0;i<11;i++){const a=8+i*22;for(const s of[-1,1]){x.strokeStyle='#0000002e';x.lineWidth=5;x.beginPath();x.moveTo(a,128);x.quadraticCurveTo(a+24,128+s*44,a+52,128+s*112);x.stroke();x.strokeStyle='#ffffffb0';x.lineWidth=1.8;x.stroke()}}
  x.strokeStyle='#fff';x.lineWidth=6;x.beginPath();x.moveTo(0,128);x.lineTo(256,128);x.stroke()}
 const lt=new T.CanvasTexture(lc);lt.colorSpace=T.SRGBColorSpace;lt.anisotropy=4;
 const basis=(pos,X,Z,s)=>{X.normalize();Z.addScaledVector(X,-Z.dot(X)).normalize();return new T.Matrix4().makeBasis(X,Z.clone().cross(X),Z).scale(V(s,s,s)).setPosition(pos)};
 const inst=(g,m,n,kind)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;g.setAttribute('aG',new T.InstancedBufferAttribute(new Float32Array(n),1));if(kind)o.customDepthMaterial=depth(kind);return o};

 /* ----- tán lá xanh ----- */
 const twigs=nd.filter(n=>n.tip<5&&n.p.y>.62),want=phone?5600:10500,per=Math.max(3,Math.round(want/twigs.length)),mid=V(0,phone?1.3:1.15,0),green=['#4f7f22','#3f6d1d','#6a9a2c','#5b8a24','#86ad38'].map(c=>new T.Color(c));
 const lm=patch(Object.assign(new T.MeshLambertMaterial({map:lt,side:T.DoubleSide}),{userData:{lit:.13}}),'leaf'),fol=inst(leafGeo(phone?4:5),lm,twigs.length*per,'leaf');let li=0;
 for(const n of twigs)for(let k=0;k<per;k++){const out=n.p.clone().sub(mid).normalize(),p=n.p.clone().add(V(R(-1,1),R(-1,1),R(-1,1)).multiplyScalar(.05));
  const X=out.clone().multiplyScalar(.7).add(V(R(-1,1),R(-1.1,.5),R(-1,1))),Z=V(R(-.7,.7),1,R(-.7,.7)).addScaledVector(out,.8);
  fol.setMatrixAt(li,basis(p,X,Z,R(.055,.095)));const e=p.clone().sub(mid);e.y*=1.25;const o=clamp((e.length()/(phone?.72:.85)-.25)*1.15,.42,1)*clamp(.8+(p.y-.9)*.45,.6,1.12);
  fol.setColorAt(li,green[Math.floor(R(0,5))].clone().multiplyScalar(o*R(.82,1.18)));fol.geometry.attributes.aG.setX(li,Math.min(.88,n.g+R(.05,.15)));li++}
 fol.castShadow=fol.receiveShadow=true;scene.add(fol);

 /* ----- chỗ treo lá điều tốt: mặt ngoài tán, rải đều ----- */
 const slots={'5.4':[],'5.8':[]};for(const c in slots){const s=c==='5.4'?-1:1,cand=[];
  for(const n of twigs){if(n.p.y<.86||n.p.x*s<.04||n.p.z<-.12)continue;if(twigs.some(m=>m.p.z>n.p.z+.09&&Math.abs(m.p.x-n.p.x)<.06&&Math.abs(m.p.y-n.p.y)<.06))continue;for(let k=0;k<4;k++)cand.push(n.p.clone().add(V(R(-.05,.05),R(-.04,.05),R(.04,.08))))}
  const dist=cand.map(()=>9);let k=0,b=-1;cand.forEach((p,i)=>{const d=p.distanceTo(V(s*.45,1.2,.4));if(b<0||d<b){b=d;k=i}});
  for(let i=0;i<Math.min(170,cand.length);i++){const p=cand[k];slots[c].push({p:p.toArray(),X:V(R(-.8,.3)*s,R(-1,.1),R(-.05,.25)),Z:V(p.x*.4+R(-.3,.3),.35,1),s:R(.9,1.12),t:.86});dist[k]=-1;let m=-1;cand.forEach((q,j)=>{if(dist[j]<0)return;dist[j]=Math.min(dist[j],q.distanceTo(p));if(dist[j]>m){m=dist[j];k=j}})}}
 const dm=patch(Object.assign(new T.MeshLambertMaterial({map:lt,side:T.DoubleSide}),{userData:{lit:.34,near:1}}),'leaf'),dia=inst(leafGeo(9),dm,400,'leaf');dia.castShadow=true;dia.count=0;dia.setColorAt(0,new T.Color());scene.add(dia);
 const fcol={};for(const k in feelColors)fcol[k]=new T.Color(feelColors[k]);
 const solo=new T.Mesh(leafGeo(9),new T.MeshLambertMaterial({map:lt,side:T.DoubleSide,emissiveMap:lt,emissiveIntensity:.32}));solo.visible=false;solo.matrixAutoUpdate=false;scene.add(solo);
 const sprout=[-1,1].map(s=>{const m=new T.Mesh(leafGeo(7),new T.MeshLambertMaterial({map:lt,color:'#8fc53f',side:T.DoubleSide}));m.matrixAutoUpdate=false;m.userData.s=s;scene.add(m);return m});

 /* ----- đất, cỏ, đá, bảng tên lớp ----- */
 const gh=(x,z)=>-.05*(x*x+z*z)+.018*Math.sin(x*3.1+1)*Math.cos(z*2.7);
 const gt=tex(256,(u,v)=>{const a=noise(u*8,v*8,8,8)*.5+noise(u*24,v*24,24,24)*.3+noise(u*70,v*70,70,70)*.3,g=.45+a*.75;return[74*g,54*g,36*g]},1);gt.repeat.set(5,5);
 const cg=new T.RingGeometry(.001,5,72,36);cg.rotateX(-Math.PI/2);{const p=cg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,gh(p.getX(i),p.getZ(i)))}cg.computeVertexNormals();
 const gm=new T.MeshLambertMaterial({map:gt,transparent:true});gm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  s.fragmentShader='uniform float uG;varying vec3 vP;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat r=length(vP.xz);float q=diffuseColor.g*6.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.13,.03)*(.5+q),smoothstep(r-.3,r+.5,uG*5.2)*.85);diffuseColor.a=smoothstep(4.9,3.,r);')};
 const ground=new T.Mesh(cg,gm);ground.receiveShadow=true;scene.add(ground);
 const bg=new T.BufferGeometry();{const p=[],c=[],ix=[];for(let i=0;i<=3;i++){const t=i/3,w=.05*(1-t*.95);p.push(-w,t,t*t*.45,w,t,t*t*.45);const k=.42+t*.75;c.push(k,k,k*.9,k,k,k*.9);if(i<3){const a=i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3)}}
  bg.setAttribute('position',new T.Float32BufferAttribute(p,3));bg.setAttribute('color',new T.Float32BufferAttribute(c,3));bg.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));bg.setIndex(ix)}
 const gn=phone?14000:30000,gr=inst(bg,patch(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'grass'),gn);const gc=['#5d8a28','#46731f','#7ba236','#38611a','#94ad4a'].map(c=>new T.Color(c)),o3=new T.Object3D();
 for(let i=0;i<gn;i++){const a=R(0,6.283),r=.09+Math.pow(R(),.62)*3.5,x=Math.cos(a)*r,z=Math.sin(a)*r,tall=.6+noise(x*2+9,z*2+9,99,99)*.9;o3.position.set(x,gh(x,z)-.004,z);o3.rotation.set(R(-.25,.25),R(0,6.283),R(-.25,.25));const h=R(.032,.075)*tall;o3.scale.set(h*1.05,h,h);o3.updateMatrix();gr.setMatrixAt(i,o3.matrix);gr.setColorAt(i,gc[Math.floor(R(0,5))].clone().multiplyScalar(R(.75,1.15)));bg.attributes.aG.setX(i,Math.min(.88,r/5.2+R(-.02,.06)))}
 gr.receiveShadow=true;scene.add(gr);
 const rock=(x,z,s)=>{const g=new T.SphereGeometry(1,36,26),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),n=Math.sin(v.x*2.3+x*9)*.14+Math.sin(v.y*3.7+v.z*2.9+z*5)*.11+Math.sin(v.z*8+v.x*7)*.025;v.multiplyScalar(1+n);v.y=v.y*.68;p.setXYZ(i,v.x,v.y,v.z);const k=.75+n+hash(i,3)*.05,m=clamp(v.y*1.6-.2)*.35;c.push(k*(1-m*.5),k,k*(1-m))}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#8b857a',roughness:.95,vertexColors:true}));m.position.set(x,gh(x,z)+s*.25,z);m.scale.setScalar(s);m.rotation.y=x*7;m.castShadow=m.receiveShadow=true;scene.add(m)};
 const e=phone?.62:1;for(const r of[[-1.05*e,.35,.13],[-.83*e,.52,.06],[1.12*e,.15,.11],[.95*e,.5,.05],[.3,-.75,.09],[-1.7,-.6,.17]])rock(...r);
 const fall=inst(leafGeo(5),patch(Object.assign(new T.MeshLambertMaterial({map:lt,side:T.DoubleSide}),{userData:{lit:.04}}),'leaf'),70);for(let i=0;i<70;i++){const a=R(0,6.283),r=R(.2,1.6),x=Math.cos(a)*r,z=Math.sin(a)*r;fall.setMatrixAt(i,basis(V(x,gh(x,z)+R(.035,.06),z),V(R(-1,1),R(-.15,.15),R(-1,1)),V(R(-.3,.3),1,R(-.3,.3)),R(.06,.1)));fall.setColorAt(i,new T.Color(['#c98a2b','#a8662a','#8a8f35','#d9b04a'][i%4]));fall.geometry.attributes.aG.setX(i,.86)}scene.add(fall);
 const signs=[['5.4',-1],['5.8',1]].map(([t,s])=>{const g=new T.Group(),mat=new T.MeshStandardMaterial({map:mapB,bumpMap:bmpB,bumpScale:2,roughness:.9,color:'#d9b48a'}),c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),ct=new T.CanvasTexture(c);ct.colorSpace=T.SRGBColorSpace;
  const paint=()=>{x.fillStyle='#a87a4a';x.fillRect(0,0,256,128);for(let i=0;i<26;i++){x.strokeStyle=i%2?'#7d552f66':'#c99a6655';x.lineWidth=1+i%3;x.beginPath();x.moveTo(0,i*5+2);x.bezierCurveTo(80,i*5-4,170,i*5+8,256,i*5);x.stroke()}x.fillStyle='#2f1b0c';x.font='800 96px "Baloo 2",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,70);ct.needsUpdate=true};paint();document.fonts?.load('800 96px "Baloo 2"').then(paint,()=>{});
  const face=new T.MeshStandardMaterial({map:ct,roughness:.85}),post=new T.Mesh(new T.CylinderGeometry(.011,.013,.26,8),mat),pl=new T.Mesh(new T.BoxGeometry(.24,.12,.022),[mat,mat,mat,mat,face,mat]);post.position.y=.08;pl.position.set(0,.18,.014);pl.rotation.z=s*.05;for(const m of[post,pl])m.castShadow=true;g.add(post,pl);const px=s*(phone?.5:.62),pz=.42;g.position.set(px,gh(px,pz),pz);g.rotation.y=-s*.12;scene.add(g);return g});

 /* ----- máy quay ----- */
 let top=0,wide=0;for(const n of twigs){top=Math.max(top,n.p.y+.07);wide=Math.max(wide,Math.abs(n.p.x)+(phone?.1:.16))}
 let W=1,H=1,K=1,ty=.8,dist=6;const pitch=.17;
 const place=a=>{cam.position.set(Math.sin(a)*Math.cos(pitch)*dist,ty+Math.sin(pitch)*dist,Math.cos(a)*Math.cos(pitch)*dist);cam.lookAt(0,ty,0);cam.updateMatrixWorld()};
 const v3=V(0,0,0),bs=()=>.15*clamp(Math.sqrt(46/Math.max(1,dia.count||1)),.62,1.1);let key='',lastG=-1,fr=0,slow=0,tm=0;
 const mat=(s,k)=>basis(V(...s.p),s.X.clone(),s.Z.clone(),k);
 return{slots,top,wide,
  size(w,h,k,ox,gy){W=w;H=h;K=k;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);cam.aspect=w/h;dist=h/(2*k*Math.tan(cam.fov*Math.PI/360));cam.near=dist*.1;cam.far=dist*4;place(0);cam.clearViewOffset();cam.updateProjectionMatrix();v3.set(0,0,0).project(cam);const y=(1-v3.y)/2*h;cam.setViewOffset(w,h,w/2-ox,y-gy,w,h);lastG=-1},
  project(p,t,rm){v3.set(p[0]+(rm?0:Math.sin(t*.0011+p[1]*2+p[0])*.009*p[1]**2),p[1],p[2]).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H,1]},
  leafPx(){return bs()*K},
  draw(t,{g,ang,leaves,slotOf,sel,fly,flyQ,rm}){
   U.uG.value=g;U.uT.value=rm?0:t*.001;place(ang);
   const kk=leaves.ver+'|'+leaves.length+'|'+(sel?leaves.indexOf(sel):'')+'|'+(fly?1:0);
   if(kk!==key){key=kk;let i=0;const n=Math.min(400,leaves.length);dia.count=n;const b=bs();for(const l of leaves.slice(0,400)){if(l===fly)continue;const s=slotOf(l);dia.setMatrixAt(i,mat(s,b*s.s*(l===sel?1.55:1)));dia.setColorAt(i,fcol[l.feel]);dia.geometry.attributes.aG.setX(i,s.t);i++}dia.count=i;dia.instanceMatrix.needsUpdate=dia.instanceColor.needsUpdate=dia.geometry.attributes.aG.needsUpdate=true;renderer.shadowMap.needsUpdate=true}
   if(g!==lastG&&(fr%5===0||g===1)){renderer.shadowMap.needsUpdate=true;lastG=g}
   const sy=Math.max(.05,(g-.075)/.72*far-.06);for(const m of sprout){const k=clamp((.36-g)*9)*.2;m.visible=k>0;if(k>0)m.matrix.copy(basis(V(0,sy,0),V(m.userData.s,.45,.25),V(0,1,.7),k));m.matrixWorldNeedsUpdate=true}
   for(const s of signs){const k=clamp((g-.8)*5);s.visible=k>0;s.scale.setScalar(Math.max(.001,k))}
   solo.visible=!!fly;
   if(fly){const s=slotOf(fly),q=flyQ,m=q<.5?2*q*q:1-(-2*q+2)**2/2,a=V(0,-.16,-dist*.3).applyMatrix4(cam.matrixWorld),c=V(s.p[0]<0?1.1:-1.1,1.9,1.3),b=V(...s.p),p=a.multiplyScalar((1-m)**2).addScaledVector(c,2*m*(1-m)).addScaledVector(b,m*m);
    const M=mat(s,1),Q=new T.Quaternion().setFromRotationMatrix(M),spin=new T.Quaternion().setFromEuler(new T.Euler(Math.sin(q*9)*(1-m)*1.1,Math.sin(q*7)*(1-m)*1.2,(1-m)*7));solo.matrix.compose(p,Q.multiply(spin),V(1,1,1).multiplyScalar(bs()*s.s*(1+(1-m)*.7)));solo.matrixWorldNeedsUpdate=true;solo.material.color.copy(fcol[fly.feel]);solo.material.emissive.copy(fcol[fly.feel])}
   renderer.render(scene,cam);
   if(g===1&&++fr>20){if(tm&&t-tm<200)slow+=t-tm;tm=t;if(fr%50===0){if(slow/50>42&&pr>1){pr=Math.max(1,pr*.7);renderer.setPixelRatio(pr)}slow=0}}else if(g<1)fr++}
 }}
