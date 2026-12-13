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
 l.innerHTML='<div class="eye3-head"><h2>EYE VIRTUAL FITTING</h2><button class="eye3-btn" id="eye3Close">رجوع للمتجر</button></div><p class="eye3-sub">غرفة تجربة ثلاثية الأبعاد — اسحب المانيكان لتدويره 360 درجة، واختر القطع لتظهر عليه مباشرة.</p><div class="eye3-layout"><section class="eye3-stage"><span class="eye3-stage-label">EYE / 3D AVATAR</span><canvas id="eye3Canvas"></canvas><div class="eye3-controls"><button id="eye3Left">↶ تدوير</button><button id="eye3Reset">إعادة الوضع</button><button id="eye3Right">تدوير ↷</button></div><p class="eye3-hint">اسحب يمينًا أو يسارًا لتدوير المانيكان</p></section><section class="eye3-side"><h3>اختار الملابس للمانيكان</h3><div class="eye3-tabs" id="eye3Tabs"></div><div class="eye3-items" id="eye3Items"></div><div class="eye3-picked" id="eye3Picked"></div><h3>لون القطعة العلوية</h3><div class="eye3-colors" id="eye3Colors"></div><div class="eye3-total" id="eye3Total">الإجمالي: 0 ج.م</div><button class="eye3-btn" id="eye3Add">أضف الطقم للسلة</button><p class="eye3-note">هذا نموذج تجريبي ثلاثي الأبعاد تفاعلي. شكل الملابس على المانيكان تمثيل بصري أولي؛ مطابقة قصّة وتفاصيل كل منتج بدقة تحتاج ملفات 3D مخصصة للمنتجات.</p></section></div><nav class="eye3-departments" id="eye3Departments" aria-label="كل أقسام المتجر"></nav>';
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
 const canvas=document.getElementById("eye3Canvas");if(!canvas||canvas.dataset.ready)return;canvas.dataset.ready="1";
 try{
 const THREE=await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
 if(!document.getElementById("eyeOutfitLayer")?.classList.contains("open"))return;
 const scene=new THREE.Scene();scene.background=new THREE.Color("#252b34");
 const camera=new THREE.PerspectiveCamera(31,1,.1,100);camera.position.set(0,1.30,7.1);
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene.add(new THREE.HemisphereLight(0xe8f0fa,0x34302b,2.5));
 const key=new THREE.DirectionalLight(0xffffff,2.6);key.position.set(3,5,5);scene.add(key);
 const rim=new THREE.DirectionalLight(0xb8d7f2,2.2);rim.position.set(-4,3,-3);scene.add(rim);
 const floor=new THREE.Mesh(new THREE.CircleGeometry(3.1,96),new THREE.MeshStandardMaterial({color:0x343b45,roughness:.82,metalness:.18}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.56;scene.add(floor);
 const ringMat=new THREE.MeshBasicMaterial({color:0xd9e7f3,transparent:true,opacity:.72});
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.72,.018,8,100),ringMat);ring.rotation.x=Math.PI/2;ring.position.y=-1.525;scene.add(ring);
 const ring2=new THREE.Mesh(new THREE.TorusGeometry(2.05,.009,6,100),new THREE.MeshBasicMaterial({color:0x9eb8d0,transparent:true,opacity:.45}));ring2.rotation.x=Math.PI/2;ring2.position.y=-1.52;scene.add(ring2);
 const panelMat=new THREE.MeshBasicMaterial({color:0x9bbbd2,transparent:true,opacity:.12,side:THREE.DoubleSide});
 [-1.75,1.75].forEach((x,i)=>{const panel=new THREE.Mesh(new THREE.PlaneGeometry(.9,2.9),panelMat);panel.position.set(x,.05,-.72);panel.rotation.y=i?-.12:.12;scene.add(panel);const edge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(.9,2.9)),new THREE.LineBasicMaterial({color:0x9fc6e5,transparent:true,opacity:.6}));edge.position.copy(panel.position);edge.rotation.copy(panel.rotation);scene.add(edge)});
 const softMat=new THREE.MeshBasicMaterial({color:0xf2f4f7});
 [-2.55,2.55].forEach(x=>{const soft=new THREE.Mesh(new THREE.PlaneGeometry(.55,1.8),softMat);soft.position.set(x,1.05,1.1);soft.rotation.y=x<0?.24:-.24;scene.add(soft)});
 const avatar=new THREE.Group();scene.add(avatar);
 const skin=new THREE.MeshStandardMaterial({color:0xc99f83,roughness:.72});
 const dark=new THREE.MeshStandardMaterial({color:0x292929,roughness:.8});
 const garmentTop=new THREE.MeshStandardMaterial({color:chosenColor,roughness:.78});
 const garmentBottom=new THREE.MeshStandardMaterial({color:0x30343a,roughness:.82});
 const garmentShoes=new THREE.MeshStandardMaterial({color:0x111111,roughness:.7});
 function mesh(g,m,x,y,z,rx=0,ry=0,rz=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);avatar.add(o);return o}
 function capsule(x,y,z,r,len,mat,axis="y"){const g=new THREE.CapsuleGeometry(r,len,8,16);const o=mesh(g,mat,x,y,z);if(axis==="x")o.rotation.z=Math.PI/2;return o}
 // Full-body male fashion avatar: natural silhouette, smooth blank face and proportioned limbs.
 function lathe(points,material,x,y,z,scaleX=1,scaleZ=1){
  const curve=points.map(p=>new THREE.Vector2(p[0],p[1]));
  const obj=mesh(new THREE.LatheGeometry(curve,40),material,x,y,z);obj.scale.set(scaleX,1,scaleZ);return obj;
 }
 // Chest, waist and hips are shaped as one continuous anatomical torso.
 lathe([[.24,-.48],[.32,-.34],[.36,-.12],[.40,.12],[.45,.34],[.39,.48],[.25,.55],[.12,.57]],skin,0,.48,0,1,.72);
 // Neck and a smooth oval head; no eyes, nose or mouth.
 capsule(0,1.08,0,.075,.20,skin);
 const head=mesh(new THREE.SphereGeometry(1,40,32),skin,0,1.34,0);head.scale.set(.225,.30,.19);
 // Shoulder caps and upper/lower arms, gently tapered toward the wrists.
 const shoulderL=mesh(new THREE.SphereGeometry(1,24,18),skin,-.43,.78,0);shoulderL.scale.set(.17,.18,.16);
 const shoulderR=mesh(new THREE.SphereGeometry(1,24,18),skin,.43,.78,0);shoulderR.scale.set(.17,.18,.16);
 capsule(-.53,.49,0,.105,.42,skin,"y");capsule(.53,.49,0,.105,.42,skin,"y");
 capsule(-.63,.08,0,.082,.34,skin,"y");capsule(.63,.08,0,.082,.34,skin,"y");
 const handL=mesh(new THREE.SphereGeometry(1,20,16),skin,-.63,-.20,.015);handL.scale.set(.075,.12,.055);
 const handR=mesh(new THREE.SphereGeometry(1,20,16),skin,.63,-.20,.015);handR.scale.set(.075,.12,.055);
 // Long, tapered legs with subtle knee transitions and simple footwear.
 lathe([[.105,-.62],[.12,-.42],[.135,-.18],[.15,.12],[.17,.38]],skin,-.205,-.91,0,1,.82);
 lathe([[.105,-.62],[.12,-.42],[.135,-.18],[.15,.12],[.17,.38]],skin,.205,-.91,0,1,.82);
 const kneeL=mesh(new THREE.SphereGeometry(1,20,16),skin,-.205,-.82,.015);kneeL.scale.set(.125,.13,.115);
 const kneeR=mesh(new THREE.SphereGeometry(1,20,16),skin,.205,-.82,.015);kneeR.scale.set(.125,.13,.115);
 const footL=mesh(new THREE.SphereGeometry(1,20,16),skin,-.205,-1.47,.10);footL.scale.set(.13,.07,.25);
 const footR=mesh(new THREE.SphereGeometry(1,20,16),skin,.205,-1.47,.10);footR.scale.set(.13,.07,.25);
 // clothing meshes overlay body; color can be changed instantly.
 const shirt=mesh(new THREE.CylinderGeometry(.47,.39,.72,32,1,false),garmentTop,0,.48,.015);shirt.scale.z=.72;
 const collar=mesh(new THREE.TorusGeometry(.12,.035,10,32),dark,0,.87,.01);collar.rotation.x=Math.PI/2;
 const sleeveL=mesh(new THREE.CylinderGeometry(.13,.105,.48,20),garmentTop,-.53,.54,0,0,0,-.28);
 const sleeveR=mesh(new THREE.CylinderGeometry(.13,.105,.48,20),garmentTop,.53,.54,0,0,0,.28);
 const pantsL=mesh(new THREE.CylinderGeometry(.13,.105,.83,24),garmentBottom,-.22,-.78,.015,0,0,-.025);
 const pantsR=mesh(new THREE.CylinderGeometry(.13,.105,.83,24),garmentBottom,.22,-.78,.015);
 const shoesL=mesh(new THREE.BoxGeometry(.22,.12,.40),garmentShoes,-.22,-1.43,.10);
 const shoesR=mesh(new THREE.BoxGeometry(.22,.12,.40),garmentShoes,.22,-1.43,.10);
 const belt=mesh(new THREE.TorusGeometry(.31,.025,8,32),dark,0,.02,.01);belt.rotation.x=Math.PI/2;
 function apply(role,color){if(role==="top"){garmentTop.color.set(color);shirt.visible=!!selected.top||true;sleeveL.visible=true;sleeveR.visible=true}
 if(role==="bottom")garmentBottom.color.set(color||"#30343a");
 if(role==="shoes")garmentShoes.color.set(color||"#111111")}
 let raf=0,rotation=0,drag=false,lastX=0;
 const resize=()=>{const w=canvas.clientWidth||400,h=canvas.clientHeight||500;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
 const obs=new ResizeObserver(resize);obs.observe(canvas);resize();
 const down=e=>{drag=true;lastX=e.clientX;canvas.setPointerCapture?.(e.pointerId)};
 const move=e=>{if(!drag)return;rotation+=(e.clientX-lastX)*.012;lastX=e.clientX;avatar.rotation.y=rotation};
 const up=()=>{drag=false};canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);
 const animate=()=>{raf=requestAnimationFrame(animate);renderer.render(scene,camera)};animate();
 sceneApi={rotation:0,apply:(role,color)=>apply(role,color),stop:()=>{cancelAnimationFrame(raf);obs.disconnect();renderer.dispose();canvas.dataset.ready="";canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",up)}};
 const left=document.getElementById("eye3Left"),right=document.getElementById("eye3Right"),reset=document.getElementById("eye3Reset");
 left.onclick=()=>{rotation-=.55;avatar.rotation.y=rotation};right.onclick=()=>{rotation+=.55;avatar.rotation.y=rotation};reset.onclick=()=>{rotation=0;avatar.rotation.y=0};
 sceneApi.apply("top",chosenColor);
 }catch(err){console.error("EYE 3D fitting room failed",err);canvas.dataset.ready="";canvas.parentElement.insertAdjacentHTML("beforeend",'<p style="position:absolute;inset:45% 12px auto;text-align:center;color:#e6c77f">تعذر تحميل محرك العرض ثلاثي الأبعاد. تأكد من اتصال الإنترنت ثم أعد فتح الغرفة.</p>')}
}
function mount(){if(document.getElementById("eyeOutfitLaunch"))return;const b=document.createElement("button");b.id="eyeOutfitLaunch";b.type="button";b.textContent="غرفة التجربة 3D";b.onclick=launch;document.body.appendChild(b)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();window.openEyeOutfitBuilder=launch;
})();