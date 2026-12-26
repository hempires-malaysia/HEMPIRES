// Shared by the public pages and the same-origin Studio canvas.
(() => {
  const q = s => document.querySelector(s)
  const guide = location.pathname.match(/^\/explore\/([a-z]+)\/?$/i)
  const key = guide ? guide[1] : location.pathname.split('/')[1].replace('.html','') || 'index'
  const specs = {
    index: ['#hero', '.hero-copy|Headline', '.doors|Shop & Explore','#seasonalNav|Raya 2027'],
    explore: ['#exploreRoot', '#exploreHero|Cover', '#stateSection|States', '#storySection|Travel Stories'],
    shop: ['main.store','.crumb|Breadcrumb','.sectionline|Title & category','p:not(.price-check)|Introduction','.price-check|Price notice','.priceTabs|Budget filters','.shopping|Product catalogue'],
    privacy: ['main.seo-copy','h2|Title','p:nth-of-type(1)|Introduction','p:nth-of-type(2)|Policy','p:nth-of-type(3)|Contact','a.btn|Return link'],
    seasonal: ['body','.season-hero|Campaign cover','#filters|Raya categories','#toolbar|Destination filter','#seasonGrid|Seasonal collection','#more|More stays'],
    state: ['.guide-main','.guide-overview|Overview','.map-panel|Map','.guide-detail|Topic details','.directory:not(.map-panel)|Directory','#guide-hotels|Hotels','#guide-stories|Travel Stories']
  }
  const spec = specs[guide?'state':key]
  if (!spec || (key==='explore' && /[?&]stor(y|ies)=/.test(location.search))) return
  const style = document.createElement('style')
  document.head.append(style)
  const safe = s => typeof s==='string' && /^(https:\/\/|\/(?![\/\\])|#)/i.test(s) && !/[\s"<>\\]/.test(s)
  const el = (tag,text) => {
    const node=document.createElement(tag)
    if(text) node.textContent=text
    return node
  }
  let visual={}, editing=false, data, selected, results, tick
  const originals=new WeakMap(), custom=new Map()
  function block(id,b) {
    const cache=custom.get(id)
    const hash=JSON.stringify([b.type,b.title,b.body,b.image,b.alt,b.link,b.label])
    if (cache?.hash===hash) return cache.node
    cache?.node.remove()
    const node=el('section')
    node.className='hm-insert'
    if(safe(b.image)){
      const img=el('img')
      img.src=b.image
      img.alt=b.alt||''
      node.append(img)
    }
    if(b.title) node.append(el('h2',b.title))
    if(b.body) node.append(el('p',b.body))
    if(safe(b.link)){
      const a=el('a',b.label||'Read more')
      a.href=b.link
      node.append(a)
    }
    if(b.type==='stories'){
      const grid=el('div')
      node.append(grid)
      results ||= fetch('/api/community?limit=3&offset=0').then(r=>r.json()).then(d=>d.stories).catch(()=>[])
      results.then(items=>{
        for(const x of items||[]){
          const a=el('a'), img=el('img')
          img.src='/api/community/'+encodeURIComponent(x.id)+'/photos/0'
          img.alt=''
          a.href='/explore?story='+encodeURIComponent(x.id)
          a.append(img,el('strong',x.title))
          grid.append(a)
        }
        if(!grid.children.length)grid.textContent='No published stories yet.'
      })
    }
    custom.set(id,{node,hash})
    return node
  }
  function fields(node,id,b){
    const out=[]
    // Only static copy is editable here. Dynamic cards keep their record identity.
    const selectors={
      Headline:'.kicker,h1 span,h1:not(:has(span)),em','Shop & Explore':'span,img,a',
      Cover:'h1,p,button', States:'h2', 'Travel Stories':'h2,.sectionline a,:scope > p',
      Overview:'h2,p,.all-stops', Hotels:'h2', 'State cover':':scope > img,h1,p', Footer:'nav button,p,p strong',
      'Title & category':'h1,em', 'Campaign cover':'h1,p', Breadcrumb:'a',
      'Raya 2027':'img,span', Header:'.brand,.brand span,.brand small,nav a', 'Budget filters':'b,button'
    }
    const list=selectors[id]?Array.from(node.querySelectorAll(selectors[id])):[node]
    for(const [i,n] of list.entries()){
      function add(k,label,obj,prop,link=false){
        if(!originals.has(obj)) originals.set(obj,{})
        const old=originals.get(obj)
        const value=link?obj.getAttribute(prop):obj[prop]
        const v=b.copy?.[k]
        if(!(prop in old)||old[prop].last!==value) old[prop]={base:value,last:value}
        const next=v!=null&&(!link||safe(v))?v:old[prop].base
        if(value!==next){
          if(link)obj.setAttribute(prop,next)
          else obj[prop]=next
        }
        old[prop].last=next
        out.push({k,label,value:next,link})
      }
      if(n.matches('img')) add(i+'src','Image URL',n,'src',true)
      else if(n.matches('a[href]') && id==='Shop & Explore')add(i+'href','Destination',n,'href',true)
      if(n.matches('script,style'))continue
      Array.from(n.childNodes).forEach((t,j)=>{
        if(t.nodeType===3 && (t.nodeValue.trim()||originals.has(t)))add(i+'t'+j,'Text',t,'nodeValue')
      })
    }
    return out
  }
  const css = `
    [data-hm-off]{display:none!important}
    .hm-insert{box-sizing:border-box;width:100%;padding:30px 16px;overflow-wrap:anywhere}
    .hm-insert p{white-space:pre-line}
    .hm-insert img{display:block;width:100%;max-height:420px;object-fit:cover;border-radius:12px;margin-bottom:14px}
    .hm-insert>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:16px}
    .hm-insert>div img{aspect-ratio:1.8}
    .hm-insert>a{display:inline-block;background:#f60;color:white;border-radius:8px;padding:10px 16px}
    #hero:has(>.hm-insert){display:flex;flex-direction:column;align-items:stretch;height:auto}
  `
  function render(){
    const root=q(spec[0])
    if(!root)return
    const page=visual[key]||{}, blocks=page.blocks||{}
    const top=['header.topline,header.site-header|Header',...(guide?['.guide-hero|State cover','.guide-tabs|State navigation']:[])]
    const bottom=['footer.endline|Visit statistics','#hm-footer|Footer']
    const rows=[]
    function find(entries,fixed){
      for(const pair of entries){
        const [selector,id]=pair.split('|')
        const node=fixed?q(selector):root.querySelector(':scope > '+selector)
        if(node && (fixed||node.parentNode===root)) rows.push({node,id,fixed})
      }
    }
    find(top,true)
    find(spec.slice(1),false)
    for(const [id,c] of custom)if(!blocks[id]?.type){c.node.remove();custom.delete(id)}
    for(const [id,b] of Object.entries(blocks)){
      if(/^extra-[-\da-f]+$/.test(id)&&b.type)rows.push({id,node:block(id,b)})
    }
    find(bottom,true)
    const movable=rows.filter(r=>!r.fixed)
    const order=page.order||[]
    const sorted=[...movable].sort((a,b)=>(order.includes(a.id)?order.indexOf(a.id):999)-(order.includes(b.id)?order.indexOf(b.id):999))
    if(order.length||custom.size||root.hasAttribute('data-hm-arranged')){
      const nodes=sorted.map(r=>r.node)
      const current=Array.from(root.children).filter(n=>nodes.includes(n))
      if(nodes.some((n,i)=>n!==current[i])){
        const anchor=current.at(-1)?.nextSibling||null
        for(const n of nodes)root.insertBefore(n,anchor)
      }
      root.toggleAttribute('data-hm-arranged',!!order.length||!!custom.size)
    }
    let rules=css
    if(editing)rules+='[data-hm]:hover{cursor:crosshair;outline:2px dashed #ff792b!important;outline-offset:-2px}[data-hm-picked]{outline:2px solid #ff6400!important;outline-offset:-2px}'
    for(const [index,r] of rows.entries()){
      const b=blocks[r.id]||{}, n=r.node
      n.dataset.hm=index
      n.toggleAttribute('data-hm-off',!!b.hidden)
      n.toggleAttribute('data-hm-picked',editing&&selected===r.id)
      r.fields=b.type?[]:fields(n,r.id,b)
      const sel='[data-hm="'+index+'"]'
      for(const props of [b,b.mobile]){
        if(!props)continue
        let part=''
        for(const prop of ['padding-top','padding-bottom','padding-left','padding-right','margin-top','margin-bottom','border-radius','font-size','letter-spacing','min-height','background-color','color','text-align','font-weight','background-image']){
          const v=props[prop]
          if(v==null||v==='')continue
          const val=prop==='background-image'?safe(v)?'url('+JSON.stringify(v)+')':null:
            prop.endsWith('color')?/^#[a-f\d]{6}$/i.test(v)?v:null:
            prop==='text-align'?['left','center','right'].includes(v)?v:null:
            Number.isFinite(+v)?+v+(prop==='font-weight'?'':'px'):null
          if(val!=null)part+=sel+(['color','font-size','font-weight','letter-spacing','text-align'].includes(prop)?', '+sel+' :is(h1,h2,h3,p,span,a,em,b,button,strong)':'')+'{'+prop+':'+val+'!important}'
        }
        rules+=props===b?part:'@media(max-width:650px){'+part+'}'
      }
    }
    if(style.textContent!==rules)style.textContent=rules
    data=[...rows.filter(r=>r.fixed&&!r.node.matches('footer,#hm-footer')),...sorted,...rows.filter(r=>r.fixed&&r.node.matches('footer,#hm-footer'))]
    if(preview)parent.hmStudio?.refresh()
  }
  let started=false,preview=false
  function start(){
    if(!started){
      started=true
      new MutationObserver(()=>{cancelAnimationFrame(tick);tick=requestAnimationFrame(render)}).observe(document.body,{childList:true,subtree:true})
    }
    render()
  }
  window.hmAllDesign=()=>visual
  window.hmPageDesign=()=>visual[key]||{}
  if(parent!==window && new URLSearchParams(location.search).has('studioPreview') && document.referrer.startsWith(location.origin+'/') && (()=>{try{return parent.hmStudio}catch{return false}})()){
    window.hmCanvas={key,get rows(){return data||[]},apply(v,on,id){preview=true;visual=v||{};editing=on;selected=id;start()}}
    document.addEventListener('click',e=>{
      if(!editing)return
      e.preventDefault();e.stopImmediatePropagation()
      const row=data?.find(r=>r.node===e.target.closest('[data-hm]'))
      if(row)parent.hmStudio?.select(row.id)
    },true)
    parent.hmStudio?.sync()
  }
  window.hmDesignReady=preview?Promise.resolve():fetch('/api/theme').then(r=>r.json()).then(d=>{
    if(!preview && d.theme?.visual){visual=d.theme.visual;if(visual[key])start()}
  }).catch(()=>{})
})()
