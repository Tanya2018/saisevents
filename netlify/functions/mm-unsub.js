// One-click unsubscribe for the MatchMarket invitation emails (see mm-invite.js).
const SB = "https://hbobppslyikleonzvzxp.supabase.co";
const page = (msg) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SAIS Events</title></head>
<body style="margin:0;background:#f7f4ee;font-family:Arial,sans-serif;color:#1d2a24"><div style="max-width:520px;margin:60px auto;padding:0 16px;text-align:center">
<img src="https://saisevents.com/sais-events-logo.png" alt="SAIS Events" style="height:56px"><p style="font-size:17px;line-height:1.5;margin-top:24px">${msg}</p>
<p><a href="https://saisevents.com" style="color:#1b4d3e">saisevents.com</a></p></div></body></html>`;

exports.handler = async (event) => {
  const t = String((event.queryStringParameters || {}).t || "");
  const html = (msg, code = 200) => ({ statusCode: code, headers: { "Content-Type": "text/html; charset=utf-8" }, body: page(msg) });
  if (!/^[0-9a-f-]{36}$/i.test(t)) return html("This unsubscribe link is not valid.", 400);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const r = await fetch(`${SB}/rest/v1/leads?unsub_token=eq.${t}`, {
    method: "PATCH",
    headers: { apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }), "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ unsubscribed_at: new Date().toISOString() }),
  });
  if (!r.ok) return html("Something went wrong. Please reply to our email and we will remove you.", 500);
  return html("You have been unsubscribed. We will not email you about SAIS MatchMarket again. Thank you.");
};
