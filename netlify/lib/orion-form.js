// Fills Orion Fair's official AGROEXPO 2027 International Hosted Buyer Application Form
// with a delegate's answers from saisevents.com/agroform, and places the business card.
// Orion asked agencies to submit each candidate's completed form and documents themselves,
// so SAIS gets a ready-to-forward PDF for every application.
const fs = require("fs");
const path = require("path");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

const H = 841.89;
const INK = rgb(0.05, 0.12, 0.35);
const list = (s) => String(s || "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
const clean = (s) => String(s == null ? "" : s).replace(/[^\x20-\x7E -ÿ]/g, "").trim();

// Field boxes, from the PDF layout: [page, x, top, width]
const TEXT = {
  company: [0, 43, 229, 510], countrycity: [0, 43, 272, 244], website: [0, 308, 272, 245],
  email: [0, 43, 314, 244], phone: [0, 308, 314, 245], reg_tax: [0, 43, 357, 244], employees: [0, 308, 357, 245],
  year: [0, 43, 399, 244], branches: [0, 308, 399, 245], name: [0, 43, 608, 244], jobtitle: [0, 308, 608, 245],
  direct_email: [0, 43, 650, 244], whatsapp: [0, 308, 650, 245], budget: [0, 308, 729, 245],
  turkey_products: [1, 43, 355, 244], import_countries: [1, 308, 355, 245], date: [1, 43, 552, 244], signature: [1, 308, 552, 245],
};
const BOX = {
  business_type: { importer: [0, 43, 447], distributor: [0, 97, 447], wholesaler: [0, 159, 447], manufacturer: [0, 225, 447] },
  portfolio: {
    tractors: [0, 43, 487], "agricultural machinery": [0, 209, 487], irrigation: [0, 376, 487],
    greenhouse: [0, 43, 503], seeds: [0, 209, 503], fertilizers: [0, 376, 503],
    "animal husbandry": [0, 43, 520], "dairy equipment": [0, 209, 520], "spare parts": [0, 376, 520],
    "agricultural tech": [0, 43, 537], other: [0, 209, 537],
  },
  turnover: { "under $1m": [0, 43, 733], "$1m-$5m": [0, 108, 733], "$5m-$10m": [0, 43, 750], "over $10m": [0, 107, 750] },
  interests: {
    tractors: [1, 43, 96], "agri-machinery": [1, 291, 96], harvesting: [1, 43, 112], irrigation: [1, 291, 112],
    greenhouse: [1, 43, 129], seeds: [1, 291, 129], fertilizers: [1, 43, 146], "plant protection": [1, 291, 146],
    "animal husbandry": [1, 43, 164], "dairy tech": [1, 291, 164], "feed tech": [1, 43, 183], "spare parts": [1, 291, 183],
    "agricultural tech": [1, 43, 202], other: [1, 291, 202],
  },
  purpose: {
    "looking for new suppliers": [1, 43, 242], "exclusive distributorship": [1, 291, 242], oem: [1, 43, 261],
    "private label": [1, 291, 261], "technology partnership": [1, 43, 279], investment: [1, 291, 279],
  },
  attended: { yes: [1, 43, 320], no: [1, 78, 320] },
  imports_turkey: { yes: [1, 308, 320], no: [1, 344, 320] },
};

function write(page, font, text, x, top, width, size = 9.5) {
  const t = clean(text);
  if (!t) return;
  let s = size;
  while (s > 5.5 && font.widthOfTextAtSize(t, s) > width - 8) s -= 0.5;
  let out = t;
  while (font.widthOfTextAtSize(out, s) > width - 8 && out.length > 3) out = out.slice(0, -2);
  page.drawText(out, { x: x + 4, y: H - top - 13.5, size: s, font, color: INK });
}
function tick(page, x, top) {
  page.drawLine({ start: { x: x + 1.5, y: H - top - 1.5 }, end: { x: x + 7.5, y: H - top - 7.5 }, thickness: 1.4, color: INK });
  page.drawLine({ start: { x: x + 7.5, y: H - top - 1.5 }, end: { x: x + 1.5, y: H - top - 7.5 }, thickness: 1.4, color: INK });
}

// The template ships with the function (netlify.toml included_files). Its folder differs once bundled.
function templatePath() {
  const name = "agroexpo-2027-hosted-buyer-form.pdf";
  const tries = [path.join(__dirname, name), path.resolve(__dirname, "../lib", name), path.join(process.cwd(), "netlify/lib", name), path.join("/var/task/netlify/lib", name)];
  return tries.find((f) => { try { return fs.existsSync(f); } catch (e) { return false; } }) || tries[0];
}

// d: the Netlify form data. card: { bytes, type } for the business card, or null.
async function fillOrionForm(d, card) {
  const pdf = await PDFDocument.load(fs.readFileSync(templatePath()));
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const sig = await pdf.embedFont(StandardFonts.HelveticaOblique);
  const pages = pdf.getPages();
  const v = {
    company: d.company, countrycity: [d.country, d.city].filter(Boolean).join(" / "), website: d.website, email: d.email, phone: d.phone,
    reg_tax: d.reg_tax, employees: d.employees, year: d.year, branches: d.branches, name: d.name, jobtitle: d.jobtitle,
    direct_email: d.direct_email, whatsapp: d.whatsapp, budget: d.budget ? (/^\s*\$|usd/i.test(d.budget) ? d.budget : "USD " + d.budget) : "",
    turkey_products: d.turkey_products, import_countries: d.import_countries, date: d.submitted_date,
  };
  for (const [k, [p, x, top, w]] of Object.entries(TEXT)) if (k !== "signature") write(pages[p], font, v[k], x, top, w);
  if (d.signature) write(pages[1], sig, `${d.signature} (signed online)`, ...TEXT.signature.slice(1), 11);
  for (const [field, opts] of Object.entries(BOX)) {
    for (const chosen of list(d[field])) { const b = opts[chosen]; if (b) tick(pages[b[0]], b[1], b[2]); }
  }
  if (list(d.portfolio).includes("other") && d.portfolio_other) write(pages[0], font, d.portfolio_other, 262, 533, 290, 8.5);
  if (list(d.interests).includes("other") && d.interest_other) write(pages[1], font, d.interest_other, 335, 199, 200, 8);
  if (String(d.commitment || "").toLowerCase().startsWith("agree")) tick(pages[1], 53.5, 518);
  if (card && card.bytes) {
    try {
      const img = /png/i.test(card.type) ? await pdf.embedPng(card.bytes) : /jpe?g/i.test(card.type) ? await pdf.embedJpg(card.bytes) : null;
      if (img) {
        const bw = 172, bh = 45, sc = Math.min(bw / img.width, bh / img.height);
        const w = img.width * sc, h = img.height * sc;
        pages[0].drawRectangle({ x: 376, y: H - 91, width: 175, height: 46, color: rgb(1, 1, 1) });
        pages[0].drawImage(img, { x: 376 + (175 - w) / 2, y: H - 91 + (46 - h) / 2, width: w, height: h });
      }
    } catch (e) { /* a card that will not embed is still attached to the email as its own file */ }
  }
  return Buffer.from(await pdf.save());
}

module.exports = { fillOrionForm };
