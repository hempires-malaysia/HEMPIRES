
const $=s=>document.querySelector(s), API_BASE="";
const subcats={SPORT:["Running Shoes","Running Accessories","Gym Equipment","Sportswear","Fitness Technology"],TRAVEL:["Backpacks","Luggage & Organisers","Travel Accessories","Outdoor & Hiking","Travel Gadgets"],GADGETS:["Audio","Mobile Accessories","Smart Wearables","Computer Accessories","Everyday Tech"]};
const demos=[
{id:"demo-s1",title:"Everyday Running Shoes",category:"SPORT",subcategory:"Running Shoes",description:"Illustrative sample item. Replace with a verified Shopee listing.",price:89.9,currency:"MYR",image_url:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",gallery:[],is_demo:true},
{id:"demo-s2",title:"Running Waist Belt",category:"SPORT",subcategory:"Running Accessories",description:"Illustrative sample item for the catalogue preview.",price:29.9,currency:"MYR",image_url:"https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=85",gallery:[],is_demo:true},
{id:"demo-t1",title:"Explorer Travel Backpack",category:"TRAVEL",subcategory:"Backpacks",description:"Illustrative sample item. Replace with a verified Shopee listing.",price:129.9,currency:"MYR",image_url:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",gallery:[],is_demo:true},
{id:"demo-t2",title:"Travel Organiser Set",category:"TRAVEL",subcategory:"Luggage & Organisers",description:"Illustrative sample item for the catalogue preview.",price:45.9,currency:"MYR",image_url:"https://images.unsplash.com/photo-1622560480654-d96214fdc887?auto=format&fit=crop&w=900&q=85",gallery:[],is_demo:true},
{id:"demo-g1",title:"Wireless Earbuds",category:"GADGETS",subcategory:"Audio",description:"Illustrative sample item. Replace with a verified Shopee listing.",price:79.9,currency:"MYR",image_url:"https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85",gallery:[],is_demo:true},
{id:"demo-g2",title:"Smart Watch",category:"GADGETS",subcategory:"Smart Wearables",description:"Illustrative sample item for the catalogue preview.",price:189.9,currency:"MYR",image_url:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",gallery:[],is_demo:true},
{id:"demo-g3",title:"Portable Power Bank",category:"GADGETS",subcategory:"Mobile Accessories",description:"Illustrative sample item for the catalogue preview.",price:59.9,currency:"MYR",image_url:"https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=85",gallery:[],is_demo:true}];
const pageParams=new URLSearchParams(location.search);let focusProduct=pageParams.get("focusProduct")||"";let products=[],budget=focusProduct?"":"under50",category="",subcategory="",filter="ALL",query=pageParams.get("q")||"",shown=12;
let imgs=[],imgIndex=0,zoom=1,px=0,py=0,drag=false,last=null,pinch=0,pinchZoom=1;
const focusStyle=document.createElement("style");focusStyle.textContent=".product-card.search-focus,.travel-card.search-focus{outline:3px solid #f06a28;outline-offset:4px;transition:outline .2s}";document.head.appendChild(focusStyle);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rm=n=>new Intl.NumberFormat("en-MY",{style:"currency",currency:"MYR"}).format(Number(n)||0);
const daily=p=>Number(p.daily_clicks||0), life=p=>Number(p.total_clicks||0);
function inBudget(p){if(!budget)return true;const n=Number(p.price);if(p.currency!=="MYR"||!Number.isFinite(n))return false;return budget==="under50"?n>=1&&n<=50:budget==="51to100"?n>=51&&n<=100:n>100;}
async function load(){
 try{
  const endpoint=focusProduct
   ? API_BASE+"/api/products?id="+encodeURIComponent(focusProduct)
   : API_BASE+"/api/products";
  const r=await fetch(endpoint,{cache:"no-store"});
  if(!r.ok)throw new Error("Product request failed");
  const d=await r.json();
  products=(d.products||[]).filter(p=>p.currency==="MYR"&&p.is_active!==0);
  if(!products.length&&!focusProduct)products=demos;
 }catch(error){
  console.error("HEMPIRES product loading:",error);
  if(!focusProduct)products=demos;
 }
 render();
 
 if(focusProduct){
  requestAnimationFrame(()=>{
   const target=document.querySelector(`[data-product-card="${CSS.escape(focusProduct)}"]`);
   if(target){
    target.scrollIntoView({behavior:"smooth",block:"center"});
    target.classList.add("search-focus");
    setTimeout(()=>target.classList.remove("search-focus"),2200);
   }else{
    $("#results")?.scrollIntoView({behavior:"smooth",block:"start"});
   }
  });
 }
}
function chooseCat(c){category=c;subcategory="";document.querySelectorAll("[data-category]").forEach(b=>b.classList.toggle("selected",b.dataset.category===c));const bm=false;$("#subcatTitle").textContent=bm?({SPORT:"Pilih subkategori sukan",TRAVEL:"Pilih subkategori kembara",GADGETS:"Pilih subkategori gajet"}[c]||"Pilih subkategori"): `Explore ${c.toLowerCase()} by type`;$("#subcatList").innerHTML=(subcats[c]||[]).map(s=>`<button class="subcat-chip" data-subcat="${esc(s)}">${esc(bm?({"Running Shoes":"Kasut Larian","Running Accessories":"Aksesori Larian","Gym Equipment":"Peralatan Gim","Sportswear":"Pakaian Sukan","Fitness Technology":"Teknologi Kecergasan","Backpacks":"Beg Galas","Luggage & Organisers":"Bagasi & Penyusun","Travel Accessories":"Aksesori Kembara","Outdoor & Hiking":"Aktiviti Luar & Mendaki","Travel Gadgets":"Gajet Kembara",Audio:"Audio","Mobile Accessories":"Aksesori Telefon","Smart Wearables":"Peranti Pintar Boleh Pakai","Computer Accessories":"Aksesori Komputer","Everyday Tech":"Teknologi Harian"}[s]||s):s)} <span>↗</span></button>`).join("")+`<button class="subcat-chip subcat-all" data-subcat="ALL">${bm?"Semua produk":"All products"} ↗</button>`;$("#subcatPanel").hidden=false;$("#subcatPanel").scrollIntoView({behavior:"smooth",block:"center"});}
function card(p){const lang="en",productTitle=lang==="ms"?(p.title_ms||p.title):(p.title||p.title_ms),productDesc=lang==="ms"?(p.description_ms||p.description):(p.description||p.description_ms);const categoryLabel=lang==="ms"?({SPORT:"Sukan",TRAVEL:"Kembara",GADGETS:"Gajet"}[p.category]||p.category):p.category;const subcategoryLabel=lang==="ms"?({"Running Shoes":"Kasut Larian","Running Accessories":"Aksesori Larian","Gym Equipment":"Peralatan Gim","Sportswear":"Pakaian Sukan","Fitness Technology":"Teknologi Kecergasan","Backpacks":"Beg Galas","Luggage & Organisers":"Bagasi & Penyusun","Travel Accessories":"Aksesori Kembara","Outdoor & Hiking":"Aktiviti Luar & Mendaki","Travel Gadgets":"Gajet Kembara",Audio:"Audio","Mobile Accessories":"Aksesori Telefon","Smart Wearables":"Peranti Pintar Boleh Pakai","Computer Accessories":"Aksesori Komputer","Everyday Tech":"Teknologi Harian"}[p.subcategory]||p.subcategory):p.subcategory;const demo=p.is_demo||String(p.id).startsWith("demo-"),dest=demo||!p.affiliate_url?"#":`/go/${encodeURIComponent(p.id)}`,ui=lang==="ms"?{fallback:"Temui pilihan ini di Shopee Malaysia.",check:"Semak harga",today:"Klik Hari Ini",total:"Jumlah Klik",preview:"Pratonton — pautan belum disambungkan",view:"Lihat di Shopee ↗",alt:"Lihat imej produk"}:{fallback:"Discover this find on Shopee Malaysia.",check:"Check price",today:"Clicks Today",total:"Total Clicks",preview:"Preview item — link not connected",view:"View on Shopee ↗",alt:"View product images"};return `<article class="product-card" data-product-card="${esc(p.id)}"><div class="product-image-wrap" data-view="${esc(p.id)}">${p.video_url?`<video autoplay muted loop playsinline preload="metadata" poster="${esc(p.image_url)}" src="${esc(p.video_url)}"></video>`:`<img loading="lazy" src="${esc(p.image_url)}" alt="${esc(productTitle)}">`}<span class="product-tag">${esc(categoryLabel)}</span><button class="quick-view" aria-label="${esc(ui.alt)}">⌕</button></div><div class="product-info"><div class="product-category">${esc(subcategoryLabel||categoryLabel)}</div><h3>${esc(productTitle)}</h3><p class="product-desc">${esc(productDesc||ui.fallback)}</p><div class="product-bottom"><strong class="product-price">${p.price!=null?rm(p.price):ui.check}</strong><span class="product-market">Shopee MY</span></div><div class="product-clicks"><span>${esc(ui.today)}: <strong>${daily(p).toLocaleString("en-MY")}</strong></span><span>${esc(ui.total)}: <strong>${life(p).toLocaleString("en-MY")}</strong></span></div>${demo?`<span class="product-cta disabled">${esc(ui.preview)}</span>`:`<a class="product-cta" href="${dest}" target="_blank" rel="sponsored nofollow noopener">${esc(ui.view)}</a>`}</div></article>`;}
function render(){const sort=$("#sortSelect")?.value||"daily";let a=products.filter(p=>(filter==="ALL"||p.category===filter)&&(!category||p.category===category)&&(!subcategory||subcategory==="ALL"||p.subcategory===subcategory)&&inBudget(p)&&(!query||`${p.title} ${p.title_ms||""} ${p.description} ${p.description_ms||""} ${p.category} ${p.subcategory}`.toLowerCase().includes(query.toLowerCase())));a.sort((x,y)=>sort==="low"?x.price-y.price:sort==="high"?y.price-x.price:sort==="lifetime"?life(y)-life(x):sort==="new"?String(y.created_at||"").localeCompare(String(x.created_at||"")):daily(y)-daily(x));$("#productGrid").innerHTML=a.length?a.slice(0,shown).map(card).join(""):(false?'<div class="empty-state"><h3>Tiada produk yang sepadan buat masa ini.</h3><p>Cuba julat bajet atau kategori yang lain.</p></div>':'<div class="empty-state"><h3>No matching products yet.</h3><p>Try another budget or category.</p></div>');const liveTheme=window.HEMPIRES_THEME?.get?.()||{},lang="en",bm=lang==="ms";$("#resultsTitle").textContent=category?(bm?`${category==="SPORT"?"Sukan":category==="TRAVEL"?"Kembara":"Gajet"} pilihan.`:`${category} finds.`):(bm?"Pilihan menarik untuk anda.":(liveTheme.featuredTitle||"Discover good finds."));const b=(bm?{under50:"BAWAH RM50","51to100":"RM51–RM100",above100:"LEBIH RM100"}:{under50:"UNDER RM50","51to100":"RM51–RM100",above100:"ABOVE RM100"})[budget]||(bm?"SEMUA BAJET":"ALL BUDGETS");$("#resultsSummary").textContent=`${b}${category?" · "+(bm?(category==="SPORT"?"Sukan":category==="TRAVEL"?"Kembara":"Gajet"):category):""}${subcategory&&subcategory!=="ALL"?" · "+subcategory:""} · ${a.length} ${bm?"produk":"products"}`;$("#resultsEyebrow").textContent=sort==="daily"?(bm?"PALING BANYAK DIKLIK HARI INI · KEDUDUKAN PRODUK":"MOST CLICKED TODAY · PRODUCT RANKING"):(bm?"PILIHAN HEMPIRES EDIT":"THE HEMPIRES EDIT");$("#showMore").style.display=a.length>shown?"inline-flex":"none";}
document.querySelectorAll(".budget-card").forEach(b=>b.addEventListener("click",()=>{budget=b.dataset.budget;document.querySelectorAll(".budget-card").forEach(x=>x.classList.toggle("active",x===b));render();}));
document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>chooseCat(b.dataset.category)));
$("#subcatList").addEventListener("click",e=>{const b=e.target.closest("[data-subcat]");if(!b)return;subcategory=b.dataset.subcat;render();$("#results").scrollIntoView({behavior:"smooth"});});
$("#changeSelection").addEventListener("click",()=>{category="";subcategory="";$("#subcatPanel").hidden=true;document.querySelectorAll("[data-category]").forEach(x=>x.classList.remove("selected"));render();});
$("#sortSelect").addEventListener("change",render);document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x===b));render();}));
$("#clearFilters").addEventListener("click",()=>{budget="";category="";subcategory="";filter="ALL";query="";$("#searchInput").value="";$("#subcatPanel").hidden=true;document.querySelectorAll(".budget-card,[data-category]").forEach(x=>x.classList.remove("active","selected"));render();});
$("#showMore").addEventListener("click",()=>{shown+=12;render();});$("#viewTrending").addEventListener("click",()=>{$("#sortSelect").value="daily";render();});
$("#year").textContent=new Date().getFullYear();const panel=$("#searchPanel");$(".search-toggle").addEventListener("click",()=>{panel.classList.add("open");$("#searchInput").focus();});$("#closeSearch").addEventListener("click",()=>panel.classList.remove("open"));$("#searchInput").addEventListener("input",e=>{query=e.target.value;render();});$(".menu-toggle").addEventListener("click",()=>$(".main-nav").classList.toggle("open"));
$("#productGrid").addEventListener("click",e=>{const w=e.target.closest("[data-view]");if(w){const p=products.find(x=>x.id===w.dataset.view);if(p)openViewer(p);}});
function openViewer(p){imgs=[p.image_url,...(p.gallery||[])].filter(Boolean);imgIndex=0;setZoom(1);$("#viewer").classList.add("open");document.body.style.overflow="hidden";drawViewer();}
function drawViewer(){$("#viewerImage").src=imgs[imgIndex];$("#viewerImage").style.transform=`translate(${px}px,${py}px) scale(${zoom})`;$("#viewerCount").textContent=`${imgIndex+1} / ${imgs.length}`;$("#viewerThumbs").innerHTML=imgs.map((s,i)=>`<button class="${i===imgIndex?"active":""}" data-thumb="${i}"><img src="${s}" alt=""></button>`).join("");}
function setZoom(v){zoom=Math.max(1,Math.min(4,v));if(zoom===1)px=py=0;if(imgs.length)drawViewer();}
function closeViewer(){$("#viewer").classList.remove("open");document.body.style.overflow="";}
$("#viewerClose").addEventListener("click",closeViewer);$("#zoomIn").addEventListener("click",()=>setZoom(zoom+.35));$("#zoomOut").addEventListener("click",()=>setZoom(zoom-.35));$("#zoomReset").addEventListener("click",()=>setZoom(1));$("#viewerThumbs").addEventListener("click",e=>{const b=e.target.closest("[data-thumb]");if(b){imgIndex=+b.dataset.thumb;setZoom(1);}});$("#viewerImage").addEventListener("dblclick",()=>setZoom(zoom===1?2:1));
const stage=$("#viewerStage");stage.addEventListener("pointerdown",e=>{if(zoom>1){drag=true;last={x:e.clientX,y:e.clientY};stage.setPointerCapture(e.pointerId);}});stage.addEventListener("pointermove",e=>{if(drag&&last){px+=e.clientX-last.x;py+=e.clientY-last.y;last={x:e.clientX,y:e.clientY};$("#viewerImage").style.transform=`translate(${px}px,${py}px) scale(${zoom})`;}});stage.addEventListener("pointerup",()=>{drag=false;last=null;});stage.addEventListener("wheel",e=>{e.preventDefault();setZoom(zoom+(e.deltaY<0?.15:-.15));},{passive:false});stage.addEventListener("touchstart",e=>{if(e.touches.length===2){pinch=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);pinchZoom=zoom;}},{passive:true});stage.addEventListener("touchmove",e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);setZoom(pinchZoom*d/pinch);}},{passive:true});document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeViewer();panel.classList.remove("open");}});
window.addEventListener("hempires:language",()=>{render();const bm=false;const close=$("#viewerClose"),reset=$("#zoomReset");if(close)close.setAttribute("aria-label",bm?"Tutup paparan":"Close viewer");if(reset)reset.textContent=bm?"Tetapkan semula":"Reset";});
// Explicit, reliable header routing: keep SHOP, EXPLORE and DISCOVER distinct.
document.addEventListener("click",e=>{
  const link=e.target.closest("a[data-hempires-route]");
  if(!link)return;
  const route=link.dataset.hempiresRoute;
  const target=route==="shop"?"/shop":route==="explore"?"/explore":"/#discover";
  if(route){e.preventDefault();window.location.assign(target);}
},true);

// FIX: Jangan scroll ke Featured apabila pengguna datang melalui hasil carian.
load().then(()=>{
  if(!focusProduct && (location.pathname==="/shop"||location.pathname==="/shop/")){
    requestAnimationFrame(()=>document.querySelector("#featured")?.scrollIntoView({block:"start"}));
  }
});
