const paths = {
  overview:'M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9',
  history:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  food:'M3 3v6q0 4 4 4t4-4V3M7 3v19M20 22V2q-6 4-5 12h5',
  culture:'M16 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2h11ZM14 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M18 5q5 3 0 6m1 4q4 1 3 6h-3M4 6q-4 2 0 5M3 15q-2 0-2 5',
  architecture:'M2 8 12 2l10 6v1H2ZM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  area:'M1 20 8 7l4 6 4-9 7 16ZM12 13l2 3',
  heart:'M12 21 3 12C-3 5 7 0 12 6c5-6 15-1 9 6Z',
  calendar:'M3 5h18v16H3ZM7 2v6m10-6v6M3 11h18',
  next:'m9 5 7 7-7 7'
}
const icon = id => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`
const title = s => s[0].toUpperCase()+s.slice(1)
const image = key => '/guides/'+key+'.webp'
const safe = url => {
  try {
    const u = new URL(url)
    return u.protocol==='https:' && !u.username && !u.password
  } catch { return false }
}
function stateFooter(){
  return `<footer class="guide-foot"><a class="wordmark" href="/">HEMPIRES<small>RUN &amp; GO</small></a>
  <p>Hotel information, prices, ratings and availability are provided by our booking partners and may change without notice. Please verify all details before booking.</p>
  <p><strong>Affiliate Disclosure:</strong> HEMPIRES may earn a commission from qualifying bookings made through our affiliate links, at no additional cost to you.</p></footer>`
}

export async function renderState({slug,root,request,esc,photo}){
  const d=await request('/guides/'+slug+'.json')
  const css=document.createElement('link')
  css.rel='stylesheet'
  css.href='/guides/state.css'
  await new Promise((resolve,reject)=>{
    css.onload=resolve
    css.onerror=reject
    document.head.append(css)
  })
  const name=esc(d.name)
  const tabs=['overview',...d.topics.map(t=>t.id)]
  const stat=(key,label,value,note='')=>`<div>${icon(key)}<span>${label}</span><b>${value}</b><small>${note}</small></div>`
  const card=(t)=>`<a href="#${t.id}"><img src="${image(t.image)}" alt=""><span>${icon(t.id)}${title(t.id)}${icon('next')}</span></a>`
  const source=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`
  function references(topic){
    const photo=d.credits[topic?.image||d.hero]
    const links=[source(d.sources.tourism,'Tourism Malaysia')]
    if(!topic) links.push(source(d.sources.population,'OpenDOSM'),source(d.sources.area,'DOSM land area'))
    if(topic?.reference) links.push(source(topic.reference.url,topic.reference.label))
    return `<div class="guide-refs">Sources · ${links.join(' · ')}<br>Photo · ${source(photo.url,photo.author)} (${esc(photo.license)})</div>`
  }
  const credit=({url,author,license})=>{
    const match=license.match(/^CC (BY(?:-SA)?) ([\d.]+)/)
    const link=match?source('https://creativecommons.org/licenses/'+match[1].toLowerCase()+'/'+match[2]+'/',license):esc(license)
    return `<li>${source(url,decodeURIComponent(url.split('File:')[1]).replaceAll('_',' '))} · ${esc(author)} · ${link}</li>`
  }
  const disclosure=topic=>{
    const links=[[d.sources.tourism,'Tourism Malaysia'],[d.sources.flag,'Flag']]
    if(topic){
      if(topic.reference) links.push([topic.reference.url,topic.reference.label])
      if(topic.id==='food') links.push([d.sources.food,'Cuisine'])
    }else{
      links.push([d.sources.guide,'State background'],[d.sources.readMore,'Further reading'],[d.sources.capitals,'Capitals'],[d.sources.population,'OpenDOSM population'],[d.sources.area,'DOSM area'])
    }
    const images=[...new Set([d.hero,...(topic?[topic.image]:d.topics.map(t=>t.image))])].map(key=>d.credits[key]).filter(Boolean)
    return `<summary>Sources &amp; image credits</summary>${links.filter(([url,label])=>url&&label).map(([url,label])=>source(url,label)).join(' · ')}<ul>${images.map(credit).join('')}</ul>Images from Wikimedia Commons, resized and cropped for display. ShareAlike images retain their respective licences.`
  }
  const section=(id,heading)=>`<section class="guide-block" id="${id}"><div class="guide-row"><h2>${heading} ${name}</h2><button hidden type="button">See More ›</button></div><div class="guide-list" aria-live="polite"></div></section>`
  document.body.classList.add('state-view')
  document.querySelector('.endline').outerHTML=stateFooter()
  root.classList.add('guide')
  root.innerHTML=`
    <section class="guide-hero">
      <img src="${image(d.hero)}" fetchpriority="high" alt="">
      <div><nav aria-label="Breadcrumb"><a href="/explore">Explore</a> › <a href="/explore#stateSection">Malaysia</a> › <span aria-current="page">${name}</span></nav>
      <h1 aria-label="${name}">${name.split(' ')[0]} <img src="/guides/${slug}.png" alt="Flag of ${name}">${name.includes(' ')?'<br>'+name.slice(name.indexOf(' ')+1):''}</h1>
      <p>${esc(d.tagline)}</p></div>
    </section>
    <nav class="guide-tabs" aria-label="Explore ${name}">${tabs.map(k=>`<a href="#${k}">${icon(k)}${title(k)}</a>`).join('')}</nav>
    <div class="guide-main">
      <section class="guide-overview">
        <div><h2>About ${name}</h2><p>${esc(d.about)}</p>${references()}</div>
        <aside>${stat('pin',d.territory?'Main city':'Capital',esc(d.capital))}${stat('culture','Population',d.population.toLocaleString('en-GB'),'As at '+d.year)}${stat('area','Area','≈ '+Math.round(d.area).toLocaleString('en-GB')+' km²')}</aside>
      </section>
      <div class="guide-topics">${d.topics.map(card).join('')}</div>
      <section class="guide-detail" aria-live="polite" hidden></section>
      ${section('guide-hotels','Recommended Hotels in')}
      ${section('guide-stories','Travel Stories in')}
      <details class="guide-credit">${disclosure()}</details>
    </div>`
  root.hidden=false
  const nav=root.querySelector('.guide-tabs')
  const detail=root.querySelector('.guide-detail')
  function change(scroll){
    const key=location.hash.slice(1)
    const t=d.topics.find(t=>t.id===key)
    const creditDisclosure=root.querySelector('.guide-credit')
    const creditPage=(t?.id||'overview').toLowerCase().replace(/[\s_]+/g,'-')
    const showCredit=['overview','history','food','culture','architecture','map','places-of-interest','places','poi','transport','shopping'].includes(creditPage)
    creditDisclosure.hidden=!showCredit
    creditDisclosure.style.display=showCredit?'':'none'
    creditDisclosure.open=false
    creditDisclosure.innerHTML=showCredit?disclosure(t):''
    for(const a of nav.querySelectorAll('a'))a.setAttribute('aria-current',a.hash==='#'+(t?key:'overview')?'page':'false')
    detail.hidden=!t
    root.querySelector('.guide-overview').hidden=!!t
    root.querySelector('.guide-topics').hidden=!!t
    if(t)detail.innerHTML=`<img src="${image(t.image)}" alt=""><div><h2>${title(key)} in ${name}</h2><h3>${esc(t.heading)}</h3><p>${esc(t.text)}</p><p>${esc(t.tip)}</p>${references(t)}<a href="#overview">‹ Back to overview</a></div>`
    if(scroll)nav.scrollIntoView({block:'start'})
  }
  change(!!location.hash)
  window.addEventListener('hashchange',()=>change(true))
  function list(id,items,limit,render,empty){
    const section=root.querySelector('#guide-'+id),button=section.querySelector('button'),box=section.querySelector('.guide-list')
    function paint(all){
      box.innerHTML=items.length?items.slice(0,all?items.length:limit).map(render).join(''):empty
      button.hidden=items.length<=limit
      button.textContent=all?'Show Less ‹':'See More ›'
      button.setAttribute('aria-expanded',String(all))
      section.classList.toggle('expanded',all)
      button.onclick=()=>paint(!all)
    }
    paint(false)
  }
  const favKey=id=>'hempires.hotel.'+slug+'.'+id
  function hotel(h){
    let liked=false
    try{liked=localStorage.getItem(favKey(h.id))==='1'}catch{}
    const partner=safe(h.affiliateUrl)
    return `<article><img src="${esc(h.image)}" alt="${esc(h.name)}" referrerpolicy="no-referrer" loading="lazy">
      <div class="stay-meta">${h.stars?esc(h.stars)+' ★':''} ${h.tier==='Budget'?' · Budget':''}</div>
      <button type="button" data-fav="${esc(h.id)}" aria-label="Favourite ${esc(h.name)}" aria-pressed="${liked}">${icon('heart')}</button>
      <h3>${esc(h.name)}</h3><details class="stay-address"><summary>${icon('pin')}${esc(h.location)} ▾</summary>${esc(h.address||h.location)}</details>
      ${h.rating!=null?`<span><strong>${esc(h.rating)}/10</strong> ${h.reviews!=null?'('+esc(h.reviews.toLocaleString('en-GB'))+' reviews)':''}</span>`:''}
      <p>${h.priceMYR>0?'From <strong>RM'+esc(h.priceMYR)+'</strong> / night':'Check current rates'}</p>
      <a href="${esc(partner?h.affiliateUrl:h.url)}" target="_blank" rel="noopener noreferrer${partner?' sponsored':''}">${partner?'Booking Now':'View on Trip.com'} ${icon('next')}</a></article>`
  }
  const stays=d.hotels.filter(h=>safe(h.affiliateUrl)||(safe(h.url)&&new URL(h.url).origin==='https://my.trip.com'&&new URL(h.url).pathname.includes('hotel-detail-'+h.id+'/')))
  const bar=document.createElement('div')
  bar.className='stay-filters'
  const filters=[['tier','All categories',['4–5 stars','1–3 stars','Budget']],['segment','All prices',['Under RM100','RM100–199','RM200–349','RM350+']]]
  for(const [field,label,values] of filters){
    const select=document.createElement('select')
    select.setAttribute('aria-label',label==='All prices'?'Price per night':'Hotel category')
    select.name=field
    select.add(new window.Option(label,''))
    for(const value of values)if(stays.some(h=>h[field]===value))select.add(new window.Option(value,value))
    bar.append(select)
  }
  const note=document.createElement('small')
  note.setAttribute('aria-live','polite')
  bar.append(note)
  if(stays.length)root.querySelector('#guide-hotels .guide-list').before(bar)
  function filterHotels(){
    const filtered=stays.filter(h=>Array.from(bar.querySelectorAll('select')).every(el=>!el.value||h[el.name]===el.value))
    const date=stays.find(h=>h.checked)?.checked
    note.textContent=filtered.length+' of '+stays.length+' hotels'+(date?' · Trip.com Malaysia · Rates checked '+new Date(date).toLocaleDateString('en-GB',{timeZone:'Asia/Kuala_Lumpur',day:'numeric',month:'short',year:'numeric'})+' · Prices may change.':'')
    list('hotels',filtered,3,hotel,stays.length?'<p>No hotels match both filters. Try another price or category.</p>':'<p>Hotel recommendations are coming soon.</p>')
  }
  bar.onchange=filterHotels
  filterHotels()
  root.querySelector('#guide-hotels').onclick=e=>{
    const b=e.target.closest('[data-fav]')
    if(!b)return
    const on=b.getAttribute('aria-pressed')!=='true'
    b.setAttribute('aria-pressed',String(on))
    try{localStorage.setItem(favKey(b.dataset.fav),on?'1':'0')}catch{}
  }
  const story=s=>`<a href="${esc(s.url)}" class="guide-story"><img loading="lazy" src="${esc(s.cover)}" alt="">
    <div><small>${esc(s.category||'Travel Story')}</small><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p>
    <span>${icon('calendar')}${new Date(s.published).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kuala_Lumpur'})}</span></div>${icon('next')}</a>`
  const stories=d.stories.filter(s=>safe(s.url)||/^\/explore\?story=/.test(s.url))
  const aliases=[d.name,d.name==='Penang'?'Pulau Pinang':d.name==='Melaka'?'Malacca':d.name].map(x=>x.toLowerCase())
  const matches=x=>x.place?.toLowerCase().split(',').some(p=>aliases.includes(p.trim().replace(/^w\.p\.\s*/,'')))
  let empty='<button type="button" data-share="story">Share your travel story ›</button>'
  try{
    let offset=0
    while(true){
      const page=await request('/api/community?limit=20&offset='+offset)
      for(const x of page.stories.filter(matches)){
        const url='/explore?story='+encodeURIComponent(x.id)
        if(!stories.some(s=>s.url===url))stories.push({...x,url,cover:photo(x.id),description:x.body.length>140?x.body.slice(0,137)+'…':x.body})
      }
      if(!page.more||!page.stories.length)break
      offset+=page.stories.length
    }
  }catch{empty='<p>Travel stories are temporarily unavailable.</p>'}
  list('stories',stories.sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)),1,story,empty)
}
