const clean=(s,n=500)=>String(s??"").trim().slice(0,n), valid=c=>["SPORT","TRAVEL","GADGETS"].includes(c);
const safe=s=>{try{return JSON.parse(s||"[]")}catch{return[]}};
const cors=(req,env)=>{const origin=req.headers.get("Origin")||"",allowed=(env.CORS_ORIGIN||"").split(",").map(x=>x.trim());const ok=allowed.includes("*")||allowed.includes(origin);return {"access-control-allow-origin":ok?(allowed.includes("*")?"*":origin):"null","access-control-allow-methods":"GET,POST,PUT,DELETE,OPTIONS","access-control-allow-headers":"Content-Type,Authorization","vary":"Origin"};};
const json=(d,s=200,h={})=>new Response(JSON.stringify(d),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...h}});
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kuala_Lumpur",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
export default {async fetch(req,env){
 const u=new URL(req.url),p=u.pathname,h=cors(req,env);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:h});
 if(p==="/api/health")return json({ok:true,brand:"HEMPIRES",marketplace:"Shopee Malaysia",version:"2.0.0"},200,h);
 if(p==="/api/products"&&req.method==="GET"){
  if(!env.DB)return json({products:[],source:"database-not-configured"},200,h);
  const c=clean(u.searchParams.get("category"),20),q=clean(u.searchParams.get("q"),100),day=today();
  let sql="SELECT p.*,COALESCE(d.clicks,0) AS daily_clicks FROM products p LEFT JOIN product_daily_clicks d ON d.product_id=p.id AND d.click_date=? WHERE p.is_active=1 AND p.currency='MYR'",a=[day];
  if(valid(c)){sql+=" AND p.category=?";a.push(c)}if(q){sql+=" AND (p.title LIKE ? OR p.description LIKE ? OR p.subcategory LIKE ?)";a.push(`%${q}%`,`%${q}%`,`%${q}%`)}
  const r=await env.DB.prepare(sql+" ORDER BY p.updated_at DESC LIMIT 200").bind(...a).all();
  return json({products:(r.results||[]).map(x=>({...x,gallery:safe(x.gallery_json)})),date:day},200,h);
 }
 if(p.startsWith("/go/")&&req.method==="GET"){
  if(!env.DB)return new Response("Catalogue is not configured.",{status:503});
  const id=decodeURIComponent(p.slice(4)),x=await env.DB.prepare("SELECT affiliate_url,is_active FROM products WHERE id=?").bind(id).first();
  if(!x||!x.is_active||!x.affiliate_url)return new Response("Product link unavailable.",{status:404});
  const d=today();
  await env.DB.batch([
   env.DB.prepare("UPDATE products SET total_clicks=total_clicks+1 WHERE id=?").bind(id),
   env.DB.prepare("INSERT INTO product_daily_clicks(product_id,click_date,clicks) VALUES(?,?,1) ON CONFLICT(product_id,click_date) DO UPDATE SET clicks=clicks+1").bind(id,d)
  ]);
  return Response.redirect(x.affiliate_url,302);
 }
 if(p.startsWith("/api/admin/products")){
  const auth=req.headers.get("Authorization")||"";if(!env.ADMIN_TOKEN||auth!==`Bearer ${env.ADMIN_TOKEN}`)return json({error:"Unauthorized"},401,h);
  if(!env.DB)return json({error:"D1 database is not configured"},503,h);
  const id=p.split("/").filter(Boolean)[3];
  if(req.method==="GET"){const r=await env.DB.prepare("SELECT * FROM products ORDER BY updated_at DESC LIMIT 300").all();return json({products:r.results||[]},200,h)}
  if(req.method==="POST"||req.method==="PUT"){
   const b=await req.json(),price=b.price===""||b.price==null?null:Number(b.price),x={id:clean(b.id||crypto.randomUUID(),80),title:clean(b.title,140),category:clean(b.category,20),subcategory:clean(b.subcategory,80),description:clean(b.description,600),image_url:clean(b.image_url,1000),gallery:JSON.stringify(Array.isArray(b.gallery)?b.gallery.slice(0,8).map(v=>clean(v,1000)):[]),price,affiliate_url:clean(b.affiliate_url,1500),active:b.is_active===false?0:1,demo:b.is_demo===true?1:0};
   if(!x.title||!valid(x.category)||!Number.isFinite(price)||price<0||!x.image_url)return json({error:"Title, category, MYR price and image URL are required."},400,h);
   await env.DB.prepare(`INSERT INTO products(id,title,category,subcategory,description,image_url,gallery_json,price,currency,marketplace,affiliate_url,is_active,is_demo,updated_at) VALUES(?,?,?,?,?,?,?,?,'MYR','Shopee Malaysia',?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET title=excluded.title,category=excluded.category,subcategory=excluded.subcategory,description=excluded.description,image_url=excluded.image_url,gallery_json=excluded.gallery_json,price=excluded.price,currency='MYR',marketplace='Shopee Malaysia',affiliate_url=excluded.affiliate_url,is_active=excluded.is_active,is_demo=excluded.is_demo,updated_at=CURRENT_TIMESTAMP`).bind(x.id,x.title,x.category,x.subcategory,x.description,x.image_url,x.gallery,x.price,x.affiliate_url,x.active,x.demo).run();
   return json({ok:true,product:x},200,h);
  }
  if(req.method==="DELETE"&&id){await env.DB.prepare("DELETE FROM products WHERE id=?").bind(id).run();return json({ok:true},200,h)}
 }
 if (p.startsWith("/api/") || p.startsWith("/go/")) {
  return json({error:"Not found"},404,h);
}
return env.ASSETS.fetch(req);
},async scheduled(e,env,ctx){if(env.DB)ctx.waitUntil(env.DB.prepare("INSERT INTO sync_logs(marketplace,status,message) VALUES(?,?,?)").bind("shopee-malaysia","skipped","Official Shopee Affiliate API is not connected; prices and products are not auto-synced.").run())}};
