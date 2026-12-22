(()=>{
  const $=id=>document.getElementById(id);
  const stateSlug=name=>name.toLowerCase().replace(/\s+/g,'');
  const statePath=name=>'/explore/'+stateSlug(name);
  let selected="";
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const lang="en";
  const clickStats=x=>`<div class="product-clicks"><span>Clicks Today: <strong>${Number(x.daily_clicks||0).toLocaleString("en-MY")}</strong></span><span>Total Clicks: <strong>${Number(x.total_clicks||0).toLocaleString("en-MY")}</strong></span></div>`;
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
  async function applyLayout(){
    try{
      const r=await fetch("/api/explore-layout"),d=await r.json(),layout=d.layout||{};
      const map={hero:"exploreHero",states:"stateSection",destinations:"destinationSection"},main=$("exploreRoot");
      (layout.customSections||[]).forEach(x=>{
        let el=document.getElementById(x.id);
        if(!el){el=document.createElement("section");el.id=x.id;el.className="explore-custom-section";el.style.cssText="padding:34px 0";const h=document.createElement("h2");h.textContent=x.title||"Explore";const p=document.createElement("p");p.textContent=x.body||"";el.append(h,p);main.appendChild(el);}
        map[x.id]=x.id;
      });
      (layout.sections||["hero","states","destinations"]).forEach(k=>{const el=$(map[k]||k);if(el){el.hidden=(k==='destinations'&&!selected)||(layout.hidden||[]).includes(k);main.appendChild(el);}});
    }catch{}
  }

let catalogue={},expanded=false
const params=new URLSearchParams(location.search)
async function request(url){
 const r=await fetch(url,{cache:'no-store'})
 if(!r.ok)throw Error('Unavailable')
 return r.json()
}
const photo=(id,n=0)=>`/api/community/${encodeURIComponent(id)}/photos/${n}`
function byline(x){
 const social={Instagram:'<rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="5"/><circle cx="18" cy="6" r=".7"/>',Threads:'<path d="M21 9C20 0 5-1 4 10S11 24 17 21c6-4 2-11-5-9-5 1-3 6 1 5 4-1 4-13-4-9"/>',Facebook:'<path d="M14 22V13h3l1-4h-4V7q0-2 4-1V2Q9 0 9 8v1H6v4h3v9Z" fill="currentColor"/>'}
 return `<small><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-label="${esc(x.platform)}">${social[x.platform]||''}</svg>${esc(x.account)}</small><small>${new Date(x.published).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kuala_Lumpur'})}</small>`
}
async function showStories(all){
 const root=$('exploreRoot')
 if(all)root.innerHTML='<section class="shelf"><h2>Travel Stories</h2><div class="tiles" id="storyGrid"></div><button class="orange" id="moreStories" hidden>Load more stories</button></section>'
 const grid=$('storyGrid'),more=$('moreStories')
 let offset=0
 async function load(){
  if(more)more.disabled=true
  try{
   const d=await request(`/api/community?limit=${all?15:5}&offset=${offset}`)
   for(const x of d.stories){
    const fresh=Date.now()-Date.parse(x.published)<7*86400000
    grid.insertAdjacentHTML('beforeend',`<a href="/explore?story=${encodeURIComponent(x.id)}"><img loading="lazy" src="${photo(x.id)}" alt="">${fresh?'<mark>NEW</mark>':''}<b>${esc(x.title)}</b>${byline(x)}</a>`)
   }
   offset+=d.stories.length
   if(!offset)grid.innerHTML='<p class="notice">No published stories yet. Share your journey with us.</p>'
   if(more)more.hidden=!d.more
  }catch{grid.insertAdjacentHTML('beforeend','<p class="notice">Travel stories are temporarily unavailable.</p>')}
  finally{if(more)more.disabled=false}
 }
 if(more)more.onclick=load
 await load()
}
async function init(){
 const story=params.get('story'),slug=params.get('destination')||(params.get('focus')==='destination'&&params.get('slug')),article=params.get('article')||(params.get('focus')==='article'&&params.get('slug'))
 if(story){
  const {story:x}=await request('/api/community/'+encodeURIComponent(story))
  $('exploreRoot').innerHTML=`<article class="detail"><a href="/explore?stories=all">← Travel Stories</a><h1>${esc(x.title)}</h1>${byline(x)}<p>${esc(x.place||'')}</p><img src="${photo(x.id)}" alt="${esc(x.title)}"><p class="storyBody">${esc(x.body)}</p>${Array.from({length:x.photos-1},(_,j)=>`<img src="${photo(x.id,j+1)}" alt="" loading="lazy">`).join('')}</article>`
  return
 }
 if(params.has('stories'))return showStories(true)
 if(slug||article){$('destinationSection').hidden=false;return slug?showDestination(slug):showArticle(article)}
 catalogue=await request('/states.json')
 const segment=location.pathname.split('/')[2]
 const key=stateSlug(segment || params.get('state') || '')
 selected=Object.keys(catalogue).find(s=>stateSlug(s)===(key==='pulaupinang'?'penang':key))||''
 if(selected){
  const url=new URL(location.href)
  url.pathname=statePath(selected)
  url.searchParams.delete('state')
  history.replaceState(null,'',url)
  document.title='Explore '+selected+' | HEMPIRES'
 }
 expanded=Boolean(selected)
 function paint(){
  $('stateGrid').innerHTML=Object.entries(catalogue).slice(0,expanded?16:5).map(([s,x])=>`<a href="${statePath(s)}" data-state="${esc(s)}" aria-current="${selected===s?"page":"false"}"><img src="${esc(x.photo)}" alt="" loading="lazy"><b>${esc(s)}</b></a>`).join('')
  $('allStates').textContent=expanded?'Show Fewer ↑':'View All States →'
 }
 $('sources').innerHTML=Object.entries(catalogue).map(([s,x])=>`<a href="${esc(x.source)}" target="_blank" rel="noopener">${esc(s)} · Wikimedia Commons</a>`).join(' ')
 $('allStates').onclick=()=>{expanded=!expanded;paint()}
 await applyLayout()
 $('exploreRoot').append($('storySection'))
 paint()
 if(selected)await loadList()
 await showStories(false)
}
let serial=0
async function loadList(){
 const token=++serial
 $('destinationSection').hidden=false
 $('contentTitle').textContent='Explore '+selected
 $('contentGrid').textContent='Loading…'
 $('destinationSection').scrollIntoView({block:'start'})
 try{
  const data=await request('/api/explore?state='+encodeURIComponent(selected==='Penang'?'Pulau Pinang':selected))
  if(token!==serial)return
  $('contentGrid').innerHTML=[...(data.destinations||[]).map(x=>card(x)),...(data.articles||[]).map(x=>card(x,'article'))].join('')||'<p>No places published for this state yet.</p>'
 }catch{if(token===serial)$('contentGrid').textContent='Destinations are temporarily unavailable.'}
}
init().catch(()=>{$('exploreRoot').innerHTML='<p class="detail">This page is unavailable. <a href="/explore">Return to Explore</a></p>'})

})();
