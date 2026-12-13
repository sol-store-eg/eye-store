(()=>{"use strict";
const roles=[
{id:"top",label:"القطعة العلوية",test:p=>/تي ?شيرت|قميص|سويت|هودي|جاكيت|بلوفر|كنزة|shirt|hoodie|jacket|sweat|top|علوي/i.test((p.name||"")+" "+(p.category||""))},
{id:"bottom",label:"البنطلون",test:p=>/بنطلون|شورت|جينز|pants|trouser|shorts|jeans|bottom|سفلي/i.test((p.name||"")+" "+(p.category||""))},
{id:"shoes",label:"الحذاء",test:p=>/حذاء|كوتش|سنيكرز|شبشب|جزمة|shoe|sneaker|boot|footwear/i.test((p.name||"")+" "+(p.category||""))||/أحذية/.test(p.category||"")},
{id:"extra",label:"الإكسسوارات",test:p=>/ساعة|حزام|محفظة|نظارة|شنطة|عطر|اكسسوار|إكسسوار|watch|belt|wallet|accessor|fragrance|perfume/i.test((p.name||"")+" "+(p.category||""))||/ساعات|إكسسوارات|عطور|إكسسوارات/.test(p.category||"")}
];
let selected={top:null,bottom:null,shoes:null,extra:null},activeRole="top",activeDepartment="الكل",sceneApi=null,chosenColor="#252525";
 const departments=[{label:"الكل",re:/.*/},{label:"كاجوال",re:/كاجوال|casual/i},{label:"ملابس رياضية",re:/رياضي|sportswear|sport/i},{label:"ساعات",re:/ساعات|ساعة|watch/i},{label:"أحذية",re:/أحذية|حذاء|كوتش|shoe|sneaker|boot/i},{label:"إكسسوارات",re:/إكسسوارات|اكسسوارات|إكسسوار|اكسسوار|accessor|belt|wallet|نظارة|حزام/i},{label:"عطور",re:/عطور|عطر|fragrance|perfume|body splash/i},{label:"ملابس داخلية",re:/ملابس داخلية|underwear|بوكسر|داخلي/i}];
 function inDepartment(p){if(activeDepartment==="الكل")return true;const d=departments.find(x=>x.label===activeDepartment);return !!d&&d.re.test((p.category||"")+" "+(p.name||""))}
const colors=["#171717","#f1eee5","#8b1e24","#263e61","#66704a","#b58b57","#777777"];
const products=()=>Array.isArray(window.products)?window.products.filter(p=>!String(p.id).startsWith("demo-")):[];
const money=v=>typeof window.money==="function"?window.money(v):(Number(v||0).toLocaleString("ar-EG")+" ج.م");
const safe=v=>typeof window.safe==="function"?window.safe(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function roleOf(p){return roles.find(r=>r.test(p))?.id||"top"}
function launch(){
 if(!document.getElementById("eyeOutfitLayer")){
 const l=document.createElement("div");l.id="eyeOutfitLayer";l.dir="rtl";
 l.innerHTML='<div class="eye3-head"><h2>EYE VIRTUAL FITTING</h2><button class="eye3-btn" id="eye3Close">رجوع للمتجر</button></div><p class="eye3-sub">غرفة تجربة ثلاثية الأبعاد — اسحب المانيكان لتدويره 360 درجة، واختر القطع لتظهر عليه مباشرة.</p><div class="eye3-layout"><section class="eye3-stage"><span class="eye3-stage-label">EYE / 3D AVATAR</span><canvas id="eye3Canvas"></canvas><div class="eye3-controls"><button id="eye3Left">↶ تدوير</button><button id="eye3Reset">إعادة الوضع</button><button id="eye3Right">تدوير ↷</button></div><p class="eye3-hint">اسحب يمينًا أو يسارًا لتدوير المانيكان</p></section><section class="eye3-side"><h3>اختار الملابس للمانيكان</h3><div class="eye3-tabs" id="eye3Tabs"></div><div class="eye3-items" id="eye3Items"></div><div class="eye3-picked" id="eye3Picked"></div><h3>لون القطعة العلوية</h3><div class="eye3-colors" id="eye3Colors"></div><div class="eye3-total" id="eye3Total">الإجمالي: 0 ج.م</div><button class="eye3-btn" id="eye3Add">أضف الطقم للسلة</button><p class="eye3-note">المانيكان واقعي وثلاثي الأبعاد وقابل للدوران. عرض قصّة كل منتج ومطابقة المقاس بدقة يتطلب ملفات 3D مخصصة للملابس.</p></section><nav class="eye3-departments" id="eye3Departments" aria-label="كل أقسام المتجر"></nav></div>';
 document.body.appendChild(l);
 document.getElementById("eye3Close").onclick=close;
 document.getElementById("eye3Add").onclick=addSet;
 document.getElementById("eye3Left").onclick=()=>sceneApi&&(sceneApi.rotation.y-=.45);
 document.getElementById("eye3Right").onclick=()=>sceneApi&&(sceneApi.rotation.y+=.45);
 document.getElementById("eye3Reset").onclick=()=>sceneApi&&(sceneApi.rotation.y=0);
 }
 document.getElementById("eyeOutfitLayer").classList.add("open");document.body.style.overflow="hidden";render();start3D();
}
function close(){const l=document.getElementById("eyeOutfitLayer");if(l)l.classList.remove("open");document.body.style.overflow="";if(sceneApi){sceneApi.stop();sceneApi=null}}
function render(){
 const tabs=document.getElementById("eye3Tabs");tabs.innerHTML=roles.map(r=>'<button type="button" data-role="'+r.id+'" class="'+(activeRole===r.id?'active':'')+'">'+r.label+'</button>').join("");
 tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>{activeRole=b.dataset.role;activeDepartment="الكل";render()});
 const deptNav=document.getElementById("eye3Departments");
 deptNav.innerHTML=departments.map(d=>"<button type='button' data-department='"+d.label+"' class='"+(activeDepartment===d.label?"active":"")+"'>"+d.label+"</button>").join("");
 deptNav.querySelectorAll("button").forEach(b=>b.onclick=()=>{activeDepartment=b.dataset.department;render()});
 const list=products().filter(p=>activeDepartment==="الكل"?roleOf(p)===activeRole:inDepartment(p));
 document.getElementById("eye3Items").innerHTML=list.length?list.map(p=>{const img=(Array.isArray(p.gallery_urls)&&p.gallery_urls[0])||p.image_url||"";return '<article class="eye3-item"><img src="'+safe(img)+'" alt="'+safe(p.name)+'" loading="lazy"><div><b>'+safe(p.name)+'</b><small>'+money(p.price)+'</small><button data-pick="'+safe(p.id)+'">جرّب على المانيكان</button></div></article>'}).join(""):'<p class="eye3-note">لا توجد منتجات مطابقة لهذا القسم حاليًا. راجع أسماء المنتجات وتصنيفاتها في لوحة الإدارة.</p>';
 document.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{const p=products().find(x=>String(x.id)===b.dataset.pick);if(!p)return;const slot=roleOf(p);selected[slot]=p;activeRole=slot;if(sceneApi)sceneApi.apply(slot,chosenColor);renderPicked()});
 document.getElementById("eye3Colors").innerHTML=colors.map(c=>'<button class="eye3-color" style="background:'+c+'" data-color="'+c+'" aria-label="اختيار اللون" aria-pressed="'+(c===chosenColor)+'"></button>').join("");
 document.querySelectorAll("[data-color]").forEach(b=>b.onclick=()=>{chosenColor=b.dataset.color;if(sceneApi)sceneApi.apply("top",chosenColor);document.querySelectorAll("[data-color]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.color===chosenColor)))});
 renderPicked();
}
function renderPicked(){
 const labels=roles.map(r=>'<p><b style="color:#d8b875">'+r.label+':</b> '+(selected[r.id]?safe(selected[r.id].name)+' — '+money(selected[r.id].price):'لم يتم الاختيار')+'</p>').join("");
 document.getElementById("eye3Picked").innerHTML=labels;
 const total=Object.values(selected).reduce((n,p)=>n+(p?Number(p.price)||0:0),0);document.getElementById("eye3Total").textContent="الإجمالي: "+money(total);
}
function addSet(){const items=Object.values(selected).filter(Boolean);if(!items.length){if(window.toast)window.toast("اختار قطعة واحدة على الأقل");return}if(!Array.isArray(window.cart))window.cart=[];items.forEach(p=>window.cart.push({id:p.id,name:p.name,price:Number(p.price)||0,qty:1,color:"",size:"",outfit:true}));if(typeof window.saveCart==="function")window.saveCart();close();if(typeof window.toast==="function")window.toast("تمت إضافة "+items.length+" قطعة إلى السلة");if(typeof window.openCart==="function")window.openCart()}
async function start3D(){
 const canvas=document.getElementById("eye3Canvas");
 if(!canvas||canvas.dataset.loading==="1"||canvas.dataset.ready==="1")return;
 canvas.dataset.loading="1";
 const status=document.createElement("div");
 status.className="eye3-model-status";
 status.textContent="جاري تحميل المانيكان الواقعي ثلاثي الأبعاد…";
 canvas.parentElement.appendChild(status);
 let renderer=null,obs=null,raf=0,avatar=null,rotation=0,drag=false,lastX=0;
 try{
  const THREE=await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
  const {GLTFLoader}=await import("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js");
  if(!document.getElementById("eyeOutfitLayer")?.classList.contains("open")){status.remove();canvas.dataset.loading="";return;}
  const scene=new THREE.Scene();
  scene.background=new THREE.Color("#252b34");
  const camera=new THREE.PerspectiveCamera(32,1,.1,100);
  camera.position.set(0,.18,4.55);
  camera.lookAt(0,.05,0);
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  scene.add(new THREE.HemisphereLight(0xf0eee8,0x34302b,2.1));
  const key=new THREE.DirectionalLight(0xffffff,3.1);key.position.set(3,5,4);scene.add(key);
  const fill=new THREE.DirectionalLight(0xe1e9f3,1.25);fill.position.set(-4,2,3);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xc5d9f2,2.4);rim.position.set(-3,4,-4);scene.add(rim);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(2.5,80),new THREE.MeshStandardMaterial({color:0x353b43,roughness:.9,metalness:.08}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-1.34;scene.add(floor);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.18,.012,8,96),new THREE.MeshBasicMaterial({color:0xc9a765,transparent:true,opacity:.55}));
  ring.rotation.x=Math.PI/2;ring.position.y=-1.325;scene.add(ring);
  avatar=new THREE.Group();scene.add(avatar);
  const modelUrl="https://cdn.mint.gg/owned-artifacts/66a66d41a30b6a5bd779dc4ee29fdd227531e837ae01ad8a8e3ba9b9f8fb3c6b";
  const gltf=await new GLTFLoader().loadAsync(modelUrl);
  const model=gltf.scene;
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.side=THREE.DoubleSide;}}});
  const before=new THREE.Box3().setFromObject(model);
  const size=before.getSize(new THREE.Vector3());
  const center=before.getCenter(new THREE.Vector3());
  const scale=2.48/Math.max(size.y,0.01);
  model.scale.setScalar(scale);
  model.position.set(-center.x*scale,-before.min.y*scale,-center.z*scale);
  avatar.add(model);
  avatar.position.y=-1.33;
  const resize=()=>{const w=Math.max(1,canvas.clientWidth||400),h=Math.max(1,canvas.clientHeight||500);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
  obs=new ResizeObserver(resize);obs.observe(canvas);resize();
  const down=e=>{drag=true;lastX=e.clientX;canvas.setPointerCapture?.(e.pointerId)};
  const move=e=>{if(!drag)return;rotation+=(e.clientX-lastX)*.009;lastX=e.clientX;avatar.rotation.y=rotation};
  const up=()=>{drag=false};
  const wheel=e=>{e.preventDefault();camera.position.z=THREE.MathUtils.clamp(camera.position.z+e.deltaY*.003,3.2,6.2)};
  canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);canvas.addEventListener("wheel",wheel,{passive:false});
  const animate=()=>{raf=requestAnimationFrame(animate);renderer.render(scene,camera)};animate();
  sceneApi={rotation:avatar.rotation,apply:()=>{},stop:()=>{cancelAnimationFrame(raf);obs?.disconnect();renderer?.dispose();canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",up);canvas.removeEventListener("wheel",wheel);canvas.dataset.ready="";canvas.dataset.loading="";status.remove();}};
  const left=document.getElementById("eye3Left"),right=document.getElementById("eye3Right"),reset=document.getElementById("eye3Reset");
  left.onclick=()=>{rotation-=.55;avatar.rotation.y=rotation};
  right.onclick=()=>{rotation+=.55;avatar.rotation.y=rotation};
  reset.onclick=()=>{rotation=0;avatar.rotation.y=0;camera.position.z=4.55};
  canvas.dataset.ready="1";canvas.dataset.loading="";
  status.textContent="مانيكان رجالي واقعي — اسحب للتدوير، واستخدم التكبير بالتمرير.";
  // Do not claim garment-level fit simulation until individual 3D garment assets are connected.
 }catch(err){
  console.error("EYE realistic 3D avatar failed",err);
  canvas.dataset.loading="";
  status.textContent="تعذر تحميل المانيكان الواقعي. تحقق من اتصال الإنترنت ثم أعد فتح الغرفة.";
  status.style.color="#9b3d31";
 }
}
function mount(){if(document.getElementById("eyeOutfitLaunch"))return;const b=document.createElement("button");b.id="eyeOutfitLaunch";b.type="button";b.textContent="غرفة التجربة 3D";b.onclick=launch;document.body.appendChild(b)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();window.openEyeOutfitBuilder=launch;
})();