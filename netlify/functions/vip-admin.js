// MatchMarket admin actions for VIP payments. Only signed-in MatchMarket admins can use it.
// list:    pending USDT claims and the latest VIP sales
// confirm: turn a USDT claim into a VIP sale (buyer becomes VIP on MatchMarket, welcome email sent)
// reject:  mark a USDT claim as rejected
// add:     record an M-Pesa, cash, bank or USDT payment by hand
// Needs: SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY.
const { sbFetch, adminFrom, sendWelcome, recordSale } = require("../lib/vip");

const json = (code, obj) => ({ statusCode: code, headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) });
const clean = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "POST only" });
  const admin = await adminFrom(event);
  if (!admin) return json(403, { error: "Admins only" });
  let b;
  try { b = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "Bad request" }); }

  if (b.action === "list") {
    const [c, s] = await Promise.all([
      sbFetch("vip_payment_claims?status=eq.pending&order=created_at.desc&select=*"),
      sbFetch("vip_sales?order=created_at.desc&limit=30&select=id,sale_date,buyer_company,buyer_email,ref_code,amount_usd,currency,amount_paid,source,verified,company_id,commission_status"),
    ]);
    return json(200, { ok: true, claims: c.ok ? await c.json() : [], sales: s.ok ? await s.json() : [] });
  }

  if (b.action === "confirm" || b.action === "reject") {
    const cr = await sbFetch(`vip_payment_claims?id=eq.${encodeURIComponent(b.id)}&status=eq.pending&select=*`);
    const claim = cr.ok ? (await cr.json())[0] : null;
    if (!claim) return json(404, { error: "Payment not found or already handled" });
    if (b.action === "reject") {
      await sbFetch(`vip_payment_claims?id=eq.${claim.id}`, { method: "PATCH", body: JSON.stringify({ status: "rejected", decided_at: new Date().toISOString() }) });
      return json(200, { ok: true });
    }
    const res = await recordSale({
      sale_date: new Date().toISOString().slice(0, 10), buyer_company: claim.company, buyer_email: claim.email,
      buyer_phone: claim.whatsapp, ref_code: claim.ref_code, amount_usd: claim.amount_usd, currency: "USDT",
      amount_paid: claim.amount_usd, paystack_ref: `USDT-${claim.network}-${claim.tx_id}`, source: "usdt",
    });
    const saleId = res ? res.sale.id : null;
    await sbFetch(`vip_payment_claims?id=eq.${claim.id}`, { method: "PATCH", body: JSON.stringify({ status: "confirmed", decided_at: new Date().toISOString(), sale_id: saleId }) });
    if (res) await sendWelcome({ email: claim.email, firstName: claim.company, reference: claim.tx_id.slice(0, 12) + "...", onMM: res.onMM });
    return json(200, { ok: true, onMM: res ? res.onMM : false });
  }

  if (b.action === "add") {
    const method = ["MPESA", "CASH", "BANK", "USDT", "CARD"].includes(b.method) ? b.method : null;
    const company = clean(b.company, 120);
    const email = clean(b.email, 160).toLowerCase();
    const amount = Number(b.amount_usd);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(b.date || "") ? b.date : new Date().toISOString().slice(0, 10);
    const reference = clean(b.reference, 100);
    if (!method || !company || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !(amount > 0)) {
      return json(400, { error: "Please fill in the method, company, a valid email and the amount in USD." });
    }
    const res = await recordSale({
      sale_date: date, buyer_company: company, buyer_email: email, buyer_phone: clean(b.whatsapp, 30) || null,
      ref_code: clean(b.ref, 20).toUpperCase().replace(/[^A-Z0-9-]/g, "") || null,
      amount_usd: amount, currency: method, paystack_ref: `${method}-${reference || Date.now()}`, source: method.toLowerCase(),
    });
    if (!res) return json(409, { error: "A payment with this reference is already recorded." });
    if (b.welcome) await sendWelcome({ email, firstName: company, reference, onMM: res.onMM });
    return json(200, { ok: true, onMM: res.onMM });
  }

  return json(400, { error: "Unknown action" });
};
