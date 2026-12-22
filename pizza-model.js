// One 3D pizza for the preview and for Table AR. Base mesh: "Pizza" by erebus3d (Sketchfab, CC BY 4.0).
// applyRecipe() adds real geometry for the chosen size, crust, sauce, cheese, protein and extras,
// so the object on the table is the pizza the customer built.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

let source;
export function loadPizza(url='assets/pizza.glb'){
  source ??= new Promise((ok,fail)=>new GLTFLoader().load(url,g=>ok(g.scene),undefined,fail)).catch(e=>{source=null;throw e});
  return source;
}
const mat=(color,roughness=.6,extra={})=>new THREE.MeshStandardMaterial({color,roughness,side:THREE.DoubleSide,...extra});
const M={leaf:mat(0x2f7d32,.5),rocket:mat(0x4c9a3a,.55),olive:mat(0x211a26,.28),mushroom:mat(0xb99f7a,.85),pepper:mat(0x3a7d33,.35),redPepper:mat(0xc4302b,.35),
 onion:mat(0xead9e6,.4),redOnion:mat(0x9b3468,.4),pepperoni:mat(0xa62b1f,.45),sausage:mat(0x7c3d24,.7),jalapeno:mat(0x55a630,.35),seed:mat(0xe8dfb0,.6),flake:mat(0xc8281e,.6),
 corn:mat(0xdfa422,.45),pineapple:mat(0xdcb548,.45),tomato:mat(0xb52d20,.35),mozzarella:mat(0xfff6e2,.45),chicken:mat(0xd9a05b,.75),crispy:mat(0xb8752c,.95),beef:mat(0x5b3322,.85),
 parmesan:mat(0xf7e7b4,.7),cheese:mat(0xf6dc8a,.5),crust:mat(0xc98a3c,.65),feta:mat(0xffffff,.8)};
// Pepperoni: marbled slice with a darker, crisp edge
{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'#b8402c');g.addColorStop(.72,'#a83222');g.addColorStop(.9,'#7d1f14');g.addColorStop(1,'#5e150d');x.fillStyle=g;x.fillRect(0,0,256,256);
 let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<150;i++){const a=r()*6.28,d=108*Math.sqrt(r()),q=1.5+r()*5;x.fillStyle=r()<.6?'rgba(226,140,110,.55)':'rgba(90,20,12,.45)';x.beginPath();x.ellipse(128+d*Math.cos(a),128+d*Math.sin(a),q,q*(.5+r()*.5),r()*3,0,6.28);x.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;M.pepperoni=new THREE.MeshStandardMaterial({map:t,roughness:.42,side:THREE.DoubleSide})}
const SAUCE=[[/barbecue|bbq/i,0x4a1d10],[/white|ranch|garlic/i,0xfff3dc],[/pesto/i,0x4f7a28],[/honey/i,0xe39a1d],[/chilli/i,0xd1331c],[/tomato/i,0xb82d17]];

function leafShape(w,l){const s=new THREE.Shape();s.moveTo(0,-l/2);s.quadraticCurveTo(w,-l*.1,0,l/2);s.quadraticCurveTo(-w,-l*.1,0,-l/2);return s}
function leaf(w,l){const g=new THREE.ShapeGeometry(leafShape(w,l),6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.35*Math.abs(p.getX(i))+.25*(p.getY(i)/l)**2*l*.3);g.rotateX(-Math.PI/2);g.computeVertexNormals();return g}
function mushroomShape(){const s=new THREE.Shape();s.moveTo(-.022,-.05);s.lineTo(.022,-.05);s.lineTo(.02,0);s.quadraticCurveTo(.075,-.012,.07,.02);s.quadraticCurveTo(.05,.07,0,.07);s.quadraticCurveTo(-.05,.07,-.07,.02);s.quadraticCurveTo(-.075,-.012,-.02,0);return s}
const ext=(shape,d)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1});g.rotateX(-Math.PI/2);return g};
const ring=(r,t,arc=Math.PI*2)=>{const g=new THREE.TorusGeometry(r,t,8,28,arc);g.rotateX(Math.PI/2);return g};
const G={leaf:leaf(.055,.17),rocket:leaf(.03,.2),olive:ring(.032,.0155),mushroom:ext(mushroomShape(),.016),pepper:ring(.066,.011),onion:ring(.07,.0075,Math.PI*1.3),
 pepperoni:new THREE.CylinderGeometry(.078,.074,.014,28),sausage:new THREE.IcosahedronGeometry(.036,1),jalapeno:ring(.034,.012),seeds:new THREE.CylinderGeometry(.024,.024,.007,12),flake:new THREE.BoxGeometry(.016,.003,.01),
 corn:new THREE.SphereGeometry(.017,8,6),pineapple:new THREE.BoxGeometry(.07,.028,.05),tomato:new THREE.CylinderGeometry(.075,.075,.013,28),blob:new THREE.SphereGeometry(.06,14,8),chunk:new THREE.DodecahedronGeometry(.045,0),
 crumb:new THREE.IcosahedronGeometry(.023,0),shred:new THREE.BoxGeometry(.06,.005,.008),cube:new THREE.BoxGeometry(.032,.026,.032)};
G.blob.scale(1,.3,1);G.chunk.scale(1.25,.6,.8);G.pineapple.scale(1,1,1);
// [name pattern, [geometry, material, count, lift, tilt]...]
const TOPPINGS=[[/basil/i,['leaf','leaf',11,.012,.25]],[/rocket/i,['rocket','rocket',16,.014,.4]],[/olives/i,['olive','olive',15,.014,.15]],[/mushroom/i,['mushroom','mushroom',11,.012,.15]],
 [/green pepper/i,['pepper','pepper',9,.012,.12]],[/bell pepper/i,['pepper','redPepper',9,.012,.15]],[/red onion/i,['onion','redOnion',11,.01,.12]],[/^onions?$/i,['onion','onion',11,.01,.12]],
 [/pepperoni/i,['pepperoni','pepperoni',11,.01,.08]],[/sausage/i,['sausage','sausage',13,.02,1]],[/jalape/i,['jalapeno','jalapeno',11,.012,.15],['seeds','seed',0,.01,0]],[/chilli flakes/i,['flake','flake',90,.004,.5]],
 [/corn/i,['corn','corn',38,.012,1]],[/pineapple/i,['pineapple','pineapple',11,.016,.2]],[/tomato/i,['tomato','tomato',8,.01,.1]],[/extra mozzarella/i,['blob','mozzarella',10,.008,.06]],[/chicken bites/i,['chunk','chicken',9,.02,.6]]];

// What makes each recipe recognizable before any extra is added
const BASE=[[/marg/i,['blob','mozzarella',9,.006,.06],['leaf','leaf',10,.014,.25]],[/pepperoni/i,['pepperoni','pepperoni',14,.012,.1]],[/barbecue|bbq/i,['chunk','chicken',11,.018,.5],['onion','redOnion',9,.01,.12]],[/honey/i,['pepperoni','pepperoni',8,.01,.08],['flake','flake',60,.004,.5]]];

function random(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=s=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261);

export async function createPizza(url){
  const scene=(await loadPizza(url)).clone(true),root=new THREE.Group(),body=new THREE.Group();
  scene.updateMatrixWorld(true);
  let pie=null;scene.traverse(o=>{if(o.isMesh&&/lambert1/.test(o.name+o.material.name))pie=o});
  const all=new THREE.Box3().setFromObject(scene,true),pieBox=pie?new THREE.Box3().setFromObject(pie,true):all;
  const size=all.getSize(new THREE.Vector3()),center=pieBox.getCenter(new THREE.Vector3()),k=1/Math.max(size.x,size.z);     // widest part = 1 unit
  scene.scale.multiplyScalar(k);scene.position.set(-center.x*k,-all.min.y*k,-center.z*k);body.add(scene);root.add(body);
  scene.updateMatrixWorld(true);
  const pieSize=pieBox.getSize(new THREE.Vector3()),radius=Math.min(pieSize.x,pieSize.z)*k/2,top=pieBox.max.y*k-all.min.y*k;
  // Height map of the pizza surface: toppings sit on the real mesh instead of floating.
  const N=30,height=new Float32Array(N*N).fill(NaN);
  body.updateMatrixWorld(true);
  if(pie){const p=pie.geometry.attributes.position,v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(pie.matrixWorld);
      const x=Math.floor((v.x/radius+1)/2*N),z=Math.floor((v.z/radius+1)/2*N);
      if(x>=0&&z>=0&&x<N&&z<N){const j=z*N+x;if(!(height[j]>=v.y))height[j]=v.y}}}
  const surface=(x,z)=>{const h=height[Math.floor((z/radius+1)/2*N)*N+Math.floor((x/radius+1)/2*N)];return h>=0?h:top*.8};
  let layer=null,key='';
  const spin=new THREE.Object3D();
  function scatter(geo,material,count,lift,tilt,name,inner=.76,scale=1){
    const rnd=random(hash(name)),mesh=new THREE.InstancedMesh(G[geo],M[material],count),turn=rnd()*6.28;mesh.castShadow=true;
    for(let i=0;i<count;i++){          // sunflower spread: even cover without visible rows
      const r=radius*inner*Math.sqrt((i+.55)/count),a=turn+i*2.39996+(rnd()-.5)*.5,x=r*Math.cos(a),z=r*Math.sin(a);
      spin.position.set(x,surface(x,z)+lift*.75*scale,z);spin.rotation.set((rnd()-.5)*2*tilt,rnd()*6.28,(rnd()-.5)*2*tilt);spin.scale.setScalar(radius*2*scale*(.85+rnd()*.3));
      spin.updateMatrix();mesh.setMatrixAt(i,spin.matrix)}
    layer.add(mesh)
  }
  function drizzle(color){
    const pts=[];for(let i=0;i<=150;i++){const t=i/150,x=radius*.74*(2*t-1),span=Math.sqrt(Math.max(0,(radius*.76)**2-x*x)),z=span*Math.sin(i*.36)*.95;pts.push(new THREE.Vector3(x,surface(x,z)+.004,z))}
    const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),420,.0065,6),mat(color,.22));m.userData.own=true;layer.add(m)
  }
  function applyRecipe(r={}){
    const next=JSON.stringify([r.name,r.size,r.dough,r.cheese,r.sauce,r.protein,r.cooking,r.extras]);if(next===key)return;key=next;
    if(layer){layer.traverse(o=>{if(o.userData.own){o.geometry.dispose();o.material.dispose()}else if(o.isInstancedMesh)o.dispose()});body.remove(layer)}
    layer=new THREE.Group();body.add(layer);
    body.scale.setScalar(r.size==='Large'?1.22:1);
    if(r.dough==='Cheese Crust'){
      const m=new THREE.Mesh(new THREE.TorusGeometry(radius*.93,radius*.055,12,72),M.crust.clone());m.geometry.rotateX(Math.PI/2);m.userData.own=true;m.position.y=Math.max(top*.72,surface(radius*.9,0));m.scale.y=.75;layer.add(m)}
    const sauce=SAUCE.find(([p])=>p.test(r.sauce||''));if(sauce)drizzle(sauce[1]);
    if(/parmesan/i.test(r.cheese||''))scatter('shred','parmesan',70,.006,.35,'parmesan',.8,.7);
    else if(/feta/i.test(r.cheese||''))scatter('cube','feta',26,.01,.4,'feta');
    else if(r.cheese)scatter('blob',/mozz|vegan/i.test(r.cheese)?'mozzarella':'cheese',9,.004,.05,'cheese',.7,.9);
    const base=BASE.find(([p])=>p.test(r.name||''));if(base)for(const [g,m,n,lift,tilt] of base.slice(1))scatter(g,m,n,lift,tilt,'base'+r.name+g,.8,m==='pepperoni'?1.05:1);
    if(r.protein==='Beef')scatter('crumb','beef',48,.012,1.5,'beef');
    else if(r.protein)scatter('chunk',r.cooking==='Crispy'?'crispy':'chicken',10,.018,.5,'chicken'+r.cooking,.68);
    for(const name of r.extras||[])for(const [pattern,...parts] of TOPPINGS)if(pattern.test(name))for(const [g,m,n,lift,tilt] of parts)if(n)scatter(g,m,n,lift,tilt,name+g);
  }
  return {root,applyRecipe};
}
const ABOUT={'Classic Margarita':'San Marzano tomato, creamy mozzarella & fresh basil.','Pepperoni Pizza':'Crispy beef pepperoni, melted mozzarella & rich tomato sauce.','Hot Honey Lathered Pizza':'A little heat, a little sweetness, a whole lot of flavour.','Barbecue Chicken Pizza':'Smoky barbecue chicken, melted cheese & red onion.'};
export const describe=info=>info.description||ABOUT[info.name]||'';
/* A small menu board that stands behind the pizza: name, description, choices and price.
   It is real geometry in the scene, so it stays in place in every AR viewer while you walk around it. */
export async function createSign(info){
  try{await Promise.all([document.fonts.load('800 80px "Playfair Display"'),document.fonts.load('400 40px "DM Sans"'),document.fonts.load('700 40px "DM Sans"')])}catch(e){}
  const c=document.createElement('canvas');c.width=1024;c.height=600;const x=c.getContext('2d'),W=904;
  x.fillStyle='#fff8f0';x.fillRect(0,0,1024,600);x.strokeStyle='#bf777b';x.lineWidth=10;x.strokeRect(22,22,980,556);
  const wrap=(text,font,max)=>{x.font=font;const lines=[];let line='';for(const w of text.split(/\s+/)){if(line&&x.measureText(line+' '+w).width>W){lines.push(line);line=w}else line=line?line+' '+w:w}if(line)lines.push(line);
    if(lines.length>max){lines.length=max;lines[max-1]=lines[max-1].replace(/.{2}$/,'…')}return lines};
  x.textAlign='center';let size=92;while(size>50){x.font=`800 ${size}px "Playfair Display",Georgia,serif`;if(x.measureText(info.name).width<=W)break;size-=4}
  x.fillStyle='#171827';let y=70+size*.8;for(const l of wrap(info.name,x.font,2)){x.fillText(l,512,y);y+=size*1.05}
  x.fillStyle='#2b2630';y+=6;for(const l of wrap(describe(info),'700 50px "DM Sans",Arial,sans-serif',3)){x.fillText(l,512,y);y+=60}
  x.fillStyle='#8a474b';for(const l of wrap([info.size,info.dough,info.sauce].filter(Boolean).join(' · '),'700 34px "DM Sans",Arial,sans-serif',1))x.fillText(l,512,Math.max(y+14,462));
  if(info.price){x.fillStyle='#171827';x.font='700 58px "DM Sans",Arial,sans-serif';x.fillText(info.price+' LE',512,542)}
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  const paper=new THREE.MeshStandardMaterial({map,roughness:.9,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.45}),wood=mat(0x7a4a2a,.7),g=new THREE.Group(),w=1.04,h=w*600/1024;
  const board=new THREE.Mesh(new THREE.BoxGeometry(w+.05,h+.05,.022),wood),front=new THREE.Mesh(new THREE.PlaneGeometry(w,h),paper),back=front.clone();
  front.position.z=.0122;back.position.z=-.0122;back.rotation.y=Math.PI;const panel=new THREE.Group();panel.add(board,front,back);panel.position.y=h/2+.09;panel.rotation.x=-.16;g.add(panel);
  for(const s of [-1,1]){const foot=new THREE.Mesh(new THREE.BoxGeometry(.05,.1,.2),wood);foot.position.set(s*w*.36,.05,0);g.add(foot)}
  g.position.z=-((info.size==='Large'?.61:.5)+.16);
  g.userData.dispose=()=>{map.dispose();paper.dispose();wood.dispose();g.traverse(o=>o.geometry?.dispose())};return g
}
/* Phones receive one file: instanced toppings become ordinary meshes, in metres. */
export function bakePizza(root,metres){
  const out=new THREE.Group();root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(!o.isMesh)return;
    if(!o.isInstancedMesh){const m=new THREE.Mesh(o.geometry,o.material);m.applyMatrix4(o.matrixWorld);out.add(m);return}
    const src=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=src.attributes.position,n=src.attributes.normal,pos=new Float32Array(p.count*3*o.count),nor=new Float32Array(pos.length),t=src.attributes.uv,uv=o.material.map&&t?new Float32Array(p.count*2*o.count):null,v=new THREE.Vector3(),M=new THREE.Matrix4(),N=new THREE.Matrix3();
    for(let i=0,k=0;i<o.count;i++){o.getMatrixAt(i,M);M.premultiply(o.matrixWorld);N.getNormalMatrix(M);
      for(let j=0;j<p.count;j++,k+=3){v.fromBufferAttribute(p,j).applyMatrix4(M).toArray(pos,k);v.fromBufferAttribute(n,j).applyMatrix3(N).normalize().toArray(nor,k);if(uv){uv[k/3*2]=t.getX(j);uv[k/3*2+1]=t.getY(j)}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(uv,2));out.add(new THREE.Mesh(g,o.material))
  });
  out.scale.setScalar(metres);return out
}
export function addLights(scene){
  scene.add(new THREE.HemisphereLight(0xffffff,0x8a6a50,1.15));
  const key=new THREE.DirectionalLight(0xfff3e2,2.1);key.position.set(1.4,3,1.8);scene.add(key);
  const fill=new THREE.DirectionalLight(0xdfe8ff,.7);fill.position.set(-2,1.5,-1);scene.add(fill);
}
export function contactShadow(size=1.2){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,18,64,64,64);
  g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.74,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.001;return m
}
