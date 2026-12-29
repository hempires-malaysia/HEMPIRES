// Cover links added later by search, page layouts and guides, including affiliate redirects.
document.addEventListener('click', event => {
  const link = event.target.closest?.('a[href]:not([download])')
  if (!link || !['https:', 'http:'].includes(link.protocol)) return
  if (link.origin === location.origin && !link.pathname.startsWith('/go/')) return
  link.target = '_blank'
  link.relList.add('noopener')
}, true)

// Preserve each destination, including any booking dates or room selections.
window.hmTripLink=(href,campaign)=>{
  let u
  try{u=new URL(href)}catch{return href}
  if(u.protocol!=='https:'||!['my.trip.com','www.trip.com','trip.com'].includes(u.hostname))return href
  for(const key of [...u.searchParams.keys()]){
    if(['allianceid','sid','trip_sub1','trip_sub3'].includes(key.toLowerCase()))u.searchParams.delete(key)
  }
  for(const [key,value] of Object.entries({Allianceid:'11811934',SID:'338953007',trip_sub1:campaign,trip_sub3:'D22734826'}))u.searchParams.set(key,value)
  return u.href
};
(()=>{
  const footer=document.createElement('footer')
  footer.id='hm-footer'
  footer.innerHTML=`<nav aria-label="Site information">
    <button data-panel="preferences" aria-haspopup="dialog">Preferences</button>
    <button data-panel="credits" aria-haspopup="dialog">Image and data</button>
    <button data-panel="price" aria-haspopup="dialog">Hotel Price</button>
  </nav><p><strong>Affiliate Disclosure:</strong> We may earn a commission on qualifying purchases and bookings at no extra cost to you.</p>`
  const social=document.createElement('div')
  social.className='hm-social'
  social.innerHTML='<span>Connect with us</span>'
  for(const [name,path] of [['Instagram','M8 2h8q6 0 6 6v8q0 6-6 6H8q-6 0-6-6V8q0-6 6-6ZM12 7.6a4.4 4.4 0 1 0 .01 0M18 6h.01'],['Threads','M21 9C20 0 5-1 4 10S11 24 17 21c6-4 2-11-5-9-5 1-3 6 1 5 4-1 4-13-4-9']]){
    const icon=document.createElement('span')
    icon.setAttribute('role','img')
    icon.setAttribute('aria-label',name+' · Coming soon')
    icon.title=name+' · Coming soon'
    icon.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
    social.append(icon)
  }
  footer.prepend(social)
  document.body.append(footer)
  const dialog=document.createElement('dialog')
  dialog.id='hm-info'
  dialog.setAttribute('aria-labelledby','hm-title')
  dialog.innerHTML='<div class="hm-bar"><h2 id="hm-title"></h2><button type="button" aria-label="Close" autofocus>×</button></div><div class="hm-content"></div>'
  document.body.append(dialog)
  const content=dialog.lastElementChild
  const close=()=>dialog.close()
  dialog.querySelector('button').onclick=close
  dialog.addEventListener('click',e=>{if(e.target===dialog)close()})
  const create=(parent,tag,value)=>{
    const node=document.createElement(tag)
    if(value)node.textContent=value
    parent.append(node)
    return node
  }
  const link=(parent,url,label)=>{
    if(!url||!url.startsWith('https://'))return
    const el=create(parent,'a',label)
    el.href=window.hmTripLink(url,'credits')
    el.target='_blank'
    el.rel='noopener noreferrer'+(el.hostname==='my.trip.com'?' sponsored':'')
  }
  const group=(parent,label)=>{
    const block=create(parent,'details')
    create(block,'summary',label)
    return block
  }
  const read=async url=>{
    const res=await fetch(url)
    if(!res.ok)throw Error()
    return res.json()
  }
  function stateCredits(el,d,photo){
    const sources=group(el,'Maps and state data')
    link(sources,d.mapUrl,'Tourism Malaysia · Map & Guide')
    link(sources,photo,'Explore cover · Wikimedia Commons')
    const names={population:'Population · OpenDOSM',populationCSV:'Population data (CSV)',area:'Land area · DOSM',capitals:'Capitals',food:'Malaysian cuisine',guide:'State background',readMore:'Further reading',flag:'State flag'}
    for(const [key,label] of Object.entries(names))link(sources,d.sources[key],label)
    for(const topic of d.topics)if(topic.reference)link(sources,topic.reference.url,topic.reference.label)
    const photos=group(el,'Photo credits and licences')
    create(photos,'p','Wikimedia Commons photographs have been cropped and resized. ShareAlike images retain their original licences.')
    for(const {author,url,license} of Object.values(d.credits)){
      const item=create(photos,'p')
      link(item,url,decodeURIComponent(url.split('File:').pop()).replaceAll('_',' '))
      item.append(author+' · ')
      const match=license.match(/^CC (BY(?:-SA)?) ([\d.]+)/)
      if(match)link(item,'https://creativecommons.org/licenses/'+match[1].toLowerCase()+'/'+match[2]+'/',license)
      else item.append(license)
    }
    const guide=group(el,'Tourism Malaysia · Travel guides')
    for(const [k,entries] of Object.entries(d.mapGuide||{})){
      create(guide,'h3',k==='places'?'Places of Interest':k[0].toUpperCase()+k.slice(1))
      for(const x of entries)link(guide,x.url,x.name+' · p. '+x.url.split('#page=').pop())
    }
    const directory=group(el,'Local guides and location data')
    create(directory,'p','Directory entries adapted from the linked Wikivoyage contributors and Wikipedia articles. Names, descriptions and locations have been condensed or edited.')
    link(directory,'https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')
    link(directory,'https://www.openstreetmap.org/copyright','Location checks © OpenStreetMap contributors')
    link(directory,'https://www.google.com/maps/','Maps and directions · Google Maps')
    create(directory,'p','Some links search by name and area. Confirm the destination and opening hours before travelling.')
    const seen=new Set()
    for(const x of d.directory)for(const url of [x.source,x.wiki])if(url&&!seen.has(url)){
      seen.add(url)
      link(directory,url,(url.includes('wikivoyage')?'Wikivoyage':'Wikipedia')+' · '+decodeURIComponent(url.split('/wiki/').pop()).replaceAll('_',' '))
    }
    const hotels=group(el,'Hotel photos and rates · Trip.com Malaysia')
    for(const h of d.hotels)link(hotels,h.url,h.name)
  }
  async function credits(parent){
    const site=group(parent,'Site images, products and stories')
    create(site,'p','Product images and listing details come from the respective sellers. Travel stories and submitted photos are credited to their contributors. Regional photos illustrate the area and may not show the exact location.')
    link(site,'https://shopee.com.my/','Shopee Malaysia · Product listings')
    link(site,'https://my.trip.com/','Trip.com Malaysia · Hotel listings')
    const label=create(parent,'label','State or territory')
    const select=create(label,'select')
    const area=create(parent,'div','Loading sources…')
    try{
      const catalogue=await read('/states.json')
      for(const state of Object.keys(catalogue)){
        const option=create(select,'option',state)
        option.value=state.toLowerCase().replaceAll(' ','')
        option.selected=location.pathname.split('/')[2]===option.value
      }
      select.onchange=async()=>{
        const code=select.value,photo=catalogue[select.selectedOptions[0].textContent].source
        area.textContent='Loading sources…'
        try{
          const data=await read('/guides/'+code+'.json')
          if(select.value!==code)return
          area.replaceChildren()
          stateCredits(area,data,photo)
        }catch{if(select.value===code)area.textContent='Sources unavailable. Please try again.'}
      }
      select.onchange()
    }catch{area.textContent='Sources unavailable. Please try again.'}
  }
  footer.querySelectorAll('button').forEach(button=>button.onclick=()=>{
    const key=button.dataset.panel
    dialog.querySelector('h2').textContent={preferences:'Analytics & cookies',credits:'Image and data',price:'Hotel Price'}[key]
    const parent=document.createElement('div')
    content.replaceChildren(parent)
    if(key==='credits')credits(parent)
    if(key==='preferences'){
      document.dispatchEvent(new CustomEvent('hempires:preferences',{detail:{parent,close}}))
      if(!parent.childNodes.length)create(parent,'p','Analytics is inactive in this preview.')
    }
    if(key==='price'){
      create(parent,'h3','What “From” means')
      create(parent,'p','The amount shown is a starting rate in Malaysian ringgit for one night when last checked. It is not a guaranteed quote or a live availability check.')
      create(parent,'h3','Why the total may change')
      create(parent,'p','Hotels and booking partners set prices and availability. HEMPIRES cannot control them. Dates, occupancy, room type, meals, cancellation terms, taxes, fees and promotions can change the final price.')
      create(parent,'h3','Before you book')
      create(parent,'p','Open the hotel listing on the booking partner’s website. Enter your dates and guest count, then confirm the room, total price, payment terms and cancellation policy before paying.')
    }
    dialog.showModal()
    dialog.scrollTop=0
  })
})()

window.hmTransport = (() => {
 const choices={
   car:['Rent a car','carhire'],
   flights:['Search flights','flights/'],
   bus:['Train/Bus','trains/'],
   rail:['Train/Bus','trains/'],
   transfer:['Airport transfers','airport-transfers/'],
   tours:['Explore activities','things-to-do/']
 }
 return (name='',override='')=>{
   const kind=/airport/i.test(name)?'flights':/bus|bas |hentian|Pudu Sentral|Melaka Sentral|terminal (one|sentral|kuantan|amanjaya|bersepadu)|larkin|taman johor|ulu tiram|causeway|jalan bendahara/i.test(name)?'bus':/rail|station|sentral|monorail|kempas baru|muzium negara/i.test(name)?'rail':/jetty|pier|boat|ferry|skyway/i.test(name)?'tours':'car'
   return (name?[kind,...(kind==='flights'?['transfer']:[])]:['car','flights','rail','transfer']).map((k,i)=>{
     const [label,path]=choices[k]
     return i===0&&override?['Book transport',override]:[label,'https://my.trip.com/'+path]
   })
 }
})()
