// Bygger gästbokens första sida (gastbok/gastbok.html): nya inlägg från
// Netlify-formuläret läggs överst, före de senaste inläggen i arkivet
// (gastbok/arkiv.html). De skrivs på samma sätt som arkivets inlägg (se
// "Gästboken" i css/main.css; de omväxlande färgerna kommer från CSS:en,
// inte från det här skriptet).
//
// Körs varje gång Netlify bygger webbplatsen. Behöver miljövariabeln
// NETLIFY_API_TOKEN; formuläret hittas med sitt namn via SITE_ID (sätts av
// Netlify). Utan NETLIFY_API_TOKEN visas bara arkivets inlägg.
const fs = require("fs");

const TOKEN = process.env.NETLIFY_API_TOKEN;
const SITE_ID = process.env.SITE_ID;
const FORM_ID = process.env.GUESTBOOK_FORM_ID;
const FORM_NAME = "gastbok";
const PAGE = "gastbok/gastbok.html";
const P1_DATA = "gastbok/arkiv.html";

const esc = (s) =>
  String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// smileykoder i texten -> emoji (samma som smileyraden i gästboken)
const SMILEYS = [
  [":)", "🙂"],
  [":(", "🙁"],
  [":o", "😮"],
  ["[evil]", "😈"],
  [":D", "😃"],
  [":*", "😘"],
  [";)", "😉"],
  [":|", "😐"],
];

function processMessage(raw) {
  // Tomma rader sist skulle bara ge tom luft i slutet av inlägget.
  let s = esc(
    String(raw || "")
      .replace(/\r\n?/g, "\n")
      .trimEnd(),
  );
  // Webbadresser blir länkar. Ett citattecken eller <> (kodade ovan)
  // avslutar adressen, så att länken alltid blir giltig och ofarlig.
  const URL_RE = /(?:https?:\/\/|www\.)(?:(?!&quot;|&lt;|&gt;)[^\s<])+/gi;
  s = s.replace(URL_RE, (m) => {
    const url = /^https?:/i.test(m) ? m : "http://" + m;
    return `<a href="${url}">${m}</a>`;
  });
  for (const [code, emoji] of SMILEYS) {
    s = s.split(code).join(emoji);
  }
  return s.replace(/\n/g, "<br />\n");
}

function renderNew(sub) {
  const d = sub.data || {};
  const name = esc(String(d.name || "").trim()) || "Anonym";
  const loc = esc(String(d.location || "").trim());
  const date = sub.created_at.slice(0, 10);
  const meta = (loc ? loc + " " : "") + date;
  const msg = processMessage(d.message);
  return [
    '<article class="gb-post">',
    `  <h2 class="gb-post-name">${name}</h2>`,
    `  <div class="gb-post-text">${msg}</div>`,
    `  <p class="gb-post-date">${meta}</p>`,
    "</article>",
  ].join("\n");
}

async function api(path) {
  const res = await fetch(`https://api.netlify.com/api/v1${path}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  if (!res.ok) throw new Error(`Fel från Netlify (${res.status}) för ${path}`);
  return res.json();
}

async function resolveFormId() {
  if (FORM_ID) return FORM_ID;
  const forms = await api(`/sites/${SITE_ID}/forms`);
  const form = forms.find((f) => f.name === FORM_NAME);
  return form ? form.id : null;
}

// Ger [] (bara arkivets inlägg) när nyckeln saknas eller formuläret inte
// finns än: arkivets inlägg ska alltid synas. Verkliga fel från Netlify
// stoppar bygget, så att den senaste fungerande versionen ligger kvar och
// inga inlägg försvinner.
async function getSubmissions() {
  if (!TOKEN || (!FORM_ID && !SITE_ID)) {
    console.warn("NETLIFY_API_TOKEN saknas – visar bara arkivets inlägg.");
    return [];
  }
  const formId = await resolveFormId();
  if (!formId) {
    console.warn(
      `Formuläret "${FORM_NAME}" finns inte än – ` +
        "visar bara arkivets inlägg.",
    );
    return [];
  }
  // Netlify lämnar högst 100 inlägg åt gången, så de hämtas sida för sida.
  const all = [];
  for (let page = 1; ; page++) {
    const batch = await api(
      `/forms/${formId}/submissions?per_page=100&page=${page}`,
    );
    all.push(...batch);
    if (batch.length < 100) return all;
  }
}

(async () => {
  const subs = await getSubmissions();
  const newBlocks = subs
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .map(renderNew)
    .join("\n");

  const historical = fs.readFileSync(P1_DATA, "utf8").trim();
  const merged = (newBlocks ? newBlocks + "\n" : "") + historical;

  let html = fs.readFileSync(PAGE, "utf8");
  // Ersättningen är en funktion, så att "$" i ett inlägg aldrig tolkas
  // som ett specialtecken.
  html = html.replace(
    /<!--POSTS-->[\s\S]*?<!--\/POSTS-->/,
    () => `<!--POSTS-->\n${merged}\n<!--/POSTS-->`,
  );
  fs.writeFileSync(PAGE, html);
  console.log(
    `${subs.length} nya inlägg + arkivets inlägg skrivna till ${PAGE}.`,
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
