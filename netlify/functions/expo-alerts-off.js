// One-click switch-off for expo alert emails (see expo-alerts.js).
const SB = "https://hbobppslyikleonzvzxp.supabase.co";
const page = (m, s = 200) => ({ statusCode: s, headers: { "Content-Type": "text/html; charset=utf-8" }, body: `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>SAIS Events</title><div style="font-family:Arial,sans-serif;max-width:520px;margin:60px auto;padding:0 16px;font-size:17px;line-height:1.6"><p>${m}</p><p><a href="https://saisevents.com">saisevents.com</a></p></div>` });
exports.handler = async (event) => {
  const t = (event.queryStringParameters || {}).t || "";
  if (!/^[0-9a-f-]{36}$/i.test(t)) return page("This link is not valid.", 400);
  const k = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const r = await fetch(`${SB}/rest/v1/alert_prefs?token=eq.${t}`, { method: "PATCH", headers: { apikey: k, ...(k.startsWith("sb_") ? {} : { Authorization: `Bearer ${k}` }), "Content-Type": "application/json" }, body: JSON.stringify({ off: true }) });
  return page(r.ok ? "Done. We will not send you expo alerts again. Your MatchMarket profile stays as it is." : "Sorry, something went wrong. Please email info@saisevents.com and we will switch alerts off for you.");
};
