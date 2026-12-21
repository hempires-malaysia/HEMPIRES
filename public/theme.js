
/* HEMPIRES live theme renderer: published settings from Worker/D1, with iframe preview support. */
(()=>{
 const defaults={pageBg:'#f5f2ec',textColor:'#242424',accentColor:'#f06a28',darkColor:'#242424',fontFamily:'Manrope',headingSize:64,bodySize:14,fontWeight:700,sectionSpacing:88,cardRadius:2,buttonRadius:3,borderColor:'#d9d3c9',borderWidth:1,contentWidth:100,heroTitle:'Find your next.',heroHighlight:'Go beyond.',heroSubtitle:'Explore useful finds for sport, travel and everyday tech. Choose your budget, pick what you need, and discover products in one place.',buttonText:'Explore the catalogue',buttonUrl:'#discover',navSport:'Sport',navSportUrl:'#discover',navTravel:'Travel',navTravelUrl:'#discover',navGadgets:'Gadgets',navGadgetsUrl:'#discover',footerDiscoverLabel:'Discover',footerDiscoverUrl:'#discover',footerAboutLabel:'About',footerAboutUrl:'#story',footerPrivacyLabel:'Privacy',footerPrivacyUrl:'privacy.html',budgetUnderLabel:'UNDER',budgetUnderPrice:'RM50',budgetMiddleLabel:'RM51 —',budgetMiddlePrice:'RM100',budgetAboveLabel:'ABOVE',budgetAbovePrice:'RM100',introTitle:'Less searching.',introHighlight:'More discovering.',introSide:'CHOOSE YOUR BUDGET. FIND YOUR THING.',budgetHeading:'Start with your budget.',budgetIntro:'Pick a price range first. Then choose what you are looking for.',categoryHeading:'What are you looking for?',categoryHint:'Choose a category to continue',sportTitle:'SPORT',sportDesc:'Training, running and active essentials.',travelTitle:'TRAVEL',travelDesc:'Pack smarter and explore further.',gadgetTitle:'GADGETS',gadgetDesc:'Useful tech for everyday life.',budgetQuestion:'What’s your budget?',budgetHint:'Choose a price range in Malaysian Ringgit',featuredTitle:'Discover good finds.',featuredEyebrow:'THE HEMPIRES EDIT',trendingTitle:'Most clicked today.',manifestoTitle:'Life is out there.',manifestoHighlight:'Go meet it.',manifestoText:'From early morning miles to your next boarding call, HEMPIRES brings together practical finds for people who would rather be out there.',seoTitle:'Find products that fit your budget.',seoText:'HEMPIRES is a product discovery catalogue for shoppers in Malaysia. Browse sport accessories, travel essentials and useful gadgets by price range, then visit the marketplace listing to check the latest price, product details and availability.',footerText:'Move more. Explore more.',footerDisclosure:'Affiliate disclosure: We may earn a commission from qualifying purchases.',heroImage:'',sportImage:'',travelImage:'',gadgetImage:'',manifestoImage:'',sections:['hero','introStrip','discovery','featured','trending','manifesto','seoCopy'],hiddenSections:[],customSections:[],customCss:''};
 const safe=(v)=>String(v??'');
 function apply(t){
  t={...defaults,...(t||{})};
  const root=document.documentElement;
  root.style.setProperty('--hemp-page',t.pageBg);
  root.style.setProperty('--hemp-text',t.textColor);
  root.style.setProperty('--hemp-accent',t.accentColor);
  root.style.setProperty('--hemp-dark',t.darkColor);
  root.style.setProperty('--hemp-font',`'${String(t.fontFamily).replace(/[^a-zA-Z0-9 -]/g,'')}',sans-serif`);
  root.style.setProperty('--hemp-heading',`${Math.max(28,Math.min(88,Number(t.headingSize)||64))}px`);
  root.style.setProperty('--hemp-body',`${Math.max(10,Math.min(22,Number(t.bodySize)||14))}px`);
  root.style.setProperty('--hemp-weight',String(Math.max(400,Math.min(900,Number(t.fontWeight)||700))));
  root.style.setProperty('--hemp-space',`${Math.max(35,Math.min(150,Number(t.sectionSpacing)||88))}px`);
  root.style.setProperty('--hemp-card-radius',`${Math.max(0,Math.min(28,Number(t.cardRadius)||0))}px`);
  root.style.setProperty('--hemp-button-radius',`${Math.max(0,Math.min(28,Number(t.buttonRadius)||0))}px`);
  root.style.setProperty('--hemp-border',t.borderColor||'#d9d3c9');
  root.style.setProperty('--hemp-border-width',`${Math.max(0,Math.min(4,Number(t.borderWidth)||0))}px`);
  root.style.setProperty('--hemp-content-width',`${Math.max(80,Math.min(100,Number(t.contentWidth)||100))}%`);

  const set=(sel,val)=>{
   const el=document.querySelector(sel);
   if(el&&val!==undefined)el.textContent=safe(val);
  };

  set('.hero-copy h1',t.heroTitle+' '+t.heroHighlight);
  const hero=document.querySelector('.hero-copy h1');
  if(!hasPreview && t.heroTitle==='Find your next' && t.heroHighlight==='Go beyond and above'){
    t.heroTitle='Find your next.';t.heroHighlight='Go beyond.';
  }
  if(hero){
   hero.innerHTML='';
   const a=document.createElement('span');
   a.textContent=t.heroTitle;
   const br=document.createElement('br');
   const em=document.createElement('em');
   em.textContent=t.heroHighlight;
   hero.append(a,br,em);
  }

  set('.hero-copy>p',t.heroSubtitle);
  set('.hero-actions .btn',t.buttonText+' ↗');
  const heroLink=document.querySelector('.hero-actions .btn');
  if(heroLink&&(/^https?:\/\//i.test(t.buttonUrl||'')||String(t.buttonUrl||'').startsWith('#')))heroLink.href=t.buttonUrl;

  const nav=document.querySelectorAll('.main-nav a');
  [t.navSport,t.navTravel,t.navGadgets].forEach((v,i)=>{
   if(nav[i])nav[i].textContent=v;
  });
  [t.navSportUrl,t.navTravelUrl,t.navGadgetsUrl].forEach((v,i)=>{
   if(nav[i]&&(String(v||'').startsWith('#')||/^https?:\/\//i.test(v||'')))nav[i].href=v;
  });

  /* V2.5.5: Keep the public header as fixed two-door navigation. */
  if(nav[0]){
   nav[0].textContent='SHOP';
   nav[0].href='/shop';
   nav[0].removeAttribute('target');
  }
  if(nav[1]){
   nav[1].textContent='EXPLORE';
   nav[1].href='/explore';
   nav[1].removeAttribute('target');
  }

  const footerLinks=document.querySelectorAll('.footer-links a');
  [t.footerDiscoverUrl,t.footerAboutUrl,t.footerPrivacyUrl].forEach((v,i)=>{
   if(footerLinks[i]&&(String(v||'').startsWith('#')||/^https?:\/\//i.test(v||'')||i===2&&String(v||'').endsWith('.html')))footerLinks[i].href=v;
  });
  [t.footerDiscoverLabel,t.footerAboutLabel,t.footerPrivacyLabel].forEach((v,i)=>{
   if(footerLinks[i])footerLinks[i].textContent=v;
  });

  set('#introStrip p',t.introTitle+' '+t.introHighlight);
  const ip=document.querySelector('#introStrip p');
  if(ip){
   ip.innerHTML='';
   const a=document.createElement('span');
   a.textContent=t.introTitle+' ';
   const b=document.createElement('b');
   b.textContent=t.introHighlight;
   ip.append(a,b);
  }

  set('#introStrip .strip-side',t.introSide);
  set('#discover .section-heading h2',t.budgetHeading);
  set('#discover .section-heading>p',t.budgetIntro);
  set('#discover .step-two b',t.categoryHeading);
  set('#discover .step-two small',t.categoryHint);
  set('#discover .step-label:not(.step-two) b',t.budgetQuestion);
  set('#discover .step-label:not(.step-two) small',t.budgetHint);

  const budgetCards=document.querySelectorAll('.budget-card');
  [[t.budgetUnderLabel,t.budgetUnderPrice],[t.budgetMiddleLabel,t.budgetMiddlePrice],[t.budgetAboveLabel,t.budgetAbovePrice]].forEach((v,i)=>{
   if(budgetCards[i]){
    const spans=budgetCards[i].querySelectorAll('span,strong');
    if(spans[0])spans[0].textContent=v[0];
    if(spans[1])spans[1].textContent=v[1];
   }
  });

  [['.sport-card',t.sportTitle,t.sportDesc],['.travel-card',t.travelTitle,t.travelDesc],['.gadget-card',t.gadgetTitle,t.gadgetDesc]].forEach(([sel,title,desc])=>{
   const el=document.querySelector(sel);
   if(el){
    const h=el.querySelector('.category-content b');
    const p=el.querySelector('.category-content small');
    if(h)h.textContent=title;
    if(p)p.textContent=desc;
   }
  });

  set('#resultsTitle',t.featuredTitle);
  set('#resultsEyebrow',t.featuredEyebrow);
  set('#trending h2',t.trendingTitle);
  set('#manifesto h2',t.manifestoTitle+' '+t.manifestoHighlight);

  const mh=document.querySelector('#manifesto h2');
  if(mh){
   mh.innerHTML='';
   const a=document.createElement('span');
   a.textContent=t.manifestoTitle;
   const br=document.createElement('br');
   const em=document.createElement('em');
   em.textContent=t.manifestoHighlight;
   mh.append(a,br,em);
  }

  set('#manifesto .manifesto-copy>p',t.manifestoText);
  set('#seoCopy h2',t.seoTitle);
  set('#seoCopy>p',t.seoText);
  set('.footer-top>p',t.footerText);
  set('.footer-bottom span:nth-child(2)',t.footerDisclosure);

  const images=[['.hero-photo-main',t.heroImage],['.sport-card',t.sportImage],['.travel-card',t.travelImage],['.gadget-card',t.gadgetImage],['.manifesto-image',t.manifestoImage]];
  images.forEach(([sel,url])=>{
   const el=document.querySelector(sel);
   const u=String(url||'').trim();
   if(el){
    el.style.backgroundImage=/^https?:\/\//i.test(u)?`linear-gradient(0deg,rgba(0,0,0,.22),rgba(0,0,0,.02)),url("${u.replace(/["'()\\]/g,'')}")`:'';
   }
  });

  document.querySelectorAll('.site-header,.site-footer,.manifesto,.intro-strip,.most-clicked-band').forEach(el=>el.style.backgroundColor=t.darkColor);
  document.querySelectorAll('.hero h1,.section-heading h2,.manifesto h2').forEach(el=>{
   el.style.fontFamily='var(--hemp-font)';
   el.style.fontSize='var(--hemp-heading)';
   el.style.fontWeight='var(--hemp-weight)';
  });
  document.querySelectorAll('body,.hero-copy>p,.seo-copy p').forEach(el=>{
   el.style.fontFamily='var(--hemp-font)';
   el.style.fontSize='var(--hemp-body)';
  });

  const ids=['hero','introStrip','discovery','featured','trending','manifesto','seoCopy'];
  const main=document.querySelector('main');
  if(main){
   const customList=t.customSections||[];
   const keepCustom=new Set(customList.map((item,i)=>String(item.id||('custom_'+i))));
   document.querySelectorAll('.hemp-custom-section').forEach(el=>{
    if(!keepCustom.has(el.id))el.remove();
   });
   customList.forEach((item,i)=>{
    const id=String(item.id||('custom_'+i));
    let el=document.getElementById(id);
    if(!el){
     el=document.createElement('section');
     el.id=id;
     el.className='section-wrap hemp-custom-section';
     main.appendChild(el);
    }
    el.style.cssText='padding-top:55px;padding-bottom:55px;background:'+(item.background||t.pageBg)+';color:'+(item.textColor||t.textColor)+';';
    el.innerHTML='';
    if(item.imageUrl&&/^https?:\/\//i.test(item.imageUrl)){
     const img=document.createElement('img');
     img.src=item.imageUrl;
     img.alt='';
     img.style.cssText='width:100%;max-height:320px;object-fit:cover;margin-bottom:20px';
     el.appendChild(img);
    }
    const h=document.createElement('h2');
    h.textContent=item.title||'New section';
    h.style.cssText='font:800 32px var(--hemp-font);margin:0 0 14px';
    el.appendChild(h);
    const p=document.createElement('p');
    p.textContent=item.body||'';
    p.style.cssText='max-width:760px;line-height:1.8';
    el.appendChild(p);
    if(item.buttonText&&/^https?:\/\//i.test(item.buttonUrl||'')){
     const a=document.createElement('a');
     a.href=item.buttonUrl;
     a.textContent=item.buttonText+' ↗';
     a.className='btn btn-dark';
     a.style.marginTop='14px';
     el.appendChild(a);
    }
   });

   const customIds=(t.customSections||[]).map((x,i)=>String(x.id||('custom_'+i)));
   const allIds=ids.concat(customIds);
   const order=Array.isArray(t.sections)?t.sections:defaults.sections;
   order.concat(allIds.filter(x=>!order.includes(x))).forEach(id=>{
    const el=document.getElementById(id);
    if(el&&el.parentElement===main)main.appendChild(el);
   });
   allIds.forEach(id=>{
    const el=document.getElementById(id);
    if(el)el.hidden=(t.hiddenSections||[]).includes(id);
   });
  }

  let style=document.getElementById('hempires-custom-theme');
  if(!style){
   style=document.createElement('style');
   style.id='hempires-custom-theme';
   document.head.appendChild(style);
  }
  style.textContent=`:root{--hemp-page:${t.pageBg};--hemp-text:${t.textColor};--hemp-accent:${t.accentColor};--hemp-dark:${t.darkColor};--hemp-font:'${String(t.fontFamily).replace(/[^a-zA-Z0-9 -]/g,'')}',sans-serif}[hidden]{display:none!important}body{background:var(--hemp-page)!important;color:var(--hemp-text)!important;font-family:var(--hemp-font)!important}.site-header,.site-footer,.manifesto,.intro-strip,.most-clicked-band{background-color:var(--hemp-dark)!important}.hero h1,.section-heading h2,.manifesto h2{font-size:var(--hemp-heading)!important;font-weight:var(--hemp-weight)!important}.hero-copy>p,.seo-copy p{font-size:var(--hemp-body)!important}.section-wrap{padding-left:calc((100% - var(--hemp-content-width))/2)!important;padding-right:calc((100% - var(--hemp-content-width))/2)!important}.discovery,.featured,.seo-copy{padding-top:var(--hemp-space)!important;padding-bottom:var(--hemp-space)!important}.product-card,.budget-card,.subcat-chip{border-radius:var(--hemp-card-radius)!important;border-color:var(--hemp-border)!important;border-width:var(--hemp-border-width)!important}.btn,.product-cta{border-radius:var(--hemp-button-radius)!important}.brand-tag,.hero h1 em,.section-heading h2 em,.manifesto h2 em,.product-category{color:var(--hemp-accent)!important}.eyebrow-line,.label-dot{background:var(--hemp-accent)!important}.header-cta,.hero-actions .btn-dark{border-color:var(--hemp-accent)!important}${String(t.customCss||'').slice(0,15000)}`;
  window.dispatchEvent(new Event('hempires:theme-applied'));
 }

 let current=defaults;
 window.HEMPIRES_THEME={apply,get:()=>({...current})};
 let hasPreview=false;
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.data?.type!=='HEMPIRES_PREVIEW')return;
  hasPreview=true;current={...defaults,...e.data.theme};
  apply(current);
 });
 fetch('/api/theme',{cache:'no-store'})
  .then(r=>r.ok?r.json():null)
  .then(d=>{
   if(d?.theme&&!hasPreview){
    current={...defaults,...d.theme};
    apply(current);
   }
  }).catch(()=>{});
})();
