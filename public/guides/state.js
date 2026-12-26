const paths = {
  accommodation:'M2 20V5m0 12h20v3m0-3v-5a3 3 0 0 0-3-3h-8v8M8 11a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  transport:'M5 18V6Q5 3 9 3h6q4 0 4 3v12H5Zm0-6h14M8 15h1m6 0h1M8 18l-2 3m10-3 2 3',
  map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
  shopping:'M4 8h16l1 13H3ZM8 10V6a4 4 0 0 1 8 0v4',
  down:'m6 9 6 6 6-6',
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
  const extra=['map','architecture']
  const labels={'guide-hotels':'Accommodation',map:'Place of Interest',places:'Places of Interest'}
  const link=k=>`<a href="#${k}">${icon(k==='guide-hotels'?'accommodation':k==='places'?'pin':k)}${labels[k]||title(k)}</a>`
  const stat=(key,label,value,note='')=>`<div>${icon(key)}<span>${label}</span><b>${value}</b><small>${note}</small></div>`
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
    <nav class="guide-tabs" aria-label="Explore ${name}">
      <div class="guide-first">${['overview','history','food','guide-hotels','transport'].map(link).join('')}
        <button type="button" aria-controls="guide-more" aria-expanded="false"><span>Show more</span>${icon('down')}</button>
      </div>
      <div id="guide-more" inert><div>${extra.map(link).join('')}</div></div>
    </nav>
    <div class="guide-main">
      <section class="guide-overview">
        <div><h2>About ${name}</h2><p>${esc(d.about)}</p>${references()}<a class="all-stops" href="#map">View the ${name} map →</a></div>
        <aside>${stat('pin',d.territory?'Main city':'Capital',esc(d.capital))}${stat('culture','Population',d.population.toLocaleString('en-GB'),'As at '+d.year)}${stat('area','Area','≈ '+Math.round(d.area).toLocaleString('en-GB')+' km²')}</aside>
      </section>
      <section class="guide-detail" aria-live="polite" hidden></section>
      ${section('guide-hotels','Recommended Hotels in')}
      ${section('guide-stories','Travel Stories in')}
      <details class="guide-credit"><summary>Sources &amp; image credits</summary>
      ${source(d.sources.tourism,'Tourism Malaysia')} · ${source(d.sources.guide,'State background')} · ${source(d.sources.readMore,'Further reading')} · ${source(d.sources.food,'Cuisine')} · ${source(d.sources.capitals,'Capitals')} · ${source(d.sources.population,'OpenDOSM population')} · ${source(d.sources.area,'DOSM area (Table 1.13)')} · ${source(d.sources.flag,'Flag')}
      <ul>${Object.values(d.credits).map(credit).join('')}</ul>Images from Wikimedia Commons, resized and cropped for display. ShareAlike images retain their respective licences.</details>
    </div>`
  root.hidden=false
  const nav=root.querySelector('.guide-tabs')
  const detail=root.querySelector('.guide-detail')
const toggle=nav.querySelector('button'),more=nav.querySelector('#guide-more')
  function expand(open){
    toggle.setAttribute('aria-expanded',String(open))
    toggle.querySelector('span').textContent=open?'Show less':'Show more'
    more.toggleAttribute('inert',!open)
  }
  toggle.onclick=()=>expand(more.hasAttribute('inert'))
  nav.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!more.hasAttribute('inert')){expand(false);toggle.focus()}
  })
  const kinds={places:'Sights',activities:'Activities',shopping:'Shopping',transport:'Transport',food:'Food'}
  const directory=d.directory||[]
  const sectionFor={
    history:/museum|fort\b|memorial|heritage|historic|muzium|mausoleum|cemetery|war |perdana putra|millennium monument|kota /i,
    architecture:/mosque|masjid|church|temple|palace|istana|cathedral|bridge|tower|pagoda|kuil|hall|gurdwara/i,
    culture:/moroccan pavilion|souq putrajaya|kraftangan|royal museum|padang besar arcade|gallery|galeri|cultural|arts? |craft|batik|theatre|village|kampung|market|pasar|temple/i
  }
  const explorer=document.createElement('section')
  explorer.className='guide-block directory'
  detail.after(explorer)
  const field=(item)=>[item.name,item.addr,item.area,kinds[item.kind]].join(' ').toLowerCase()
  const mapPanel=document.createElement('section')
  mapPanel.className='guide-block directory map-panel'
  detail.before(mapPanel)
  const mapLabels={places:'Places of Interest',culture:'Culture',shopping:'Shopping',food:'Food'}
  function showMap(current){
    mapPanel.hidden=false
    if(!mapPanel.firstElementChild){
      mapPanel.innerHTML=`<div class="guide-row"><h2>Place of Interest · ${name}</h2>${source(d.mapUrl,'Open full map ↗')}</div>
        <a class="map-sheet" target="_blank" rel="noopener noreferrer" href="${esc(d.mapUrl)}"><img src="/guides/map-${slug}.webp" alt="Tourism Malaysia map of ${name}"></a>
        <div class="guide-refs">Map © Tourism Malaysia · Open the PDF to zoom in.</div>
        <div class="map-choices" role="group" aria-label="Browse the map guide">${Object.entries(mapLabels).map(([k,v])=>`<button type="button" data-guide="${k}">${icon(k==='places'?'pin':k)}${v}</button>`).join('')}</div>
        <div class="map-picks"></div>`
      mapPanel.querySelectorAll('button').forEach(b=>b.onclick=()=>{
        const group=b.dataset.guide
        history.replaceState(history.state,'',group==='food'?'#map-food':group==='places'?'#map':'#'+group)
        showMap(group)
      })
    }
    mapPanel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.guide===current)))
    const picks=d.mapGuide[current]
    const box=mapPanel.querySelector('.map-picks')
    box.innerHTML=`<h3>${current==='food'?'Local food & dining':mapLabels[current]}</h3>
      <p>Tourism Malaysia · ${source(picks[0].url,'Open guide ↗')}</p>
      <ul>${picks.map(x=>{
        const local=directory.find(y=>y.name===x.name)
        const query=local?.pos||[x.name,d.name,'Malaysia'].join(', ')
        const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query)
        return `<li><div><b>${esc(x.name)}</b>${source(x.url,'Guide · p. '+x.url.split('#page=')[1])}</div>${source(maps,current==='food'?'Search Maps ↗':'View Map ↗')}</li>`
      }).join('')}</ul>`
    if(current==='food'||current==='culture')topicDetail(d.topics.find(t=>t.id===current))
    else detail.hidden=true
    browse(current,new Set(picks.map(p=>p.name)))
  }
  function topicDetail(t){
    detail.hidden=!t
    if(!t)return
    detail.innerHTML=`<img src="${image(t.image)}" alt=""><div><h2>${title(t.id)} in ${name}</h2><h3>${esc(t.heading)}</h3><p>${esc(t.text)}</p><p>${esc(t.tip)}</p>${references(t)}<a href="#overview">‹ Back to overview</a></div>`
  }
  function browse(key,excluded){
    explorer.classList.toggle('compact-stops',key!=='transport')

    const filter=Object.hasOwn(sectionFor,key)?sectionFor[key]:null
    let items=directory.filter(x=>x.kind===key||(key==='places'&&x.kind==='activities')||
      (filter&&['places','activities','shopping'].includes(x.kind)&&filter.test(x.name)))

    if(excluded)items=items.filter(x=>!excluded.has(x.name))
    explorer.hidden=!items.length
    explorer.replaceChildren()
    if(explorer.hidden)return
    const areas=[...new Set(items.map(x=>x.area).filter(Boolean))].sort()
    const select=(label,values)=>values.length>1?`<select aria-label="${label}"><option value="">${label}</option>${values.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`:''
    explorer.innerHTML=`<h2>${excluded&&key!=='food'?'More '+mapLabels[key]:key==='history'?'Related Stops':key==='food'?'Where to Eat':labels[key]||title(key)} · ${name}</h2>

      <div class="find-stops"><input type="search" aria-label="Find a stop" placeholder="Search names, towns or streets">
      <div class="by-kind">${select('All categories',Object.entries(kinds).filter(([k])=>items.some(x=>x.kind===k)))}</div>
      <div class="by-area">${select('All areas',areas.map(x=>[x,x]))}</div><output></output></div>
      <div class="stops"></div><button type="button">Show more stops</button>
      <div class="guide-refs">Regional guide · ${source(d.sources.tourism,'Tourism Malaysia')} · Directory adapted from linked Wikivoyage contributors (${source('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}). ${[...new Set(items.map(x=>x.source).filter(Boolean))].map(url=>source(url,decodeURIComponent(url.split("/").pop()).replaceAll("_"," "))).join(" · ")}. Map links without confirmed coordinates search by name and area. Check the result before travelling. Location checks © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> and Wikipedia. ${key==='transport'?'Regional images illustrate the area.':''}</div>`
    const find=q=>explorer.querySelector(q),grid=find('.stops'),next=find('button')
    function tile(x,i){
      const transit=x.kind==='transport'
      const affiliate=transit&&d.visitor.transport.find(a=>a.name===x.name)?.affiliateUrl
      const query=encodeURIComponent(x.pos||[x.name,x.addr?.length<=80?x.addr:null,x.area,d.name,'Malaysia'].filter(Boolean).join(', '))
      const maps='https://www.google.com/maps/'+(transit?'dir/?api=1&destination=':'search/?api=1&query=')+query
      if(!transit){
        const read=x.wiki||x.source||d.sources.tourism
        return `<article class="stop"><div class="stop-copy"><h3>${esc(x.name)}</h3>
          ${key==='history'||key==='food'?'':'<p>'+esc(x.summary)+'</p>'}</div>
          <div class="stop-actions">${key==='history'?source(read,'Read More'):''}${source(maps,'View Map')}</div></article>`
      }
      const regional=[d.hero,...d.topics.filter(t=>t.id!=='food').map(t=>t.image)]
      const pic=x.image||(x.kind==='food'?d.topics.find(t=>t.id==='food').image:regional[i%regional.length])
      return `<article class="stop"><div class="stop-picture"><img loading="lazy" src="${image(pic)}" alt="${x.image?esc(x.name):''}"><small>${x.image?kinds[x.kind]:name+' · Regional image'}</small></div>
        <div><small>${kinds[x.kind]} · ${esc(x.area||d.name)}</small><h3>${esc(x.name)}</h3>
        ${x.addr?`<p>${esc(x.addr)}</p>`:''}
        <div class="stop-links">${x.source?source(x.source,'Local guide'):''}${x.wiki?source(x.wiki,'Read more'):''}
        ${safe(affiliate)?`<a href="${esc(affiliate)}" target="_blank" rel="noopener noreferrer sponsored">Book transport ↗</a>`:''}</div>
        ${source(maps,transit?'Get directions ↗':'View map ↗')}</div></article>`
    }
    let hits,shown
    function append(){
      grid.insertAdjacentHTML('beforeend',hits.slice(shown,shown+12).map((x,i)=>tile(x,i+shown)).join(''))
      shown=Math.min(hits.length,shown+12)
      next.hidden=shown===hits.length
      find('output').textContent=hits.length?shown+' of '+hits.length:'No matches'
    }
    function apply(){
      const q=find('input').value.trim().toLowerCase(),area=find('.by-area select')?.value,kind=find('.by-kind select')?.value
      hits=items.filter(x=>(!area||x.area===area)&&(!kind||x.kind===kind)&&field(x).includes(q))
      shown=0
      grid.replaceChildren()
      append()
    }
    grid.addEventListener('error',e=>{
      if(e.target.tagName==='IMG'&&!e.target.dataset.retry){
        e.target.dataset.retry='1'
        e.target.src=image(d.hero)
        e.target.alt=''
        e.target.nextElementSibling.textContent=d.name+' · Regional image'
      }
    },true)
    find('input').oninput=apply
    explorer.querySelectorAll('select').forEach(el=>el.onchange=apply)
    next.onclick=append
    apply()
  }


  function change(scroll){
    const hash=location.hash.slice(1)
    const key=['places','culture','shopping','map-food'].includes(hash)?'map':hash
    const group=hash==='map-food'?'food':['culture','shopping'].includes(hash)?hash:'places'
    const t=d.topics.find(t=>t.id===key)
    const listing=['food','map','transport'].includes(key)
    const stays=key==='guide-hotels'
    expand(extra.includes(key))
    for(const a of nav.querySelectorAll('a'))a.setAttribute('aria-current',a.hash==='#'+(t||listing||stays?key:'overview')?'page':'false')
    const blank=key==='food'
    root.querySelector('.guide-overview').hidden=!!t||listing
    for(const el of root.querySelectorAll('#guide-hotels,#guide-stories,.guide-credit'))el.hidden=blank
    mapPanel.hidden=true
    explorer.hidden=true
    topicDetail(blank?null:t)
    if(key==='map')showMap(group)
    else if(!blank)browse(key)
    if(scroll)(stays?root.querySelector('#guide-hotels'):nav).scrollIntoView({block:'start'})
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
