
;(()=>{
const config=window.HEMPIRES_CONTACT||{}
document.querySelectorAll('[data-network]').forEach(a=>{
 const n=a.dataset.network,v=config[n]
 if(v&&/^https:\/\/(www\.)?(instagram\.com|threads\.net|threads\.com)\//.test(v)){a.href=v;a.hidden=false;a.target='_blank';a.rel='noopener noreferrer'}
})
const sheet=document.createElement('dialog')
sheet.className='sheet'
sheet.setAttribute('aria-labelledby','formTitle')
document.body.append(sheet)
const close='<button type="button" class="dismiss" aria-label="Close">×</button>'
const paths=['M3 4h18v14H9l-5 4V4M8 10h1m3 0h1m3 0h1','M2 6h6l1-3h6l1 3h6v15H2zM12 9a4 4 0 1 0 .01 0','M3 9h5l13-6v17L8 14H3zM6 14l2 7h4l-2-6']
function select(){
 sheet.innerHTML=close+'<h2 id="formTitle">Share with HEMPIRES</h2><p>Send feedback or share a journey through Malaysia.</p>'+['Feedback','Travel Story','Advertise'].map((t,i)=>`<button class="choice" ${i===2?'disabled':`data-kind="${i?'story':'feedback'}"`}><svg width="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${paths[i]}"/></svg><span><b>${t}</b>${['Tell us what we can improve.','Share a place, a memory and your photos.','Coming Soon'][i]}</span><strong>${i===2?'':'❯'}</strong></button>`).join('')
}
const privacy=document.createElement('dialog')
privacy.className='sheet'
privacy.setAttribute('aria-label','HEMPIRES Privacy Notice')
document.body.append(privacy)
privacy.innerHTML=close+'<h2>HEMPIRES Privacy Notice</h2><p>Version HEM-1</p>'+Object.entries({
'Information we collect':'Your name, email, social account, message, photos and dated consent choices. A short-lived network identifier limits repeated submissions.',
'How we use your information':'We review feedback, contact contributors and prepare approved travel stories. Feedback stays private.',
'Use of stories and photos':'Only authorised stories may appear publicly, with your selected platform and handle. Your contact email and private name fields are excluded. Avoid including contact details in text and images.',
'Who can access your information':'Authorised HEMPIRES reviewers and service providers that process hosting and notifications. Published stories are visible to everyone.',
'Data retention':'We keep review records and consent history while needed to manage submissions. You can request removal.',
'Your rights':'Ask to access, correct or remove your data or withdraw publication consent.',
'Contact us':'Use Feedback and identify your submission using the same email address.'
}).map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join('')+'<button class="orange">I Understand and Return</button>'
privacy.querySelector('.dismiss').onclick=()=>privacy.close()
const check=(key,label)=>`<label class="check"><input type="checkbox" name="${key}" value="yes" required>${label}</label>`
let discard=()=>{}
function form(kind){
 const story=kind==='story',title=story?'Travel Story':'Feedback'
 sheet.innerHTML=close+`<h2 id="formTitle">${title}</h2>
 <form><input type="hidden" name="kind" value="${kind}"><input type="hidden" name="version" value="HEM-1">
 <label>Full Name *<input name="name" required maxlength="120" autocomplete="name"></label>
 <label>Email Address *<input name="email" required type="email" maxlength="254" autocomplete="email"></label>
 <label>Social Media Platform *<select name="platform" required><option>Instagram</option><option>Threads</option><option>Facebook</option></select></label>
 <label>Account / Profile *<input name="account" required maxlength="90" placeholder="@yourname"></label>
 <label>Your ${title} *<textarea name="content" required maxlength="12000" placeholder="${story?'Where did you go? What did you discover?':'How can we improve?'}"></textarea></label>
 <div class="drop"><label>Photos ${story?'* (at least one)':'(optional)'}<input type="file" multiple accept="image/jpeg,image/png,image/webp"></label><small>Drop or select up to 5 photos, 5 MB each. JPG, PNG or WebP.</small><div class="previews"></div></div>
 <div class="consent"><b>Before You Submit</b><p><button class="link" type="button">Read Privacy Notice ↗</button></p>
 ${check('privacy','I have read and understood the HEMPIRES Privacy Notice.')}
 ${story?check('publish','I agree to publication of my travel story, photos and social handle.')+check('edit','I authorise neutral editing, including shortening my story and removing brand, restaurant, hotel or business names.')+check('rights','I own the photos or have permission for publication.')+check('responsibility','I am responsible for my submission and confirm it is truthful and respects the privacy and rights of others.'):''}</div>
 <p role="status"></p><button class="orange" disabled type="submit">Submit ${title}</button></form>`
 const f=sheet.querySelector('form'),submit=f.querySelector('[type=submit]'),status=f.querySelector('[role=status]'),input=f.querySelector('[type=file]'),drop=f.querySelector('.drop')
 let photos=[],read=false,busy=false
 const refresh=()=>{submit.disabled=busy||!read||!f.checkValidity()||[...f.querySelectorAll('input[required],textarea')].some(x=>!x.value.trim())||(story&&!photos.length)}
 f.elements.privacy.disabled=true
 f.querySelector('.link').onclick=()=>privacy.showModal()
 privacy.querySelector('.orange').onclick=()=>{read=true;f.elements.privacy.disabled=false;privacy.close();refresh()}
 f.oninput=refresh
 function preview(){
  const list=drop.querySelector('.previews')
  list.replaceChildren()
  for(const p of photos){
   const img=new Image(),remove=document.createElement('button')
   img.src=p.url;img.alt=p.file.name;remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Remove '+p.file.name)
   remove.onclick=()=>{URL.revokeObjectURL(p.url);photos=photos.filter(x=>x!==p);preview()}
   list.append(img,remove)
  }
  refresh()
 }
 discard=()=>photos.forEach(p=>URL.revokeObjectURL(p.url))
 function add(files){
  status.textContent=''
  for(const file of files){
   if(photos.length>=5||file.size>5242880||!['image/jpeg','image/png','image/webp'].includes(file.type)){status.textContent='Some files were skipped. Check format, size and photo count.';continue}
   photos.push({file,url:URL.createObjectURL(file)})
  }
  input.value='';preview()
 }
 input.onchange=()=>add([...input.files]);drop.ondragover=e=>e.preventDefault();drop.ondrop=e=>{e.preventDefault();add([...e.dataTransfer.files])}
 f.onsubmit=async e=>{
  e.preventDefault();refresh();if(submit.disabled)return
  busy=true;refresh();status.textContent='Sending…'
  try{
   const data=new FormData(f);data.set('read','yes')
   for(const {file} of photos){
    const bitmap=await createImageBitmap(file)
    const canvas=document.createElement('canvas'),ratio=Math.min(1,2000/Math.max(bitmap.width,bitmap.height))
    canvas.width=Math.round(bitmap.width*ratio);canvas.height=Math.round(bitmap.height*ratio)
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
    const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.88))
    if(!image||image.size>5242880)throw Error('Please choose a smaller photo.')
    data.append('photos',image,'photo.webp')
   }
   const res=await fetch('/api/community',{method:'POST',body:data}),d=await res.json()
   if(!res.ok||!d.received)throw Error(d.error||'Please try again.')
   discard();sheet.innerHTML=close+'<h2 id="formTitle">Thank you</h2><p>Your submission has been received for review.</p>'+(d.mailSent?'':'<p>Your submission is saved in HEMPIRES. Email notification is unavailable. For urgent follow-up, contact <a href="mailto:hempires.support@gmail.com">hempires.support@gmail.com</a>.</p>')
  }catch(err){status.textContent=err.message;busy=false;refresh()}
 }
 sheet.scrollTop=0
}
sheet.onclose=()=>{discard();sheet.replaceChildren()}
sheet.onclick=e=>{if(e.target.closest('.dismiss'))sheet.close();const b=e.target.closest('[data-kind]');if(b)form(b.dataset.kind)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-share],[data-form-link]')
 if(!b)return
 e.preventDefault()
 const kind=b.dataset.share||b.dataset.formLink
 if(kind==='advertise')return
 if(kind)form(kind==='feedback'?'feedback':'story');else select()
 sheet.showModal()
})
})()

