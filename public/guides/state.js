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
  const brochurePages={"kualalumpur":6,"selangor":22,"putrajaya":32,"negerisembilan":42,"melaka":52,"johor":64,"perak":78,"penang":88,"kedah":100,"perlis":112,"pahang":120,"terengganu":132,"kelantan":146,"sabah":160,"sarawak":180,"labuan":196}
  const brochure='https://storage.ebrochures.malaysia.travel/storage/IDB_PDF_MTG_EN.pdf#page='+brochurePages[slug]
  const name=esc(d.name)
  const labels={'guide-hotels':'Accommodation',map:'Place of Interest',places:'Places of Interest'}
  const link=k=>`<a href="#${k}">${icon(k==='guide-hotels'?'accommodation':k==='places'?'pin':k)}${labels[k]||title(k)}</a>`
  const stat=(key,label,value,note='')=>`<div>${icon(key)}<span>${label}</span><b>${value}</b><small>${note}</small></div>`
  const source=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`
  const section=(id,heading)=>`<section class="guide-block" id="${id}"><div class="guide-row"><h2>${heading} ${name}</h2><button hidden type="button">See More ›</button></div><div class="guide-list" aria-live="polite"></div></section>`
  document.body.classList.add('state-view')
  document.querySelector('.endline').hidden=true
  root.classList.add('guide')
  root.innerHTML=`
    <section class="guide-hero">
      <img src="${image(d.hero)}" fetchpriority="high" alt="">
      <div><nav aria-label="Breadcrumb"><a href="/explore">Explore</a> › <a href="/explore#stateSection">Malaysia</a> › <span aria-current="page">${name}</span></nav>
      <h1 aria-label="${name}">${name.split(' ')[0]} <img src="/guides/${slug}.png" alt="Flag of ${name}">${name.includes(' ')?'<br>'+name.slice(name.indexOf(' ')+1):''}</h1>
      <p>${esc(d.tagline)}</p></div>
    </section>
    <nav class="guide-tabs" aria-label="Explore ${name}">
      <div class="guide-first">${['overview','food','guide-hotels','transport','map'].map(link).join('')}
      </div>
    </nav>
    <div class="guide-main">
      <section class="guide-overview">
        <div><h2>About ${name}</h2><p>${esc(d.about)}</p><a class="all-stops" href="#map">View the ${name} map →</a></div>
        <aside>${stat('pin',d.territory?'Main city':'Capital',esc(d.capital))}${stat('culture','Population',d.population.toLocaleString('en-GB'),'As at '+d.year)}${stat('area','Area','≈ '+Math.round(d.area).toLocaleString('en-GB')+' km²')}</aside>
      </section>
      <section class="guide-detail" aria-live="polite" hidden></section>
      ${section('guide-hotels','Accommodation in')}
      ${section('guide-stories','Travel Stories in')}

    </div>`
  root.hidden=false
  const nav=root.querySelector('.guide-tabs')
  const detail=root.querySelector('.guide-detail')
  const kinds={history:'History',architecture:'Architecture',culture:'Culture',places:'Sights',activities:'Activities',shopping:'Shopping',transport:'Transport',food:'Food'}
  const params=new URLSearchParams(location.search)
  let requested=params.get('stop')
  const hotelTarget=params.get('stay')
  await window.hmDesignReady
  const records=window.hmPageDesign?.().records||{}
  if(window.hmCanvas){
    window.hmCanvas.source=structuredClone(d)
    window.hmCanvas.version=JSON.stringify(records)
    parent.hmStudio?.refresh()
  }
  for(const [group,keys] of Object.entries({
    hotels:['name','address','location','image','affiliateUrl','priceMYR','rating','reviews','checked'],
    topics:['heading','text','tip'],directory:['summary'],transport:['affiliateUrl']
  })){
    const items=group==='transport'?d.visitor?.transport:d[group]
    for(const item of items||[]){
      const id=group+':'+(item.id??((item.kind||'')+':'+item.name))
      const patch=records[id]
      if(!patch)continue
      for(const key of keys){
        const v=patch[key]
        if(v==null)continue
        if(['image','affiliateUrl'].includes(key)&&v&&!safe(v))continue
        if(['priceMYR','rating','reviews'].includes(key)&&(!Number.isFinite(v)||v<0))continue
        item[key]=v
      }
    }
    if(group==='hotels')d.hotels=items.filter(h=>!(records['hotels:'+h.id]?.hidden??h.hidden))
  }
  const directory=d.directory||[]
  const sectionFor={
    history:/museum|fort\b|memorial|heritage|historic|muzium|mausoleum|cemetery|war |perdana putra|millennium monument|kota /i,
    architecture:/mosque|masjid|church|temple|palace|istana|cathedral|bridge|tower|pagoda|kuil|hall|gurdwara/i,
    culture:/moroccan pavilion|souq putrajaya|kraftangan|royal museum|padang besar arcade|gallery|galeri|cultural|arts? |craft|batik|theatre|village|kampung|market|pasar|temple/i
  }
  const explorer=document.createElement('section')
  explorer.className='guide-block directory'
  detail.after(explorer)
  const field=(item)=>[item.name,item.addr,item.area,d.name,item.summary,kinds[item.kind]].join(' ').toLowerCase()
  const mapPanel=document.createElement('section')
  mapPanel.className='guide-block directory map-panel'
  detail.before(mapPanel)
  const mapLabels={places:'Places of Interest',history:'History',culture:'Culture',shopping:'Shopping',food:'Food',architecture:'Architecture'}
  function showMap(current){
    mapPanel.hidden=false
    if(!mapPanel.firstElementChild){
      mapPanel.innerHTML=`<div class="guide-row"><h2>Place of Interest · ${name}</h2>${source(d.mapUrl,'Open full map ↗')}</div>
        <a class="map-sheet" target="_blank" rel="noopener noreferrer" href="${esc(d.mapUrl)}"><img src="/guides/map-${slug}.webp" alt="Tourism Malaysia map of ${name}"></a>
        <a class="guide-infopack" href="${esc(brochure)}" target="_blank" rel="noopener noreferrer" aria-label="Tourism Malaysia Infopack for ${name} (PDF, opens in a new tab)">${icon('history')} Infopack <small>PDF</small><span aria-hidden="true">↗</span></a>

        <div class="map-choices" role="group" aria-label="Browse the map guide">${Object.entries(mapLabels).map(([k,v])=>`<button type="button" data-guide="${k}">${icon(k==='places'?'pin':k)}${v}</button>`).join('')}</div>
        `
      mapPanel.querySelectorAll('button').forEach(b=>b.onclick=()=>{
        const group=b.dataset.guide
        history.replaceState(history.state,'',group==='food'?'#map-food':group==='places'?'#map':'#'+group)
        showMap(group)
      })
    }
    mapPanel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.guide===current)))
    detail.hidden=true
    browse(current)
  }
  function transport(){
    explorer.classList.remove('compact-stops')
    explorer.hidden=false
    const links=[['Flight','flights/'],['Rent a Car','carhire'],['Train/Bus','trains/']]
    explorer.innerHTML='<nav class="transport-options" aria-label="Transport on Trip.com">'+links.map(([label,path])=>
      '<a href="'+esc(window.hmTripLink('https://my.trip.com/'+path,'explore'))+'" target="_blank" rel="noopener noreferrer sponsored">'+label+'</a>'
    ).join('')+'</nav>'
  }
  function relatedStop(x){
    const nearby=directory.filter(y=>y.kind!=='transport'&&y.name!==x.name)
    if(x.pos){
      const [lat,lon]=x.pos.split(',').map(Number)
      const distance=y=>{
        const [a,b]=y.pos.split(',').map(Number)
        return 111.2*Math.hypot(lat-a,(lon-b)*Math.cos(lat*Math.PI/180))
      }
      const nearest=nearby.filter(y=>y.pos&&distance(y)>0.05&&distance(y)<5).sort((a,b)=>distance(a)-distance(b))[0]
      if(nearest)return nearest.name+' is about '+distance(nearest).toFixed(1)+' km away in a straight line.'
    }
    if(x.area){
      const other=nearby.find(y=>y.area===x.area&&y.kind==='places')
      if(other)return 'Also in '+x.area+' · '+other.name
    }
    return ''
  }
  function visitNote(x){
  const topic=x.name+' '+x.summary
  if(x.kind==='food'){
    if(/market|stall|food court|hawker|medan selera/i.test(topic))return 'Individual stalls set their own hours. Walk through the stalls before ordering and check whether drinks are sold separately.'
    if(/seafood|fish|grill/i.test(topic))return 'Ask whether the price is per portion or by weight, especially for seafood and shared dishes.'
    if(/café|coffee|kopi|bakery/i.test(topic))return 'For a shorter stop, ask which drinks and baked goods are available to take away.'
    if(/vegetarian|vege/i.test(topic))return 'If you follow a plant-based diet, ask about eggs, dairy and the stock used in soups.'
    return 'Check the current menu and kitchen hours before visiting. Ask which portions are meant for sharing if you are ordering for a group.'
  }
  if(/temple|mosque|masjid|church|cathedral|kuil|gurdwara|worship/i.test(topic))return 'Look for the entrance details and roofline from the public approach. Visitor access may change during services, so check signs before entering.'
  if(/museum|muzium|gallery|galeri|exhibit/i.test(topic))return 'Check the permanent collection and temporary exhibitions separately when planning your visit. Some galleries may have different opening hours.'
  if(/beach|pantai|island|pulau|shoreline/i.test(topic))return 'Check the tide and local access conditions for your visit. The shoreline can look very different at high and low tide.'
  if(/market|pasar|bazaar|tamu/i.test(topic))return 'Check the trading day before setting out. Individual stalls may close earlier than the market itself.'
  if(x.kind==='shopping')return 'Check the floor directory for the shops you want to visit. Individual outlets may keep different hours from the main complex.'
  if(/garden|park|forest|taman|trail|hiking|waterfall/i.test(topic))return 'Check the entrance and marked paths before setting off. Allow time for the return walk and look for temporary closures at the entrance.'
  if(/palace|fortress|fort |historic|heritage|istana|memorial/i.test(topic))return 'Look for site markers that explain which parts of the structure are original and which were added or restored later.'
  if(/dive|diving|snorkel/i.test(topic))return 'Ask the operator which sites are available for your experience level and whether equipment and boat transfers are included.'
  if(/sports|golf|stadium/i.test(topic))return 'Check whether visitors can book a session or need an event ticket. Public access may differ on match days.'
  return 'Use the map to compare the approach from your previous stop. For large sites, check the visitor entrance before choosing your drop-off point.'
}
  function browse(key){
    explorer.classList.add('compact-stops')
    const filter=Object.hasOwn(sectionFor,key)?sectionFor[key]:null
    let items=directory.filter(x=>x.kind===key||(key==='places'&&x.kind==='activities')||
      (filter&&['places','activities','shopping'].includes(x.kind)&&filter.test(x.name)))

    {
      const picks=key==='architecture' ? Object.values(d.mapGuide).flat().filter(x=>sectionFor.architecture.test(x.name)) : (d.mapGuide[key]||[])
      const entries=new Map()
      const identity=x=>x.name.toLowerCase().trim()
      for(const pick of picks){
        const local=directory.find(x=>x.name===pick.name)
        entries.set(identity(pick),{kind:key,...pick,...local})
      }
      for(const x of items)if(!entries.has(identity(x)))entries.set(identity(x),x)
      items=[...entries.values()]

    }
    const topic=d.topics.find(t=>t.id===key)
    explorer.hidden=!items.length&&!topic
    explorer.replaceChildren()
    if(explorer.hidden)return
    const areas=[...new Set(items.map(x=>x.area).filter(Boolean))].sort()
    const select=(label,values)=>values.length>1?`<select aria-label="${label}"><option value="">${label}</option>${values.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`:''
    explorer.innerHTML=`
      ${topic?'<aside class="stop-intro"><h3>'+esc(topic.heading)+'</h3><p>'+esc(topic.text)+'</p><p>'+esc(topic.tip)+'</p></aside>':''}
      <div class="find-stops"><input type="search" aria-label="Find a stop" placeholder="Search names, towns or streets">
      <div class="by-kind">${select('All categories',Object.entries(kinds).filter(([k])=>items.some(x=>x.kind===k)))}</div>
      <div class="by-area">${select('All areas',areas.map(x=>[x,x]))}</div><output></output></div>
      <div class="stops"></div><button type="button">Show More</button>
`
    const find=q=>explorer.querySelector(q),grid=find('.stops'),next=find(':scope > button')
    function tile(x,index){
      const locationText=[...new Set([x.addr,x.area,d.name].filter(Boolean))].join(', ')
      const query=x.pos||[x.name,x.addr?.length<=80?x.addr:null,x.area,d.name,'Malaysia'].filter(Boolean).join(', ')
      const maps='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query)
      const id='stop-info-'+key+'-'+index
      const summary=x.summary?.trim()||((kinds[x.kind]||'Visitor attraction')+' in '+locationText+'.')
      const note=x.detail||visitNote(x)
      const nearby=relatedStop(x)
      return `<article class="stop"><div class="stop-copy"><h3>${esc(x.name)}</h3>
        <p>${esc(summary)}</p>
        <div class="stop-info" id="${id}" hidden>
          <p>${esc(note)}</p>
          ${nearby?'<p>'+esc(nearby)+'</p>':''}
          ${x.dish?'<p>View Map searches for this dish in '+name+'. Results may include several vendors.</p>':'<p><strong>Location</strong> · '+esc(locationText)+'</p>'}
        </div></div>
        <div class="stop-actions"><button type="button" aria-expanded="false" aria-controls="${id}">Read More</button>${source(maps,'View Map')}</div></article>`
    }
    grid.onclick=e=>{
      const button=e.target.closest('button[aria-controls]')
      if(!button)return
      const panel=document.getElementById(button.getAttribute('aria-controls'))
      panel.hidden=!panel.hidden
      button.setAttribute('aria-expanded',String(!panel.hidden))
      button.textContent=panel.hidden?'Read More':'Read Less'
    }

    let hits,shown
    function append(){
      grid.insertAdjacentHTML('beforeend',hits.slice(shown,shown+(shown?hits.length:3)).map((x,i)=>tile(x,i+shown)).join(''))
      shown=Math.min(hits.length,shown+(shown?hits.length:3))
      next.hidden=shown===hits.length
      next.textContent='Show More'
      find('output').textContent=hits.length?shown+' of '+hits.length:'No matches'
    }
    const searchAll=document.createElement('button')
    searchAll.type='button'
    searchAll.textContent='Search all HEMPIRES'
    searchAll.onclick=()=>document.dispatchEvent(new CustomEvent('hempires:search',{detail:find('input').value}))
    find('input').onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing&&e.target.value.trim()){
        e.preventDefault()
        searchAll.click()
      }
    }
    find('.find-stops').append(searchAll)
    function apply(){
      const q=find('input').value.trim().toLowerCase(),area=find('.by-area select')?.value,kind=find('.by-kind select')?.value
      searchAll.hidden=!q
      hits=items.filter(x=>(!area||x.area===area)&&(!kind||x.kind===kind)&&field(x).includes(q))
      shown=0
      grid.replaceChildren()
      append()
    }
    find('input').oninput=apply
    explorer.querySelectorAll('select').forEach(el=>el.onchange=apply)
    next.onclick=append
    if(requested&&items.some(x=>x.name===requested)){
      find('input').value=requested
      items.sort((a,b)=>Number(b.name===requested)-Number(a.name===requested))
      requested=null
      requestAnimationFrame(()=>explorer.scrollIntoView({block:'start'}))
    }
    apply()
  }


  function change(scroll){
    const hash=location.hash.slice(1)
    const key=['history','places','culture','shopping','architecture','map-food'].includes(hash)?'map':hash
    const group=hash==='map-food'?'food':['history','culture','shopping','architecture'].includes(hash)?hash:'places'
    const stays=key==='guide-hotels'
    const active=stays||['food','map','transport'].includes(key)?key:'overview'
    for(const a of nav.querySelectorAll('a'))a.setAttribute('aria-current',a.hash==='#'+active?'page':'false')
    root.querySelector('.guide-overview').hidden=active!=='overview'
    root.querySelector('#guide-hotels').hidden=!stays
    root.querySelector('#guide-stories').hidden=active!=='overview'
    mapPanel.hidden=true
    explorer.hidden=true
    explorer.replaceChildren()
    if(active==='map')showMap(group)
    if(active==='transport')transport()
    if(scroll)(stays?root.querySelector('#guide-hotels'):nav).scrollIntoView({block:'start'})
  }
  change(!!location.hash)
  window.addEventListener('hashchange',()=>change(true))
  function list(id,items,limit,render,empty){
    const section=root.querySelector('#guide-'+id),button=section.querySelector('button'),box=section.querySelector('.guide-list')
    function paint(all){
      box.innerHTML=items.length?items.slice(0,all?items.length:limit).map(render).join(''):empty
      button.hidden=items.length<=limit
      button.textContent=all?'Show Less ‹':'Show More ›'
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
    const destination=window.hmTripLink(safe(h.affiliateUrl)?h.affiliateUrl:h.url,'explore')
    const partner=safe(h.affiliateUrl)||destination!==h.url
    return `<article><img src="${esc(h.image)}" alt="${esc(h.name)}" referrerpolicy="no-referrer" loading="lazy">
      <div class="stay-meta">${h.propertyType?esc(h.propertyType)+(h.stars?" · ":""):""}${h.stars?esc(h.stars)+' ★':''} ${h.tier==='Budget'?' · Budget':''}</div>
      <button type="button" data-fav="${esc(h.id)}" aria-label="Favourite ${esc(h.name)}" aria-pressed="${liked}">${icon('heart')}</button>
      <h3>${esc(h.name)}</h3><details class="stay-address"><summary>${icon('pin')}${esc(h.location)} ▾</summary>${esc(h.address||h.location)}</details>
      ${h.rating!=null?`<span><strong>${esc(h.rating)}/10</strong> ${h.reviews!=null?'('+esc(h.reviews.toLocaleString('en-GB'))+' reviews)':''}</span>`:''}
      <p>${h.priceMYR>0?'From <strong>RM'+esc(h.priceMYR)+'</strong> / night':'Check current rates'}</p>
      <a href="${esc(destination)}" target="_blank" rel="noopener noreferrer${partner?' sponsored':''}">${partner?'Booking Now':'View on Trip.com'} ${icon('next')}</a></article>`
  }
  const stays=d.hotels.filter(h=>safe(h.affiliateUrl)||(safe(h.url)&&new URL(h.url).origin==='https://my.trip.com'&&new URL(h.url).pathname.includes('hotel-detail-'+h.id+'/')))
  const bar=document.createElement('div')
  bar.className='stay-filters'
  const filters=[['tier','All categories',['4–5 stars','1–3 stars','Budget','Unrated']],['segment','All prices',['Under RM100','RM100–199','RM200–349','RM350+']]]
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
    if(hotelTarget)filtered.sort((a,b)=>Number(String(b.id)===hotelTarget)-Number(String(a.id)===hotelTarget))
    const times=stays.map(h=>Date.parse(h.checked))
    const date=times.length&&times.every(Number.isFinite)?Math.min(...times):null
    note.textContent=filtered.length+' of '+stays.length+' hotels'+(date?' · Rate reviews planned twice a week. Last checked on '+new Date(date).toLocaleDateString('en-GB',{timeZone:'Asia/Kuala_Lumpur',day:'numeric',month:'short',year:'numeric'})+'.':'')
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
  list('stories',stories.sort((a,b)=>Date.parse(b.published)-Date.parse(a.published)),3,story,empty)
}
