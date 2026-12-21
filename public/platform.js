(()=>{
const removeLanguageSwitch=()=>{document.querySelectorAll('#langToggle').forEach(el=>el.remove());document.querySelectorAll('button,a,[role="button"]').forEach(el=>{const t=(el.textContent||'').replace(/\\s+/g,' ').trim().toUpperCase();if(t==='BM / EN'||t==='EN / BM'||t==='BM | EN'||t==='EN | BM')el.remove();});};
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',removeLanguageSwitch,{once:true});}else{removeLanguageSwitch();}
if(document.body)new MutationObserver(removeLanguageSwitch).observe(document.body,{childList:true,subtree:true});

const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
fetch("/api/features").then(r=>r.json()).then(d=>{const n=$("#seasonalNav");if(n){n.hidden=!d.features?.seasonalEnabled;if(d.features?.seasonalTitle)n.textContent=d.features.seasonalTitle;}});
let lang=("en");
const input=$("#searchInput"),out=$("#globalSearchResults");
const searchPanel=$("#searchPanel");
document.querySelectorAll(".search-toggle").forEach(btn=>btn.addEventListener("click",()=>{
 if(!searchPanel||!input)return;
 searchPanel.classList.add("open");
 searchPanel.setAttribute("aria-hidden","false");
 input.focus();
}));
const closeSearch=$("#closeSearch");
if(closeSearch)closeSearch.addEventListener("click",()=>{
 searchPanel?.classList.remove("open");
 searchPanel?.setAttribute("aria-hidden","true");
});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&searchPanel){searchPanel.classList.remove("open");searchPanel.setAttribute("aria-hidden","true");}
});
function applyHomeLanguage(){
 if(document.body?.classList.contains('refresh'))return;
 lang="en";
 const bm=lang==="ms";
 const put=(sel,txt)=>{const el=$(sel);if(el&&el.textContent!==txt)el.textContent=txt;};
 const html=(sel,txt)=>{const el=$(sel);if(el&&el.innerHTML!==txt)el.innerHTML=txt;};
 const map=bm?{
  ".hero-copy .eyebrow":"PILIHAN PENTING ANDA BERMULA DI SINI",
  ".hero-copy h1":"Cari pilihan anda.<br><em>Terokai lebih jauh.</em>",
  ".hero-copy>p":"Temui pilihan berguna untuk sukan, perjalanan dan teknologi harian. Pilih bajet, tentukan keperluan anda dan terokai produk di satu tempat.",
  ".hero-actions .btn":"Terokai katalog ↗", ".hero-actions .text-link":"Cara ia berfungsi ↓",
  "#introStrip p":"Kurang mencari. <b>Lebih banyak menemui.</b>", "#introStrip .strip-side":"PILIH BAJET. TEMUI PILIHAN ANDA.",
  ".hero-bottom span:first-child":"SUKAN / KEMBARA / GAJET", ".hero-bottom span:last-child":"SHOPEE MALAYSIA · MYR",
  "#howItWorks":"Cara ia berfungsi", "#subcatTitle":"Pilih subkategori", "#resultsSummary":"Pilih bajet dan kategori untuk melihat produk.",
  "#sortLabel":"Susun mengikut", "#closeSearch":"Tutup carian", "#viewerClose":"Tutup paparan", "#zoomReset":"Tetapkan semula",
  "#discover .section-heading .eyebrow":"CARA LEBIH MUDAH UNTUK MEMILIH",
  "#discover .section-heading h2":"Mulakan dengan <em>bajet anda.</em>",
  "#discover .section-heading>p":"Pilih julat harga dahulu.<br>Kemudian pilih perkara yang anda cari.",
  "#discover .step-label:not(.step-two) b":"Berapakah bajet anda?",
  "#discover .step-label:not(.step-two) small":"Pilih julat harga dalam Ringgit Malaysia",
  "#discover .step-two b":"Apa yang anda cari?", "#discover .step-two small":"Pilih kategori untuk teruskan",
  ".budget-card:nth-child(1) span":"BAWAH", ".budget-card:nth-child(2) span":"JULAT SEDERHANA", ".budget-card:nth-child(3) span":"MELEBIHI",
  ".budget-card:nth-child(1) small":"Pilihan harian", ".budget-card:nth-child(2) small":"Pilihan bijak harian", ".budget-card:nth-child(3) small":"Pilihan premium",
  ".sport-card b":"SUKAN", ".sport-card small":"Larian, latihan dan keperluan aktif.", ".sport-card i":"Terokai sukan ↗",
  ".travel-card b":"KEMBARA", ".travel-card small":"Kemas dengan bijak dan terokai lebih jauh.", ".travel-card i":"Terokai kembara ↗",
  ".gadget-card b":"GAJET", ".gadget-card small":"Teknologi berguna untuk kehidupan harian.", ".gadget-card i":"Terokai gajet ↗",
  "#subcatPanel .eyebrow":"03 / PERINCIKAN CARIAN", "#changeSelection":"Tukar pilihan ↗",
  "#resultsEyebrow":"PILIHAN HEMPIRES", "#resultsTitle":"Pilihan menarik untuk anda.", "#clearFilters":"Kosongkan pilihan ↗",
  ".filter-pill[data-filter='ALL']":"Semua pilihan", ".filter-pill[data-filter='SPORT']":"Sukan", ".filter-pill[data-filter='TRAVEL']":"Kembara", ".filter-pill[data-filter='GADGETS']":"Gajet",
  "#showMore":"Lihat lebih banyak pilihan ↗",
  ".catalogue-note":"Katalog Shopee Malaysia · Harga dan ketersediaan mungkin berubah. Semak maklumat terkini di halaman marketplace sebelum membeli.",
  "#trending .eyebrow":"APA YANG SEDANG DITEROKAI", "#trending h2":"Paling banyak diklik <em>hari ini.</em>",
  "#trending p":"Jumlah klik produk dikemas kini setiap hari. Klik menunjukkan minat, bukan pembelian atau jualan.", "#viewTrending":"Lihat pilihan popular ↗",
  "#manifesto .eyebrow":"CARA FIKIR HEMPIRES", "#manifesto h2":"Dunia sedang menanti.<br><em>Ayuh terokai.</em>",
  "#manifesto .manifesto-copy>p":"Daripada larian awal pagi hingga penerbangan seterusnya, HEMPIRES menghimpunkan pilihan praktikal untuk mereka yang suka meneroka.",
  "#manifesto .btn":"Cari pilihan seterusnya ↗", "#seoCopy .eyebrow":"TEROKAI BERSAMA HEMPIRES",
  "#seoCopy h2":"Cari produk mengikut <em>bajet anda.</em>",
  "#seoCopy>p":"HEMPIRES ialah katalog penemuan produk untuk pembeli di Malaysia. Terokai aksesori sukan, keperluan perjalanan dan gajet berguna mengikut julat harga, kemudian kunjungi halaman penjual untuk menyemak harga, butiran produk dan ketersediaan terkini.",
  ".footer-top>p":"Lebih aktif. Lebih meneroka.", ".footer-links a:nth-child(1)":"Terokai", ".footer-links a:nth-child(2)":"Tentang", ".footer-links a:nth-child(3)":"Privasi",
  ".footer-bottom span:nth-child(2)":"Pendedahan afiliasi: Kami mungkin menerima komisen daripada pembelian yang layak.", ".footer-bottom span:nth-child(3)":"Harga tertakluk kepada perubahan di marketplace."
 }:{
  ".hero-copy .eyebrow":"YOUR NEXT ESSENTIAL STARTS HERE", ".hero-copy h1":"Find your next.<br><em>Go beyond.</em>",
  ".hero-copy>p":"Explore useful finds for sport, travel and everyday tech. Choose your budget, pick what you need, and discover products in one place.",
  ".hero-actions .btn":"Explore the catalogue ↗", ".hero-actions .text-link":"How it works ↓",
  "#introStrip p":"Less searching. <b>More discovering.</b>", "#introStrip .strip-side":"CHOOSE YOUR BUDGET. FIND YOUR THING.",
  ".hero-bottom span:first-child":"SPORT / TRAVEL / GADGETS", ".hero-bottom span:last-child":"SHOPEE MALAYSIA · MYR",
  "#howItWorks":"How it works", "#subcatTitle":"Choose a subcategory", "#resultsSummary":"Choose a budget and category to browse products.",
  "#sortLabel":"Sort by", "#closeSearch":"Close search", "#viewerClose":"Close viewer", "#zoomReset":"Reset",
  "#discover .section-heading .eyebrow":"A BETTER WAY TO BROWSE", "#discover .section-heading h2":"Start with your <em>budget.</em>",
  "#discover .section-heading>p":"Pick a price range first.<br>Then choose what you're looking for.",
  ".budget-card:nth-child(1) span":"UNDER", ".budget-card:nth-child(2) span":"MID RANGE", ".budget-card:nth-child(3) span":"ABOVE",
  "#discover .step-label:not(.step-two) b":"What's your budget?", "#discover .step-label:not(.step-two) small":"Choose a price range in Malaysian Ringgit",
  "#discover .step-two b":"What are you looking for?", "#discover .step-two small":"Choose a category to continue",
  ".budget-card:nth-child(1) small":"Everyday finds", ".budget-card:nth-child(2) small":"Smart everyday picks", ".budget-card:nth-child(3) small":"Premium picks",
  ".sport-card b":"SPORT", ".sport-card small":"Training, running and active essentials.", ".sport-card i":"Explore sport ↗",
  ".travel-card b":"TRAVEL", ".travel-card small":"Pack smarter and explore further.", ".travel-card i":"Explore travel ↗",
  ".gadget-card b":"GADGETS", ".gadget-card small":"Useful tech for everyday life.", ".gadget-card i":"Explore gadgets ↗",
  "#subcatPanel .eyebrow":"03 / REFINE YOUR SEARCH", "#changeSelection":"Change selection ↗",
  "#resultsEyebrow":"THE HEMPIRES EDIT", "#resultsTitle":"Discover good finds.", "#clearFilters":"Clear selection ↗",
  ".filter-pill[data-filter='ALL']":"All finds", ".filter-pill[data-filter='SPORT']":"Sport", ".filter-pill[data-filter='TRAVEL']":"Travel", ".filter-pill[data-filter='GADGETS']":"Gadgets",
  "#showMore":"Explore more finds ↗",
  ".catalogue-note":"Shopee Malaysia catalogue · Prices and availability may change. Check the marketplace listing before purchasing.",
  "#trending .eyebrow":"WHAT PEOPLE ARE EXPLORING", "#trending h2":"Most clicked <em>today.</em>",
  "#trending p":"Product-level click counts, refreshed daily. Clicks show interest, not purchases or sales.", "#viewTrending":"Explore trending ↗",
  "#manifesto .eyebrow":"THE HEMPIRES MINDSET", "#manifesto h2":"Life is out there.<br><em>Go meet it.</em>",
  "#manifesto .manifesto-copy>p":"From early morning miles to your next boarding call, HEMPIRES brings together practical finds for people who would rather be out there.",
  "#manifesto .btn":"Find your next essential ↗", "#seoCopy .eyebrow":"DISCOVER WITH HEMPIRES",
  "#seoCopy h2":"Find products that fit <em>your budget.</em>",
  "#seoCopy>p":"HEMPIRES is a product discovery catalogue for shoppers in Malaysia. Browse sport accessories, travel essentials and useful gadgets by price range, then visit the marketplace listing to check the latest price, product details and availability.",
  ".footer-top>p":"Move more. Explore more.", ".footer-links a:nth-child(1)":"Discover", ".footer-links a:nth-child(2)":"About", ".footer-links a:nth-child(3)":"Privacy",
  ".footer-bottom span:nth-child(2)":"Affiliate disclosure: We may earn a commission from qualifying purchases.", ".footer-bottom span:nth-child(3)":"Prices subject to marketplace changes."
 };
 Object.entries(map).forEach(([sel,txt])=>{if(txt.includes("<"))html(sel,txt);else put(sel,txt)});
 const howLink=$(".hero-actions .text-link");if(howLink)howLink.textContent=bm?"Cara ia berfungsi ↓":"How it works ↓";
 const searchClose=$("#closeSearch");if(searchClose)searchClose.setAttribute("aria-label",bm?"Tutup carian":"Close search");
 const viewerClose=$("#viewerClose");if(viewerClose)viewerClose.setAttribute("aria-label",bm?"Tutup paparan":"Close viewer");
 const sortSelect=$("#sortSelect");if(sortSelect){const labels=bm?["Paling banyak diklik hari ini","Paling banyak diklik keseluruhan","Harga: rendah ke tinggi","Harga: tinggi ke rendah","Ketibaan baharu"]:["Most clicked today","Most clicked overall","Price: low to high","Price: high to low","New arrivals"];[...sortSelect.options].forEach((o,i)=>{if(labels[i])o.textContent=labels[i];});}
 const nav=document.querySelectorAll('.main-nav a');if(nav[0])nav[0].textContent='SHOP';if(nav[1])nav[1].textContent=bm?'TEROKAI':'EXPLORE';
 const cta=$('.header-cta');if(cta)cta.textContent=bm?'Terokai ↗':'Discover ↗';
 if(input)input.placeholder=bm?'Cari produk, destinasi dan panduan…':'Search products, destinations and guides…';
 
 // Force budget-card copy from the active language after theme/customization updates.
 const budgetCopy=bm
  ? [["BAWAH","Pilihan harian"],["JULAT SEDERHANA","Pilihan bijak harian"],["MELEBIHI","Pilihan premium"]]
  : [["UNDER","Everyday finds"],["MID RANGE","Smart everyday picks"],["ABOVE","Premium picks"]];
 document.querySelectorAll(".budget-card").forEach((card,i)=>{
  const copy=budgetCopy[i]; if(!copy)return;
  const label=card.querySelector("span"); if(label)label.textContent=copy[0];
  const description=card.querySelector("small"); if(description)description.textContent=copy[1];
 });
 document.documentElement.lang=bm?'ms-MY':'en-MY';
}

applyHomeLanguage();
window.addEventListener("hempires:theme-applied",applyHomeLanguage);
window.addEventListener("hempires:language",applyHomeLanguage);
// Theme rendering and dynamic homepage updates can replace translated text.
// Re-apply the selected language after those updates; setters are idempotent.
let languageRepairQueued=false;
const languageRepairObserver=new MutationObserver(()=>{
 if(languageRepairQueued)return;
 languageRepairQueued=true;
 requestAnimationFrame(()=>{languageRepairQueued=false;applyHomeLanguage();});
});
if(document.body&&!document.body.classList.contains("refresh"))languageRepairObserver.observe(document.body,{subtree:true,childList:true,characterData:true});


if(!input||!out)return;
let timer=0,last="";
function group(title,items,kind){if(!items?.length)return "";const translated=lang==="ms"?({Products:"Produk",Destinations:"Destinasi",Articles:"Artikel"}[kind]||title):({Products:"Products",Destinations:"Destinations",Articles:"Articles"}[kind]||title);return `<section class="search-group"><h3>${translated}</h3>${items.map(x=>{const name=kind==="Products"?(lang==="ms"?(x.title_ms||x.title):(x.title||x.title_ms)):(lang==="ms"?(x.title_ms||x.title_en):(x.title_en||x.title_ms));const href=kind==="Products"?`/shop?focusProduct=${encodeURIComponent(x.id)}`:kind==="Destinations"?`/explore?focus=destination&slug=${encodeURIComponent(x.slug)}`:`/explore?focus=article&slug=${encodeURIComponent(x.slug)}`;return `<a href="${href}"><img src="${esc(x.image_url||"")}" alt=""><span><b>${esc(name)}</b><small>${esc(x.state||(x.category==="TRAVEL"?"TRAVEL GEAR":x.category)||kind)}</small></span></a>`}).join("")}</section>`}
input.addEventListener("input",()=>{
 clearTimeout(timer);const q=input.value.trim();if(q.length<2){out.innerHTML="";return;}
 timer=setTimeout(async()=>{if(q===last)return;last=q;out.innerHTML="<p>Searching HEMPIRES…</p>";try{const r=await fetch("/api/search?q="+encodeURIComponent(q)),d=await r.json();out.innerHTML=group("PRODUCTS",d.products,"Products")+group("DESTINATIONS",d.destinations,"Destinations")+group("TRAVEL GUIDES",d.articles,"Articles")+
(d.travelLinks?.length?`<section class="search-group"><h3>TRAVEL BOOKING</h3>${d.travelLinks.map(x=>`<a href="/go/travel/${encodeURIComponent(x.id)}" target="_blank" rel="sponsored nofollow"><span><b>${esc(lang==="ms"?(x.label_ms||x.label_en):x.label_en)}</b><small>${esc(x.partner||x.link_type)}</small></span></a>`).join("")}</section>`:"")+
(d.seasonalItems?.length?`<section class="search-group"><h3>SEASONAL</h3>${d.seasonalItems.map(x=>`<a href="/seasonal"><img src="${esc(x.image_url||"")}" alt=""><span><b>${esc(x.title)}</b><small>${esc(x.category)}</small></span></a>`).join("")}</section>`:"")||"<p>No results found.</p>";}catch{out.innerHTML="<p>Search is temporarily unavailable.</p>";}},220);
});
const searchParams=new URLSearchParams(location.search),query=searchParams.get("q"),hasTarget=searchParams.has("focusProduct")||(searchParams.has("focus")&&searchParams.has("slug"));if(query&&input&&!hasTarget){$("#searchPanel")?.classList.add("open");input.value=query;input.dispatchEvent(new Event("input"));}
})();(()=>{
  const year=document.getElementById("year");
  if(year)year.textContent=new Date().getFullYear();
  const today=document.getElementById("visitToday"),week=document.getElementById("visitWeek"),yearCount=document.getElementById("visitYear");
  if(!today&&!week&&!yearCount)return;
  fetch("/api/site-visits",{method:"POST",cache:"no-store"}).then(r=>r.ok?fetch("/api/site-visits",{cache:"no-store"}):Promise.reject()).then(r=>r.ok?r.json():Promise.reject()).then(d=>{
    if(today)today.textContent=Number(d.today||0).toLocaleString("en-MY");
    if(week)week.textContent=Number(d.week||0).toLocaleString("en-MY");
    if(yearCount)yearCount.textContent=Number(d.year||0).toLocaleString("en-MY");
  }).catch(()=>{
    if(today)today.textContent="—";
    if(week)week.textContent="—";
    if(yearCount)yearCount.textContent="—";
  });
})();


