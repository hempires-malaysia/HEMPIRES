(async()=>{
 const $=id=>document.getElementById(id)
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
 const grid=$('seasonGrid'), tabs=$('filters'), state=$('destination')
 const money=x=>'RM'+Number(x).toFixed(2)
 const get=async url=>{const r=await fetch(url);if(!r.ok)throw Error();return r.json()}
 const valid=url=>/^https:\/\//i.test(url)
 function link(label,url,paid=true){
   const a=node('a',label+' ↗','action')
   a.href=window.hmTripLink(url,'raya2027');a.rel='noopener noreferrer'+(paid?' sponsored nofollow':'');a.target='_blank'
   return a
 }
 function card(title,desc,pic,meta,price,action){
   const c=node('article')
   if(pic){
     const img=node('img');img.alt=title;img.src=pic;img.loading='lazy';img.onerror=()=>img.remove()
     c.append(img)
   }
   c.append(node('small',meta),node('h3',title),node('p',desc))
   if(price)c.append(node('strong',price))
   c.append(action);grid.append(c)
 }
 let ticket=0,more=6,items=[],current='Men'
 const guides=new Map()
 const fallback='We couldn’t load these picks. Refresh to try again.'
 async function render(){
   const seq=++ticket, travel=['Transport','Accommodation'].includes(current)
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.textContent===current))
   $('trip').hidden=!travel
   $('more').hidden=true
   $('heading').textContent=travel?current:'Raya essentials · '+current
   grid.replaceChildren()
   $('note').textContent='Prices and availability vary by size, colour and vouchers. Check your selection on Shopee before buying.'
   if(!travel){
     for(const x of items.filter(x=>x.category.toLowerCase()===current.toLowerCase())){
       card(x.title,x.description,x.image_url,x.category,x.price==null?'':'From '+money(x.price),link('View on Shopee','/go/seasonal/'+encodeURIComponent(x.id)))
     }
     if(!grid.children.length)grid.textContent='More Raya picks coming soon.'
     return
   }
   grid.textContent='Loading…'
   $('note').textContent=''
   try{
     const slug=state.value
     if(!guides.has(slug))guides.set(slug,await get('/guides/'+slug+'.json'))
     await window.hmDesignReady
     if(seq!==ticket)return
     const d=guides.get(slug)
     const records=window.hmAllDesign?.()[slug]?.records||{}
     grid.replaceChildren()
     if(current==='Transport'){
       $('note').textContent='Check schedules and fares with the operator before travelling.'
       for(const [label,url] of window.hmTransport())card(label,['Compare pick-up locations, rental dates and vehicle types.','Choose your departure and arrival airports.','Read the Malaysia bus guide and check routes with your operator.','Check supported routes and travel dates.','Plan a ride between your airport and accommodation.'][grid.children.length],null,'Trip.com · Malaysia','',link(label,url))
       for(const t of d.visitor.transport){
         const url=records['transport::'+t.name]?.affiliateUrl??t.affiliateUrl
         const [label,target]=window.hmTransport(t.name,valid(url)?url:'')[0]
         card(t.name,'Check local connections and availability before travelling.',null,d.name,'',link(label,target))
         grid.lastChild.append(link('View on Maps','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(t.name+', '+d.name+', Malaysia'),false))
       }
       return
     }
     const hotels=d.hotels.map(h=>({...h,...records['hotels:'+h.id]})).filter(h=>!h.hidden&&(valid(h.affiliateUrl)||valid(h.url)))
     $('note').textContent='Showing '+Math.min(more,hotels.length)+' of '+hotels.length+' stays. Rates are indicative. Select your Raya dates on Trip.com to check availability and final prices.'
     for(const h of hotels.slice(0,more)){
       const u=new URL(valid(h.affiliateUrl)?h.affiliateUrl:h.url)
       card(h.name,h.address||h.location,h.image,[h.propertyType,h.location,h.rating?h.rating+'/10':'',h.reviews?h.reviews.toLocaleString('en-MY')+' reviews':''].filter(Boolean).join(' · '),h.priceMYR?'From '+money(h.priceMYR)+' / night':'Check rate',link('Check dates',u.href))
       if(h.checked)grid.lastChild.querySelector('strong').after(node('small','Rate checked '+h.checked.slice(0,10)))
     }
     $('more').hidden=more>=hotels.length
   }catch{if(seq===ticket)grid.textContent=fallback}
 }
 try{
   const data=await get('/api/seasonal'+(new URLSearchParams(location.search).has('studioPreview')?'?studioPreview=1':''))
   if(!data.enabled){grid.textContent='This collection is currently unavailable.';return}
   items=data.items
   $('campaignTitle').textContent=data.features.seasonalCampaign
   $('rayaNav').textContent=data.features.seasonalTitle
   const groups=[...new Set(['Men','Women','Kids','House',...items.map(x=>x.category).filter(x=>!['men','women','kids','house'].includes(x.toLowerCase())),'Transport','Accommodation'])]
   for(const group of groups){
     const b=node('button',group)
     b.onclick=()=>{current=group;more=6;render()}
     tabs.append(b)
   }
   $('more').onclick=()=>{more+=6;render()}
   state.onchange=()=>{more=6;render()}
   await render()
   for(const name of Object.keys(await get('/states.json')))state.add(new Option(name,name.toLowerCase().replaceAll(' ','')))
   if(['Accommodation','Transport'].includes(current))render()
 }catch{grid.textContent=fallback}
})()
