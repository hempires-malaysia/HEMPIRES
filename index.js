
const clean = (s, n = 500) => String(s ?? "").trim().slice(0, n);
const validCategory = c => ["SPORT", "TRAVEL", "GADGETS"].includes(c);

const safeJson = (s, fallback = []) => {
  try {
    return JSON.parse(s || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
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

function loginPage(returnTo = "/admin.html") {
  const destination = ["/admin.html", "/builder.html"].includes(returnTo)
    ? returnTo
    : "/admin.html";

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
  const response=await fetch("/api/auth/login",{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   credentials:"same-origin",
   body:JSON.stringify({token:document.getElementById("password").value})
  });
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||"Login failed");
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

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (path === "/api/health" && request.method === "GET") {
      return json({
        ok: true,
        brand: "HEMPIRES",
        marketplace: "Shopee Malaysia",
        version: "4.0.0"
      }, 200, headers);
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

    // Protect private HTML pages
    if (
      request.method === "GET" &&
      (path === "/admin.html" || path === "/builder.html")
    ) {
      const authenticated = await verifySession(request, env);

      if (!authenticated) {
        return pageResponse(loginPage(path), 401);
      }

      return env.ASSETS.fetch(request);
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
            id, title, category, subcategory, description,
            image_url, gallery_json, price, currency, marketplace,
            affiliate_url, is_active, is_demo, updated_at
          )
          VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, 'MYR',
            'Shopee Malaysia', ?, ?, ?, CURRENT_TIMESTAMP
          )
          ON CONFLICT(id) DO UPDATE SET
            title=excluded.title,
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