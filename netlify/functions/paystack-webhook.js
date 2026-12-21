// Paystack webhook: every paid SAIS VIP membership is recorded and added to SAIS MatchMarket by itself.
// 1. Paystack calls https://saisevents.com/.netlify/functions/paystack-webhook after each successful payment.
// 2. We check the signature with PAYSTACK_SECRET_KEY, so nobody can fake a payment.
// 3. VIP payments go into the vip_sales table, with the referral code typed on the payment page.
// 4. The database then makes the buyer's MatchMarket company a VIP (now, or as soon as they register with the same email).
// 5. The buyer gets a welcome email, and Kate gets a copy at info@saisevents.com.
// Needs: PAYSTACK_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY.

const crypto = require("crypto");

const SB = "https://hbobppslyikleonzvzxp.supabase.co";
const SITE = "https://saisevents.com";
const ADMIN = "info@saisevents.com";
const FROM = "SAIS Events <info@saisevents.com>";
const KES_PER_USD = 135; // KES 40,500 = USD 300
// Prices that count as VIP when the payment page cannot be told apart (amounts in main units)
const VIP_PRICES = { KES: [40500, 31050], USD: [300, 230] };

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function sbFetch(path, opts = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return fetch(`${SB}/rest/v1/${path}`, {
    ...opts,
    headers: { apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }), "Content-Type": "application/json", ...(opts.headers || {}) },
  });
}

async function send(msg) {
  if (!process.env.RESEND_API_KEY) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(msg),
  }).catch(() => {});
}

function field(meta, re) {
  const list = (meta && Array.isArray(meta.custom_fields) && meta.custom_fields) || [];
  const f = list.find((x) => re.test(`${x.display_name || ""} ${x.variable_name || ""}`));
  return f ? String(f.value || "").trim() : "";
}

function wrap(inner) {
  return `<div style="background:#F7F2E6;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#0D1411">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background-color:#FFFDF8;border:1px solid #E2D8BF;border-radius:12px">
<tr><td bgcolor="#04211A" style="background-color:#04211A;padding:18px 24px;border-radius:12px 12px 0 0;color:#d6a63c;font-size:13px;letter-spacing:2px;font-weight:bold">SAIS EVENTS &middot; VIP MEMBERSHIP</td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.6">${inner}</td></tr>
<tr><td style="padding:14px 24px;border-top:1px solid #E2D8BF;font-size:12px;color:#46524D">SAIS Events &middot; MICE, International Trade and Business Events &middot; <a href="${SITE}" style="color:#7A5A0E">saisevents.com</a></td></tr>
</table></div>`;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "POST only" };
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return { statusCode: 500, body: "Not configured" };

  const raw = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString("utf8") : event.body || "";
  const sig = event.headers["x-paystack-signature"] || event.headers["X-Paystack-Signature"] || "";
  const want = crypto.createHmac("sha512", secret).update(raw).digest("hex");
  if (!sig || sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) {
    return { statusCode: 401, body: "Bad signature" };
  }

  let body;
  try { body = JSON.parse(raw); } catch { return { statusCode: 400, body: "Bad JSON" }; }
  if (body.event !== "charge.success" || !body.data || body.data.status !== "success") return { statusCode: 200, body: "Ignored" };

  const d = body.data;
  const meta = typeof d.metadata === "string" ? (() => { try { return JSON.parse(d.metadata); } catch { return {}; } })() : d.metadata || {};
  const currency = String(d.currency || "").toUpperCase();
  const paid = Number(d.amount || 0) / 100;
  const referrer = String((meta && meta.referrer) || "");
  const isVip = /vip/i.test(referrer) || (VIP_PRICES[currency] || []).includes(paid);
  if (!isVip) return { statusCode: 200, body: "Not a VIP payment" };

  const email = String((d.customer && d.customer.email) || "").trim().toLowerCase();
  const company = field(meta, /company/i);
  const country = field(meta, /country/i);
  const ref = field(meta, /referr|ref.?code|promo/i).toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20) || null;
  const usd = currency === "USD" ? paid : Math.round((paid / KES_PER_USD) * 100) / 100;
  const name = [d.customer && d.customer.first_name, d.customer && d.customer.last_name].filter(Boolean).join(" ").trim();

  const ins = await sbFetch("vip_sales?on_conflict=paystack_ref", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
    body: JSON.stringify([{
      sale_date: (d.paid_at || d.created_at || new Date().toISOString()).slice(0, 10),
      buyer_company: company || name || null, buyer_email: email || null,
      buyer_phone: (d.customer && d.customer.phone) || null, country: country || null,
      ref_code: ref, amount_usd: usd, currency, amount_paid: paid,
      paystack_ref: d.reference, source: "paystack",
    }]),
  });
  if (!ins.ok) return { statusCode: 500, body: "Could not save" };
  const rows = await ins.json();
  if (!rows.length) return { statusCode: 200, body: "Already recorded" };

  // The database links the sale to MatchMarket right after saving, so read it back to see if it matched
  const back = await sbFetch(`vip_sales?paystack_ref=eq.${encodeURIComponent(d.reference)}&select=company_id`);
  const sale = (back.ok && (await back.json())[0]) || rows[0];
  const onMM = !!sale.company_id;
  const first = (d.customer && d.customer.first_name) || "";

  if (email) {
    const next = onMM
      ? `<p>Your VIP badge is now live on your SAIS MatchMarket company profile. You can sign in any time to see your VIP section.</p><p><a href="${SITE}/market.html" style="display:inline-block;background-color:#d6a63c;color:#04211A;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:999px">Open SAIS MatchMarket</a></p>`
      : `<p><b>Your next step:</b> register your company on SAIS MatchMarket using this same email, <b>${esc(email)}</b>. Your VIP badge will appear on your profile by itself once you register.</p><p><a href="${SITE}/market.html" style="display:inline-block;background-color:#d6a63c;color:#04211A;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:999px">Register on SAIS MatchMarket</a></p>`;
    await send({
      from: FROM, to: [email], reply_to: ADMIN,
      subject: "Welcome to SAIS VIP membership",
      html: wrap(`<p>Dear ${esc(first || "VIP member")},</p>
<p>Thank you for joining SAIS VIP. We appreciate your trust in SAIS Events, and we look forward to helping your business buy better at the source.</p>
<p>We have received your payment (reference ${esc(d.reference)}).</p>${next}
<p>Our team will vet your company and be in touch about your first supplier search and the upcoming trips. Hosted buyer places are always subject to the organiser's approval.</p>
<p>Warm regards,<br>SAIS Events</p>`),
    });
  }

  await send({
    from: FROM, to: [ADMIN],
    subject: `New VIP payment: ${company || name || email}`,
    html: wrap(`<p><b>${esc(company || name || "Unknown company")}</b> paid ${esc(currency)} ${paid.toLocaleString("en-US")} (USD ${usd}).</p>
<p>Email: ${esc(email || "none")}<br>Referral code: ${esc(ref || "none")}<br>Paystack reference: ${esc(d.reference)}</p>
<p>${onMM ? "Already on MatchMarket: VIP badge added." : "Not on MatchMarket yet: the VIP badge will be added when they register with this email."}</p>`),
  });

  return { statusCode: 200, body: "OK" };
};
