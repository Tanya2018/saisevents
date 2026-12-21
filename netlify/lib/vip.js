// Shared helpers for SAIS VIP payments: database calls and emails.
const SB = "https://hbobppslyikleonzvzxp.supabase.co";
const SITE = "https://saisevents.com";
const ADMIN = "info@saisevents.com";
const FROM = "SAIS Events <info@saisevents.com>";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function sbFetch(path, opts = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return fetch(`${SB}/rest/v1/${path}`, {
    ...opts,
    headers: { apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }), "Content-Type": "application/json", ...(opts.headers || {}) },
  });
}

// Returns the signed-in user if they are a MatchMarket admin, otherwise null
async function adminFrom(event) {
  const token = String(event.headers.authorization || event.headers.Authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const ur = await fetch(`${SB}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
  if (!ur.ok) return null;
  const u = await ur.json();
  const ar = await sbFetch(`admins?user_id=eq.${u.id}&select=user_id`);
  const rows = ar.ok ? await ar.json() : [];
  return rows.length ? u : null;
}

async function send(msg) {
  if (!process.env.RESEND_API_KEY) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(msg),
  }).catch(() => {});
}

function wrap(inner) {
  return `<div style="background:#F7F2E6;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#0D1411">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background-color:#FFFDF8;border:1px solid #E2D8BF;border-radius:12px">
<tr><td bgcolor="#04211A" style="background-color:#04211A;padding:18px 24px;border-radius:12px 12px 0 0;color:#d6a63c;font-size:13px;letter-spacing:2px;font-weight:bold">SAIS EVENTS &middot; VIP MEMBERSHIP</td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.6">${inner}</td></tr>
<tr><td style="padding:14px 24px;border-top:1px solid #E2D8BF;font-size:12px;color:#46524D">SAIS Events &middot; MICE, International Trade and Business Events &middot; <a href="${SITE}" style="color:#7A5A0E">saisevents.com</a></td></tr>
</table></div>`;
}

const goldBtn = (href, text) => `<a href="${href}" style="display:inline-block;background-color:#d6a63c;color:#04211A;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:999px">${text}</a>`;

async function sendWelcome({ email, firstName, reference, onMM }) {
  if (!email) return;
  const next = onMM
    ? `<p>Your VIP badge is now live on your SAIS MatchMarket company profile. You can sign in any time to see your VIP section.</p><p>${goldBtn(`${SITE}/market.html`, "Open SAIS MatchMarket")}</p>`
    : `<p><b>Your next step:</b> register your company on SAIS MatchMarket using this same email, <b>${esc(email)}</b>. Your VIP badge will appear on your profile by itself once you register.</p><p>${goldBtn(`${SITE}/market.html`, "Register on SAIS MatchMarket")}</p>`;
  await send({
    from: FROM, to: [email], reply_to: ADMIN,
    subject: "Welcome to SAIS VIP membership",
    html: wrap(`<p>Dear ${esc(firstName || "VIP member")},</p>
<p>Thank you for joining SAIS VIP. We appreciate your trust in SAIS Events, and we look forward to helping your business buy better at the source.</p>
<p>We have received your payment${reference ? ` (reference ${esc(reference)})` : ""}.</p>${next}
<p>Our team will vet your company and be in touch about your first supplier search and the upcoming trips. Hosted buyer places are always subject to the organiser's approval.</p>
<p>Warm regards,<br>SAIS Events</p>`),
  });
}

// Saves a VIP sale. The database then makes the buyer a VIP on MatchMarket. Returns { sale, onMM } or null if it was already saved.
async function recordSale(row) {
  const ins = await sbFetch("vip_sales?on_conflict=paystack_ref", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
    body: JSON.stringify([row]),
  });
  if (!ins.ok) throw new Error("Could not save the sale: " + (await ins.text()).slice(0, 200));
  const rows = await ins.json();
  if (!rows.length) return null;
  const back = await sbFetch(`vip_sales?id=eq.${rows[0].id}&select=*`);
  const sale = (back.ok && (await back.json())[0]) || rows[0];
  return { sale, onMM: !!sale.company_id };
}

module.exports = { SB, SITE, ADMIN, FROM, esc, sbFetch, adminFrom, send, wrap, sendWelcome, recordSale };
