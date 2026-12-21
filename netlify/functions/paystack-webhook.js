// Paystack webhook: every paid SAIS VIP membership is recorded and added to SAIS MatchMarket by itself.
// 1. Paystack calls https://saisevents.com/.netlify/functions/paystack-webhook after each successful payment.
// 2. We check the signature with PAYSTACK_SECRET_KEY, so nobody can fake a payment.
// 3. VIP payments go into the vip_sales table, with the referral code typed on the payment page.
// 4. The database then makes the buyer's MatchMarket company a VIP (now, or as soon as they register with the same email).
// 5. The buyer gets a welcome email, and Kate gets a copy at info@saisevents.com.
// Needs: PAYSTACK_SECRET_KEY, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY.

const crypto = require("crypto");

const { ADMIN, FROM, esc, send, wrap, sendWelcome, recordSale } = require("../lib/vip");
const KES_PER_USD = 135; // KES 40,500 = USD 300
// Prices that count as VIP when the payment page cannot be told apart (amounts in main units)
const VIP_PRICES = { KES: [40500, 31050], USD: [300, 230] };

function field(meta, re) {
  const list = (meta && Array.isArray(meta.custom_fields) && meta.custom_fields) || [];
  const f = list.find((x) => re.test(`${x.display_name || ""} ${x.variable_name || ""}`));
  return f ? String(f.value || "").trim() : "";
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

  let res;
  try {
    res = await recordSale({
      sale_date: (d.paid_at || d.created_at || new Date().toISOString()).slice(0, 10),
      buyer_company: company || name || null, buyer_email: email || null,
      buyer_phone: (d.customer && d.customer.phone) || null, country: country || null,
      ref_code: ref, amount_usd: usd, currency, amount_paid: paid,
      paystack_ref: d.reference, source: "paystack",
    });
  } catch { return { statusCode: 500, body: "Could not save" }; }
  if (!res) return { statusCode: 200, body: "Already recorded" };
  const onMM = res.onMM;
  await sendWelcome({ email, firstName: (d.customer && d.customer.first_name) || "", reference: d.reference, onMM });

  await send({
    from: FROM, to: [ADMIN],
    subject: `New VIP payment: ${company || name || email}`,
    html: wrap(`<p><b>${esc(company || name || "Unknown company")}</b> paid ${esc(currency)} ${paid.toLocaleString("en-US")} (USD ${usd}).</p>
<p>Email: ${esc(email || "none")}<br>Referral code: ${esc(ref || "none")}<br>Paystack reference: ${esc(d.reference)}</p>
<p>${onMM ? "Already on MatchMarket: VIP badge added." : "Not on MatchMarket yet: the VIP badge will be added when they register with this email."}</p>`),
  });

  return { statusCode: 200, body: "OK" };
};
