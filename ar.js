// Phone page. The link carries the recipe, so no server is needed and nothing about the customer is sent.
import { createPizza, bakePizza, createSign, describe } from './pizza-model.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),get=k=>(q.get(k)||'').slice(0,300);
const viewer=$('pizza'),say=t=>$('state').textContent=t;
const [protein,cooking]=get('p').split(' · '),recipe={name:get('n'),size:get('s')||'Medium',dough:get('d'),cheese:get('c'),sauce:get('u'),protein,cooking,extras:get('x').split('|').filter(Boolean).slice(0,20)};
if(get('n')){$('name').textContent=get('n');document.title=get('n')+' in AR · Sapori'}
if(/^\d{1,6}$/.test(get('e')))$('price').textContent=get('e')+' LE';
for(const t of [[recipe.size,recipe.dough].filter(Boolean).join(' · '),recipe.cheese,recipe.sauce,get('p'),...recipe.extras])if(t){const li=document.createElement('li');li.textContent=t;$('list').append(li)}
const android=/android/i.test(navigator.userAgent),apple=/iphone|ipad/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/mac/i.test(navigator.platform);
const xr=navigator.xr?await navigator.xr.isSessionSupported('immersive-ar').catch(()=>false):false;
const info={name:get('n'),description:get('t'),size:recipe.size,dough:recipe.dough,sauce:recipe.sauce,price:/^\d{1,6}$/.test(get('e'))?get('e'):''};
$('about').textContent=describe(info);if(info.name)viewer.alt=info.name+'. '+describe(info);
let own=false;
async function build(){
 const pizza=await createPizza('assets/pizza-mobile.glb');pizza.applyRecipe(recipe);pizza.root.add(await createSign(info));
 const real=bakePizza(pizza.root,.30);                       // Medium 30 cm, Large 36.6 cm
 const data=await new GLTFExporter().parseAsync(real,{binary:true,maxTextureSize:1024});
 // Google Scene Viewer cannot open a model made in the browser. Such phones keep the plain pizza in AR.
 if(android&&!xr){
  const file=/marg/i.test(info.name)?'margherita':/^pepperoni pizza$/i.test(info.name)?'pepperoni':'';
  if(file){own=true;viewer.src='assets/'+file+'.glb';return}
  say('Ready. This phone shows the basic pizza in AR, without the name board.');return}
 viewer.arModes='webxr quick-look';viewer.src=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));own=true
}
viewer.addEventListener('load',()=>{
 document.body.dataset.ready=own?'own':'base';
 if(own||!q.has('n'))say(viewer.canActivateAR?'Ready. Tap “View on my table”.':android||apple?'Your pizza is ready. AR is not available in this browser. See the tips below.':'Open this page on a phone to see the pizza on your table. Here you can turn it with the mouse.')
});
viewer.addEventListener('error',()=>say('The 3D pizza did not load. Check the connection and refresh.'));
viewer.addEventListener('ar-status',e=>say({'session-started':'Move the phone slowly over the table.','object-placed':'Placed. Walk around it, or drag to move it.','failed':'AR could not start. See the tips below.','not-presenting':'Ready. Tap “View on my table”.'}[e.detail.status]||''));
if(q.has('n'))build().catch(e=>{console.error(e);say('Showing the basic pizza. The toppings could not be added.')});
