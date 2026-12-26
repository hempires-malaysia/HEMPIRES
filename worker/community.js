
const publicWhere="kind='story' AND status='published' AND published<=? AND photos>0"
const visible="id,title,body,place,photos,published,json_extract(original,'$.platform') platform,json_extract(original,'$.account') account"
const schema=[
`CREATE TABLE IF NOT EXISTS community_submissions(id TEXT PRIMARY KEY, kind TEXT, original TEXT, consent TEXT, created TEXT, photos INTEGER,status TEXT DEFAULT 'pending', title TEXT,body TEXT,place TEXT,published TEXT,revision INTEGER DEFAULT 0,mail TEXT DEFAULT 'queued')`,
`CREATE TABLE IF NOT EXISTS community_photos(owner TEXT,idx INTEGER,part INTEGER,mime TEXT,bytes BLOB,PRIMARY KEY(owner,idx,part))`,
`CREATE TABLE IF NOT EXISTS community_log(owner TEXT,revision INTEGER,action TEXT,at TEXT,editorial TEXT,PRIMARY KEY(owner,revision))`,
`CREATE TABLE IF NOT EXISTS community_limit(key TEXT PRIMARY KEY,n INTEGER,expires INTEGER)`]
const ready=new WeakSet()
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=(error,status=400)=>reply({error},status)
const str=(v,n)=>typeof v==='string'&&v.length<=n?v.trim():''
const now=()=>new Date().toISOString()
function detect(b){
 const tag=(i,n)=>String.fromCharCode(...b.slice(i,i+n))
 if(b[0]===255&&b[1]===216&&b[2]===255&&b.at(-2)===255&&b.at(-1)===217)return 'image/jpeg'
 if(tag(0,8)==='\x89PNG\r\n\x1a\n'&&tag(12,4)==='IHDR'&&tag(b.length-8,4)==='IEND')return 'image/png'
 if(tag(0,4)==='RIFF'&&tag(8,4)==='WEBP'&&new DataView(b.buffer).getUint32(4,true)===b.length-8)return 'image/webp'
 return ''
}
const recipient='hempires.support@gmail.com'
const mailReady=env=>Boolean(env.RESEND_API_KEY&&env.SHARE_FROM)
async function notify(env,id,kind,origin,data,count){
 if(!mailReady(env))return 'unconfigured'
 const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':id},body:JSON.stringify({from:env.SHARE_FROM,to:[recipient],reply_to:data.email,subject:`HEMPIRES · New ${kind==='story'?'travel story':'feedback'}`,text:`Name: ${data.name}\nEmail: ${data.email}\nProfile: ${data.platform} · ${data.account}\n\n${data.content}\n\nPhotos: ${count} · Open the private submission to review the original and any photos.\n${origin}/builder?submission=${id}`})})
 return r.ok?'sent':'failed'
}
export async function community(req,env,authorized){
 const u=new URL(req.url),db=env.DB,[,,scope,id,which,index]=u.pathname.split('/'),admin=scope==='community-admin'
 if(admin&&!authorized)return fail('Unauthorized',401)
 if(req.method!=='GET'&&req.headers.get('Origin')!==u.origin)return fail('Invalid origin',403)
 if(!db)return fail('Storage unavailable',503)
 if(!ready.has(db)){await db.batch(schema.map(s=>db.prepare(s)));ready.add(db)}
 const q=(s,...a)=>a.length?db.prepare(s).bind(...a):db.prepare(s)
 if(req.method==='GET'){
  if(!admin&&id==='contact-options')return reply({emailNotifications:mailReady(env)})
  if(id&&which==='photos'&&/^[0-4]$/.test(index)){
   const found=await q(`SELECT id FROM community_submissions WHERE id=? ${admin?'':'AND '+publicWhere}`,id,...(admin?[]:[now()])).first()
   if(!found)return fail('Not found',404)
   const {results}=await q('SELECT mime,bytes FROM community_photos WHERE owner=? AND idx=? ORDER BY part',id,+index).all()
   if(!results.length)return fail('Not found',404)
   return new Response(new Blob(results.map(x=>new Uint8Array(x.bytes))),{headers:{'Content-Type':results[0].mime,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin'}})
  }
  if(admin){
   if(!id)return reply({items:(await q('SELECT id,kind,status,created,mail FROM community_submissions ORDER BY created DESC').all()).results})
   const item=await q('SELECT * FROM community_submissions WHERE id=?',id).first()
   return item?reply({item,log:(await q('SELECT * FROM community_log WHERE owner=? ORDER BY revision DESC',id).all()).results}):fail('Not found',404)
  }
  if(id){
   const story=await q(`SELECT ${visible} FROM community_submissions WHERE ${publicWhere} AND id=?`,now(),id).first()
   return story?reply({story}):fail('Not found',404)
  }
  const limit=Math.max(1,Math.min(20,parseInt(u.searchParams.get('limit'))||5)),offset=Math.max(0,parseInt(u.searchParams.get('offset'))||0)
  const list=(await q(`SELECT ${visible} FROM community_submissions WHERE ${publicWhere} ORDER BY published DESC,id DESC LIMIT ? OFFSET ?`,now(),limit+1,offset).all()).results
  return reply({stories:list.slice(0,limit),more:list.length>limit})
 }
 if(admin&&id&&req.method==='PUT'){
  const item=await q('SELECT * FROM community_submissions WHERE id=?',id).first()
  if(!item)return fail('Not found',404)
  const b=await req.json(),rev=item.revision
  if(rev!==b.revision)return fail('Reload the record.',409)
  const allowed={pending:['draft','approved','rejected'],draft:['draft','approved','rejected'],approved:['published','draft','rejected'],published:['unpublished'],unpublished:['draft','approved','rejected'],rejected:['draft']}
  if(item.kind==='feedback'?b.action!=='reviewed':!allowed[item.status]?.includes(b.action))return fail('Invalid action')
  const editing=['draft','approved'].includes(b.action)
  const title=editing?str(b.title,150):item.title,body=editing?str(b.body,12000):item.body,place=editing?str(b.place,100):item.place
  if(b.action==='approved'&&(!title||!body||!item.photos))return fail('Review the title, text and photos before approval.')
  const date=b.action==='published'?new Date(b.date||Date.now()):null
  if(date&&!Number.isFinite(+date))return fail('Invalid publication date')
  const pub=date?.toISOString()||item.published
  const [change]=await db.batch([
   q('UPDATE community_submissions SET status=?,title=?,body=?,place=?,published=?,revision=revision+1 WHERE id=? AND revision=?',b.action,title,body,place,pub,id,rev),
   q('INSERT INTO community_log SELECT ?,?,?,?,? WHERE changes()=1',id,rev+1,b.action,now(),JSON.stringify({title,body,place,pub}))])
  return change.meta.changes?reply({saved:true}):fail('Record changed. Reload.',409)
 }
 if(admin||id||req.method!=='POST')return fail('Method not allowed',405)
 if(!req.headers.get('Content-Type')?.startsWith('multipart/form-data')||Number(req.headers.get('Content-Length')||Infinity)>26400000)return fail('Invalid upload size',413)
 const t=Date.now()
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode((req.headers.get('CF-Connecting-IP')||'local')+Math.floor(t/3600000))))).join('-')
 await q('DELETE FROM community_limit WHERE expires<?',t).run()
 if((await q('INSERT INTO community_limit VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET n=n+1 RETURNING n',key,t+3600000).first()).n>12)return fail('Please try again later.',429)
 const f=await req.formData(),kind=f.get('kind'),story=kind==='story'
 const data=Object.fromEntries(['name','email','platform','account','content'].map((k,i)=>[k,str(f.get(k),[120,254,12,90,12000][i])]))
 if(!['feedback','story'].includes(kind)||Object.values(data).some(x=>!x)||!['Instagram','Threads','Facebook'].includes(data.platform)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)||!/^@?[\p{L}\p{N}_. -]+$/u.test(data.account)||! /[\p{L}\p{N}]/u.test(data.account))return fail('Check your name, email, social profile and message.')
 const checks=['read','privacy',...(story?['publish','edit','rights','responsibility']:[])]
 if(f.get('version')!=='HEM-1'||checks.some(x=>f.get(x)!=='yes'))return fail('Review the privacy notice and required consents.')
 const files=f.getAll('photos')
 if(files.length>5||(story&&!files.length))return fail('Check the photo count.')
 const uid=crypto.randomUUID(),time=now(),batch=[]
 for(let j=0;j<files.length;j++){
  const file=files[j]
  if(!file.size||file.size>5242880)return fail('Each photo must be at most 5 MB.')
  const bytes=new Uint8Array(await file.arrayBuffer())
  if(!detect(bytes)||detect(bytes)!==file.type)return fail('Invalid image format.')
  for(let k=0;k<bytes.length;k+=524288)batch.push(q('INSERT INTO community_photos VALUES(?,?,?,?,?)',uid,j,k/524288,file.type,bytes.slice(k,k+524288).buffer))
 }
 batch.push(q('INSERT INTO community_submissions(id,kind,original,consent,created,photos) VALUES(?,?,?,?,?,?)',uid,kind,JSON.stringify(data),JSON.stringify({version:'HEM-1',checks,time}),time,files.length))
 await db.batch(batch)
 const mail=await notify(env,uid,kind,u.origin,data,files.length).catch(()=> 'failed')
 await q('UPDATE community_submissions SET mail=? WHERE id=?',mail,uid).run()
 return reply({received:true,mailSent:mail==='sent'},201)
}


