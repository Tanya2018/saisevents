// A buyer tells us they paid SAIS VIP in USDT. We save the claim as pending,
// email Kate to check the wallet, and send the buyer a short acknowledgement.
// Kate confirms it in MatchMarket admin (VIP payments), which makes the buyer VIP.
// Needs: SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY.
const { SITE, ADMIN, FROM, esc, sbFetch, send, wrap } = require("../lib/vip");

const json = (code, obj) => ({ statusCode: code, headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) });
const clean = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "POST only" });
  let b;
  try { b = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "Bad request" }); }

  const company = clean(b.company, 120);
  const email = clean(b.email, 160).toLowerCase();
  const whatsapp = clean(b.whatsapp, 30);
  const network = ["TRC20", "BEP20", "ERC20"].includes(b.network) ? b.network : null;
  const tx = clean(b.tx, 100).replace(/\s/g, "");
  const ref = clean(b.ref, 20).toUpperCase().replace(/[^A-Z0-9-]/g, "") || null;

  if (!company || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !network || !/^[A-Za-z0-9]{10,100}$/.test(tx)) {
    return json(400, { error: "Please fill in your company, a valid email, the network and the transaction ID." });
  }

  const r = await sbFetch("vip_payment_claims", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ method: "USDT", network, tx_id: tx, company, email, whatsapp: whatsapp || null, ref_code: ref }),
  });
  if (r.status === 409) return json(409, { error: "This transaction ID has already been sent to us. We will confirm it soon." });
  if (!r.ok) return json(500, { error: "Something went wrong. Please WhatsApp +254 722 170 385." });

  const explorer = network === "TRC20" ? `https://tronscan.org/#/transaction/${tx}` : network === "BEP20" ? `https://bscscan.com/tx/${tx}` : `https://etherscan.io/tx/${tx}`;
  await send({
    from: FROM, to: [ADMIN],
    subject: `USDT VIP payment to check: ${company}`,
    html: wrap(`<p><b>${esc(company)}</b> says they paid 300 USDT on <b>${network}</b>.</p>
<p>Email: ${esc(email)}<br>WhatsApp: ${esc(whatsapp || "none")}<br>Referral code: ${esc(ref || "none")}<br>Transaction ID: ${esc(tx)}</p>
<p><a href="${explorer}" style="color:#7A5A0E">Check the transaction on the blockchain</a></p>
<p>Once it shows in your wallet, open SAIS MatchMarket admin, go to VIP payments and tap Confirm.</p>
<p><a href="${SITE}/market.html" style="color:#7A5A0E">Open MatchMarket admin</a></p>`),
  });
  await send({
    from: FROM, to: [email], reply_to: ADMIN,
    subject: "We have your SAIS VIP payment details",
    html: wrap(`<p>Dear ${esc(company)},</p>
<p>Thank you for choosing SAIS VIP. We appreciate you taking this step with SAIS Events.</p>
<p>We have received your USDT payment details (${network}). Our team is confirming the payment in our wallet now. You will get your VIP welcome email as soon as it is confirmed.</p>
<p>Warm regards,<br>SAIS Events</p>`),
  });
  return json(200, { ok: true });
};
