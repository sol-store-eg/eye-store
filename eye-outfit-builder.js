(()=> {
"use strict";
const roles=[
 {id:"top",label:"القطعة العلوية",test:p=>/تي ?شيرت|قميص|سويت|هودي|جاكيت|بلوفر|كنزة|shirt|hoodie|jacket|sweat/i.test(p.name||"")},
 {id:"bottom",label:"البنطلون",test:p=>/بنطلون|شورت|جينز|pants|trouser|shorts|jeans/i.test(p.name||"")},
 {id:"shoes",label:"الحذاء",test:p=>/حذاء|كوتش|سنيكرز|شبشب|جزمة|shoe|sneaker|boot/i.test(p.name||"")||/أحذية/.test(p.category||"")},
 {id:"extra",label:"الإكسسوارات",test:p=>/ساعة|حزام|محفظة|نظارة|شنطة|عطر|اكسسوار|إكسسوار|watch|belt|wallet|accessor/i.test(p.name||"")||/ساعات|إكسسوارات|عطور/.test(p.category||"")}
];
let selected={top:null,bottom:null,shoes:null,extra:null},activeRole="top";
const getProducts=()=>Array.isArray(window.products)?window.products.filter(p=>!String(p.id).startsWith("demo-")):[];
const money=v=>typeof window.money==="function"?window.money(v):(Number(v||0).toLocaleString("ar-EG")+" ج.م");
const safe=v=>typeof window.safe==="function"?window.safe(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function roleOf(p){return roles.find(r=>r.test(p))?.id||"top"}
function launch(){
 if(!document.getElementById("eyeOutfitLayer")){
  const layer=document.createElement("div");layer.id="eyeOutfitLayer";layer.dir="rtl";
  layer.innerHTML='<div class="eye-outfit-head"><h2>EYE STYLE BUILDER</h2><button type="button" id="eyeOutfitClose">رجوع للمتجر</button></div><p class="eye-outfit-intro">كوّن إطلالتك بنفسك. اختر القطع المتاحة من منتجات EYE ثم أضف الطقم إلى سلة التسوق.</p><div class="eye-outfit-layout"><section class="eye-outfit-panel"><h3>طقمك المختار</h3><div class="eye-outfit-slots" id="eyeOutfitSlots"></div><div class="eye-outfit-total" id="eyeOutfitTotal">الإجمالي: 0 ج.م</div><button class="eye-outfit-action" id="eyeOutfitAdd">أضف الطقم للسلة</button><p class="eye-outfit-hint">اختيار القطع هنا لا يغيّر المخزون أو بيانات المنتجات. كل قطعة ستُضاف للسلة كمنتج مستقل.</p></section><section class="eye-outfit-panel"><h3>اختار قطعة لإضافتها</h3><div class="eye-outfit-filters" id="eyeOutfitFilters"></div><div class="eye-outfit-products" id="eyeOutfitProducts"></div></section></div>';
  document.body.appendChild(layer);
  document.getElementById("eyeOutfitClose").onclick=close;
  document.getElementById("eyeOutfitAdd").onclick=addSet;
 }
 document.getElementById("eyeOutfitLayer").classList.add("open");document.body.style.overflow="hidden";render();
}
function close(){const l=document.getElementById("eyeOutfitLayer");if(l)l.classList.remove("open");document.body.style.overflow=""}
function render(){
 const filters=document.getElementById("eyeOutfitFilters");
 filters.innerHTML=roles.map(r=>'<button type="button" data-role="'+r.id+'" class="'+(activeRole===r.id?'active':'')+'">'+r.label+'</button>').join("");
 filters.querySelectorAll("button").forEach(b=>b.onclick=()=>{activeRole=b.dataset.role;render()});
 document.getElementById("eyeOutfitSlots").innerHTML=roles.map(r=>{const p=selected[r.id];return '<div class="eye-outfit-slot"><strong>'+r.label+'</strong><span>'+(p?safe(p.name)+' — '+money(p.price):'لم يتم الاختيار بعد')+'</span>'+(p?'<button type="button" data-clear="'+r.id+'">إزالة</button>':'')+'</div>'}).join("");
 document.querySelectorAll("[data-clear]").forEach(b=>b.onclick=()=>{selected[b.dataset.clear]=null;render()});
 const total=Object.values(selected).reduce((n,p)=>n+(p?Number(p.price)||0:0),0);
 document.getElementById("eyeOutfitTotal").textContent="الإجمالي: "+money(total);
 const candidates=getProducts().filter(p=>roleOf(p)===activeRole);
 document.getElementById("eyeOutfitProducts").innerHTML=candidates.length?candidates.map(p=>{const img=(Array.isArray(p.gallery_urls)&&p.gallery_urls[0])||p.image_url||"";return '<article class="eye-outfit-product"><img src="'+safe(img)+'" alt="'+safe(p.name)+'" loading="lazy"><div><b>'+safe(p.name)+'</b><small>'+money(p.price)+'</small><button type="button" data-pick="'+safe(p.id)+'">اختيار القطعة</button></div></article>'}).join(""):'<p class="eye-outfit-hint">لا توجد منتجات واضحة لهذا النوع حاليًا. أضف منتجات بأسماء توضح نوع القطعة مثل تيشيرت أو بنطلون أو حذاء.</p>';
 document.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{const p=getProducts().find(x=>String(x.id)===b.dataset.pick);if(!p)return;selected[activeRole]=p;const next=roles.find(r=>!selected[r.id]);if(next)activeRole=next.id;render()});
}
function addSet(){
 const items=Object.values(selected).filter(Boolean);if(!items.length){if(window.toast)window.toast("اختار قطعة واحدة على الأقل");return}
 if(!Array.isArray(window.cart))window.cart=[];
 items.forEach(p=>{window.cart.push({id:p.id,name:p.name,price:Number(p.price)||0,qty:1,color:"",size:"",outfit:true})});
 if(typeof window.saveCart==="function")window.saveCart();
 close();if(typeof window.toast==="function")window.toast("تمت إضافة "+items.length+" قطعة إلى السلة");
 if(typeof window.openCart==="function")window.openCart();
}
function mount(){
 if(document.getElementById("eyeOutfitLaunch"))return;
 const b=document.createElement("button");b.id="eyeOutfitLaunch";b.type="button";b.textContent="نسّق طقمك";b.onclick=launch;document.body.appendChild(b);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
window.openEyeOutfitBuilder=launch;
})();