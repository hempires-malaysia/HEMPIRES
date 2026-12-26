(()=>{
  if(window.top!==window.self||location.hostname!=='hempires.hempiresmalaysia.workers.dev')return
  const id='G-0ECT6298WV', key='hempires.analytics'
  let choice
  try{choice=localStorage.getItem(key)}catch{}
  function start(){
    window['ga-disable-'+id]=false
    if(window.hempiresTracking)return
    window.hempiresTracking=true
    window.dataLayer=window.dataLayer||[]
    function gtag(){window.dataLayer.push(arguments)}
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
    gtag('js',new Date())
    gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname})
    const script=document.createElement('script')
    script.async=true
    script.src='https://www.googletagmanager.com/gtag/js?id='+id
    document.head.append(script)
  }
  const box=document.createElement('aside')
  box.setAttribute('aria-label','Analytics preferences')
  box.style.cssText='position:fixed;z-index:10000;bottom:14px;left:50%;transform:translateX(-50%);box-sizing:border-box;width:min(94%,690px);background:#fffaf6;color:#211b16;border:1px solid #e2d7ce;box-shadow:0 4px 28px #33190025;border-radius:16px;padding:14px 18px;font:14px/1.45 Arial,sans-serif'
  box.innerHTML='May we use Google Analytics cookies to understand visits and improve HEMPIRES? <a style="color:#953300;text-decoration:underline" href="/privacy.html">Privacy notice</a><div style="display:flex;gap:10px;margin-top:10px"><button type="button" value="no">Decline</button><button type="button" value="yes">Allow analytics</button></div>'
  for(const button of box.querySelectorAll('button')){
    button.style.cssText='flex:1;background:white;border:1px solid #d94b00;border-radius:9px;padding:8px;color:#251b14;cursor:pointer;font-weight:700'
    button.onclick=()=>{
      try{localStorage.setItem(key,button.value)}catch{}
      box.remove()
      dismiss?.()
      if(button.value==='yes')return start()
      window['ga-disable-'+id]=true
      for(const pair of document.cookie.split(';')){
        const name=pair.split('=')[0].trim()
        if(/^_ga($|_)/.test(name))for(const domain of ['',location.hostname,'hempiresmalaysia.workers.dev']){
          document.cookie=name+'=; Max-Age=0; Path=/'+(domain?'; Domain='+domain:'')
        }
      }
    }
  }
  const open=()=>{
    if(location.pathname.startsWith('/explore/')){
      box.style.cssText+=';position:static;transform:none;margin:12px auto;box-shadow:none'
      const header=document.querySelector('.topline')
      if(header)header.after(box)
      else document.body.prepend(box)
    }else document.body.append(box)
  }
  let dismiss
  document.addEventListener('hempires:preferences',event=>{
    const {parent,close}=event.detail
    dismiss=close
    const status=document.createElement('p')
    let saved
    try{saved=localStorage.getItem(key)}catch{}
    status.textContent='Analytics cookies are '+(saved==='yes'?'enabled.':'disabled.')+' You can change this choice at any time.'
    box.removeAttribute('style')
    parent.append(status,box)
  })
  if(choice==='yes')start()
  else if(choice!=='no')open()
})()
