// SAIS lead hunter, buying signals.
// Runs every 3 hours, halfway between Lead Hunter runs (see netlify.toml), so the normal
// company hunting is unchanged. Each run takes ONE search from "lead_hunts" and asks Claude
// to find PUBLIC signs that a company in that country wants to buy what the expo sells:
// buying requests on B2B boards, "looking for supplier" posts, tenders and procurement notices,
// and news of new factories or expansions. Leads with a signal go to the top of the 7am list.
// Private searches on Google or AI chat tools are never available and are never claimed.
// Only public business contacts are kept. Needs: ANTHROPIC_API_KEY, SUPABASE_SERVICE_ROLE_KEY.

const SB = "https://hbobppslyikleonzvzxp.supabase.co";
const MODEL = "claude-sonnet-5-5";
const REPEAT_DAYS = 7; // buying posts are fresh news, so each search repeats weekly
const MAX_AGE_DAYS = 120; // ignore signals older than this
const MIN_SCORE = 70;
const BIG = /coca[- ]?cola|pepsi|unilever|nestl|heineken|diageo|bralirwa|skol|bidco|haco|kapa oil|brookside|kevian|mukwano|bakhresa|azam|metl|motisun|nampak|silafrica|safepak|godrej|darling|crown beverages|rwenzori bottling|sbc tanzania|inyange|sulfo|lodhia|movit|procter|colgate|reckitt|tetra ?pak/i;

function sbFetch(path, opts = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return fetch(`${SB}/rest/v1/${path}`, {
    ...opts,
    headers: { apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }), "Content-Type": "application/json", ...(opts.headers || {}) },
  });
}
async function sbGet(path) {
  const r = await sbFetch(path);
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${await r.text()}`);
  return r.json();
}
async function sbPatch(path, body) {
  const r = await sbFetch(path, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`Supabase patch ${r.status}: ${await r.text()}`);
}
async function sbInsertNew(rows) {
  const r = await sbFetch(`leads?on_conflict=name_key`, { method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=representation" }, body: JSON.stringify(rows) });
  if (!r.ok) throw new Error(`Supabase insert ${r.status}: ${await r.text()}`);
  return r.json();
}
async function claude(body, ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", signal: ctl.signal,
      headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(`Claude ${r.status}: ${await r.text()}`);
    const j = await r.json();
    return (j.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
  } finally { clearTimeout(t); }
}
function parseJSON(text) {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("No JSON in reply: " + text.slice(0, 200));
  return JSON.parse(m[0]);
}
const key = (s) => String(s || "").toLowerCase().replace(/\b(ltd|limited|plc|co|company|group|industries|industry|products|enterprises|international|the)\b/g, "").replace(/[^a-z0-9]/g, "");
const clean = (s, n) => (s == null ? null : String(s).trim().slice(0, n) || null);
const site = (s) => { s = clean(s, 300); if (!s) return null; return /^https?:\/\//i.test(s) ? s : "https://" + s; };
const isoDate = (s) => { const d = new Date(String(s || "")); return isNaN(d) ? null : d.toISOString().slice(0, 10); };

async function huntSignals(h, known, camp) {
  const c = camp || {};
  const today = new Date().toISOString().slice(0, 10);
  const text = await claude({
    model: MODEL,
    max_tokens: 1800,
    tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 3 }],
    system:
      "You find companies that have PUBLICLY shown they want to buy. SAIS Events invites them as hosted buyer delegates to trade expos. " +
      "Valid buying signals: a public buying request or RFQ on a B2B board, a social media or forum post looking for a supplier or machine, a public tender or procurement notice, " +
      "or news that the company is building a new factory, adding a production line or expanding. A company that only exists, with no signal, is NOT valid. " +
      "Every lead must name a real company, be based in the requested country, and have the page where the signal appears. Quote the signal briefly in your own words. " +
      "Skip anonymous requests with no company name, foreign suppliers, traders selling to others, and big established companies (multinationals, their subsidiaries or bottlers, listed companies, big conglomerates, household brand leaders). " +
      "Use only public business contacts. Never guess or invent a phone number, email, website, date or signal. It is fine to return fewer leads, or none. Reply with JSON only.",
    messages: [{ role: "user", content: `Today: ${today}\nExpo: ${h.expo}${c.city ? ` (${[c.city, c.country].filter(Boolean).join(", ")}${c.starts_on ? ", from " + c.starts_on : ""})` : ""}\n${c.buyer_criteria ? "Who qualifies: " + c.buyer_criteria + "\n" : ""}Sector: ${h.sector}\nCountry: ${h.country}\n\nFind companies in ${h.country} in this sector that publicly showed in the last ${MAX_AGE_DAYS} days that they want to buy machines, equipment, materials or supplies of the kind sold at ${h.expo}. Search buying request boards, "looking for supplier" posts, tenders and procurement notices, and news of new factories or expansions in ${h.country}.\nSkip these, we already have them: ${known.slice(0, 120).join("; ") || "none"}\n\nScore honestly: 80+ means a clear, recent signal from a company that fits the expo.\n\nReply with JSON only:\n{"leads":[{"name":"","country":"","city":"","main_business":"","makes":"","size":"small or medium or large","buying_signal":"what they said they want to buy, one sentence","signal_date":"YYYY-MM-DD or empty","signal_url":"page where the signal appears","fit_reason":"one plain sentence on why they should attend ${h.expo}","score":0-100,"website":"","phone":"","email":""}]}` }],
  }, 25000);
  const out = (parseJSON(text).leads || []).filter((l) => l && l.name && l.buying_signal && l.signal_url);
  const seen = new Set(known.map(key));
  const oldest = new Date(Date.now() - MAX_AGE_DAYS * 864e5).toISOString().slice(0, 10);
  const want = String(h.country || "").toLowerCase();
  const rows = [];
  let dropped = 0;
  for (const l of out) {
    const k = key(l.name);
    const score = Math.round(Number(l.score) || 0);
    const d = isoDate(l.signal_date);
    const inCountry = !l.country || String(l.country).toLowerCase().includes(want) || want.includes(String(l.country).toLowerCase());
    if (!k || seen.has(k) || score < MIN_SCORE || !inCountry || (d && d < oldest) || String(l.size || "").toLowerCase().trim() === "large" || BIG.test(String(l.name))) { dropped++; continue; }
    seen.add(k);
    rows.push({
      name: clean(l.name, 160), name_key: k, country: h.country, city: clean(l.city, 80), sector: h.sector, expo: h.expo,
      makes: clean(l.makes, 300), main_business: clean(l.main_business, 300), fit_reason: clean(l.fit_reason, 400), score: Math.max(0, Math.min(100, score)),
      website: site(l.website), phone: clean(l.phone, 60), email: clean(l.email, 120), source_url: site(l.signal_url), hunt_id: h.id,
      buying_signal: clean(l.buying_signal, 400), signal_url: site(l.signal_url), signal_date: d,
    });
  }
  const saved = rows.length ? await sbInsertNew(rows) : [];
  await sbPatch(`lead_hunts?id=eq.${h.id}`, { intent_found: (h.intent_found || 0) + saved.length });
  return `SIGNALS ${h.expo} | ${h.sector} | ${h.country}: ${saved.length} new buyers with a buying signal, ${dropped} left out`;
}

exports.handler = async () => {
  if (!process.env.ANTHROPIC_API_KEY || !process.env.SUPABASE_SERVICE_ROLE_KEY) return { statusCode: 200, body: "missing keys" };
  try {
    const today = new Date().toISOString().slice(0, 10);
    const since = new Date(Date.now() - REPEAT_DAYS * 864e5).toISOString();
    // Only searches for expos that have not started yet
    const camps = await sbGet("campaigns?select=name,city,country,starts_on,buyer_criteria,status").catch(() => []);
    const campBy = new Map(camps.map((c) => [c.name, c]));
    const due = (await sbGet(`lead_hunts?select=*&or=(intent_last_run_at.is.null,intent_last_run_at.lt."${since}")&order=intent_last_run_at.asc.nullsfirst,id.asc&limit=50`))
      .filter((h) => { const c = campBy.get(h.expo); if (c && ["research", "closed", "done"].includes(c.status)) return false; return !c || !c.starts_on || c.starts_on > today; });
    if (!due.length) return { statusCode: 200, body: "nothing to hunt" };
    const h = due[0];
    await sbPatch(`lead_hunts?id=eq.${h.id}`, { intent_last_run_at: new Date().toISOString() });
    const known = (await sbGet(`leads?select=name&country=eq.${encodeURIComponent(h.country)}&order=created_at.desc&limit=300`)).map((r) => r.name);
    const msg = await huntSignals(h, known, campBy.get(h.expo));
    console.log(msg);
    return { statusCode: 200, body: msg };
  } catch (e) {
    console.log("intent-hunter error", e && e.message);
    return { statusCode: 200, body: "error" };
  }
};
