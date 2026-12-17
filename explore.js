(()=>{
  const $=id=>document.getElementById(id);
  const states=["Kedah","Kelantan","Terengganu","Pahang","Perlis","Pulau Pinang","Perak","Selangor","Negeri Sembilan","Melaka","Johor","Kuala Lumpur","Putrajaya","Labuan","Sabah","Sarawak"];
  let selected="";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const lang="en";
  const clickStats=x=>`<div class="product-clicks"><span>Clicks Today: <strong>${Number(x.daily_clicks||0).toLocaleString("en-MY")}</strong></span><span>Total Clicks: <strong>${Number(x.total_clicks||0).toLocaleString("en-MY")}</strong></span></div>`;
  function stateList(){
    $("stateGrid").innerHTML=states.map(s=>`<button type="button" class="state-chip ${selected===s?"active":""}" data-state="${esc(s)}" aria-pressed="${selected===s}">${esc(s)}</button>`).join("");
  }
  function card(x,type="destination"){
    const title=x.title_en||x.title_ms||"Malaysia";
    const summary=x.summary_en||x.summary_ms||"Discover more with HEMPIRES.";
    const url=type==="destination"?`/explore?destination=${encodeURIComponent(x.slug)}`:`/explore?article=${encodeURIComponent(x.slug)}`;
    const label=type==="destination"?"DESTINATION":"TRAVEL STORY";
    return `<article class="product-card travel-card" data-content-slug="${esc(x.slug)}"><div class="product-image-wrap"><img loading="lazy" src="${esc(x.image_url||"")}" alt="${esc(title)}" onerror="this.style.display='none'"><span class="product-tag">${esc(x.state||"MALAYSIA")}</span></div><div class="product-info"><div class="product-category">${label} · ${esc(x.state||"MALAYSIA")}</div><h3>${esc(title)}</h3><p class="product-desc">${esc(summary)}</p>${clickStats(x)}<a class="product-cta" href="${url}">Explore more ↗</a></div></article>`;
  }
  function relatedMarkup(items){
    if(!items?.length)return "";
    return `<section style="margin-top:36px"><h2>Related products</h2><div class="content-grid">${items.map(p=>`<article class="product-card"><div class="product-image-wrap"><img src="${esc(p.image_url||"")}" alt="${esc(p.title||p.title_ms||"")}"></div><div class="product-info"><div class="product-category">${esc(p.category==="TRAVEL"?"TRAVEL GEAR":(p.category||""))}</div><h3>${esc(p.title||p.title_ms||"")}</h3><p>${p.price==null?"":new Intl.NumberFormat("en-MY",{style:"currency",currency:"MYR"}).format(p.price)}</p><a class="product-cta" href="/go/${encodeURIComponent(p.id)}" target="_blank" rel="sponsored nofollow noopener">View product ↗</a></div></article>`).join("")}</div></section>`;
  }
  async function showDestination(slug){
    const r=await fetch("/api/destination/"+encodeURIComponent(slug));
    const d=await r.json();
    if(!r.ok){$("contentGrid").innerHTML='<div class="empty">Destination not found.</div>';return;}
    const x=d.destination;
    $("exploreRoot").innerHTML=`<article class="detail"><div class="eyebrow">${esc(x.state)} · DESTINATION</div><h1>${esc(x.title_en||x.title_ms)}</h1>${clickStats(x)}<img src="${esc(x.image_url||"")}" alt="${esc(x.title_en||x.title_ms)}">${x.video_url?`<video controls playsinline preload="metadata" style="width:100%;max-height:420px;margin-top:14px" src="${esc(x.video_url)}"></video>`:""}${(x.gallery||[]).length?`<div class="content-grid" style="margin:18px 0">${x.gallery.map(u=>`<img src="${esc(u)}" alt="${esc(x.title_en||x.title_ms)}" style="width:100%;height:150px;object-fit:cover">`).join("")}</div>`:""}<p>${esc(x.summary_en||x.summary_ms||"")}</p><div class="detail-body">${esc(x.body_en||x.body_ms||"")}</div>${relatedMarkup(d.relatedProducts)}<div class="link-list"><h2>Stay &amp; book</h2>${(d.links||[]).map(l=>`<a href="/go/travel/${encodeURIComponent(l.id)}" target="_blank" rel="sponsored nofollow noopener">${esc(l.label_en||l.label_ms)} ↗</a>`).join("")}</div><p><a href="/explore">← Explore Malaysia</a></p></article>`;
  }
  async function showArticle(slug){
    const r=await fetch("/api/article/"+encodeURIComponent(slug));
    const d=await r.json();
    if(!r.ok){$("contentGrid").innerHTML='<div class="empty">Travel story not found.</div>';return;}
    const x=d.article;
    $("exploreRoot").innerHTML=`<article class="detail"><div class="eyebrow">${esc(x.state)} · TRAVEL STORY</div><h1>${esc(x.title_en||x.title_ms)}</h1>${clickStats(x)}<img src="${esc(x.image_url||"")}" alt="${esc(x.title_en||x.title_ms)}"><p>${esc(x.summary_en||x.summary_ms||"")}</p><div class="detail-body">${esc(x.body_en||x.body_ms||"")}</div>${relatedMarkup(d.relatedProducts)}<p><a href="/explore">← Explore Malaysia</a></p></article>`;
  }
  async function loadList(){
    const params=new URLSearchParams(location.search);
    const focus=params.get("focus"),slug=params.get("slug");
    const url="/api/explore"+(selected?"?state="+encodeURIComponent(selected):"");
    const r=await fetch(url,{cache:"no-store"});
    const d=await r.json();
    const items=d.destinations||[];
    $("contentGrid").innerHTML=items.length?items.map(x=>card(x,"destination")).join(""):'<div class="empty">No places published for this state yet.</div>';
    $("contentTitle").textContent=selected?`Explore ${selected}`:"";
    if(focus&&slug){
      requestAnimationFrame(()=>{
        const target=$("contentGrid").querySelector(`[data-content-slug="${CSS.escape(slug)}"]`);
        if(target){target.scrollIntoView({behavior:"smooth",block:"center"});target.classList.add("search-focus");setTimeout(()=>target.classList.remove("search-focus"),2200);}
      });
    }
  }
  async function applyLayout(){
    try{
      const r=await fetch("/api/explore-layout"),d=await r.json(),layout=d.layout||{};
      const map={hero:"exploreHero",states:"stateSection",destinations:"destinationSection"},main=$("exploreRoot");
      (layout.customSections||[]).forEach(x=>{
        let el=document.getElementById(x.id);
        if(!el){el=document.createElement("section");el.id=x.id;el.className="explore-custom-section";el.style.cssText="padding:34px 0";const h=document.createElement("h2");h.textContent=x.title||"Explore";const p=document.createElement("p");p.textContent=x.body||"";el.append(h,p);main.appendChild(el);}
        map[x.id]=x.id;
      });
      (layout.sections||["hero","states","destinations"]).forEach(k=>{const el=$(map[k]||k);if(el){el.hidden=(layout.hidden||[]).includes(k);main.appendChild(el);}});
    }catch{}
  }
  $("stateGrid").addEventListener("click",e=>{
    const b=e.target.closest("[data-state]");if(!b)return;
    selected=b.dataset.state===selected?"":b.dataset.state;
    stateList();
    loadList();
  });
  $("searchBtn").addEventListener("click",()=>{const q=$("travelSearch").value.trim();if(q)location.href="/?q="+encodeURIComponent(q);});
  $("travelSearch").addEventListener("keydown",e=>{if(e.key==="Enter")$("searchBtn").click();});
  $("year").textContent=new Date().getFullYear();
  stateList();
  const params=new URLSearchParams(location.search);
  const destination=params.get("destination");
  const article=params.get("article")||(params.get("focus")==="article"?params.get("slug"):"");
  applyLayout();
  if(destination)showDestination(destination);else if(article)showArticle(article);else loadList();
})();
