window.initStudio = (read,write) => {
  const $=id=>document.getElementById(id), frame=$('sitePreview'), target=$('previewTarget'), panel=$('panel-visual')
  let selected, drag, mode=true, last='', mobile=false
  function canvas(){try{return frame.contentWindow.hmCanvas}catch{return null}}
  function node(tag,text,cls){
    const n=document.createElement(tag)
    if(text)n.textContent=text
    if(cls)n.className=cls
    return n
  }
  function button(text,fn,title){
    const b=node('button',text)
    b.type='button'; b.onclick=fn; b.title=title||text
    return b
  }
  function sync(){
    const c=canvas()
    if(!c)return
    if(c.version!==undefined&&c.version!==JSON.stringify(read()[c.key]?.records||{})){
      c.version=undefined
      frame.contentWindow.location.reload()
      return
    }
    c.apply(read(), mode&&!panel.hidden,selected)
  }
  function select(id,scroll=false){
    selected=id;last='';sync()
    const controls=panel.querySelector('.hm-box')
    if(controls && controls.getBoundingClientRect().top>innerHeight-180)panel.parentElement.scrollTop+=controls.getBoundingClientRect().top-innerHeight+230
    if(scroll)canvas()?.rows.find(r=>r.id===id)?.node.scrollIntoView({block:'center',behavior:'smooth'})
  }
  function edit(fn){
    const v=structuredClone(read()), k=canvas().key
    const p=v[k] ||= {blocks:{}}
    fn(p)
    write(v)
  }
  function move(from,to){
    const ids=canvas().rows.filter(r=>!r.fixed).map(r=>r.id)
    if(!ids.includes(from)||to<0||to>=ids.length)return
    ids.splice(ids.indexOf(from),1)
    ids.splice(to,0,from)
    edit(p=>p.order=ids)
    select(from,true)
  }
  function add(type,copy){
    const id='extra-'+crypto.randomUUID()
    selected=id
    edit(p=>{
      p.blocks[id]=copy?structuredClone(copy):type==='stories'?{type,title:'Latest Travel Stories',label:'View all stories →',link:'/explore?stories=all'}:{type,title:'New section',body:'Write your introduction here.'}
      p.order=canvas().rows.filter(r=>!r.fixed).map(r=>r.id).concat(id)
    })
    select(id,true)
  }
  let group='hotels', recordId, expanded=false
  function recordEditor(c,page){
    const details=node('details',null,'hm-record')
    details.open=expanded
    details.append(node('summary','State content & hotel records'))
    details.ontoggle=()=>{if(details.isConnected)expanded=details.open}
    const categories=node('select'), items=node('select'), form=node('form')
    for(const [k,v] of Object.entries({hotels:'Hotels',topics:'Topics',directory:'Place descriptions',transport:'Transport links'}))categories.add(new Option(v,k))
    categories.value=group
    categories.onchange=()=>{group=categories.value;recordId=null;last='';refresh()}
    const rows=(group==='transport'?c.source.visitor?.transport:c.source[group])||[]
    const ref=x=>group+':'+(x.id??((x.kind||'')+':'+x.name))
    for(const x of rows)items.add(new Option((x.kind?x.kind+' · ':'')+(x.name||x.heading||x.id)+(page.records?.[ref(x)]?' *':''),ref(x)))
    if(rows.some(x=>ref(x)===recordId))items.value=recordId
    items.onchange=()=>{recordId=items.value;last='';refresh()}
    details.append(categories,items,form)
    panel.append(details)
    const row=rows[items.selectedIndex]
    if(!row)return
    const id=ref(row),orig={...row,...page.records?.[id]},fields={}
    const keys={hotels:'name address location image affiliateUrl priceMYR rating reviews checked hidden',topics:'heading text tip',directory:'summary',transport:'affiliateUrl'}[group].split(' ')
    for(const k of keys){
      const label=node('label',({affiliateUrl:'Affiliate URL',priceMYR:'From (RM)',image:'Image URL',checked:'Last checked',hidden:'Hide hotel'})[k]||k[0].toUpperCase()+k.slice(1))
      const input=node(['summary','text','tip','address'].includes(k)?'textarea':'input')
      if(k==='hidden'){input.type='checkbox';input.checked=!!orig[k]}
      else{
        if(['priceMYR','rating','reviews'].includes(k)){input.type='number';input.min=0;input.step=k==='reviews'?1:'any';if(k==='rating')input.max=10}
        if(['image','affiliateUrl'].includes(k)){input.type='url';input.pattern='https://.+'}
        if(k==='checked')input.type='date'
        if(['name','image','priceMYR'].includes(k)&&orig[k])input.required=true
        input.value=k==='checked'?(orig[k]||'').slice(0,10):orig[k]??''
      }
      fields[k]=input
      label.append(input);form.append(label)
    }
    form.append(button('Apply to draft',()=>{
      if(!form.reportValidity())return
      const patch={}
      for(const [k,f] of Object.entries(fields)){
        if(f.value===(k==='checked'?(orig[k]||'').slice(0,10):(orig[k]??'').toString())&&k!=='hidden'){if(page.records?.[id]?.[k]!=null)patch[k]=orig[k];continue}
        const v=f.type==='checkbox'?f.checked:f.type==='number'?Number(f.value):f.value
        if(v!==(row[k]??(k==='hidden'?false:'')))patch[k]=v
      }
      recordId=id
      edit(p=>{p.records||={};if(Object.keys(patch).length)p.records[id]=patch;else delete p.records[id]})
    }),button('Restore original',()=>edit(p=>{if(p.records)delete p.records[id]})))
    form.onsubmit=e=>e.preventDefault()
  }
  function refresh(){
    const c=canvas()
    if(!c || panel.hidden)return
    const page=read()[c.key]||{}, blocks=page.blocks||{}
    const signature=JSON.stringify([!!c.source,page,selected,c.rows.map(r=>[r.id,r.fields]),mobile,mode])
    if(signature===last)return
    last=signature
    const focus=document.activeElement?.dataset?.control
    const y=panel.parentElement.scrollTop
    panel.replaceChildren()
    const lead=node('div',null,'hm-line')
    lead.append(node('h3','Page layers'),button('+ Section',()=>add('banner')),button('+ Stories',()=>add('stories')))
    panel.append(lead,node('p',mode?'Click a section on the page or drag a row to reorder. Fixed areas stay in place.':'Preview mode · Use the site, then choose Edit page to resume.','note'))
    const ids=c.rows.filter(r=>!r.fixed).map(r=>r.id)
    for(const r of c.rows){
      const id=r.id, b=blocks[id]||{}, i=ids.indexOf(id)
      const row=node('div',null,'hm-row'+(selected===id?' picked':''))
      const name=b.title||id
      row.append(button((r.fixed?'•  ':'⠿  ')+name,()=>select(id,true),name))
      if(!r.fixed){
        row.draggable=true
        row.ondragstart=e=>{drag=id;e.dataTransfer.setData('text/plain',id)}
        row.ondragend=()=>drag=null
        row.ondragover=e=>e.preventDefault()
        row.ondrop=e=>{e.preventDefault();move(drag,i)}
        const up=button('↑',()=>move(id,i-1),'Move up'), down=button('↓',()=>move(id,i+1),'Move down')
        up.disabled=!i;down.disabled=i===ids.length-1
        row.append(up,down)
      }
      row.append(button(b.hidden?'Restore':'Hide',()=>edit(p=>(p.blocks[id]||={}).hidden=!b.hidden)))
      panel.append(row)
    }
    if(c.source)recordEditor(c,page)
    const r=c.rows.find(r=>r.id===selected)
    if(!r)return
    const id=r.id,b=blocks[id]||{}, box=node('div',null,'hm-box')
    panel.append(box)
    box.append(node('h3',b.type?'Custom section':id))
    function field(label,k,scope='',kind='text',fallback=''){
      const wrap=node('label',label)
      const input=node(Array.isArray(kind)?'select':kind==='long'?'textarea':'input')
      if(Array.isArray(kind))for(const opt of kind)input.add(new Option(opt||'Default',opt))
      else if(kind!=='long')input.type=kind
      if(kind==='number'){input.min=0;input.max=1600}
      input.dataset.control=scope+k
      input.value=(scope?b[scope]?.[k]:b[k])??fallback
      input.onchange=()=>{
        if(!input.reportValidity())return
        if((label.includes('URL')||label==='Destination') && input.value && !/^(https:\/\/|\/(?![\/\\])|#)[^\s"<>\\]*$/i.test(input.value)){
          alert('Use an HTTPS URL or a site path starting with /.');input.value=fallback;return
        }
        edit(p=>{
          const item=p.blocks[id]||={}
          const obj=scope?(item[scope]||={}):item
          if(input.value===''&&scope!=='copy')delete obj[k]
          else obj[k]=input.value
        })
      }
      wrap.append(input);box.append(wrap)
    }
    if(b.type){
      for(const [k,label] of Object.entries({title:'Heading',body:'Description',image:'Image URL',alt:'Image description',label:'Button text',link:'Destination'}))field(label,k,'',k==='body'?'long':'text')
    }
    for(const f of r.fields)field(f.label,f.k,'copy',f.value?.length>48&&!f.link?'long':'text',f.value)
    const toggle=node('div',null,'hm-line full')
    toggle.append(button('All screens',()=>{mobile=false;refresh()}),button('Mobile overrides',()=>{mobile=true;size(390);refresh()}))
    toggle.children[+mobile].className='chosen'
    box.append(toggle)
    const scope=mobile?'mobile':''
    field('Alignment','text-align',scope,['','left','center','right'])
    field('Weight','font-weight',scope,['','300','400','500','600','700','800','900'])
    for(const [k,label] of Object.entries({'font-size':'Text size','letter-spacing':'Letter spacing','padding-top':'Top padding','padding-bottom':'Bottom padding','padding-left':'Left padding','padding-right':'Right padding','margin-top':'Space above','margin-bottom':'Space below','border-radius':'Corners','min-height':'Min height'}))field(label+' (px)',k,scope,'number')
    field('Text','color',scope,'color','#191919')
    field('Background','background-color',scope,'color','#ffffff')
    field('Background image URL','background-image',scope)
    const actions=node('div',null,'hm-line full')
    if(b.type)actions.append(button('Duplicate',()=>add(b.type,b)))
    actions.append(button('Reset',()=>edit(p=>{if(b.type)p.blocks[id]={type:b.type,title:'New section'};else delete p.blocks[id]})))
    const del=button('Remove',()=>{
      if(!confirm(b.type?'Remove this custom section?':'Remove this section from the page? Its records will be kept.'))return
      selected=null
      edit(p=>{
        if(b.type){delete p.blocks[id];p.order=p.order?.filter(x=>x!==id)}
        else (p.blocks[id]||={}).hidden=true
      })
    })
    del.className='danger';actions.append(del);box.append(actions)
    const next=Array.from(box.querySelectorAll('[data-control]')).find(i=>i.dataset.control===focus)
    next?.focus({preventScroll:true})
    panel.parentElement.scrollTop=y
  }
  function size(width){
    frame.style.width=width?width+'px':'100%'
    $('screenSize').value=width
  }
  $('screenSize').onchange=e=>size(+e.target.value)
  $('preview').onclick=()=>{
    mode=!mode
    $('preview').textContent=mode?'Preview':'Edit page'
    sync()
  }
  document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{last='';sync()}))
  target.replaceChildren()
  for(const [name,path] of Object.entries({'Home':'/','Shop':'/shop','Explore':'/explore','Raya 2027':'/seasonal','Privacy':'/privacy'}))target.add(new Option(name,path+'?studioPreview=1'))
  const states=node('optgroup')
  states.label='Explore · State pages'
  for(const name of 'Johor,Kedah,Kelantan,Kuala Lumpur,Labuan,Melaka,Negeri Sembilan,Pahang,Penang,Perak,Perlis,Putrajaya,Sabah,Sarawak,Selangor,Terengganu'.split(','))states.append(new Option(name,'/explore/'+name.toLowerCase().replaceAll(' ','')+'?studioPreview=1'))
  target.append(states)
  target.onchange=()=>{
    selected=null;last='';mobile=false;expanded=false
    panel.textContent='Loading page…';frame.src=target.value
  }
  window.hmStudio={refresh,sync,select}
  frame.addEventListener('load',()=>{
    last=''
    const c=canvas()
    if(c){
      for(const o of target.options)if(o.value.split('?')[0]===frame.contentWindow.location.pathname)target.value=o.value
      sync()
    }else panel.replaceChildren(node('p','Choose a page to edit.'),button('Return to canvas',target.onchange))
  })
  frame.src=target.value
}
