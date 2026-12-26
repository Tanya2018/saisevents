// Runs automatically after every verified Netlify Forms submission.
// Sends a confirmation email to the registrant from info@saisevents.com,
// and a short alert to info@saisevents.com. Uses Resend (resend.com).
// Needs the RESEND_API_KEY environment variable in Netlify. Without it, this does nothing
// and the form still saves normally.

const { fillOrionForm } = require("../lib/orion-form");
const FROM = "SAIS Events <info@saisevents.com>";
const ADMIN = "info@saisevents.com";

const SHOWS = {
  "afroplast-2027-registration": {
    expo: "AFROPLAST 2027",
    when: "9 to 12 January 2027",
    where: "Egypt International Exhibition Center, Cairo, Egypt",
    vet: "https://saisevents.com/market.html?expo=AFROPLAST%202027",
    perks: "Approved hosted buyers get complimentary hotel accommodation for 3 days during the exhibition, airport and exhibition day transfers, and onsite B2B matchmaking with exhibitors.",
    passport: "12 July 2027",
  },
  "agroexpo-2027-registration": {
    expo: "AGROEXPO 2027",
    when: "2 to 6 February 2027",
    where: "Fuar İzmir, Türkiye",
    vet: "https://saisevents.com/market.html?expo=AGROEXPO%202027",
    perks: "Approved hosted buyers get 2 nights in a 3-star hotel, shuttle between hotel and fair, VIP entry and VIP Lounge access, the İzmir Bay networking dinner cruise, and pre-arranged B2B meetings. Buyers pay their own flights, and air tickets, a company tax certificate and a business or chamber of commerce registration must reach the organisers by 30 December 2026.",
    passport: "6 August 2027",
  },
  "agroexpo-2027-application": {
    expo: "AGROEXPO 2027",
    type: "application",
  },
  "aluminium-china-2027-registration": {
    expo: "ALUMINIUM CHINA 2027",
    when: "7 to 9 July 2027",
    where: "Shanghai New International Expo Centre, Shanghai, China",
    vet: "https://saisevents.com/market.html?expo=ALUMINIUM%20CHINA%202027",
    perks: "Qualified hosted buyers get up to 3 nights hotel with breakfast, shuttle to the venue, lunch vouchers, airport pickup for groups of 10 or more, and B2B matchmaking with exhibitors.",
    passport: "9 January 2028",
  },
  "kenya-homes-expo-2026-registration": {
    expo: "Kenya Homes Expo 2026",
    when: "19 to 22 November 2026",
    where: "Kenyatta International Convention Centre (KICC), Nairobi, Kenya",
    vet: "https://saisevents.com/market.html?expo=Kenya%20Homes%20Expo%202026",
    type: "exhibitor",
    perks: "Our team will call you with the available stands and the booking form. Stands are confirmed by the organisers once payment is received.",
  },
  "mombasa-saccos-expo-2026-registration": {
    expo: "Mombasa SACCOs and SMEs Expo 2026",
    when: "26 to 29 November 2026",
    where: "Mama Ngina Waterfront, Mombasa, Kenya",
    vet: "https://saisevents.com/market.html?expo=Mombasa%20SACCOs%20Expo%202026",
    type: "exhibitor",
    perks: "Our team will send you the exhibitor packages and help you book your stand. Stands are confirmed by the organisers once payment is received.",
  },
  "global-tea-fair-2026-registration": {
    expo: "Global Tea Fair 2026",
    when: "17 to 21 December 2026",
    where: "Shenzhen Convention and Exhibition Center, Shenzhen, China",
    vet: "https://saisevents.com/market.html?expo=Global%20Tea%20Fair%202026",
    type: "visitor",
    perks: "SAIS Events helps with visa invitation letters, visa processing, flights, hotels and B2B meetings at the show.",
  },
  "wci-forum-kenya-2027-registration": {
    expo: "WCI Forum Kenya 2027",
    when: "27 to 28 January 2027",
    where: "Nairobi, Kenya",
    vet: "https://saisevents.com/market.html?expo=WCI%20Forum%20Kenya%202027",
    type: "visitor",
    perks: "If you have not done it yet, complete your registration on the official WCI Forum Kenya form here: https://docs.google.com/forms/d/e/1FAIpQLScnN5c7pqlj_xY0KVpYmMpZb_pgVCropYZxJa1-kcl4XDQ1hA/viewform . SAIS Events helps with B2B meetings at the forum, and with the Kenya eTA, hotels and transfers for visitors from outside Kenya.",
  },
  "expo-west-2027-registration": {
    expo: "Expo West 2027",
    when: "2 to 5 March 2027",
    where: "Anaheim Convention Center, Anaheim, USA",
    vet: "https://saisevents.com/market.html?expo=Expo%20West%202027",
    type: "visitor",
    perks: "SAIS Events helps with visa invitation letters, visa processing, flights, hotels and B2B meetings at the show.",
  },
  "india-mattresstech-2027-registration": {
    expo: "India Mattresstech Expo 2027",
    when: "3 to 6 March 2027",
    where: "India Expo Mart, Greater Noida, India",
    vet: "https://saisevents.com/market.html?expo=India%20Mattresstech%20Expo%202027",
    type: "visitor",
    perks: "SAIS Events helps with visa invitation letters, visa processing, flights, hotels and B2B meetings at the show.",
  },
  "hotelex-shanghai-2027-registration": {
    expo: "HOTELEX Shanghai 2027",
    when: "30 March to 2 April 2027",
    where: "National Exhibition and Convention Center, Shanghai, China",
    vet: "https://saisevents.com/market.html?expo=HOTELEX%20Shanghai%202027",
    type: "visitor",
    perks: "SAIS Events helps with visa invitation letters, visa processing, flights, hotels and B2B meetings at the show.",
  },
  "inter-foodtech-2027-registration": {
    expo: "Inter FoodTech 2027",
    when: "15 to 17 April 2027",
    where: "Bombay Exhibition Centre, Mumbai, India",
    vet: "https://saisevents.com/market.html?expo=Inter%20FoodTech%202027",
    type: "visitor",
    perks: "SAIS Events helps with visa invitation letters, visa processing, flights, hotels and B2B meetings at the show.",
  },
  "sial-canada-2027-registration": {
    expo: "SIAL Canada 2027",
    when: "27 to 29 April 2027",
    where: "Enercare Centre, Toronto, Canada",
    vet: "https://saisevents.com/market.html?expo=SIAL%20Canada%202027",
    type: "visitor",
    perks: "SAIS Events helps with visa invitation letters, visa processing, flights, hotels and B2B meetings at the show.",
  },
  "fi-africa-2027-registration": {
    expo: "Fi Africa 2027",
    when: "1 to 3 June 2027",
    where: "Egypt International Exhibition Center, Cairo, Egypt",
    vet: "https://saisevents.com/market.html?expo=Fi%20Africa%202027",
    type: "visitor",
    perks: "SAIS Events helps with visa invitation letters, visa processing, flights, hotels and B2B meetings at the show.",
  },
  "money2020-europe-2027-registration": {
    expo: "Money20/20 Europe 2027",
    when: "8 to 10 June 2027",
    where: "RAI Amsterdam, Netherlands",
    vet: "https://saisevents.com/market.html?expo=Money20%2F20%20Europe%202027",
    type: "visitor",
    perks: "SAIS Events is the Official Sales Agent for Money20/20 Europe in Kenya, Uganda, Tanzania, Rwanda and Ethiopia. Your SAIS discount codes: SAISEVENTS100 gives 100 euros off Startup and Retail tickets, SAISEVENTS200 gives 200 euros off Standard and Premium tickets, and SAISEVENTS300 gives 300 euros off each ticket when you book 3 or more Standard tickets. Book before 22 January 2027 to also get the 900 euro early booking saving. Book your passes at https://europe.money2020.com/pass-picker and enter your code at checkout. For stands, startup pods, the East Africa Pavilion or SmartMeet meetings, our team will contact you within 1 working day. You pay Money20/20 (Informa) directly. Money20/20 issues Schengen visa invitation letters, and SAIS Events helps with flights, hotels and travelling with the East Africa delegation.",
  },
  "pfp-expo-2027-registration": {
    expo: "PFP Expo 2027",
    when: "4 to 6 March 2027",
    where: "China Import and Export Fair Complex, Guangzhou, China",
    vet: "https://saisevents.com/market.html?expo=PFP%20Expo%202027",
    type: "visitor",
    perks: "Your SAIS delegate visit code is D0501. Use it whenever you pre-register for PFP Expo 2027 or request your visa invitation letter, so you are recorded as part of the SAIS Events delegation. SAIS Events also helps with visa processing, flights, hotels and B2B meetings at the show.",
  },
  "propak-china-2027-registration": {
    expo: "ProPak China 2027",
    when: "22 to 24 June 2027",
    where: "National Exhibition and Convention Center, Shanghai, China",
    vet: "https://saisevents.com/market.html?expo=ProPak%20China%202027",
    type: "visitor",
    perks: "SAIS Events helps with visa invitation letters, visa processing, flights, hotels and B2B meetings at the show.",
  },
  "cosmoprof-las-vegas-2027-registration": {
    expo: "Cosmoprof Las Vegas 2027",
    when: "13 to 15 July 2027",
    where: "Mandalay Bay Convention Center, Las Vegas, USA",
    vet: "https://saisevents.com/market.html?expo=Cosmoprof%20Las%20Vegas%202027",
    type: "visitor",
    perks: "SAIS Events helps with visa invitation letters, visa processing, flights, hotels and B2B meetings at the show.",
  },
  "woc-dubai-2027-registration": {
    expo: "World of Coffee Dubai 2027",
    when: "26 to 28 January 2027",
    where: "Dubai World Trade Centre, Dubai, UAE",
    vet: "https://saisevents.com/market.html?expo=World%20of%20Coffee%20Dubai%202027",
    perks: "If you have not done it yet, complete your visitor registration with the organiser here: https://woc.dxblive.com/event/05bad6ba-cab3-44fc-ba13-4206fca76d72/register?RefId=Visitor&rp=873e0e71-cf13-4ddf-af7b-c00401571de8&utm_source=saisevents&utm_medium=partner&utm_campaign=sais-woc-dubai-2027 . Our team will contact you about UAE visa processing, flights, hotels and buyer meetings.",
  },
  "ifco-2027-registration": {
    expo: "IFCO 2027",
    when: "3 to 6 February 2027",
    where: "Istanbul Expo Center, Istanbul, Turkey",
    vet: "https://saisevents.com/market.html?expo=IFCO%202027",
    perks: "Buyer places are reviewed by the organiser's committee, and any travel or hotel support is decided by the organiser. We will request your passport details for the visa invitation letter once your place is confirmed.",
  },
  "ie-expo-2027-registration": {
    expo: "IE expo 2027",
    campaign: "IE expo China 2027",
    summary: true,
    when: "20 to 22 April 2027",
    where: "Shanghai New International Expo Centre, Shanghai, China",
    vet: "https://saisevents.com/market.html?expo=IE%20expo%20China%202027",
    perks: "IE expo runs a hosted buyer programme: selected buyers get 3 nights hotel with bed and breakfast, transport and factory visits. The organiser selects hosted buyers. We will put your company forward and plan your meetings, and request your passport details for the visa invitation letter once your place is confirmed.",
  },
  "itb-china-2027-vip": {
    expo: "ITB China 2027",
    when: "25 to 27 May 2027",
    where: "Shanghai World Expo Exhibition and Convention Center, Shanghai, China",
    vet: "https://saisevents.com/market.html",
    perks: "This application is for SAIS VIP members. We will check your VIP membership and MatchMarket profile, then submit your Fully Hosted Buyer application. Approved Fully Hosted Buyers get an economy return flight refunded up to USD 1,500, a 4 or 5 star hotel, airport transfer, lunch on all 3 days, Buyers Lounge access and 24 pre-booked meetings. The organiser makes the final decision, charges a USD 200 registration fee if you are approved, and requires you to attend all 3 days and your meetings.",
  },
};

const esc = (v) =>
  String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Saves a delegate registration into the SAIS pipeline (Supabase). Passport fields are never sent.
async function saveToPipeline(show, d) {
  const sk = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!sk || show.type === "exhibitor") return;
  const pick = (k) => (d[k] == null ? "" : String(d[k]).slice(0, 600));
  const answers = {};
  ["established", "activities", "activity_other", "products", "business_type", "business_type_other", "interests", "interest_other", "meetings", "turnover", "imports",
   "buying_role", "residence", "attendees", "attendee2", "china_before", "budget", "buy_when", "quantities", "project", "commit_days", "commit_b2b", "speaker",
   "imported_from", "imported_products", "visa_letter", "description"].forEach((k) => { if (pick(k)) answers[k] = pick(k); });
  const body = { p: {
    campaign: show.campaign || show.expo, company: pick("company"), country: pick("country"), city: pick("city"), website: pick("website"),
    activities: [pick("activities"), pick("activity_other")].filter(Boolean).join(", "), products: pick("products"),
    contact_name: pick("name"), job_title: pick("jobtitle"), whatsapp: pick("whatsapp"), email: pick("email"),
    consent: pick("consent_share"), answers,
  } };
  const r = await fetch("https://hbobppslyikleonzvzxp.supabase.co/rest/v1/rpc/form_application", {
    method: "POST",
    headers: { apikey: sk, ...(sk.startsWith("sb_") ? {} : { Authorization: `Bearer ${sk}` }), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) console.log("pipeline save failed", r.status, (await r.text()).slice(0, 300));
}

async function send(key, msg) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(msg),
  });
  if (!r.ok) console.log("Resend error", r.status, await r.text());
}

// Official hosted buyer application (approved delegates). Receipt to the delegate, full answers to SAIS.
async function handleApplication(key, show, d, payload) {
  if (!key) return;
  const email = String(d.direct_email || d.email || "").trim();
  const first = String(d.name || "").trim().split(/\s+/)[0] || "there";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    await send(key, {
      from: FROM, to: [email], reply_to: ADMIN,
      subject: `Your ${show.expo} Hosted Buyer application is received`,
      html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#0D1411;max-width:560px">
<p>Dear ${esc(first)},</p>
<p>Thank you. We have received the official ${show.expo} Hosted Buyer application for <b>${esc(d.company)}</b>, with your documents.</p>
<p>Our team will check everything and send your application to the organisers. If anything is missing, we will contact you on WhatsApp or email.</p>
<p>Please do not buy your air ticket yet. We will guide you on your visa invitation letter first.</p>
<p>If you have any questions, simply reply to this email or WhatsApp us on +254 722 170 385.</p>
<p>Warm regards,<br>Catherine Kinyanjui<br>SAIS Events, MICE, International Trade &amp; Business Events<br><a href="https://saisevents.com">saisevents.com</a></p></div>`,
    });
  }
  const rows = [
    ["Company", d.company], ["Country / City", [d.country, d.city].filter(Boolean).join(" / ")], ["Website", d.website],
    ["Company email", d.email], ["Company phone", d.phone], ["Registration / tax number", d.reg_tax], ["Employees", d.employees],
    ["Year established", d.year], ["Branches", d.branches], ["Business type", d.business_type],
    ["Portfolio", [d.portfolio, d.portfolio_other].filter(Boolean).join(", ")],
    ["Attendee", d.name], ["Job title", d.jobtitle], ["Direct email", d.direct_email], ["WhatsApp", d.whatsapp],
    ["Turnover", d.turnover], ["Buying budget (USD)", d.budget],
    ["Product interests", [d.interests, d.interest_other].filter(Boolean).join(", ")], ["Purpose of visit", d.purpose],
    ["Attended before", d.attended], ["Imports from Türkiye", [d.imports_turkey, d.turkey_products].filter(Boolean).join(": ")],
    ["Imports from", d.import_countries], ["Commitment", d.commitment], ["Signature", d.signature], ["Date", d.submitted_date],
  ].map(([k, v]) => `<tr><td style="padding:4px 10px 4px 0;color:#46524D">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("");
  // Build the submission pack: Orion's official form filled in, plus the 3 documents, attached.
  const files = await getFiles(d);
  const attachments = [];
  let filled = false;
  try {
    const card = files.find((f) => f.field === "business_card" && /image\/(png|jpe?g)/i.test(f.type));
    const pdf = await fillOrionForm(d, card || null);
    attachments.push({ filename: `AGROEXPO-2027-Hosted-Buyer-Application-${slug(d.company)}.pdf`, content: pdf.toString("base64") });
    filled = true;
  } catch (e) { console.log("Orion form fill failed", e && e.message); }
  for (const f of files) attachments.push({ filename: `${slug(d.company)}-${f.label}${f.ext}`, content: f.bytes.toString("base64") });
  const missing = [["business_card", "business card"], ["registration_cert", "registration or chamber certificate"], ["tax_cert", "tax certificate"]]
    .filter(([k]) => !files.some((f) => f.field === k)).map(([, l]) => l);
  const check = missing.length
    ? `<p style="color:#A33;font-weight:bold">Missing or unreadable: ${missing.join(", ")}. Download it from Netlify Forms, ${payload.form_name}, or ask the delegate to resend it.</p>`
    : `<p style="color:#1C7A4A;font-weight:bold">Pack complete: Orion's filled form and all 3 documents are attached. Check it, then forward this email to Orion.</p>`;
  await send(key, {
    from: FROM, to: [ADMIN], reply_to: email || ADMIN,
    subject: `${missing.length || !filled ? "CHECK: " : "READY TO SEND: "}${show.expo} Hosted Buyer application, ${String(d.company || "").slice(0, 80)}`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px"><p>New official application for ${show.expo}.</p>${check}<table>${rows}</table></div>`,
    attachments,
  });
}

const slug = (s) => String(s || "company").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "company";
// Netlify passes each uploaded file as an object with a url (or as a plain url string).
async function getFiles(d) {
  const want = [["business_card", "business-card"], ["registration_cert", "registration-certificate"], ["tax_cert", "tax-certificate"]];
  const out = [];
  await Promise.all(want.map(async ([field, label]) => {
    const v = d[field];
    const url = v && (typeof v === "string" ? v : v.url);
    if (!url || !/^https?:/.test(url)) return;
    try {
      const r = await fetch(url);
      if (!r.ok) return;
      const bytes = Buffer.from(await r.arrayBuffer());
      const type = (v && v.type) || r.headers.get("content-type") || "";
      const name = (v && v.filename) || "";
      const ext = (name.match(/\.[A-Za-z0-9]{2,5}$/) || [""])[0] || (/pdf/.test(type) ? ".pdf" : /png/.test(type) ? ".png" : ".jpg");
      out.push({ field, label, bytes, type, ext });
    } catch (e) { console.log("file fetch failed", field, e && e.message); }
  }));
  return out;
}

// New MatchMarket company: tell them how to get seen by buyers and suppliers.
async function profileTips(key, d) {
  if (!key || !/Company submitted/i.test(String(d.event || ""))) return;
  const email = String(d.email || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
  const company = esc(d.company || "your company");
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#0D1411;max-width:560px">
<p>Dear ${company} Team,</p>
<p>Welcome to SAIS MatchMarket, and thank you for registering your company. We are now vetting your profile.</p>
<p><b>Get seen by more buyers and suppliers</b></p>
<p>Buyers, suppliers and organisers decide who to contact from your profile. Profiles with full details get far more meetings. Please complete these 3 things:</p>
<ol>
<li><b>Add your website or social page.</b> A working link lets buyers see your products and trust your company.</li>
<li><b>Upload your company profile document</b> (PDF or Word). Show your products, capacity, clients and certificates.</li>
<li><b>Write a strong company description.</b> Say what you make or trade, your main products, who you sell to, how long you have been in business and what you want to buy or sell. Two or three clear sentences are enough.</li>
</ol>
<p><a href="https://saisevents.com/market.html#profile" style="display:inline-block;background:#04211A;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px">Complete my profile</a></p>
<p>Log in, open <b>My company</b>, update your details and press Save.</p>
<p>Warm regards,<br>SAIS Events, MICE, International Trade &amp; Business Events<br><a href="https://saisevents.com">saisevents.com</a></p></div>`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [email], reply_to: ADMIN, subject: "Get seen by buyers on SAIS MatchMarket: complete your company profile", html }),
  });
  if (!r.ok) console.log("profile tips email failed", r.status, await r.text());
}

async function chinaBuyer(key, d) {
  const pick = (k, n = 200) => String(d[k] == null ? "" : d[k]).trim().slice(0, n);
  const company = pick("company", 160), email = pick("email", 160), name = pick("name", 120);
  const wants = pick("buy", 120) === "Other" && pick("buy_other", 500) ? "Other: " + pick("buy_other", 500) : pick("buy", 120);
  const sk = process.env.SUPABASE_SERVICE_ROLE_KEY;
  // Save into the prospects list (leads). The welcome email below counts as the invite, so the MatchMarket reminder follows automatically.
  if (sk && company) {
    const nk = company.toLowerCase().replace(/\b(ltd|limited|plc|co|company|group|industries|industry|products|enterprises|international|the)\b/g, "").replace(/[^a-z0-9]/g, "") || ("ad" + Date.now());
    const row = { name: company, name_key: nk, country: pick("country", 80), sector: wants.slice(0, 200), expo: "China Buyers Trip March 2027",
      email, whatsapp: pick("whatsapp", 40), phone: pick("whatsapp", 40), source_url: "saisevents.com/china-buyers (" + pick("source", 60) + ")",
      analyst_note: `Ad sign-up. Contact: ${name}. Wants: ${wants}.`, status: "new", invite_sent_at: new Date().toISOString() };
    const r = await fetch("https://hbobppslyikleonzvzxp.supabase.co/rest/v1/leads?on_conflict=name_key", {
      method: "POST",
      headers: { apikey: sk, ...(sk.startsWith("sb_") ? {} : { Authorization: `Bearer ${sk}` }), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(row),
    });
    if (!r.ok) console.log("china buyer save failed", r.status, (await r.text()).slice(0, 300));
  }
  if (!key) return;
  const rows = [["Name", name], ["Company", company], ["Country", d.country], ["WhatsApp", d.whatsapp], ["Email", email], ["Wants to buy", wants], ["Came from", d.source]]
    .map(([k, v]) => `<tr><td style="padding:4px 10px 4px 0;color:#46524D;vertical-align:top">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("");
  const waNum = pick("whatsapp", 40).replace(/\D/g, "");
  const waText = `Hello ${name.split(/\s+/)[0] || ""},\n\nThis is Cindy from SAIS Events. Thank you for applying to join our buyer delegations to China in 2027. We truly appreciate your interest in sourcing direct from China's factories.\n\n*Mandatory next step*\nRegister your company on SAIS MatchMarket. Every buyer interested in our hosted buyer programmes must be registered and vetted there before we can recommend them or lock in a slot. It is free and takes about 5 minutes:\nsaisevents.com/mm\n\n*What approved buyers can receive*\nFree accommodation\nFree ground transport\nFree factory visits\nMeal vouchers\nMeetings directly with manufacturers\nVisa invitation letters\nFlight refunds on selected trips\n\nBenefits are subject to approval.\n\nOnce you are registered, I will share the trip options, dates and benefits for what you are sourcing.\n\n*Follow us for new trips*\nWhatsApp channel: saisevents.com/whatsapp\nFacebook: saisevents.com/facebook\nLinkedIn: saisevents.com/linkedin\n\nWarm regards,\nCindy\nHead of Marketing, SAIS Events\nsaisevents.com`;
  const waLink = waNum.length >= 8 ? `https://wa.me/${waNum}?text=${encodeURIComponent(waText)}` : "";
  await send(key, {
    from: FROM, to: ["cindy@saisevents.com"], cc: [ADMIN], reply_to: email || "cindy@saisevents.com",
    subject: `New China buyers sign-up: ${company.slice(0, 60) || name}`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px"><p>A new buyer signed up on saisevents.com/china-buyers.</p><table>${rows}</table><p>They are saved in the prospects list. Send the WhatsApp welcome within 24 hours.</p>${waLink ? `<p><a href="${waLink}" style="display:inline-block;background:#25D366;color:#07131f;font-weight:bold;text-decoration:none;padding:12px 18px;border-radius:8px">Send WhatsApp welcome</a></p><p style="color:#46524D;font-size:13px">Tap the button on your phone. WhatsApp opens with the welcome message ready. Check it and press send.</p>` : "<p>No valid WhatsApp number was given.</p>"}</div>`,
  });
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const first = name.split(/\s+/)[0] || "there";
    await send(key, {
      from: FROM, to: [email], cc: [ADMIN], reply_to: ["cindy@saisevents.com", ADMIN],
      subject: "Welcome to the SAIS Events China buyer delegation",
      html: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#F6F0E2">
<div style="display:none;max-height:0;overflow:hidden">Your next step: register on SAIS MatchMarket. Free accommodation, factory visits and meetings with manufacturers await approved buyers.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6F0E2"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E8DDBF">
<tr><td align="center" style="background:#04211A;padding:34px 24px 26px">
<img src="https://saisevents.com/sais-events-logo-full-light.png" width="190" alt="SAIS Events" style="display:block;width:190px;max-width:70%;height:auto;border:0">
<div style="width:64px;height:2px;background:#D9B449;margin:22px auto 18px;line-height:2px;font-size:0">&nbsp;</div>
<div style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:3px;color:#D9B449;text-transform:uppercase">Buyer delegations to China, 2027</div>
<div style="font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;color:#FFFFFF;margin-top:12px">Welcome to the delegation</div>
</td></tr>
<tr><td style="padding:34px 34px 8px;font-family:Arial,sans-serif;font-size:16px;line-height:1.7;color:#1C2A24">
<p style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:19px;color:#04211A">Dear ${esc(first)},</p>
<p style="margin:0 0 16px">Thank you for applying to join our buyer delegations to China in 2027. We truly appreciate your interest in sourcing direct from China's factories with SAIS Events.</p>
<p style="margin:0 0 4px">Our team will contact you on WhatsApp within 24 hours with the trip options, dates and benefits for what you are sourcing.</p>
</td></tr>
<tr><td style="padding:18px 34px 6px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0A2F24;border-radius:12px;border-left:4px solid #D9B449"><tr><td style="padding:22px 22px;font-family:Arial,sans-serif;font-size:15px;line-height:1.65;color:#E9EFE9">
<div style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:2.5px;color:#D9B449;text-transform:uppercase;margin-bottom:8px">Mandatory next step</div>
<div style="font-family:Georgia,'Times New Roman',serif;font-size:20px;color:#FFFFFF;margin-bottom:10px">Register on SAIS MatchMarket</div>
Registration on SAIS MatchMarket is mandatory for every buyer interested in our hosted buyer programmes. We vet every company there before we can recommend it for hosted benefits or lock in a slot. It is free and takes about 5 minutes.
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:18px"><tr><td style="background:#D9B449;border-radius:8px"><a href="https://saisevents.com/market.html" style="display:inline-block;padding:14px 26px;font-family:Arial,sans-serif;font-size:15px;font-weight:bold;letter-spacing:.5px;color:#04211A;text-decoration:none">Create my free profile</a></td></tr></table>
</td></tr></table>
</td></tr>
<tr><td style="padding:30px 34px 6px">
<div style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:2.5px;color:#7A6320;text-transform:uppercase;margin-bottom:4px">What approved buyers can receive</div>
<div style="width:40px;height:2px;background:#D9B449;line-height:2px;font-size:0;margin-bottom:10px">&nbsp;</div>
</td></tr>
<tr><td style="padding:0 28px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="50%" valign="top" style="padding:6px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF8F1;border:1px solid #E8DDBF;border-radius:10px"><tr><td style="padding:14px 14px;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#04211A;line-height:1.35"><span style="color:#D9B449;font-size:13px">&#9670;</span>&nbsp; Free accommodation</td></tr></table></td><td width="50%" valign="top" style="padding:6px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF8F1;border:1px solid #E8DDBF;border-radius:10px"><tr><td style="padding:14px 14px;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#04211A;line-height:1.35"><span style="color:#D9B449;font-size:13px">&#9670;</span>&nbsp; Free ground transport</td></tr></table></td></tr><tr><td width="50%" valign="top" style="padding:6px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF8F1;border:1px solid #E8DDBF;border-radius:10px"><tr><td style="padding:14px 14px;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#04211A;line-height:1.35"><span style="color:#D9B449;font-size:13px">&#9670;</span>&nbsp; Free factory visits</td></tr></table></td><td width="50%" valign="top" style="padding:6px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF8F1;border:1px solid #E8DDBF;border-radius:10px"><tr><td style="padding:14px 14px;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#04211A;line-height:1.35"><span style="color:#D9B449;font-size:13px">&#9670;</span>&nbsp; Meal vouchers</td></tr></table></td></tr><tr><td width="50%" valign="top" style="padding:6px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF8F1;border:1px solid #E8DDBF;border-radius:10px"><tr><td style="padding:14px 14px;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#04211A;line-height:1.35"><span style="color:#D9B449;font-size:13px">&#9670;</span>&nbsp; Meetings directly with manufacturers</td></tr></table></td><td width="50%" valign="top" style="padding:6px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF8F1;border:1px solid #E8DDBF;border-radius:10px"><tr><td style="padding:14px 14px;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#04211A;line-height:1.35"><span style="color:#D9B449;font-size:13px">&#9670;</span>&nbsp; Visa invitation letters</td></tr></table></td></tr><tr><td width="50%" valign="top" style="padding:6px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF8F1;border:1px solid #E8DDBF;border-radius:10px"><tr><td style="padding:14px 14px;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#04211A;line-height:1.35"><span style="color:#D9B449;font-size:13px">&#9670;</span>&nbsp; Flight refunds on selected trips</td></tr></table></td><td width="50%" valign="top" style="padding:6px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF8F1;border:1px solid #E8DDBF;border-radius:10px"><tr><td style="padding:14px 14px;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#04211A;line-height:1.35"><span style="color:#D9B449;font-size:13px">&#9670;</span>&nbsp; VIP lounge access</td></tr></table></td></tr></table>
<p style="margin:10px 6px 0;font-family:Arial,sans-serif;font-size:12.5px;color:#6B7570">Benefits are subject to approval.</p>
</td></tr>
<tr><td style="padding:30px 34px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E8DDBF"><tr><td style="padding-top:24px;font-family:Arial,sans-serif;font-size:15px;line-height:1.65;color:#1C2A24">
Get new buyer trips and trade expo updates first. Follow our WhatsApp channel, <b style="color:#04211A">Global Trade Expos Africa</b>.
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:16px 0 6px"><tr>
<td style="background:#04211A;border-radius:8px;border:1px solid #D9B449"><a href="https://whatsapp.com/channel/0029VbB97FCISTkRZscbs42b" style="display:inline-block;padding:13px 22px;font-family:Arial,sans-serif;font-size:14px;font-weight:bold;color:#D9B449;text-decoration:none">Follow on WhatsApp</a></td>
<td width="10" style="font-size:0">&nbsp;</td>
<td style="border-radius:8px;border:1px solid #7A6320"><a href="https://saisevents.com/#expos" style="display:inline-block;padding:13px 22px;font-family:Arial,sans-serif;font-size:14px;font-weight:bold;color:#04211A;text-decoration:none">Visit saisevents.com</a></td>
</tr></table>
</td></tr></table>
</td></tr>
<tr><td style="padding:22px 34px 34px;font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1C2A24">
Warm regards,<br>
<span style="font-family:Georgia,'Times New Roman',serif;font-size:20px;color:#04211A">Cindy</span><br>
<span style="color:#7A6320;font-size:13px;letter-spacing:1px;text-transform:uppercase">Head of Marketing, SAIS Events</span>
</td></tr>
<tr><td align="center" style="background:#04211A;padding:22px 24px;font-family:Arial,sans-serif;font-size:12.5px;line-height:1.7;color:#BFCBC4">
<span style="color:#D9B449;letter-spacing:2px;text-transform:uppercase;font-size:11px">MICE, International Trade and Business Events</span><br>
<a href="https://saisevents.com" style="color:#FFFFFF;text-decoration:none">saisevents.com</a> &nbsp;<span style="color:#D9B449">|</span>&nbsp; <a href="mailto:cindy@saisevents.com" style="color:#FFFFFF;text-decoration:none">cindy@saisevents.com</a><br><span style="display:inline-block;margin-top:8px"><a href="https://saisevents.com/facebook" style="color:#D9B449;text-decoration:none;font-weight:bold">Facebook</a> &nbsp;<span style="color:#D9B449">|</span>&nbsp; <a href="https://saisevents.com/linkedin" style="color:#D9B449;text-decoration:none;font-weight:bold">LinkedIn</a> &nbsp;<span style="color:#D9B449">|</span>&nbsp; <a href="https://saisevents.com/whatsapp" style="color:#D9B449;text-decoration:none;font-weight:bold">WhatsApp</a> &nbsp;<span style="color:#D9B449">|</span>&nbsp; <a href="https://saisevents.com/google" style="color:#D9B449;text-decoration:none;font-weight:bold">Google</a></span>
</td></tr>
</table>
</td></tr></table>
</body></html>`,
    });
  }
}

async function organiserApp(key, d) {
  if (!key) return;
  const email = String(d.email || "").trim();
  const rows = [["Name", d.name], ["Job title", d.jobtitle], ["Company", d.company], ["Country", d.country], ["Email", d.email], ["WhatsApp", d.whatsapp], ["Event", d.event], ["Dates and city", d.when], ["Event website", d.website], ["Buyer regions", d.regions], ["Buyer categories", d.categories]]
    .map(([k, v]) => `<tr><td style="padding:4px 10px 4px 0;color:#46524D;vertical-align:top">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("");
  await send(key, {
    from: FROM, to: [ADMIN], reply_to: email || ADMIN,
    subject: `VIP Organiser Access application: ${String(d.event || d.company || "new organiser").slice(0, 70)}`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px"><p>An organiser applied for VIP Organiser Access (USD 1,000 per event).</p><table>${rows}</table><p>Verify them first: company registration, event website and a letter on letterhead. Then send the invoice.</p></div>`,
  });
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const first = String(d.name || "").trim().split(/\s+/)[0] || "there";
    await send(key, {
      from: FROM, to: [email], reply_to: ADMIN,
      subject: "We have your VIP Organiser Access application: SAIS Events",
      html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#0D1411;max-width:560px">
<p>Dear ${esc(first)},</p>
<p>Thank you for applying for VIP Organiser Access for ${esc(d.event || "your event")}. We appreciate you choosing SAIS Events to bring buyers to your show.</p>
<p>Before we market any event, we verify the organiser. Please reply to this email with:</p>
<ol><li>Your company registration certificate</li><li>A letter on official letterhead confirming the event name, venue and dates</li><li>Your list of exhibitor categories</li></ol>
<p>Once you are verified, we send your invoice for USD 1,000 and a short agreement, then start your buyer campaign.</p>
<p>Warm regards,<br>Kate<br>SAIS Events<br><a href="https://saisevents.com">saisevents.com</a></p></div>`,
    });
  }
}

async function helpQuestion(key, d) {
  if (!key) return;
  const name = String(d.name || "").trim();
  const first = name.split(/\s+/)[0] || "there";
  const email = String(d.email || "").trim();
  const rows = [["Name", d.name], ["Email", d.email], ["WhatsApp", d.whatsapp], ["Question", d.question], ["Asked on page", d.page], ["Coordinator code", d.coordinator_ref]]
    .map(([k, v]) => `<tr><td style="padding:4px 10px 4px 0;color:#46524D;vertical-align:top">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("");
  await send(key, {
    from: FROM, to: [ADMIN], reply_to: email || ADMIN,
    subject: `New website question from ${name.slice(0, 60) || "a visitor"}`,
    html: `<div style="font-family:Arial,sans-serif;font-size:15px"><p>A visitor asked a question through the Help button on saisevents.com.</p><table>${rows}</table><p>Reply to this email to answer them, or message them on WhatsApp.</p></div>`,
  });
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    await send(key, {
      from: FROM, to: [email], reply_to: ADMIN,
      subject: "We have your question: SAIS Events",
      html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#0D1411;max-width:560px">
<p>Dear ${esc(first)},</p>
<p>Thank you for reaching out to SAIS Events. We have received your question and will reply on WhatsApp or email, usually within 24 hours.</p>
<p><b>Your question</b><br>${esc(d.question)}</p>
<p>While you wait, you can create your free company profile on SAIS MatchMarket: <a href="https://saisevents.com/market.html">saisevents.com/market.html</a></p>
<p>Warm regards,<br>Catherine Kinyanjui<br>SAIS Events, MICE, International Trade &amp; Business Events<br><a href="https://saisevents.com">saisevents.com</a></p></div>`,
    });
  }
}

exports.handler = async (event) => {
  try {
    const key = process.env.RESEND_API_KEY;
    const payload = JSON.parse(event.body || "{}").payload || {};
    if (payload.form_name === "china-buyers") { await chinaBuyer(key, payload.data || {}); return { statusCode: 200, body: "ok" }; }
    if (payload.form_name === "vip-organiser") { await organiserApp(key, payload.data || {}); return { statusCode: 200, body: "ok" }; }
    if (payload.form_name === "help-question") { await helpQuestion(key, payload.data || {}); return { statusCode: 200, body: "ok" }; }
    if (payload.form_name === "matchmarket-signups") { await profileTips(process.env.RESEND_API_KEY, payload.data || {}); return { statusCode: 200, body: "ok" }; }
    const show = SHOWS[payload.form_name];
    if (!show) return { statusCode: 200, body: "skipped" };

    const d = payload.data || {};
    if (show.type === "application") { await handleApplication(key, show, d, payload); return { statusCode: 200, body: "ok" }; }
    try { await saveToPipeline(show, d); } catch (e) { console.log("pipeline save error", e && e.message); }
    if (!key) return { statusCode: 200, body: "saved, no email key" };
    const first = String(d.name || "").trim().split(/\s+/)[0] || "there";
    const email = String(d.email || "").trim();

    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#0D1411;max-width:560px">
<p>Dear ${esc(first)},</p>
<p>Thank you for registering for <b>${show.expo}</b>, ${show.when}, at the ${show.where}. We have received your details for <b>${esc(d.company)}</b>.</p>
<p><b>What happens next</b></p>
${show.type === "visitor" ? `<ol>
<li>Create your free company profile on SAIS MatchMarket so we can vet your company and plan your B2B meetings: <a href="${show.vet}">${show.vet}</a></li>
<li>Our team will contact you on WhatsApp or email to confirm your trip and your registration with the organisers.</li>
<li>We will guide you on your visa, flights and hotel.</li>
</ol>` : show.type === "exhibitor" ? `<ol>
<li>Our team will contact you on WhatsApp or by phone about your stand.</li>
<li>Create your free company profile on SAIS MatchMarket so buyers and partners can find you: <a href="${show.vet}">${show.vet}</a></li>
</ol>` : `<ol>
<li>Create your free company profile on SAIS MatchMarket so we can vet your company and request your B2B meetings: <a href="${show.vet}">${show.vet}</a></li>
<li>Our team reviews your registration and submits your application to the organisers, who make the final decision.</li>
<li>We will contact you about your visa and flights.</li>
</ol>`}
${show.summary && (d.business_type || d.interests) ? `<p><b>Your registration</b><br>Type of business: ${esc([d.business_type, d.business_type_other].filter(Boolean).join(": "))}<br>Products you want to source: ${esc([d.interests, d.interest_other].filter(Boolean).join(", "))}</p>` : ""}
<p>${show.perks}</p>
${show.passport ? `<p>Please keep your passport valid until at least ${show.passport}.</p>` : ""}
<p>If you have any questions, simply reply to this email or WhatsApp us on +254 722 170 385.</p>
<p>Warm regards,<br>Catherine Kinyanjui<br>SAIS Events, MICE, International Trade &amp; Business Events<br><a href="https://saisevents.com">saisevents.com</a></p>
</div>`;
      await send(key, {
        from: FROM,
        to: [email],
        reply_to: ADMIN,
        subject: `Your ${show.expo} registration is received`,
        html,
      });
    }

    // Alert for SAIS. Passport number and file stay in Netlify Forms, not in email.
    const rows = [
      ["Company", d.company], ["Contact", d.name], ["Job title", d.jobtitle], ["Email", d.email],
      ["WhatsApp", d.whatsapp], ["Country", d.country], ["City", d.city], ["Website", d.website],
      ["Established", d.established], ["Activities", [d.activities, d.activity_other].filter(Boolean).join(", ")],
      ["Makes or sells", d.products], ["Type of business", [d.business_type, d.business_type_other].filter(Boolean).join(": ")], ["Wants to source", [d.interests, d.interest_other].filter(Boolean).join(", ")],
      ["Meetings", d.meetings], ["Stand", d.stand], ["Booking timing", d.budget_ready], ["Turnover 2025", d.turnover], ["Imports 2025", d.imports],
      ["Imported from", d.imported_from], ["Imported products", d.imported_products], ["Visa letter", d.visa_letter],
      ["Buying role", d.buying_role], ["Lives and works in", d.residence], ["Travellers", d.attendees], ["Second traveller", d.attendee2],
      ["Been to China", d.china_before], ["Budget 2027", d.budget], ["Buying when", d.buy_when], ["Quantities", d.quantities], ["Project", d.project],
      ["Attends 2 days", d.commit_days], ["B2B and forum", d.commit_b2b], ["Wants to speak", d.speaker],
    ].map(([k, v]) => `<tr><td style="padding:4px 10px 4px 0;color:#46524D">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("");
    await send(key, {
      from: FROM,
      to: [ADMIN],
      reply_to: email || ADMIN,
      subject: `New ${show.expo} registration: ${String(d.company || "").slice(0, 80)}`,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px"><p>New registration for ${show.expo}.</p><table>${rows}</table><p>Passport details and the passport file are in Netlify, under Forms, ${payload.form_name}.</p></div>`,
    });
  } catch (e) {
    console.log("submission-created error", e && e.message);
  }
  return { statusCode: 200, body: "ok" };
};
