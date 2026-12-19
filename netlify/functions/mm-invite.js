// SAIS MatchMarket invitations, sent automatically.
// Every morning at 8am Nairobi time (05:00 UTC, see netlify.toml):
// 1. Buyers invited 4 or more days ago who have not joined MatchMarket get one short reminder.
// 2. New Lead Hunter buyers with an email get the MatchMarket invitation.
// At most PER_DAY emails a day in total, so saisevents.com is never flagged as spam.
// Big companies, unsubscribed buyers, buyers already on MatchMarket and past expos are skipped.
// Kate gets a summary at info@saisevents.com of everyone emailed.
// Needs: SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY. Table changes: supabase/step12-mm-invites.sql

const SB = "https://hbobppslyikleonzvzxp.supabase.co";
const SITE = "https://saisevents.com";
const ADMIN = "info@saisevents.com";
const FROM = "Kate Kinyanjui, SAIS Events <info@saisevents.com>";
const PER_DAY = 20;
const MIN_SCORE = 60;
const REMIND_AFTER_DAYS = 4;

const BIG = /coca[- ]?cola|pepsi|unilever|nestl|heineken|diageo|bralirwa|skol|bidco|haco|kapa oil|brookside|kevian|mukwano|bakhresa|azam|metl|motisun|nampak|silafrica|safepak|godrej|darling|crown beverages|rwenzori bottling|sbc tanzania|inyange|sulfo|lodhia|movit|procter|colgate|reckitt|tetra ?pak|ramco/i;

// What buyers at each expo come to source. Anything not listed gets the general line.
const SOURCE = {
  "AFROPLAST 2027": "plastics machinery, moulds and raw materials",
  "IE expo China 2027": "recycling machines, water treatment and waste equipment",
  "AGROEXPO 2027": "farm machinery, irrigation, packing and cold chain equipment",
  "ALUMINIUM CHINA 2027": "aluminium, copper and magnesium materials, parts and processing machinery",
};
const BENEFITS = {
  "AFROPLAST 2027": "hotel, local transport and B2B meetings",
  "IE expo China 2027": "hotel, transport and factory visits",
  "AGROEXPO 2027": "hotel, transport and B2B meetings",
  "ALUMINIUM CHINA 2027": "hotel, shuttle and B2B meetings",
};

const DAYFMT = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();
const short = (s) => clean(s).replace(/\.$/, "").replace(/\s*\([^)]*\)/g, "").split(/[.;]/)[0].replace(/^./, (c) => c.toLowerCase());
const norm = (s) => clean(s).toLowerCase().replace(/\([^)]*\)/g, "").replace(/\b(ltd|limited|plc|co|company|inc|llc|group|kenya|uganda|tanzania|rwanda|ethiopia|the)\b\.?/g, "").replace(/[^a-z0-9]/g, "");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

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

function expoLine(name, camp) {
  if (!camp) return name;
  const place = [camp.city, camp.country].filter(Boolean).join(", ");
  let dates = camp.starts_on ? DAYFMT(camp.starts_on) : "";
  if (camp.starts_on && camp.ends_on && camp.ends_on !== camp.starts_on) {
    const a = DAYFMT(camp.starts_on).split(" "), b = DAYFMT(camp.ends_on).split(" ");
    dates = a[1] === b[1] && a[2] === b[2] ? `${a[0]} to ${b.join(" ")}` : `${a.join(" ")} to ${b.join(" ")}`;
  }
  return [name + (place ? ` in ${place}` : ""), dates].filter(Boolean).join(", ");
}

function aluminiumInvite(l, camp, link, unsub) {
  const subject = `${clean(l.name)}: meet aluminium, copper and magnesium manufacturers in Shanghai, July 2027`;
  const text = `Good day ${clean(l.name)} team,

${l.makes ? `I came across your work in ${short(l.makes)}, and I was impressed by what you are building.` : "I came across your company, and I was impressed by what you are building."}

My name is Kate from SAIS Events. We take African buyers to international trade fairs, and we are selecting a small group of East African companies for ${expoLine(l.expo, camp)}.

ALUMINIUM CHINA is Asia's leading show for aluminium, copper, magnesium and metal recycling. The 2026 edition brought together 680+ exhibitors and over 36,000 trade visitors from 110+ countries. In 2027 it runs alongside Copper China, Magnesium China, Lightweight Asia and the Shanghai International Metal Recycling Expo, all under one roof.

Here is what you gain as a SAIS buyer:

1. Buy direct from original manufacturers. Cut out the middlemen and compare prices, quality and terms face to face.
2. Exclusive B2B meetings booked for you before the show, so you arrive with a full schedule of the right suppliers.
3. Factory visits, so you see production for yourself before you place an order.
4. Hosted buyer support from the organiser, subject to their approval: hotel with breakfast, lunch during the fair, shuttle between hotel and venue, and airport pickup for groups.
5. A team on your side. We guide you on registration, visa documents and travel from start to finish.

Places in our East African group are limited. The first step is to join SAIS MatchMarket. It is free and takes about 5 minutes, and it tells us exactly what you want to source, so we can book the right meetings for you:
${link}

Just reply "joined" when you are done, and I will call you to plan your meetings.

Kind regards,
Kate Kinyanjui
SAIS Events
WhatsApp: +254 722 170 385

Not interested? Unsubscribe here: ${unsub}`;
  return { subject, text, unsub };
}

function inviteText(l, camp) {
  const link = `${SITE}/market.html?expo=${encodeURIComponent(l.expo)}`;
  const unsub = `${SITE}/.netlify/functions/mm-unsub?t=${l.unsub_token}`;
  if (l.expo === "ALUMINIUM CHINA 2027") return aluminiumInvite(l, camp, link, unsub);
  const subject = `${clean(l.name)}: your free seat on SAIS MatchMarket before ${l.expo.replace(/ 20\d\d$/, "")}`;
  const text = `Good day ${clean(l.name)} team,

${l.makes ? `I came across your work in ${short(l.makes)} and I was impressed.` : "I came across your company and I was impressed by your work."}

My name is Kate from SAIS Events, Nairobi. We take African buyers to international trade fairs, and we are building our buyer list for ${expoLine(l.expo, camp)}.

Before every expo, our buyers join SAIS MatchMarket. It is free and takes about 5 minutes. Here is why it is worth it:

1. We match you with suppliers of ${SOURCE[l.expo] || "machinery, equipment and raw materials"}, so you arrive with meetings already booked.
2. You go to the top of our shortlist for the Hosted Buyer Programme, where the organiser can cover ${BENEFITS[l.expo] || "hotel, transport and B2B meetings"}, subject to their approval.
3. Suppliers and partners can find your company all year round, not just at the expo.

Join free here:
${link}

Just reply "joined" when you are done, and I will call you to plan your meetings.

Kind regards,
Kate Kinyanjui
SAIS Events, Nairobi
WhatsApp: +254 722 170 385

Not interested? Unsubscribe here: ${unsub}`;
  return { subject, text, unsub };
}

function reminderText(l) {
  const link = `${SITE}/market.html?expo=${encodeURIComponent(l.expo)}`;
  const unsub = `${SITE}/.netlify/functions/mm-unsub?t=${l.unsub_token}`;
  const subject = `Re: ${clean(l.name)}, your free seat on SAIS MatchMarket`;
  const text = `Good day ${clean(l.name)} team,

${l.makes ? `Thank you again for the work you do in ${short(l.makes)}.` : "Thank you again for the work you do."}

I am following up on my earlier email. We are finalising our buyer shortlist for ${l.expo}, and I would not want ${clean(l.name)} to miss out.

Joining SAIS MatchMarket is free and takes 5 minutes:
${link}

Once you join, we start matching you with suppliers and put your company forward for the Hosted Buyer Programme.

If you have any questions, just reply here or WhatsApp me on +254 722 170 385.

Kind regards,
Kate Kinyanjui
SAIS Events, Nairobi

Not interested? Unsubscribe here: ${unsub}`;
  return { subject, text, unsub };
}

const toHtml = (t) => `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#1d2a24;max-width:600px">${esc(t)
  .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#1b4d3e">$1</a>')
  .replace(/\n/g, "<br>")}</div>`;

async function send(to, msg) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM, to: [to], reply_to: ADMIN, subject: msg.subject, text: msg.text, html: toHtml(msg.text),
      headers: { "List-Unsubscribe": `<${msg.unsub}>` },
    }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

exports.handler = async () => {
  const now = Date.now();
  const camps = await sbGet("campaigns?select=name,city,country,starts_on,ends_on,status").catch(() => []);
  const campOf = Object.fromEntries(camps.map((c) => [c.name, c]));
  // Only expos at least 14 days away, so buyers have time to register and travel.
  const soonest = new Date(now + 14 * 864e5).toISOString().slice(0, 10);
  // Campaigns marked "research" are hunted for prospects only, and "closed" or "done" ones are finished: no automatic invites.
  const upcoming = (expo) => { const c = campOf[expo]; if (c && ["research", "closed", "done"].includes(c.status)) return false; return !c || !c.starts_on || c.starts_on >= soonest; };
  const members = new Set((await sbGet("companies?select=name").catch(() => [])).map((c) => norm(c.name)).filter((k) => k.length > 2));
  const joined = (l) => members.has(norm(l.name));
  const ok = (l) => l.email && /@/.test(l.email) && !l.unsubscribed_at && !BIG.test(l.name || "") && String(l.size || "").toLowerCase() !== "large" && upcoming(l.expo) && !joined(l);

  const cutoff = new Date(now - REMIND_AFTER_DAYS * 864e5).toISOString();
  const remind = (await sbGet(`leads?select=*&invite_sent_at=lte.${cutoff}&reminder_sent_at=is.null&unsubscribed_at=is.null&order=score.desc.nullslast&limit=100`)).filter(ok).slice(0, PER_DAY);
  const invites = (await sbGet(`leads?select=*&invite_sent_at=is.null&unsubscribed_at=is.null&email=not.is.null&score=gte.${MIN_SCORE}&order=score.desc.nullslast,created_at.asc&limit=200`)).filter(ok);

  const seen = new Set();
  const done = [];
  const failed = [];
  async function go(l, kind) {
    const email = String(l.email).split(/[;,\s]+/).find((e) => /@/.test(e)).trim().toLowerCase();
    if (seen.has(email)) return;
    seen.add(email);
    const msg = kind === "reminder" ? reminderText(l) : inviteText(l, campOf[l.expo]);
    try {
      await send(email, msg);
      const col = kind === "reminder" ? "reminder_sent_at" : "invite_sent_at";
      await sbFetch(`leads?id=eq.${l.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ [col]: new Date().toISOString() }) });
      done.push({ kind, name: l.name, expo: l.expo, email });
    } catch (e) {
      failed.push({ kind, name: l.name, email, error: String(e.message).slice(0, 200) });
    }
  }
  for (const l of remind) if (done.length < PER_DAY) await go(l, "reminder");
  for (const l of invites) if (done.length < PER_DAY) await go(l, "invite");

  if (done.length || failed.length) {
    const row = (d) => `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">${d.kind === "reminder" ? "Reminder" : "Invite"}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${esc(d.name)}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${esc(d.expo || "")}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${esc(d.email)}</td></tr>`;
    const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#1d2a24">
<p>Good morning Kate. Today's MatchMarket emails went out to ${done.length} buyers.</p>
<table style="border-collapse:collapse">${done.map(row).join("")}</table>
${failed.length ? `<p style="color:#9a3412">${failed.length} could not be sent: ${failed.map((f) => esc(f.name + " (" + f.email + ")")).join(", ")}</p>` : ""}
<p>When a buyer replies "joined", call them and plan their meetings.</p></div>`;
    await send(ADMIN, { subject: `MatchMarket emails today: ${done.length} sent`, text: done.map((d) => `${d.kind}: ${d.name}, ${d.email}`).join("\n"), html, unsub: `${SITE}` }).catch(() => {});
  }
  return { statusCode: 200, body: JSON.stringify({ sent: done.length, failed: failed.length }) };
};
