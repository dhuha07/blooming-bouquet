const PW=500,PH=329,PIX=0.5;
const R=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:false,preserveDrawingBuffer:true});
R.setSize(PW*PIX,PH*PIX,false);R.setClearColor(0x050501);
const S=new THREE.Scene();
const FOV=24,D=(PH/2)/Math.tan(FOV*Math.PI/360);
const cam=new THREE.PerspectiveCamera(FOV,PW/PH,10,4000);
S.add(new THREE.HemisphereLight(0xfff4f4,0x8a5a62,.9));
const dl=new THREE.DirectionalLight(0xffffff,.45);dl.position.set(-200,300,400);S.add(dl);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k;
const V=THREE.Vector3,C=h=>new THREE.Color(h);
const vmat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
const mat=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide,flatShading:true});

// parametric surface with per-vertex colour
function surf(nu,nv,fn){const p=[],c=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [v,col]=fn(i/nu,j/nv);p.push(v.x,v.y,v.z);c.push(col.r,col.g,col.b)}
for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d=a+nu+1;ix.push(a,b,d,b,d+1,d)}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}

function petal(len,wid,curl){return surf(10,14,(u,v)=>{const s=u*2-1,w=wid*Math.pow(Math.sin(Math.PI*cl(v*.93+.04)),.8)*(1-v*.2);
 const x=s*w,y=v*len,z=Math.sin(v*Math.PI*.75)*len*.22-Math.pow(v,3)*len*curl+s*s*wid*.35+Math.sin(v*22)*Math.abs(s)*1.1;
 let col=C(0xd91e6c);const a=Math.abs(s);
 if(a>.55)col.lerp(C(0xffd9e6),sm((a-.55)/.3));
 if(a<.1&&v<.8)col=C(0x9c0f4a);
 if(v<.22)col.lerp(C(0xf3e3b0),1-v/.22);
 if(a>.12&&a<.6&&v>.2&&v<.65&&rnd()<.16)col=C(0x7a0a38);
 return [new V(x,y,z),col]})}
function lily(){const g=new THREE.Group();
 for(let i=0;i<6;i++){const h=new THREE.Group(),m=new THREE.Mesh(petal(i%2?34:37,i%2?9:12.5,.3),vmat);h.rotation.z=i*Math.PI/3+(rnd()-.5)*.15;m.rotation.x=.12+(i%2)*.12;m.position.z=(i%2)*-1;h.add(m);g.add(h);g.userData['p'+i]=m}
 for(let i=0;i<6;i++){const a=i*1.047+.5,end=new V(Math.cos(a)*13,Math.sin(a)*13,20+rnd()*5);
  const cu=new THREE.QuadraticBezierCurve3(new V(0,0,2),new V(Math.cos(a)*3,Math.sin(a)*3,16),end);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(cu,8,.6,4),mat(0xe8dc9a)));
  const an=new THREE.Mesh(new THREE.BoxGeometry(5,2.2,2.2),mat(0xb8560f));an.position.copy(end);an.rotation.z=a+1.3;g.add(an)}
 return g}
function rose(c1,c2){const g=new THREE.Group();
 for(let i=0;i<15;i++){const k=i/14,rad=3+k*14,h=13-k*7,a0=i*2.4,span=2.1+k*.3;
  const geo=surf(10,4,(u,v)=>{const a=a0+(u-.5)*span,r=rad*(.62+.38*v)+(v>.8?(v-.8)*7*k:0),z=v*h*(1-Math.pow(u*2-1,4)*.35);
   return [new V(Math.cos(a)*r,Math.sin(a)*r,z-k*7),C(c1).lerp(C(c2),sm((v-.55)/.45))]});
  g.add(new THREE.Mesh(geo,vmat))}
 return g}
const leafGeo=surf(6,8,(u,v)=>{const s=u*2-1,w=9*Math.sin(Math.PI*v);return [new V(s*w,v*38,s*s*4+Math.sin(v*3)*5),C(Math.abs(s)<.12?0x7fae4a:0x2f6b24)]});

// bouquet
const B=new THREE.Group();S.add(B);
const items=[],CEN=new V(0,30,0);
function place(obj,dir,r,scale,delay,roll){const d=dir.clone().normalize();obj.position.set(d.x*r*1.12,d.y*r*.92,d.z*r).add(CEN);
 obj.quaternion.setFromUnitVectors(new V(0,0,1),d);obj.rotateZ(roll);B.add(obj);items.push({o:obj,s:scale,d:delay,home:obj.position.clone()})}
const hero=new V(-.06,.42,.9);
place(lily(),hero,118,1.2,1.85,.15);
const dirs=[];const N=64;
for(let i=0;i<N;i++){const y=1-(i+.5)/N*1.02,r=Math.sqrt(1-y*y),a=i*2.39996;dirs.push(new V(Math.cos(a)*r,y,Math.sin(a)*r))}
dirs.forEach((d,i)=>{if(d.angleTo(hero)<.36)return;const dl_=1.2+rnd()*.75;
 if(i%2==0&&i%8!=4)place(lily(),d,98+rnd()*9,.76+rnd()*.14,dl_,rnd()*6);
 else{const t=[[0xa8323f,0xe58a8a],[0xb89a5a,0xf0dfa6],[0xb84a68,0xf2a0ae],[0x9c2b36,0xd9707c]][(i>>1)%4];place(rose(t[0],t[1]),d,101+rnd()*7,1.32,dl_-.1,rnd()*6)}});
[[-.55,.12,.83],[-.2,.02,.98],[.18,.08,.98],[.55,.1,.83],[0,.22,.97],[-.38,.28,.88],[.38,.26,.89],[-.8,.05,.6],[.8,.08,.6],[-.05,-.12,1],[.36,-.08,.93],[-.4,-.08,.91]].forEach((a,i)=>{const t=[[0xa8323f,0xe58a8a],[0xb89a5a,0xf0dfa6],[0xb84a68,0xf2a0ae]][i%3];place(rose(t[0],t[1]),new V(...a),93+(i%2)*4,1.4,1.3+rnd()*.5,rnd()*6)});
for(let i=0;i<34;i++){const a=i*2.39996,y=.05+rnd()*.7,d=new V(Math.cos(a),y,Math.sin(a)),o=new THREE.Mesh(leafGeo,vmat);
 o.position.copy(d.clone().normalize().multiplyScalar(68)).add(CEN);o.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());B.add(o);items.push({o,s:1,d:1.3+rnd()*.5,home:o.position.clone()})}
const core=new THREE.Mesh(new THREE.SphereGeometry(74,20,14),mat(0x4a2a26));core.position.copy(CEN);core.scale.set(1.1,.82,1);B.add(core);

// wrapping paper
const wrap=new THREE.Group();B.add(wrap);wrap.position.y=-112;
function cone(r0,r1,y0,y1,wave,c0,c1,nf,ph){return new THREE.Mesh(surf(144,10,(u,v)=>{const a=u*Math.PI*2+ph,fold=Math.sin(a*nf),
 r=lerp(r0,r1,Math.pow(v,.9))*(1+fold*.035),y=lerp(y0,y1,v)+Math.pow(v,6)*wave*(Math.abs(Math.sin(a*4))-.4);
 let col=C(c0).lerp(C(c1),v);col.multiplyScalar(1+fold*.07);if(v>.97)col.lerp(C(0xffe3ea),.6);return [new V(Math.cos(a)*r,y,Math.sin(a)*r),col]}),vmat)}
wrap.add(cone(16,124,0,104,30,0xd67a8e,0xffbccb,26,0),cone(17,115,0,112,22,0xc96c84,0xffd0da,20,.3));
const skirt=cone(14,40,4,-44,-14,0xd87488,0xf2a9b8,14,0);wrap.add(skirt);
const rib=new THREE.Group();rib.position.y=3;wrap.add(rib);const white=mat(0xf4ece6);
const band=new THREE.Mesh(new THREE.TorusGeometry(19,4.5,6,32),white);band.rotation.x=Math.PI/2;rib.add(band);
for(const sx of[-1,1]){const lp=new THREE.Mesh(new THREE.TorusGeometry(11,3,6,20),white);lp.position.set(sx*13,1,22);lp.scale.set(1.25,.6,1);lp.rotation.z=sx*.35;rib.add(lp);
 const cu=new THREE.QuadraticBezierCurve3(new V(0,0,22),new V(sx*14,-8,30),new V(sx*22,-34,28));rib.add(new THREE.Mesh(new THREE.TubeGeometry(cu,12,3,5),white))}
const knot=new THREE.Mesh(new THREE.SphereGeometry(6,8,6),white);knot.position.z=23;rib.add(knot);

// butterfly
const bf=new THREE.Group();S.add(bf);const wings=[];
function wingTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 const path=()=>{g.beginPath();g.moveTo(4,62);g.bezierCurveTo(20,4,100,-4,124,18);g.bezierCurveTo(120,46,100,58,76,66);g.bezierCurveTo(116,76,110,118,74,124);g.bezierCurveTo(40,120,16,92,4,66);g.closePath()};
 path();const gr=g.createRadialGradient(20,64,5,50,60,90);gr.addColorStop(0,'#0a48c8');gr.addColorStop(.55,'#17a0ff');gr.addColorStop(1,'#0a50d8');g.fillStyle=gr;g.fill();
 g.lineWidth=11;g.strokeStyle='#06102e';g.stroke();g.lineWidth=2;for(const [x,y] of[[100,20],[96,50],[92,104],[66,110],[50,30]]){g.beginPath();g.moveTo(6,64);g.lineTo(x,y);g.stroke()}
 g.fillStyle='#fff';for(const [x,y] of[[58,9],[82,8],[104,12],[118,24],[110,44],[97,93],[88,112],[70,120],[50,110]]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}
 return new THREE.CanvasTexture(c)}
const wm=new THREE.MeshBasicMaterial({map:wingTex(),transparent:true,alphaTest:.4,side:THREE.DoubleSide});
for(const sx of[-1,1]){const piv=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(30,38),wm);m.position.x=sx*15;m.scale.x=sx;piv.add(m);bf.add(piv);wings.push([piv,sx])}
const body=new THREE.Mesh(new THREE.CylinderGeometry(2.6,1.6,28,6),mat(0x8a6a48));body.position.z=1;bf.add(body);
for(const sx of[-1,1]){const a=new THREE.Mesh(new THREE.BoxGeometry(1,13,1),mat(0x8a7a66));a.position.set(sx*4,18,1);a.rotation.z=-sx*.55;bf.add(a)}
// [t, screen x, screen y]
const path=[[-.25,0,424],[0,120,422],[.25,285,424],[.5,372,348],[.75,366,292],[1,318,250],[1.25,240,233],[1.5,188,226],[1.75,160,232],[2,178,240],[2.25,232,236],[2.5,262,218],[2.75,294,202],[3,318,200],[3.5,346,204],[4,378,202],[4.25,392,210],[4.5,408,198],[4.75,478,196],[5,505,188],[5.4,580,150]];
function bpos(t){let i=0;while(i<path.length-2&&t>path[i+1][0])i++;const p=k=>path[cl(k,0,path.length-1)],a=p(i-1),b=p(i),c=p(i+1),d=p(i+2),u=cl((t-b[0])/(c[0]-b[0]));
 const cr=j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u);return [cr(1),cr(2)]}
const world=(sx,sy,z)=>{const k=(D-z)/D;return new V((sx-288)*k,(340.5-sy)*k,z)};
// sparkle trail
const NS=70,sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NS*3),3));sg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(NS*3),3));
const sp=new THREE.Points(sg,new THREE.PointsMaterial({size:2,sizeAttenuation:false,vertexColors:true}));sp.frustumCulled=false;S.add(sp);

const keys=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return lerp(k[i-1][1],k[i][1],sm((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
window.render=function(t){
 // wrap grows from a small bud
 const w=keys(t,[[.3,0],[.55,.22],[.85,.45],[1.15,.72],[1.55,1]]);wrap.visible=w>0;wrap.scale.setScalar(Math.max(w,.001));
 wrap.position.y=keys(t,[[.3,-128],[1.55,-112]]);
 skirt.scale.setScalar(1);
 items.forEach(it=>{const k=sm((t-it.d)/.85);it.o.visible=k>0;it.o.scale.setScalar(Math.max(.001,it.s*(.15+.85*k)));
  it.o.position.copy(it.home).lerp(new V(0,-30,0),(1-k)*.55);
  for(let i=0;i<6;i++){const p=it.o.userData['p'+i];if(p)p.rotation.x=lerp(1.35,.12+(i%2)*.12,sm((t-it.d-.25)/.8))}});
 core.visible=t>1.75;core.scale.set(1.1,.82,1).multiplyScalar(Math.max(.01,sm((t-1.75)/.8)));
 B.rotation.y=keys(t,[[2.4,-.12],[3.6,.14],[4.8,-.08],[5.8,.06],[6.6,-.12],[7.7,.1]]);
 // camera push-in on the front lily
 const z=keys(t,[[4.8,1],[5.3,1.14],[6.4,2.35],[7.7,2.62]]),k=sm((t-4.9)/1.4);
 B.updateMatrixWorld(true);const h=items[0].home.clone().applyMatrix4(B.matrixWorld);
 const tx=lerp(0,h.x-4,k),ty=lerp(0,h.y-2,k),tz=lerp(0,h.z,k);
 cam.position.set(tx,ty,tz+(D-tz*k*0)/z+0);cam.lookAt(tx,ty,tz);
 const [x,y]=bpos(t);bf.position.copy(world(x,y,150));bf.visible=t<5.35;
 const [x2,y2]=bpos(t+.08);bf.rotation.set(-.55,0,cl(Math.atan2(-(x2-x),-(y2-y)),-1.3,1.3)*.8);
 const f=Math.sin(t*26)*.55+.45;wings.forEach(([p,sx])=>p.rotation.y=-sx*f*.9);
 const P=sg.attributes.position.array,Cc=sg.attributes.color.array;
 for(let i=0;i<NS;i++){const age=i/NS*.55,[a,b]=bpos(t-age-.03),j=Math.sin(i*91.7+Math.floor(t*15))*(2+age*22),j2=Math.cos(i*47.3+Math.floor(t*15))*(2+age*22);
  const v=world(a+j,b+j2,120);P.set([v.x,v.y,v.z],i*3);const q=(1-i/NS)*(t<5?.8:0)*(t-age>-.2?1:0);Cc.set([q*.85,q*.9,q],i*3)}
 sg.attributes.position.needsUpdate=sg.attributes.color.needsUpdate=true;
 R.render(S,cam);
};
