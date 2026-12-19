// New expo alerts for SAIS MatchMarket members.
// Every morning at 9am Nairobi (06:00 UTC, see netlify.toml) it looks for upcoming expos that fit an approved
// member's products but that the member has not picked yet, and sends one short email per expo (never twice).
// SAFE BY DEFAULT: until the Netlify setting EXPO_ALERTS_LIVE is "1", members get nothing and Kate gets a
// preview at info@saisevents.com of who would be emailed. Members can switch alerts off from any email.
// Needs: SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY. Tables: supabase/step-alerts-and-reviews.sql

const SB = "https://hbobppslyikleonzvzxp.supabase.co";
const SITE = "https://saisevents.com";
const ADMIN = "info@saisevents.com";
const FROM = "Kate Kinyanjui, SAIS Events <info@saisevents.com>";
const PER_DAY = 25;
const STOP = new Set("supplies,materials,technology,manufacturing,machine,machines,processing,and,the,for,from,with,food,products,equipment,trade,their,more,into,other,drink,drinks,china,only,members,trips,green,cafe,beans,beauty,care,hair,nail,retail,service,retailers,brands,non".split(","));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sk = () => process.env.SUPABASE_SERVICE_ROLE_KEY;
const hdr = () => ({ apikey: sk(), ...(sk().startsWith("sb_") ? {} : { Authorization: `Bearer ${sk()}` }), "Content-Type": "application/json" });
const rest = (p, o = {}) => fetch(`${SB}/rest/v1/${p}`, { ...o, headers: { ...hdr(), ...(o.headers || {}) } });
async function get(p) { const r = await rest(p); if (!r.ok) throw new Error(`${p} ${r.status} ${await r.text()}`); return r.json(); }

// What a member must say they want for an expo to fit. Curated by hand: generic words like
// "packaging", "value" or "natural" alone matched the wrong companies in the first test run.
// An expo with no list here is never alerted.
const KEYS = {
  "AFROPLAST 2027": ["plastic", "polymer", "resin", "injection", "extrusion", "blow mould", "blow mold", "moulding", "molding", "preform", "pet ", "hdpe", "pvc", "rubber", "recycling machine", "granulator"],
  "AGROEXPO 2027": ["tractor", "irrigation", "greenhouse", "seed", "fertiliser", "fertilizer", "agro", "farm machinery", "farm equipment", "harvest", "livestock", "dairy", "poultry", "feed", "premix", "sprayer", "pesticide"],
  "Advantage Healthcare India 2027": ["hospital", "medical", "clinic", "healthcare", "patient", "pharma", "diagnostic"],
  "IE expo China 2027": ["recycling", "water treatment", "wastewater", "waste management", "shredder", "environmental", "solid waste"],
  "ALUMINIUM CHINA 2027": ["aluminium", "aluminum", "copper", "magnesium", "extrusion", "metal recycling", "profiles"],
  "World of Coffee Dubai 2027": ["coffee", "roast", "espresso", "barista", "green beans"],
  "Expo West 2027": ["organic", "natural food", "health food", "supplement", "superfood", "plant based", "gluten free", "wellness"],
  "India Mattresstech Expo 2027": ["mattress", "foam", "bedding", "spring", "quilting"],
  "HOTELEX Shanghai 2027": ["hotel", "restaurant", "catering", "kitchen equipment", "hospitality", "bakery equipment", "baking equipment", "linen", "amenities"],
  "Inter FoodTech 2027": ["food processing", "processing machine", "packaging machine", "filling machine", "sorting", "grading", "washing machine", "conveyor", "bakery equipment", "baking equipment"],
  "SIAL Canada 2027": ["food and beverage", "fmcg", "supermarket", "retail", "grocery", "food service", "wholesale food"],
  "Fi Africa 2027": ["ingredient", "flavour", "flavor", "additive", "emulsifier", "stabiliser", "stabilizer", "sweetener", "cocoa", "premix"],
  "PFP Expo 2027": ["printing", "label", "printer", "carton", "corrugated", "packaging material", "flexible packaging"],
  "ProPak China 2027": ["packaging machine", "packing machine", "filling machine", "processing machine", "sealing", "labelling machine", "bottling"],
  "Cosmoprof Las Vegas 2027": ["cosmetic", "beauty", "skin care", "skincare", "hair care", "nail", "salon"],
  "Money20/20 Europe 2027": ["fintech", "payment", "banking", "mobile money", "digital wallet", "remittance"],
};
// The expo list lives in market.html, so alerts always match what members see there.
async function expos() {
  const h = await (await fetch(`${SITE}/market.html`)).text();
  const all = JSON.parse(h.match(/const EXPOS_ALL=(\[.*?\]);/s)[1]);
  const org = JSON.parse(h.match(/const ORG_EXPOS=(\[.*?\])\.filter/s)[1]);
  const page = (n) => { const o = org.find((e) => e.n === n || (n === "IE expo China 2027" && e.n === "IE expo 2027")); return o ? `${SITE}/${o.u}` : `${SITE}/market.html`; };
  const soon = Date.now() + 14 * 864e5; // skip expos less than 2 weeks away
  // Campaigns marked closed or done in the campaigns table are never alerted.
  const shut = new Set((await get("campaigns?select=name&status=in.(closed,done)").catch(() => [])).map((c) => c.name));
  return all.filter((e) => !shut.has(e.n) && new Date(e.end + "T00:00:00Z").getTime() > soon).map((e) => ({ ...e, url: page(e.n) }));
}
function words(s) { return [...new Set(String(s).toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)).map((w) => w.replace(/s$/, "")))]; }
function fits(c, e) {
  const k = KEYS[e.n]; if (!k) return [];
  const norm = (s) => ` ${String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ")} `;
  const want = norm(c.wants), sell = norm(c.sells);
  const hw = k.filter((w) => want.includes(" " + w.trim())), hs = k.filter((w) => sell.includes(" " + w.trim()));
  // Strong fit only: 2 different hits in what they want to buy, or 1 there that also shows in what they sell.
  return hw.length >= 2 || (hw.length >= 1 && hs.length >= 1) ? [...new Set([...hw, ...hs])].slice(0, 3).map((w) => w.trim()) : [];
}
async function email(id) {
  const r = await fetch(`${SB}/auth/v1/admin/users/${id}`, { headers: hdr() });
  if (!r.ok) return "";
  const u = await r.json(); return u.email || "";
}
async function send(msg) {
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(msg) });
  if (!r.ok) throw new Error(`resend ${r.status} ${await r.text()}`);
}
function body(c, e, hits, token) {
  return `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#0D1411;max-width:560px">
<p>Dear ${esc(c.name)} Team,</p>
<p>Thank you for being part of SAIS MatchMarket. We keep an eye on new expos that fit your business, and one has just come up.</p>
<p><b>${esc(e.n)}</b><br>${esc(e.d)}, ${esc(e.p)}<br>${esc(e.s)}</p>
<p>It matches what you told us you deal in (${esc(hits.join(", "))}).${e.hb ? " This show has a hosted buyer programme, subject to the organiser's approval." : ""}</p>
<p><a href="${e.url}" style="display:inline-block;background:#04211A;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px">See the expo</a></p>
<p>To join, log in to MatchMarket, open <b>My company</b>, tick ${esc(e.n)} and press Save.</p>
<p>Warm regards,<br>Kate Kinyanjui<br>SAIS Events<br><a href="${SITE}">saisevents.com</a></p>
<p style="font-size:12px;color:#777">Not interested in expo alerts? <a href="${SITE}/.netlify/functions/expo-alerts-off?t=${token}">Switch them off</a>.</p></div>`;
}

exports.handler = async () => {
  const live = process.env.EXPO_ALERTS_LIVE === "1";
  try {
    const [xs, cos, sent, prefs] = await Promise.all([
      expos(),
      get("companies?status=eq.approved&role=neq.Organiser&select=id,owner,name,role,country,sells,wants,expos"),
      get("expo_alerts?select=company_id,expo"),
      get("alert_prefs?select=company_id,off,token"),
    ]);
    const done = new Set(sent.map((s) => s.company_id + "|" + s.expo));
    const pref = new Map(prefs.map((p) => [p.company_id, p]));
    const plan = [];
    for (const c of cos) {
      if (/^sais/i.test(c.name || "") || (pref.get(c.id) || {}).off) continue;
      for (const e of xs) {
        if ((c.expos || []).includes(e.n) || done.has(c.id + "|" + e.n)) continue;
        const hits = fits(c, e);
        if (hits.length) { plan.push({ c, e, hits }); break; } // at most one alert per company per day
      }
      if (plan.length >= PER_DAY) break;
    }
    const rows = [];
    for (const { c, e, hits } of plan) {
      const to = await email(c.owner); if (!to) continue;
      rows.push(`<tr><td>${esc(c.name)}</td><td>${esc(to)}</td><td>${esc(e.n)}</td><td>${esc(hits.join(", "))}</td></tr>`);
      if (!live) continue;
      let p = pref.get(c.id);
      if (!p) { const r = await rest("alert_prefs", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ company_id: c.id }) }); p = (await r.json())[0]; }
      await send({ from: FROM, to: [to], reply_to: ADMIN, subject: `New expo for ${c.name}: ${e.n}`, html: body(c, e, hits, p.token) });
      await rest("expo_alerts", { method: "POST", body: JSON.stringify({ company_id: c.id, expo: e.n }) });
    }
    if (rows.length) await send({ from: FROM, to: [ADMIN], subject: `${live ? "Expo alerts sent" : "PREVIEW: expo alerts that would be sent"} (${rows.length})`,
      html: `<div style="font-family:Arial,sans-serif;font-size:14px"><p>${live ? "These members were emailed about a new expo that fits them." : "Test mode. Nobody was emailed. To switch alerts on, set EXPO_ALERTS_LIVE to 1 in Netlify."}</p><table cellpadding="4">${rows.join("")}</table></div>` });
    return { statusCode: 200, body: `${live ? "sent" : "preview"} ${rows.length}` };
  } catch (e) { console.log("expo-alerts error", e && e.message); return { statusCode: 200, body: "error" }; }
};
