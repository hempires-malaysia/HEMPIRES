import {updatePrices} from './prices36.js';
import {installCatalog} from './catalog27.js';
import {launch} from './raya.js';
import {community} from './community.js';

const exploreStates = new Set(["kualalumpur","melaka","penang","kedah","sabah","johor","kelantan","negerisembilan","pahang","perak","perlis","sarawak","selangor","terengganu","putrajaya","labuan"]);
const clean = (s, n = 500) => String(s ?? "").trim().slice(0, n);
const validCategory = c => ["SPORT", "TRAVEL", "GADGETS"].includes(c);
const backupSchemas = {
  products: ["id","title","category","subcategory","description","image_url","gallery_json","price","currency","marketplace","affiliate_url","rating","is_active","is_demo","created_at","updated_at","total_clicks","title_ms","description_ms","video_url"],
  destinations: ["id","slug","state","title_en","title_ms","summary_en","summary_ms","body_en","body_ms","image_url","gallery_json","video_url","is_active","sort_order","created_at","updated_at","related_product_ids_json"],
  articles: ["id","slug","state","title_en","title_ms","summary_en","summary_ms","body_en","body_ms","image_url","is_active","published_at","updated_at","related_product_ids_json"],
  travel_links: ["id","destination_id","label_en","label_ms","partner","link_type","url","is_active","created_at"],
  seasonal_items: ["id","title","category","description","image_url","price","affiliate_url","is_active","total_clicks","created_at","updated_at","title_ms","description_ms"],
  site_settings: ["setting_key","setting_value","updated_at"],
  product_daily_clicks: ["product_id","click_date","clicks"],
  content_clicks: ["id","content_type","content_id","click_date","clicks"],
  theme_versions: ["id","setting_value","note","created_at"],
  sync_logs: ["id","marketplace","status","message","created_at"]
};

const safeJson = (s, fallback = []) => {
  try {
    return JSON.parse(s || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
};

const seasonalIsActive = f => {
  if (!f?.seasonalEnabled) return false;
  const day = today();
  if (f.seasonalStart && day < f.seasonalStart) return false;
  if (f.seasonalEnd && day > f.seasonalEnd) return false;
  return true;
};

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers
    }
  });

const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());

const weekStart = day => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
};

async function recordSiteVisit(env) {
  if (!env.DB) return;
  try {
    await env.DB.prepare("INSERT INTO content_clicks(content_type,content_id,click_date,clicks) VALUES('site_visit','all',?,1) ON CONFLICT(content_type,content_id,click_date) DO UPDATE SET clicks=clicks+1")
      .bind(today()).run();
  } catch (error) {
    console.error("HEMPIRES visit counter:", error);
  }
}

const cookieValue = (request, name) => {
  const cookies = request.headers.get("Cookie") || "";
  const item = cookies.split(";").map(x => x.trim())
    .find(x => x.startsWith(name + "="));
  return item ? item.slice(name.length + 1) : "";
};

const base64url = bytes =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");

const fromBase64url = value => {
  const raw = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = raw + "=".repeat((4 - raw.length % 4) % 4);
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
};

async function signSession(token, expiry) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(token),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(String(expiry))
  );

  return base64url(signature);
}

async function createSession(token) {
  const expiry = Math.floor(Date.now() / 1000) + 8 * 60 * 60;
  const signature = await signSession(token, expiry);
  return `${expiry}.${signature}`;
}

async function verifySession(request, env) {
  if (!env.ADMIN_TOKEN) return false;

  const value = cookieValue(request, "hempires_session");
  if (!value) return false;

  const parts = value.split(".");
  if (parts.length !== 2) return false;

  const expiry = Number(parts[0]);
  if (!Number.isFinite(expiry) || expiry < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expected = await signSession(env.ADMIN_TOKEN, expiry);

  const a = new TextEncoder().encode(parts[1]);
  const b = new TextEncoder().encode(expected);

  if (a.length !== b.length) return false;

  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];

  return diff === 0;
}

async function isAuthorized(request, env) {
  const auth = request.headers.get("Authorization") || "";

  if (env.ADMIN_TOKEN && auth === `Bearer ${env.ADMIN_TOKEN}`) {
    return true;
  }

  return verifySession(request, env);
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.CORS_ORIGIN || "")
    .split(",")
    .map(x => x.trim())
    .filter(Boolean);

  const sameOrigin = origin && origin === new URL(request.url).origin;
  const allowedOrigin = allowed.includes("*")
    ? "*"
    : allowed.includes(origin) || sameOrigin
      ? origin
      : "";

  return {
    "access-control-allow-origin": allowedOrigin,
    "access-control-allow-methods": "GET,POST,PUT,DELETE,OPTIONS",
    "access-control-allow-headers": "Content-Type,Authorization",
    "access-control-allow-credentials": "true",
    "vary": "Origin"
  };
}

function loginPage() {
  const destination = "/builder";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>HEMPIRES Owner Login</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;
background:#f5f2ec;color:#242424;font-family:Arial,sans-serif;padding:20px}
.login{width:100%;max-width:420px;background:#fff;padding:36px;
border:1px solid #e5dfd5;box-shadow:0 15px 45px #24242412}
.logo{font-size:24px;font-weight:900;letter-spacing:.14em}
.logo span{color:#f06a28}
.tag{font-size:10px;letter-spacing:.25em;color:#f06a28;margin-top:5px}
h1{font-size:25px;margin:35px 0 8px}
p{font-size:13px;line-height:1.6;color:#777}
input{width:100%;padding:14px;border:1px solid #d7d1c7;margin:14px 0}
button{width:100%;padding:14px;background:#242424;color:#fff;border:0;
font-weight:700;cursor:pointer}
#error{color:#b33;font-size:12px;min-height:18px}
</style>
</head>
<body>
<main class="login">
<div class="logo">HEMPIRES<span>.</span></div>
<div class="tag">OWNER ACCESS</div>
<h1>Welcome back.</h1>
<p>This area is restricted to the HEMPIRES website owner.</p>
<form id="login">
<input id="password" type="password" placeholder="Owner access token"
autocomplete="current-password" required>
<button type="submit">SIGN IN</button>
<div id="error"></div>
</form>
</main>
<script>
document.getElementById("login").addEventListener("submit",async e=>{
 e.preventDefault();
 const error=document.getElementById("error");
 error.textContent="Signing in...";
 try{
  const token=document.getElementById("password").value;
  const response=await fetch("/api/auth/login",{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   credentials:"same-origin",
   body:JSON.stringify({token})
  });
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||"Login failed");
  sessionStorage.setItem("hempires_admin_token",token);
  location.href=${JSON.stringify(destination)};
 }catch(err){error.textContent=err.message;}
});
</script>
</body>
</html>`;
}

function pageResponse(html, status = 200) {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const headers = corsHeaders(request, env);
    if ((request.method === "GET" || request.method === "HEAD") && path.startsWith("/explore/") && path !== "/explore/") {
      const slug = path.slice(9).replace(/\/$/, "").toLowerCase();
      const state = slug === "pulaupinang" ? "penang" : slug;
      if (!exploreStates.has(state)) return new Response("State not found", {status:404});
      if (path !== "/explore/" + state) {
        url.pathname = "/explore/" + state;
        return Response.redirect(url, 301);
      }
      url.pathname = "/explore";
      return env.ASSETS.fetch(new Request(url, request));
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (/^\/api\/community(?:-admin)?(?:\/|$)/.test(path)) {
      try {return await community(request,env,path.startsWith("/api/community-admin") && await isAuthorized(request,env))}
      catch {return json({error:"Unable to process this submission."},500,headers)}
    }
    if (path === "/api/health" && request.method === "GET") {
      return json({
        ok: true,
        brand: "HEMPIRES",
        marketplace: "Shopee Malaysia",
        version: "2.5.1"
      }, 200, headers);
    }

    if (path === "/api/site-visits" && request.method === "POST") {
      if (!env.DB) return json({ error: "Visit counter database is not configured." }, 503, headers);
      await recordSiteVisit(env);
      return json({ ok: true }, 200, headers);
    }

    if (path === "/api/site-visits" && request.method === "GET") {
      if (!env.DB) return json({ error: "Visit counter database is not configured." }, 503, headers);
      const day = today();
      const week = weekStart(day);
      const year = `${day.slice(0, 4)}-01-01`;
      const stats = await env.DB.prepare(`
        SELECT
          COALESCE(SUM(CASE WHEN click_date=? THEN clicks ELSE 0 END),0) AS today,
          COALESCE(SUM(CASE WHEN click_date>=? THEN clicks ELSE 0 END),0) AS week,
          COALESCE(SUM(CASE WHEN click_date>=? THEN clicks ELSE 0 END),0) AS year
        FROM content_clicks WHERE content_type='site_visit' AND content_id='all'
      `).bind(day, week, year).first();
      return json({ today: Number(stats?.today || 0), week: Number(stats?.week || 0), year: Number(stats?.year || 0) }, 200, headers);
    }

    // Owner login
    if (path === "/api/auth/login" && request.method === "POST") {
      if (!env.ADMIN_TOKEN) {
        return json({ error: "Owner login is not configured." }, 503, headers);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid request." }, 400, headers);
      }

      const supplied = String(body.token || "");
      if (supplied !== env.ADMIN_TOKEN) {
        return json({ error: "Incorrect owner token." }, 401, headers);
      }

      const session = await createSession(env.ADMIN_TOKEN);

      return json({ ok: true }, 200, {
        ...headers,
        "set-cookie":
          `hempires_session=${session}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800`
      });
    }

    // Check current owner session
    if (path === "/api/auth/me" && request.method === "GET") {
      const ok = await verifySession(request, env);
      return json({ authenticated: ok }, ok ? 200 : 401, headers);
    }

    // Owner logout
    if (path === "/api/auth/logout" && request.method === "POST") {
      return json({ ok: true }, 200, {
        ...headers,
        "set-cookie":
          "hempires_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
      });
    }

    // Protect Studio pages on the server so unauthenticated browser sessions
    // land on the login form directly instead of entering a client-side redirect loop.
    if (
      request.method === "GET" &&
      (path === "/admin.html" || path === "/builder.html" || path === "/admin" || path === "/builder")
    ) {
      if (url.searchParams.get("reauth") === "1") {
        return pageResponse(loginPage(), 200);
      }

      if (path === "/admin.html" || path === "/admin") {
        return Response.redirect(new URL("/builder", request.url), 302);
      }

      if (!(await verifySession(request, env))) {
        return pageResponse(loginPage(), 200);
      }

      const assetRequest = new Request(new URL("/builder", request.url), request);
      return env.ASSETS.fetch(assetRequest);
    }

    // Public theme settings
    if (path === "/api/theme" && request.method === "GET") {
      if (!env.DB) {
        return json({ theme: {} }, 200, headers);
      }

      const row = await env.DB.prepare(
        "SELECT setting_value FROM site_settings WHERE setting_key='theme'"
      ).first();

      return json({
        theme: safeJson(row?.setting_value, {})
      }, 200, headers);
    }

    // Owner-only theme version history and restore
    if (path === "/api/admin/theme/history") {
      if (!(await isAuthorized(request, env))) {
        return json({ error: "Unauthorized" }, 401, headers);
      }
      if (!env.DB) return json({ error: "D1 database is not configured." }, 503, headers);
      if (request.method === "GET") {
        const result = await env.DB.prepare(
          "SELECT id, note, created_at FROM theme_versions ORDER BY id DESC LIMIT 30"
        ).all();
        return json({ versions: result.results || [] }, 200, headers);
      }
      if (request.method === "POST") {
        let body;
        try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400, headers); }
        const id = Number(body.id);
        if (!Number.isInteger(id) || id < 1) return json({ error: "Invalid version." }, 400, headers);
        const version = await env.DB.prepare(
          "SELECT setting_value FROM theme_versions WHERE id=?"
        ).bind(id).first();
        if (!version) return json({ error: "Version not found." }, 404, headers);
        await env.DB.batch([
          env.DB.prepare("INSERT INTO theme_versions(setting_value,note) SELECT setting_value,'Before restore' FROM site_settings WHERE setting_key='theme'"),
          env.DB.prepare("UPDATE site_settings SET setting_value=?,updated_at=CURRENT_TIMESTAMP WHERE setting_key='theme'").bind(version.setting_value)
        ]);
        return json({ ok: true, theme: safeJson(version.setting_value, {}) }, 200, headers);
      }
      return json({ error: "Method not allowed." }, 405, headers);
    }

    // Owner-only theme publishing
    if (path === "/api/admin/theme") {
      if (!(await isAuthorized(request, env))) {
        return json({ error: "Unauthorized" }, 401, headers);
      }

      if (!env.DB) {
        return json({ error: "D1 database is not configured." }, 503, headers);
      }

      if (request.method === "GET") {
        const row = await env.DB.prepare(
          "SELECT setting_value FROM site_settings WHERE setting_key='theme'"
        ).first();

        return json({
          theme: safeJson(row?.setting_value, {})
        }, 200, headers);
      }

      if (request.method === "PUT" || request.method === "POST") {
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON." }, 400, headers);
        }

        const theme = body.theme;
        if (!theme || typeof theme !== "object" || Array.isArray(theme)) {
          return json({ error: "Invalid theme settings." }, 400, headers);
        }

        const serialized = JSON.stringify(theme);
        if (serialized.length > 100000) {
          return json({ error: "Theme data is too large." }, 413, headers);
        }

        await env.DB.prepare(
          "INSERT INTO theme_versions(setting_value,note) SELECT setting_value,'Previous published version' FROM site_settings WHERE setting_key='theme'"
        ).run();
        await env.DB.prepare(
          "DELETE FROM theme_versions WHERE id NOT IN (SELECT id FROM theme_versions ORDER BY id DESC LIMIT 30)"
        ).run();

        await env.DB.prepare(`
          INSERT INTO site_settings (setting_key, setting_value, updated_at)
          VALUES ('theme', ?, CURRENT_TIMESTAMP)
          ON CONFLICT(setting_key) DO UPDATE SET
            setting_value=excluded.setting_value,
            updated_at=CURRENT_TIMESTAMP
        `).bind(serialized).run();

        return json({ ok: true, message: "Theme published." }, 200, headers);
      }

      return json({ error: "Method not allowed." }, 405, headers);
    }


    // Platform feature settings (public read, owner write)
    if (env.DB && request.method === "GET" && ["/api/features","/api/seasonal","/seasonal","/api/admin/features"].includes(path)) await launch(env.DB);
    if (env.DB && request.method==="GET" && ["/api/products","/api/seasonal"].includes(path)) { await installCatalog(env.DB); await updatePrices(env.DB); }
    if (path === "/api/features" && request.method === "GET") {
      const row = env.DB ? await env.DB.prepare(
        "SELECT setting_value FROM site_settings WHERE setting_key='features'"
      ).first() : null;
      const features=safeJson(row?.setting_value,{seasonalEnabled:false,seasonalTitle:"Seasonal",seasonalCampaign:"Raya Edition",seasonalTitleMs:"Musiman",seasonalCampaignMs:"Edisi Raya"});
      return json({features:{...features,seasonalEnabled:seasonalIsActive(features)}},200,headers);
    }
    if (path === "/api/admin/features") {
      if (!(await isAuthorized(request, env))) return json({error:"Unauthorized"},401,headers);
      if (!env.DB) return json({error:"D1 database is not configured."},503,headers);
      if (request.method === "GET") {
        const row=await env.DB.prepare("SELECT setting_value FROM site_settings WHERE setting_key='features'").first();
        return json({features:safeJson(row?.setting_value,{seasonalEnabled:false})},200,headers);
      }
      if (request.method === "PUT" || request.method === "POST") {
        let b={}; try{b=await request.json()}catch{return json({error:"Invalid JSON."},400,headers)}
        const f=b.features||b;
        if (!f || typeof f!=="object" || Array.isArray(f)) return json({error:"Invalid feature settings."},400,headers);
        const cleanFeatures={
          seasonalEnabled:f.seasonalEnabled===true,
          seasonalTitle:clean(f.seasonalTitle||"Seasonal",60),
          seasonalCampaign:clean(f.seasonalCampaign||"Seasonal Collection",100),
          seasonalTitleMs:clean(f.seasonalTitleMs||"Musiman",60),
          seasonalCampaignMs:clean(f.seasonalCampaignMs||"Koleksi Musiman",100),
          seasonalStart:clean(f.seasonalStart||"",20),
          seasonalEnd:clean(f.seasonalEnd||"",20)
        };
        await env.DB.prepare(`INSERT INTO site_settings(setting_key,setting_value,updated_at) VALUES('features',?,CURRENT_TIMESTAMP)
          ON CONFLICT(setting_key) DO UPDATE SET setting_value=excluded.setting_value,updated_at=CURRENT_TIMESTAMP`)
          .bind(JSON.stringify(cleanFeatures)).run();
        return json({ok:true,features:cleanFeatures},200,headers);
      }
      return json({error:"Method not allowed."},405,headers);
    }

    // Global search across product, destination and article content.
    if (path === "/api/search" && request.method === "GET") {
      if (!env.DB) return json({products:[],destinations:[],articles:[]},200,headers);
      const q=clean(url.searchParams.get("q"),100);
      if (q.length<2) return json({products:[],destinations:[],articles:[]},200,headers);
      const like=`%${q}%`;
      const featureRow=await env.DB.prepare("SELECT setting_value FROM site_settings WHERE setting_key='features'").first();
      const featureSettings=safeJson(featureRow?.setting_value,{seasonalEnabled:false});
      const [p,d,a,t,si]=await Promise.all([
        env.DB.prepare("SELECT id,title,title_ms,category,subcategory,image_url,description,description_ms FROM products WHERE is_active=1 AND (title LIKE ? OR title_ms LIKE ? OR description LIKE ? OR description_ms LIKE ? OR category LIKE ? OR subcategory LIKE ?) ORDER BY updated_at DESC LIMIT 8").bind(like,like,like,like,like,like).all(),
        env.DB.prepare("SELECT id,slug,state,title_en,title_ms,summary_en,summary_ms,image_url FROM destinations WHERE is_active=1 AND (title_en LIKE ? OR title_ms LIKE ? OR state LIKE ? OR summary_en LIKE ? OR summary_ms LIKE ?) ORDER BY sort_order LIMIT 8").bind(like,like,like,like,like).all(),
        env.DB.prepare("SELECT id,slug,state,title_en,title_ms,summary_en,summary_ms,image_url FROM articles WHERE is_active=1 AND (title_en LIKE ? OR title_ms LIKE ? OR state LIKE ? OR summary_en LIKE ? OR summary_ms LIKE ?) ORDER BY published_at DESC LIMIT 8").bind(like,like,like,like,like).all(),
        env.DB.prepare("SELECT id,label_en,label_ms,partner,link_type FROM travel_links WHERE is_active=1 AND (label_en LIKE ? OR label_ms LIKE ? OR partner LIKE ? OR link_type LIKE ?) LIMIT 6").bind(like,like,like,like).all(),
        seasonalIsActive(featureSettings)
          ? env.DB.prepare("SELECT id,title,title_ms,category,image_url,description,description_ms FROM seasonal_items WHERE is_active=1 AND (title LIKE ? OR title_ms LIKE ? OR category LIKE ? OR description LIKE ? OR description_ms LIKE ?) LIMIT 6").bind(like,like,like,like,like).all()
          : Promise.resolve({results:[]})
      ]);
      return json({products:p.results||[],destinations:d.results||[],articles:a.results||[],travelLinks:t.results||[],seasonalItems:si.results||[]},200,headers);
    }

    if (path === "/api/explore-layout" && request.method === "GET") {
      const row=env.DB?await env.DB.prepare("SELECT setting_value FROM site_settings WHERE setting_key='explore_layout'").first():null;
      return json({layout:safeJson(row?.setting_value,{sections:["hero","states","destinations","articles"],hidden:[]})},200,headers);
    }
    if (path === "/api/admin/explore-layout") {
      if (!(await isAuthorized(request,env))) return json({error:"Unauthorized"},401,headers);
      if (!env.DB) return json({error:"D1 database is not configured."},503,headers);
      if (request.method==="GET") {
        const row=await env.DB.prepare("SELECT setting_value FROM site_settings WHERE setting_key='explore_layout'").first();
        return json({layout:safeJson(row?.setting_value,{sections:["hero","states","destinations","articles"],hidden:[]})},200,headers);
      }
      if (request.method==="PUT" || request.method==="POST") {
        let b={};try{b=await request.json()}catch{return json({error:"Invalid JSON."},400,headers)}
        const allowed=["hero","states","destinations","articles"];
        const customSections=Array.isArray(b.customSections)?b.customSections.slice(0,12).map((x,i)=>({
          id:clean(x.id||("custom_"+i),50).replace(/[^a-zA-Z0-9_-]/g,""),
          title:clean(x.title||"Custom section",120),
          body:clean(x.body||"",1200),
          imageUrl:clean(x.imageUrl||"",1500)
        })): [];
        const customIds=customSections.map(x=>x.id).filter(x=>x.startsWith("custom_"));
        const valid=[...allowed,...customIds];
        const sections=Array.isArray(b.sections)?b.sections.filter(x=>valid.includes(x)):[...allowed];
        const layout={sections:[...new Set(sections)],hidden:Array.isArray(b.hidden)?b.hidden.filter(x=>valid.includes(x)):[],customSections};
        await env.DB.prepare("INSERT INTO site_settings(setting_key,setting_value,updated_at) VALUES('explore_layout',?,CURRENT_TIMESTAMP) ON CONFLICT(setting_key) DO UPDATE SET setting_value=excluded.setting_value,updated_at=CURRENT_TIMESTAMP").bind(JSON.stringify(layout)).run();
        return json({ok:true,layout},200,headers);
      }
      return json({error:"Method not allowed."},405,headers);
    }

    // Public travel discovery content
    if (path === "/api/explore" && request.method === "GET") {
      if (!env.DB) return json({destinations:[],articles:[]},200,headers);
      const state=clean(url.searchParams.get("state"),60);
      const like=state?`%${state}%`:null;
      const day=today();
      const destinationSql=`SELECT d.*,
        COALESCE((SELECT SUM(c.clicks) FROM content_clicks c WHERE c.content_type='destination' AND c.content_id=d.id AND c.click_date=?),0) AS daily_clicks,
        COALESCE((SELECT SUM(c.clicks) FROM content_clicks c WHERE c.content_type='destination' AND c.content_id=d.id),0) AS total_clicks
        FROM destinations d WHERE d.is_active=1`;
      const articleSql=`SELECT a.*,
        COALESCE((SELECT SUM(c.clicks) FROM content_clicks c WHERE c.content_type='article' AND c.content_id=a.id AND c.click_date=?),0) AS daily_clicks,
        COALESCE((SELECT SUM(c.clicks) FROM content_clicks c WHERE c.content_type='article' AND c.content_id=a.id),0) AS total_clicks
        FROM articles a WHERE a.is_active=1`;
      const [d,a]=await Promise.all([
        state?env.DB.prepare(destinationSql+" AND d.state LIKE ? ORDER BY d.sort_order,d.title_en").bind(day,like).all():env.DB.prepare(destinationSql+" ORDER BY d.sort_order,d.title_en LIMIT 100").bind(day).all(),
        state?env.DB.prepare(articleSql+" AND a.state LIKE ? ORDER BY a.published_at DESC LIMIT 100").bind(day,like).all():env.DB.prepare(articleSql+" ORDER BY a.published_at DESC LIMIT 100").bind(day).all()
      ]);
      return json({destinations:(d.results||[]).map(x=>({...x,gallery:safeJson(x.gallery_json)})),articles:a.results||[],date:day},200,headers);
    }
    if (path.startsWith("/api/destination/") && request.method === "GET") {
      if (!env.DB) return json({error:"Not found"},404,headers);
      const slug=decodeURIComponent(path.slice("/api/destination/".length));
      const d=await env.DB.prepare("SELECT * FROM destinations WHERE slug=? AND is_active=1").bind(slug).first();
      if (!d) return json({error:"Destination not found"},404,headers);
      const day=today();
      await env.DB.prepare("INSERT INTO content_clicks(content_type,content_id,click_date,clicks) VALUES('destination',?,?,1) ON CONFLICT(content_type,content_id,click_date) DO UPDATE SET clicks=clicks+1").bind(d.id,day).run();
      const clickStats=await env.DB.prepare("SELECT COALESCE(SUM(CASE WHEN click_date=? THEN clicks ELSE 0 END),0) AS daily_clicks,COALESCE(SUM(clicks),0) AS total_clicks FROM content_clicks WHERE content_type='destination' AND content_id=?").bind(day,d.id).first();
      const links=await env.DB.prepare("SELECT * FROM travel_links WHERE destination_id=? AND is_active=1 ORDER BY created_at DESC").bind(d.id).all();
      const ids=safeJson(d.related_product_ids_json,[]).filter(x=>typeof x==="string").slice(0,20);
      const related=ids.length?await env.DB.prepare(`SELECT id,title,title_ms,price,currency,image_url,category FROM products WHERE is_active=1 AND id IN (${ids.map(()=>"?").join(",")})`).bind(...ids).all():{results:[]};
      return json({destination:{...d,...clickStats,gallery:safeJson(d.gallery_json)},links:links.results||[],relatedProducts:related.results||[]},200,headers);
    }
    if (path.startsWith("/api/article/") && request.method === "GET") {
      if (!env.DB) return json({error:"Not found"},404,headers);
      const slug=decodeURIComponent(path.slice("/api/article/".length));
      const a=await env.DB.prepare("SELECT * FROM articles WHERE slug=? AND is_active=1").bind(slug).first();
      if(!a)return json({error:"Article not found"},404,headers);
      const day=today();
      await env.DB.prepare("INSERT INTO content_clicks(content_type,content_id,click_date,clicks) VALUES('article',?,?,1) ON CONFLICT(content_type,content_id,click_date) DO UPDATE SET clicks=clicks+1").bind(a.id,day).run();
      const clickStats=await env.DB.prepare("SELECT COALESCE(SUM(CASE WHEN click_date=? THEN clicks ELSE 0 END),0) AS daily_clicks,COALESCE(SUM(clicks),0) AS total_clicks FROM content_clicks WHERE content_type='article' AND content_id=?").bind(day,a.id).first();
      const ids=safeJson(a.related_product_ids_json,[]).filter(x=>typeof x==="string").slice(0,20);
      const related=ids.length?await env.DB.prepare(`SELECT id,title,title_ms,price,currency,image_url,category FROM products WHERE is_active=1 AND id IN (${ids.map(()=>"?").join(",")})`).bind(...ids).all():{results:[]};
      return json({article:{...a,...clickStats},relatedProducts:related.results||[]},200,headers);
    }
    if (path === "/api/seasonal" && request.method === "GET") {
      const frow=env.DB?await env.DB.prepare("SELECT setting_value FROM site_settings WHERE setting_key='features'").first():null;
      const f=safeJson(frow?.setting_value,{seasonalEnabled:false});
      const preview=url.searchParams.get("studioPreview")==="1" && await verifySession(request,env);
      if (!seasonalIsActive(f) && !preview) return json({enabled:false,items:[]},200,headers);
      const items=env.DB?await env.DB.prepare("SELECT * FROM seasonal_items WHERE is_active=1 ORDER BY updated_at DESC,id").all():{results:[]};
      return json({enabled:true,features:f,items:items.results||[]},200,headers);
    }

    // Owner-only full database backup and restore. The backup excludes Worker secrets.
    if (path === "/api/admin/backup") {
      if (!(await isAuthorized(request, env))) return json({ error: "Unauthorized" }, 401, headers);
      if (!env.DB) return json({ error: "D1 database is not configured." }, 503, headers);

      if (request.method === "GET") {
        const tables = {};
        for (const table of Object.keys(backupSchemas)) {
          const result = await env.DB.prepare("SELECT * FROM " + table).all();
          tables[table] = result.results || [];
        }
        const backup = {
          brand: "HEMPIRES",
          backupVersion: 1,
          exportedAt: new Date().toISOString(),
          tables
        };
        if (new TextEncoder().encode(JSON.stringify(backup)).byteLength > 8_000_000) {
          return json({ error: "Full-site backup exceeds the 8 MB restore limit." }, 413, headers);
        }
        return json(backup, 200, headers);
      }

      if (request.method === "POST") {
        const contentLength = Number(request.headers.get("Content-Length") || 0);
        if (contentLength > 8_000_000) return json({ error: "Backup file is too large (maximum 8 MB)." }, 413, headers);
        let raw, backup;
        try {
          raw = await request.text();
          if (raw.length > 8_000_000) return json({ error: "Backup file is too large (maximum 8 MB)." }, 413, headers);
          backup = JSON.parse(raw);
        } catch {
          return json({ error: "Backup file is not valid JSON." }, 400, headers);
        }

        const names = Object.keys(backupSchemas);
        const tables = backup?.tables;
        if (backup?.brand !== "HEMPIRES" || backup?.backupVersion !== 1 ||
            !tables || typeof tables !== "object" || Array.isArray(tables) ||
            names.some(name => !Array.isArray(tables[name])) ||
            Object.keys(tables).some(name => !Object.hasOwn(backupSchemas, name))) {
          return json({ error: "This is not a complete HEMPIRES full-site backup." }, 400, headers);
        }

        let rowCount = 0;
        for (const [table, columns] of Object.entries(backupSchemas)) {
          const rows = tables[table];
          if (rows.length > 10000) return json({ error: "Backup contains too many rows in " + table + "." }, 400, headers);
          rowCount += rows.length;
          for (const row of rows) {
            if (!row || typeof row !== "object" || Array.isArray(row) ||
                columns.some(column => !Object.prototype.hasOwnProperty.call(row, column))) {
              return json({ error: "Backup data is incomplete or invalid in " + table + "." }, 400, headers);
            }
          }
        }
        if (rowCount > 30000) return json({ error: "Backup contains too many records." }, 400, headers);

        const statements = [
          "product_daily_clicks", "content_clicks", "travel_links", "seasonal_items",
          "articles", "destinations", "products", "site_settings", "theme_versions", "sync_logs"
        ].map(table => env.DB.prepare("DELETE FROM " + table));

        for (const [table, columns] of Object.entries(backupSchemas)) {
          const columnList = columns.join(",");
          const values = columns.map(column => "json_extract(value,'$." + column + "')").join(",");
          statements.push(
            env.DB.prepare("INSERT INTO " + table + " (" + columnList + ") SELECT " + values + " FROM json_each(?)")
              .bind(JSON.stringify(tables[table]))
          );
        }

        try {
          await env.DB.batch(statements);
        } catch (error) {
          console.error("HEMPIRES full backup restore failed:", error);
          return json({ error: "Restore failed. The database was left unchanged." }, 500, headers);
        }

        return json({
          ok: true,
          restoredRecords: rowCount,
          restoredCounts: Object.fromEntries(names.map(name => [name, tables[name].length]))
        }, 200, headers);
      }

      return json({ error: "Method not allowed." }, 405, headers);
    }

    // Owner content management APIs. Supports destination, article, travel link and seasonal item records.
    if (path.startsWith("/api/admin/content")) {
      if (!(await isAuthorized(request,env))) return json({error:"Unauthorized"},401,headers);
      if (!env.DB) return json({error:"D1 database is not configured."},503,headers);
      const kind=clean(url.searchParams.get("type"),30);
      const allowed=["destinations","articles","travel_links","seasonal_items"];
      if (!allowed.includes(kind)) return json({error:"Unknown content type."},400,headers);
      if (request.method==="GET") {
        const orderBy=kind==="travel_links"?"created_at":"updated_at";
        const result=await env.DB.prepare(`SELECT * FROM ${kind} ORDER BY ${orderBy} DESC LIMIT 300`).all();
        return json({items:result.results||[]},200,headers);
      }
      if (request.method==="POST" || request.method==="PUT") {
        let b={};try{b=await request.json()}catch{return json({error:"Invalid JSON."},400,headers)}
        const id=clean(b.id||crypto.randomUUID(),80),active=b.is_active===false?0:1;
        const urlOk=v=>{try{return ["http:","https:"].includes(new URL(String(v)).protocol)}catch{return false}};
        if(kind==="destinations"){
          const slug=clean(b.slug||b.title_en,100).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
          if(!slug||!clean(b.title_en,180))return json({error:"English title and slug are required."},400,headers);
          await env.DB.prepare(`INSERT INTO destinations(id,slug,state,title_en,title_ms,summary_en,summary_ms,body_en,body_ms,image_url,gallery_json,video_url,related_product_ids_json,is_active,sort_order,updated_at)
          VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,state=excluded.state,title_en=excluded.title_en,title_ms=excluded.title_ms,summary_en=excluded.summary_en,summary_ms=excluded.summary_ms,body_en=excluded.body_en,body_ms=excluded.body_ms,image_url=excluded.image_url,gallery_json=excluded.gallery_json,video_url=excluded.video_url,related_product_ids_json=excluded.related_product_ids_json,is_active=excluded.is_active,sort_order=excluded.sort_order,updated_at=CURRENT_TIMESTAMP`)
          .bind(id,slug,clean(b.state,60),clean(b.title_en,180),clean(b.title_ms,180),clean(b.summary_en,500),clean(b.summary_ms,500),clean(b.body_en,12000),clean(b.body_ms,12000),urlOk(b.image_url)?clean(b.image_url,1500):"",JSON.stringify(Array.isArray(b.gallery)?b.gallery.slice(0,12):[]),urlOk(b.video_url)?clean(b.video_url,1500):"",JSON.stringify(Array.isArray(b.related_product_ids)?b.related_product_ids.slice(0,20):[]),active,Number(b.sort_order)||0).run();
        } else if(kind==="articles"){
          const slug=clean(b.slug||b.title_en,100).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
          if(!slug||!clean(b.title_en,180))return json({error:"English title and slug are required."},400,headers);
          await env.DB.prepare(`INSERT INTO articles(id,slug,state,title_en,title_ms,summary_en,summary_ms,body_en,body_ms,image_url,related_product_ids_json,is_active,updated_at)
          VALUES(?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,state=excluded.state,title_en=excluded.title_en,title_ms=excluded.title_ms,summary_en=excluded.summary_en,summary_ms=excluded.summary_ms,body_en=excluded.body_en,body_ms=excluded.body_ms,image_url=excluded.image_url,related_product_ids_json=excluded.related_product_ids_json,is_active=excluded.is_active,updated_at=CURRENT_TIMESTAMP`)
          .bind(id,slug,clean(b.state,60),clean(b.title_en,180),clean(b.title_ms,180),clean(b.summary_en,500),clean(b.summary_ms,500),clean(b.body_en,12000),clean(b.body_ms,12000),urlOk(b.image_url)?clean(b.image_url,1500):"",JSON.stringify(Array.isArray(b.related_product_ids)?b.related_product_ids.slice(0,20):[]),active).run();
        } else if(kind==="travel_links"){
          if(!clean(b.label_en,150)||!urlOk(b.url))return json({error:"English label and valid URL are required."},400,headers);
          await env.DB.prepare(`INSERT INTO travel_links(id,destination_id,label_en,label_ms,partner,link_type,url,is_active)
          VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET destination_id=excluded.destination_id,label_en=excluded.label_en,label_ms=excluded.label_ms,partner=excluded.partner,link_type=excluded.link_type,url=excluded.url,is_active=excluded.is_active`)
          .bind(id,clean(b.destination_id,80)||null,clean(b.label_en,150),clean(b.label_ms,150),clean(b.partner,80),clean(b.link_type,40),clean(b.url,2000),active).run();
        } else {
          if(!clean(b.title,180)||!urlOk(b.affiliate_url))return json({error:"Title and valid affiliate URL are required."},400,headers);
          const price=b.price===""||b.price==null?null:Number(b.price);
          await env.DB.prepare(`INSERT INTO seasonal_items(id,title,title_ms,category,description,description_ms,image_url,price,affiliate_url,is_active,updated_at)
          VALUES(?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET title=excluded.title,title_ms=excluded.title_ms,category=excluded.category,description=excluded.description,description_ms=excluded.description_ms,image_url=excluded.image_url,price=excluded.price,affiliate_url=excluded.affiliate_url,is_active=excluded.is_active,updated_at=CURRENT_TIMESTAMP`)
          .bind(id,clean(b.title,180),clean(b.title_ms,180),clean(b.category,60),clean(b.description,600),clean(b.description_ms,600),urlOk(b.image_url)?clean(b.image_url,1500):"",price,clean(b.affiliate_url,2000),active).run();
        }
        return json({ok:true,id},200,headers);
      }
      if(request.method==="DELETE"){
        const id=clean(url.searchParams.get("id"),80);
        if(!id)return json({error:"Record ID required."},400,headers);
        await env.DB.prepare(`DELETE FROM ${kind} WHERE id=?`).bind(id).run();
        return json({ok:true},200,headers);
      }
      return json({error:"Method not allowed."},405,headers);
    }

    if (["/seasonal","/seasonal/","/seasonal.html"].includes(path) && request.method==="GET") {
      const row=env.DB?await env.DB.prepare("SELECT setting_value FROM site_settings WHERE setting_key='features'").first():null;
      const f=safeJson(row?.setting_value,{seasonalEnabled:false});
      const preview=url.searchParams.get("studioPreview")==="1" && await verifySession(request,env);
      if(!seasonalIsActive(f) && !preview) return new Response("Seasonal campaign is currently unavailable.",{status:404,headers:{"content-type":"text/plain; charset=utf-8"}});
      const target=new URL(request.url);target.pathname="/seasonal";
      return env.ASSETS.fetch(new Request(target,request));
    }

    // Public product catalogue
    if (path === "/api/products" && request.method === "GET") {
      if (!env.DB) {
        return json({
          products: [],
          source: "database-not-configured"
        }, 200, headers);
      }

      const category = clean(url.searchParams.get("category"), 20);
      const query = clean(url.searchParams.get("q"), 100);
      const id = clean(url.searchParams.get("id"), 100);
      const day = today();

      let sql = `
        SELECT p.*, COALESCE(d.clicks, 0) AS daily_clicks
        FROM products p
        LEFT JOIN product_daily_clicks d
          ON d.product_id=p.id AND d.click_date=?
        WHERE p.is_active=1 AND p.currency='MYR'
      `;
      const values = [day];

      if (validCategory(category)) {
        sql += " AND p.category=?";
        values.push(category);
      }

      if (id) {
        sql += " AND p.id=?";
        values.push(id);
      }

      if (query) {
        sql += " AND (p.title LIKE ? OR p.description LIKE ? OR p.subcategory LIKE ?)";
        values.push(`%${query}%`, `%${query}%`, `%${query}%`);
      }

      const result = await env.DB.prepare(
        sql + " ORDER BY p.updated_at DESC LIMIT 200"
      ).bind(...values).all();

      return json({
        products: (result.results || []).map(item => ({
          ...item,
          gallery: safeJson(item.gallery_json)
        })),
        date: day
      }, 200, headers);
    }

    if (path.startsWith("/go/seasonal/") && request.method==="GET") {
      const id=decodeURIComponent(path.slice("/go/seasonal/".length));
      const item=await env.DB?.prepare("SELECT affiliate_url,is_active FROM seasonal_items WHERE id=?").bind(id).first();
      if(!item||!item.is_active||!item.affiliate_url)return new Response("Campaign item unavailable.",{status:404});
      await env.DB.prepare("UPDATE seasonal_items SET total_clicks=total_clicks+1 WHERE id=?").bind(id).run();
      return Response.redirect(item.affiliate_url,302);
    }
    if (path.startsWith("/go/travel/") && request.method==="GET") {
      const id=decodeURIComponent(path.slice("/go/travel/".length));
      const link=await env.DB?.prepare("SELECT url,is_active FROM travel_links WHERE id=?").bind(id).first();
      if(!link||!link.is_active||!link.url)return new Response("Travel link unavailable.",{status:404});
      await env.DB.prepare("INSERT INTO content_clicks(content_type,content_id,click_date,clicks) VALUES('travel_link',?,?,1) ON CONFLICT(content_type,content_id,click_date) DO UPDATE SET clicks=clicks+1").bind(id,today()).run();
      return Response.redirect(link.url,302);
    }

    // Affiliate redirect and click tracking
    if (path.startsWith("/go/") && request.method === "GET") {
      if (!env.DB) {
        return new Response("Catalogue is not configured.", { status: 503 });
      }

      const id = decodeURIComponent(path.slice(4));
      const product = await env.DB.prepare(
        "SELECT affiliate_url, is_active FROM products WHERE id=?"
      ).bind(id).first();

      if (!product || !product.is_active || !product.affiliate_url) {
        return new Response("Product link unavailable.", { status: 404 });
      }

      const day = today();

      await env.DB.batch([
        env.DB.prepare(
          "UPDATE products SET total_clicks=total_clicks+1 WHERE id=?"
        ).bind(id),

        env.DB.prepare(`
          INSERT INTO product_daily_clicks(product_id, click_date, clicks)
          VALUES (?, ?, 1)
          ON CONFLICT(product_id, click_date)
          DO UPDATE SET clicks=clicks+1
        `).bind(id, day)
      ]);

      return Response.redirect(product.affiliate_url, 302);
    }


    // Owner-only product management
    if (path === "/api/admin/products" ||
        path.startsWith("/api/admin/products/")) {

      if (!(await isAuthorized(request, env))) {
        return json({ error: "Unauthorized" }, 401, headers);
      }

      if (!env.DB) {
        return json({ error: "D1 database is not configured." }, 503, headers);
      }

      const parts = path.split("/").filter(Boolean);
      const id = parts[3] ? decodeURIComponent(parts[3]) : "";

      if (request.method === "GET") {
        const result = await env.DB.prepare(
          "SELECT * FROM products ORDER BY updated_at DESC LIMIT 300"
        ).all();

        return json({
          products: (result.results || []).map(item => ({
            ...item,
            gallery: safeJson(item.gallery_json)
          }))
        }, 200, headers);
      }

      if (request.method === "POST" || request.method === "PUT") {
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON." }, 400, headers);
        }

        const price =
          body.price === "" || body.price == null
            ? null
            : Number(body.price);

        const product = {
          id: clean(body.id || crypto.randomUUID(), 80),
          title: clean(body.title, 140),
          title_ms: clean(body.title_ms, 140),
          description_ms: clean(body.description_ms, 600),
          video_url: clean(body.video_url, 1500),
          category: clean(body.category, 20),
          subcategory: clean(body.subcategory, 80),
          description: clean(body.description, 600),
          image_url: clean(body.image_url, 1000),
          gallery: JSON.stringify(
            Array.isArray(body.gallery)
              ? body.gallery.slice(0, 8).map(value => clean(value, 1000))
              : []
          ),
          price,
          affiliate_url: clean(body.affiliate_url, 1500),
          active: body.is_active === false ? 0 : 1,
          demo: body.is_demo === true ? 1 : 0
        };

        if (
          !product.title ||
          !validCategory(product.category) ||
          !Number.isFinite(price) ||
          price < 0 ||
          !product.image_url
        ) {
          return json({
            error: "Title, category, MYR price and image URL are required."
          }, 400, headers);
        }

        await env.DB.prepare(`
          INSERT INTO products (
            id, title, title_ms, description_ms, video_url, category, subcategory, description,
            image_url, gallery_json, price, currency, marketplace,
            affiliate_url, is_active, is_demo, updated_at
          )
          VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'MYR',
            'Shopee Malaysia', ?, ?, ?, CURRENT_TIMESTAMP
          )
          ON CONFLICT(id) DO UPDATE SET
            title=excluded.title,
            title_ms=excluded.title_ms,
            description_ms=excluded.description_ms,
            video_url=excluded.video_url,
            category=excluded.category,
            subcategory=excluded.subcategory,
            description=excluded.description,
            image_url=excluded.image_url,
            gallery_json=excluded.gallery_json,
            price=excluded.price,
            currency='MYR',
            marketplace='Shopee Malaysia',
            affiliate_url=excluded.affiliate_url,
            is_active=excluded.is_active,
            is_demo=excluded.is_demo,
            updated_at=CURRENT_TIMESTAMP
        `).bind(
          product.id,
          product.title,
          product.title_ms,
          product.description_ms,
          product.video_url,
          product.category,
          product.subcategory,
          product.description,
          product.image_url,
          product.gallery,
          product.price,
          product.affiliate_url,
          product.active,
          product.demo
        ).run();

        return json({ ok: true, product }, 200, headers);
      }

      if (request.method === "DELETE" && id) {
        await env.DB.prepare(
          "DELETE FROM products WHERE id=?"
        ).bind(id).run();

        return json({ ok: true }, 200, headers);
      }

      return json({ error: "Method not allowed." }, 405, headers);
    }

    // Do not expose unknown API routes
    if (path.startsWith("/api/") || path.startsWith("/go/")) {
      return json({ error: "Not found" }, 404, headers);
    }

    // Serve the homepage from the asset binding without rewriting / to /index.html.
    // The homepage records its visit through the same-origin POST endpoint.
    if (request.method === "GET" && (path === "/" || path === "")) {
      const assetResponse = await env.ASSETS.fetch(request);
      const responseHeaders = new Headers(assetResponse.headers);
      responseHeaders.set("X-HEMPIRES-Route", "home");
      responseHeaders.set("Cache-Control", "no-store");
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        statusText: assetResponse.statusText,
        headers: responseHeaders
      });
    }

    if (request.method === "GET" && (path === "/explore" || path === "/explore/")) {
      const target=new URL(request.url);target.pathname="/explore.html";
      return env.ASSETS.fetch(new Request(target,request));
    }
    if (request.method === "GET" && (path === "/shop" || path === "/shop/")) {
      const target=new URL(request.url);target.pathname="/shop.html";
      const assetResponse=await env.ASSETS.fetch(new Request(target,request));
      const headers=new Headers(assetResponse.headers);
      headers.set("X-HEMPIRES-Route","shop");
      return new Response(assetResponse.body,{status:assetResponse.status,statusText:assetResponse.statusText,headers});
    }

    // Public website assets
    return env.ASSETS.fetch(request);
  },

  async scheduled(event, env, ctx) {
    if (env.DB) {
      ctx.waitUntil(
        env.DB.prepare(`
          INSERT INTO sync_logs (marketplace, status, message)
          VALUES (?, ?, ?)
        `).bind(
          "shopee-malaysia",
          "skipped",
          "Official Shopee Affiliate API is not connected; prices and products are not auto-synced."
        ).run()
      );
    }
  }
};
