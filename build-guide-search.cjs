// Run after editing public/guides/*.json to update the public search catalogue.
const fs=require('node:fs'),rows=[]
for(const state of Object.keys(require('./public/states.json'))){
  const slug=state.toLowerCase().replaceAll(' ','')
  const d=require('./public/guides/'+slug+'.json')
  const path='/explore/'+slug
  const aliases={melaka:'Malacca',penang:'Pulau Pinang',kualalumpur:'KL',negerisembilan:'N9'}[slug]||''
  const add=(type,name,target,keywords='',img='')=>rows.push([type,name,state,target,keywords,img])
  add('States',state,path,[slug,aliases,d.capital,d.tagline].join(' '),'/guides/'+d.hero+'.webp')
  const route={food:'map-food',shopping:'shopping',architecture:'architecture',culture:'culture',transport:'transport'}
  for(const t of d.topics)add('Guides',t.heading,path+'#'+(route[t.id]||t.id),t.id)
  const seen=new Set()
  for(const x of [...d.directory,...Object.entries(d.mapGuide).flatMap(([kind,items])=>items.map(x=>({...x,kind})))]){
    if(seen.has(x.name))continue
    seen.add(x.name)
    const type=({food:'Food',shopping:'Shopping',transport:'Transport',culture:'Culture'})[x.kind]||'Places'
    add(type,x.name,path+'?stop='+encodeURIComponent(x.name)+'#'+(route[x.kind]||'map'),[x.area,x.addr,x.kind].filter(Boolean).join(' '))
  }
  for(const h of d.hotels)add('Hotels',h.name,path+'?stay='+encodeURIComponent(h.id)+'#guide-hotels',h.location)
}
fs.writeFileSync(__dirname+'/public/guide-search.json',JSON.stringify(rows)+'\n')
console.log(rows.length+' entries')
