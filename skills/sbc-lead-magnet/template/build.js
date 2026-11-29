// SBC lead magnet builder: <content.js> -> playbook.html -> PDF, plus a page check.
// Usage: node build.js <path/to/content.js> [--png]
// Output lands next to the content file. --png also saves review/pNN.png per page.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const contentArg = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!contentArg) { console.error('usage: node build.js <content.js> [--png]'); process.exit(2); }
const CONTENT = path.resolve(contentArg);
const OUT_DIR = path.dirname(CONTENT);
const C = require(CONTENT);
const FONTS = 'file://' + path.join(__dirname, 'fonts');
const SHORT = C.shortTitle || C.title.join(' ');
const OUT_PDF = path.join(OUT_DIR, C.fileName || 'SBC-Lead-Magnet.pdf');
const STAMPS = C.intro.stamps || [];
// Optional coach photos, paths relative to the content file. Missing files are skipped.
const COACH = C.coach || {};
const photo = (rel) => {
  if (!rel) return '';
  const f = path.resolve(OUT_DIR, rel);
  if (!fs.existsSync(f)) { console.warn('photo not found, skipped:', rel); return ''; }
  return 'file://' + f;
};
const COVER_PHOTO = photo(COACH.cover);
const HEADSHOT = photo(COACH.headshot);
const COACH_LINE = [COACH.name, COACH.tagline].filter(Boolean).join(' · ');
const CTA = Object.assign({
  kicker: "You read the playbook. Now let's run it together.",
  headline: ['READY TO GET', 'STRONGER?'],
  promise: "&amp; I'll help you build your plan.",
  body: "Tell me your age, your goal and how many days a week you can train. <b>I'll point you to the next step</b>, whether you're starting from zero or getting back in the game.",
}, C.cta || {});
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pad = (n) => String(n).padStart(2, '0');

const css = `
@font-face{font-family:'Inter Tight';font-weight:800;src:url(${FONTS}/InterTight-800-normal.woff2)}
@font-face{font-family:'Inter';font-weight:500;src:url(${FONTS}/Inter-500-normal.woff2)}
@font-face{font-family:'Inter';font-weight:600;src:url(${FONTS}/Inter-600-normal.woff2)}
@font-face{font-family:'Instrument Serif';font-style:italic;src:url(${FONTS}/InstrumentSerif-400-italic.woff2)}
:root{--o:#FF7A1A;--ink:#10181C;--panel:#1B262B;--panel2:#263438;--paper:#FFFFFF;--soft:#F4F1EC;--mute:#5C6A70}
@page{size:8.5in 11in;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff}
body{font-family:'Inter',sans-serif;font-weight:500;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:8.5in;height:11in;position:relative;overflow:hidden;page-break-after:always;display:flex;flex-direction:column}
.page:last-child{page-break-after:auto}
.tight{font-family:'Inter Tight',sans-serif;font-weight:800;letter-spacing:-.02em}
.serif{font-family:'Instrument Serif',serif;font-style:italic;font-weight:400}
.o{color:var(--o)}

/* header & footer for inner pages */
.hdr{display:flex;justify-content:space-between;align-items:center;padding:.42in .6in 0;font-size:9.5pt;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--mute)}
.hdr b{font-family:'Inter Tight';font-weight:800;color:var(--o);letter-spacing:.06em;margin-right:.5em}
.ftr{margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding:0 .6in .4in;font-size:8.5pt;color:var(--mute)}
.ftr .dm{font-weight:600;color:var(--ink)} .ftr .dm span{color:var(--o);font-family:'Inter Tight';font-weight:800}

/* cover */
.cover{background:var(--ink);color:#fff;padding:.7in .7in .6in}
.cover:before{content:'';position:absolute;right:-2.4in;top:-1.6in;width:6.4in;height:6.4in;border-radius:50%;background:radial-gradient(circle,rgba(255,122,26,.55),rgba(255,122,26,0) 68%)}
.brand{display:flex;align-items:center;gap:.16in;position:relative}
.badge{font-family:'Inter Tight';font-weight:800;font-size:20pt;color:var(--ink);background:var(--o);padding:.05in .14in;border-radius:.08in;letter-spacing:.02em}
.brand .nm{font-size:10.5pt;font-weight:600;letter-spacing:.22em}
.chip{align-self:flex-start;display:inline-block;margin-top:1.15in;border:1.5px solid var(--o);color:var(--o);font-weight:600;font-size:10pt;letter-spacing:.2em;padding:.07in .16in;border-radius:99px;position:relative}
.cover h1{font-size:96pt;line-height:.88;margin-top:.28in;position:relative}
.cover h1 .ln{display:block;white-space:nowrap;width:max-content}
.cover h1 .l2{color:var(--o);font-size:118pt}
.cover .sub{font-size:24pt;line-height:1.2;margin-top:.34in;max-width:6.2in;color:#E9ECEC}
.cover .bar{width:1.3in;height:6px;background:var(--o);margin-top:.4in;border-radius:3px}
.cover .tag{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;font-size:10.5pt;color:#B8C2C5;position:relative}
.cover .tag .who{font-weight:600;color:#fff;font-size:12pt;letter-spacing:.06em;line-height:1.6}
.cover .tag .fine{max-width:3.2in;text-align:right;line-height:1.45}

/* coach photos */
.cover .shot{position:absolute;right:0;bottom:0;width:5.1in;height:5.4in;object-fit:cover;object-position:center top;
  -webkit-mask-image:linear-gradient(to right,transparent 0%,#000 30%),linear-gradient(to bottom,transparent 0%,#000 24%,#000 82%,transparent 100%);
  -webkit-mask-composite:source-in;mask-composite:intersect}
.cover.has-shot .sub{max-width:3.3in;font-size:21pt}
.cover.has-shot .tag .fine{display:none}
.cover.has-shot h1,.cover.has-shot .sub,.cover.has-shot .chip,.cover.has-shot .coach,.cover.has-shot .tag{text-shadow:0 2px 18px rgba(0,0,0,.65)}
.cover.has-shot .chip{background:rgba(0,0,0,.55)}
.cover .coach{font-size:10.5pt;font-weight:600;letter-spacing:.18em;color:#fff;text-transform:uppercase;margin-bottom:.12in}
.meet{display:flex;align-items:center;gap:.22in}
.intro .body.has-meet{padding-top:.22in}
.intro .has-meet .lead{margin-top:.12in}
.intro .has-meet p{margin-top:.16in}
.intro .has-meet .how{margin-top:.3in}
.intro .has-meet .stamp{margin-top:.26in}
.meet img{width:.95in;height:.95in;border-radius:50%;object-fit:cover;object-position:center top;box-shadow:0 0 0 3px var(--o)}
.meet .who{font-size:9.5pt;font-weight:600;letter-spacing:.18em;color:var(--mute);margin-top:.04in;text-transform:uppercase}
body.dark .meet .who{color:#9AA5A9}
.cta .face{width:1.35in;height:1.35in;border-radius:50%;object-fit:cover;object-position:center top;box-shadow:0 0 0 5px var(--o);margin-bottom:.3in}
/* full-page photo spreads */
.photo{background:#000}
.photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 15%}
.photo:after{content:'';position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.92) 0%,rgba(0,0,0,.55) 30%,rgba(0,0,0,0) 55%)}
.photo .cap{position:absolute;left:.6in;right:.6in;bottom:.6in;z-index:2;color:#fff}
.photo .cap .k{font-size:22pt;color:var(--o)}
.photo .cap .l{font-size:44pt;line-height:1;margin-top:.12in}
.photo .cap .w{margin-top:.24in;font-size:10.5pt;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:#D9DFE0}
.photo .cap .bar{width:1.1in;height:6px;background:var(--o);border-radius:3px;margin-top:.22in}
/* custom pages */
.custom .xbody{padding:.3in .6in 0;flex:1;display:flex;flex-direction:column}
.xk{font-size:20pt;color:var(--o)}
.xt{font-size:36pt;line-height:1.02;margin-top:.06in}
.xd{font-size:12.5pt;line-height:1.5;color:#E4E8E9;margin-top:.14in}
.xnote{font-size:9pt;line-height:1.45;color:#9AA5A9;margin-top:auto;padding-top:.14in}
.xnote sup{color:var(--o)}
.xpanel{background:#161C1F;box-shadow:inset 0 0 0 1px #2A3236;border-radius:.2in;padding:.26in .3in}
.xh{font-family:'Inter';font-weight:600;font-size:10pt;letter-spacing:.2em;color:var(--o);text-transform:uppercase}
.xsub{font-size:10.5pt;color:#B8C2C5;margin-top:.04in}
/* intro */
.intro .body{padding:.35in .6in 0}
.intro .lead{font-size:34pt;line-height:1.05;margin-top:.18in}
.intro p{font-size:13pt;line-height:1.55;margin-top:.2in;color:#253237}
.intro p:first-of-type{margin-top:.3in}
.how{margin-top:.4in;background:var(--ink);color:#fff;border-radius:.18in;padding:.36in .42in}
.how h3{font-size:12pt;letter-spacing:.2em;color:var(--o)}
.how ol{list-style:none;margin-top:.16in;counter-reset:h}
.how li{counter-increment:h;display:flex;gap:.18in;align-items:flex-start;font-size:13pt;line-height:1.4;margin-top:.14in}
.how li:before{content:counter(h);font-family:'Inter Tight';font-weight:800;color:var(--ink);background:var(--o);min-width:.34in;height:.34in;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12pt}
.stamp{margin-top:.36in;display:flex;gap:.2in}
.stamp div{flex:1;border:1.5px solid #E3DED6;border-radius:.14in;padding:.18in .2in;background:var(--soft)}
.stamp b{display:block;font-family:'Inter Tight';font-weight:800;font-size:22pt;color:var(--o)}
.stamp span{font-size:10pt;color:var(--mute);font-weight:600;letter-spacing:.04em}

/* section page */
.sec .top{padding:.26in .6in 0;display:flex;gap:.3in;align-items:flex-end}
.sec .num{font-size:92pt;line-height:.8;color:var(--o)}
.sec .ttl{font-size:30pt;line-height:1.02;padding-bottom:.04in}
.sec .ttl small{display:block;font-family:'Inter';font-weight:600;font-size:9.5pt;letter-spacing:.2em;color:var(--mute);margin-bottom:.08in}
.statbox{margin:.3in .6in 0;background:var(--ink);color:#fff;border-radius:.2in;padding:.3in .4in;display:flex;gap:.34in;align-items:center;position:relative;overflow:hidden}
.statbox:after{content:'';position:absolute;right:-.8in;top:-.9in;width:2.6in;height:2.6in;border-radius:50%;background:radial-gradient(circle,rgba(255,122,26,.35),rgba(255,122,26,0) 70%)}
.statbox .big{font-size:52pt;line-height:1;color:var(--o);white-space:nowrap}
.statbox .lbl{font-size:13pt;line-height:1.4;color:#E6EAEA;position:relative}
.statbox .lbl sup{color:var(--o);font-weight:600;font-size:8.5pt}
.why{margin:.32in .6in 0;border-left:5px solid var(--o);padding:.04in 0 .04in .26in}
.why h4{font-size:10.5pt;letter-spacing:.2em;color:var(--o)}
.why p{font-size:13.5pt;line-height:1.5;margin-top:.08in;color:#1F2B30}
.steps{margin:.32in .6in 0;flex:1;display:flex;flex-direction:column}
.steps .step{flex:1;align-items:center;max-height:1.05in}
.steps .box,.steps .n{margin-top:0}
.steps h4{font-size:10.5pt;letter-spacing:.2em;display:flex;align-items:center;gap:.12in}
.steps h4:after{content:'';flex:1;height:1.5px;background:#E3DED6}
.step{display:flex;gap:.2in;align-items:flex-start;background:var(--soft);border-radius:.14in;padding:.17in .22in;margin-top:.13in}
.box{width:.3in;height:.3in;flex:0 0 .3in;border:2.5px solid var(--o);border-radius:.07in;margin-top:.02in}
.step .n{font-family:'Inter Tight';font-weight:800;color:var(--o);font-size:12pt;min-width:.22in;margin-top:.03in}
.step p{font-size:12.5pt;line-height:1.42;color:#1F2B30}

.punch{margin:.26in .6in .3in;background:var(--o);color:var(--ink);border-radius:.16in;padding:.24in .34in;display:flex;gap:.22in;align-items:center}
.punch .q{font-family:'Instrument Serif';font-style:italic;font-size:54pt;line-height:.5;height:.32in}
.punch p{font-family:'Inter Tight';font-weight:800;font-size:17pt;line-height:1.2;letter-spacing:-.01em}
.sec .ftr{margin-top:0}
/* dark (black) theme is the default; content.js can set theme: 'light' for white pages */
body.dark,body.dark .page,body.dark .cover,body.dark .cta{background:#000}
body.dark .page{color:#fff}
body.dark .intro .lead,body.dark .sec .ttl,body.dark .src h2,body.dark .steps h4{color:#fff}
body.dark .intro p,body.dark .why p,body.dark .step p,body.dark .src li,body.dark .disc{color:#E4E8E9}
body.dark .hdr,body.dark .ftr,body.dark .sec .ttl small,body.dark .stamp span{color:#9AA5A9}
body.dark .ftr .dm,body.dark .disc b{color:#fff}
body.dark .steps h4:after{background:#2A3236}
body.dark .step,body.dark .stamp div,body.dark .disc{background:#14181A;border-color:#2A3236}
body.dark .statbox,body.dark .how{background:#161C1F;box-shadow:inset 0 0 0 1px #2A3236}
/* CTA */
.cta{background:var(--ink);color:#fff;padding:.7in;align-items:center;text-align:center;justify-content:center}
.cta:before{content:'';position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:7in;height:7in;border-radius:50%;background:radial-gradient(circle,rgba(255,122,26,.32),rgba(255,122,26,0) 66%)}
.cta > *{position:relative}
.cta .kick{font-size:28pt;color:#E9ECEC}
.cta h2{font-size:50pt;line-height:1;margin-top:.2in}
.card{margin-top:.5in;background:#fff;color:var(--ink);border-radius:.3in;padding:.42in .7in;box-shadow:0 0 0 7px var(--o)}
.card .t{font-size:16pt;font-weight:600;letter-spacing:.06em;color:var(--mute)}
.card .k{font-size:76pt;line-height:1;color:var(--o);margin-top:.08in}
.card .t2{font-size:16pt;font-weight:600;margin-top:.12in}
.cta .what{margin-top:.55in;font-size:14pt;line-height:1.55;color:#D9DFE0;max-width:5.6in}
.cta .what b{color:#fff}
.cta .sig{margin-top:.5in;font-size:11pt;letter-spacing:.22em;color:var(--o);font-weight:600}

/* sources */
.src .body{padding:.3in .6in 0}
.src h2{font-size:34pt}
.src ol{margin-top:.22in;padding-left:.3in}
.src ol.many{columns:2;column-gap:.32in}
.src ol.many li{font-size:8.3pt;break-inside:avoid}
.src li{font-size:9.6pt;line-height:1.45;margin-top:.085in;color:#2A373C;word-break:break-word}
.src li::marker{color:var(--o);font-weight:600}
.disc{margin-top:.3in;background:var(--soft);border-radius:.14in;padding:.2in .26in;font-size:9.6pt;line-height:1.5;color:#3A474C}
.disc b{color:var(--ink)}
`;

const header = () => `<div class="hdr"><div><b>SBC</b>${esc(SHORT)}</div><div>@@N@@ / @@T@@</div></div>`;
const footer = () => `<div class="ftr"><div>Stronger By Choice · for 40+</div><div class="dm">DM me <span>${C.keyword}</span> on Instagram</div></div>`;

const cover = `<section class="page cover${COVER_PHOTO ? ' has-shot' : ''}">${COVER_PHOTO ? `<img class="shot" src="${COVER_PHOTO}">` : ''}
  <div class="brand"><div class="badge">SBC</div><div class="nm">STRONGER BY CHOICE</div></div>
  <div class="chip">FREE GUIDE · FOR MEN &amp; WOMEN 40+</div>
  <h1 class="tight"><span class="ln">${esc(C.title[0])}</span><span class="ln l2">${esc(C.title[1])}</span><span class="ln">${esc(C.title[2])}</span></h1>
  <div class="bar"></div>
  <div class="sub serif">${esc(C.subtitle)}</div>
  ${COACH_LINE ? `<div class="coach" style="margin-top:auto;position:relative">${esc(COACH_LINE)}</div>` : ''}
  <div class="tag"${COACH_LINE ? ' style="margin-top:0"' : ''}><div class="who">LOSE FAT<br>BUILD MUSCLE<br>CONTROL BLOOD SUGAR</div>
  <div class="fine">${C.sections.length} plays · 4 action steps each · real research, sources on the last page</div></div>
</section>`;

const intro = `<section class="page intro">${header()}
  <div class="body${HEADSHOT ? ' has-meet' : ''}">
    ${HEADSHOT ? `<div class="meet"><img src="${HEADSHOT}"><div><div class="serif o" style="font-size:20pt">Real talk before we start</div>${COACH_LINE ? `<div class="who">${esc(COACH_LINE)}</div>` : ''}</div></div>` : '<div class="serif o" style="font-size:20pt">Real talk before we start</div>'}
    <div class="lead tight">${esc(C.intro.lead)}</div>
    ${C.intro.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
    <div class="how"><h3 class="tight">HOW TO USE THIS PLAYBOOK</h3><ol>${C.intro.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol></div>
    <div class="stamp"><div><b>${C.sections.length}</b><span>PLAYS</span></div><div><b>${C.sections.length * 4}</b><span>ACTION STEPS</span></div>${STAMPS.map((x) => `<div><b>${esc(x.big)}</b><span>${esc(x.label)}</span></div>`).join('')}</div>
  </div>${footer()}</section>`;

const photoPage = (pp) => {
  const src = photo(pp.src);
  if (!src) return '';
  return `<section class="page photo"><img src="${src}"><div class="cap">
    ${pp.kicker ? `<div class="k serif">${esc(pp.kicker)}</div>` : ''}<div class="l tight">${esc(pp.line)}</div>
    <div class="bar"></div>${COACH_LINE ? `<div class="w">${esc(COACH_LINE)}</div>` : ''}</div></section>`;
};
// photoPages: [{ src, after: <number of plays before it>, kicker, line }]
const PHOTO_PAGES = C.photoPages || [];
// extraPages: [{ after, html }] - custom content pages (charts, diagrams, food) wrapped with header + footer.
const EXTRA_PAGES = C.extraPages || [];
const extraPage = (xp) => `<section class="page custom">${header()}<div class="xbody">${xp.html}</div>${footer()}</section>`;
const photosAfter = (n) => PHOTO_PAGES.filter((pp) => (pp.after || 0) === n).map(photoPage).join('')
  + EXTRA_PAGES.filter((xp) => (xp.after || 0) === n).map(extraPage).join('');
const sectionPages = C.sections.map((s, i) => `<section class="page sec">${header()}
  <div class="top"><div class="num tight">${pad(i + 1)}</div><div class="ttl tight"><small>PLAY ${i + 1} OF ${C.sections.length}</small>${esc(s.title)}</div></div>
  <div class="statbox"><div class="big tight">${esc(s.stat)}</div><div class="lbl">${esc(s.statLabel)}${s.src.length ? ` <sup>[${s.src.join(', ')}]</sup>` : ''}</div></div>
  <div class="why"><h4 class="tight">WHY IT MATTERS</h4><p>${esc(s.why)}</p></div>
  <div class="steps"><h4 class="tight">DO THIS TODAY</h4>
    ${s.steps.map((t, j) => `<div class="step"><div class="box"></div><div class="n">${j + 1}</div><p>${esc(t)}</p></div>`).join('')}
  </div>
  <div class="punch"><div class="q">“</div><p>${esc(s.punch)}</p></div>${footer()}</section>`);
const sections = photosAfter(0) + sectionPages.map((pg, i) => pg + photosAfter(i + 1)).join('');

const cta = `<section class="page cta">
  ${HEADSHOT ? `<img class="face" src="${HEADSHOT}">` : ''}<div class="kick serif">${esc(CTA.kicker)}</div>
  <h2 class="tight">${esc(CTA.headline[0])}<br><span class="o">${esc(CTA.headline[1])}</span></h2>
  <div class="card"><div class="t">DM ME ON INSTAGRAM</div><div class="k tight">${C.keyword}</div><div class="t2">${CTA.promise}</div></div>
  <div class="what">${CTA.body}</div>
  <div class="sig">${COACH.name ? esc(COACH.name.toUpperCase()) + ' · ' : ''}SBC · STRONGER BY CHOICE</div>
</section>`;

const sources = `<section class="page src">${header()}
  <div class="body"><h2 class="tight">Sources</h2>
  <ol class="${C.sources.length > 12 ? 'many' : ''}">${C.sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
  <div class="disc"><b>Important:</b> This guide is for general education and is not medical advice. Talk with your doctor before starting a new exercise program, changing your diet or taking supplements, especially if you have diabetes, heart or kidney disease, take medication, or are recovering from an injury. Results vary. The research cited describes average findings in study groups and does not promise any individual result.</div>
  </div>${footer()}</section>`;

let html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(SHORT)}</title><style>${css}</style></head><body class="${C.theme === 'light' ? '' : 'dark'}">${cover}${intro}${sections}${cta}${sources}</body></html>`;
// Number pages in order: every page counts, headers show "NN / TOTAL".
const TOTAL = (html.match(/<section class="page/g) || []).length;
{
  let n = 0;
  html = html.replace(/<section class="page[^]*?(?=<section class="page|<\/body>)/g, (pg) => { n += 1; return pg.replace('@@N@@', pad(n)).replace('@@T@@', pad(TOTAL)); });
}
const HTML = path.join(OUT_DIR, 'playbook.html');
fs.writeFileSync(HTML, html);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
  await page.goto('file://' + HTML);
  await page.evaluate(() => document.fonts.ready);
  // Shrink any cover title line that is wider than the cover's text column.
  await page.evaluate(() => {
    const h1 = document.querySelector('.cover h1');
    const max = h1.clientWidth;
    h1.querySelectorAll('.ln').forEach((ln) => {
      let size = parseFloat(getComputedStyle(ln).fontSize);
      while (ln.offsetWidth > max && size > 20) { size -= 1; ln.style.fontSize = size + 'px'; }
    });
    // Start the cover photo just below the title so no text covers the face.
    const shot = document.querySelector('.cover .shot');
    if (shot) {
      const cov = document.querySelector('.cover').getBoundingClientRect();
      const top = Math.max(h1.getBoundingClientRect().bottom - cov.top + 14, cov.height * 0.42);
      shot.style.top = top + 'px';
      shot.style.bottom = 'auto';
      shot.style.height = (cov.height - top) + 'px';
    }
  });
  // Report any page whose content overflows (cut off) or leaves a big empty gap.
  const report = await page.evaluate(() => [...document.querySelectorAll('.page')].map((p, i) => {
    const pr = p.getBoundingClientRect();
    let bottom = 0, over = false;
    p.querySelectorAll('*').forEach((el) => {
      if (el.closest('.ftr')) return;
      const r = el.getBoundingClientRect();
      if (r.height === 0) return;
      if (r.bottom > pr.bottom + 1 || r.right > pr.right + 1) over = true;
      bottom = Math.max(bottom, r.bottom - pr.top);
    });
    const ftr = p.querySelector('.ftr');
    const ftrTop = ftr ? ftr.getBoundingClientRect().top - pr.top : pr.height;
    if (['cta', 'cover', 'photo', 'src'].some((c) => p.classList.contains(c))) bottom = ftrTop; // centered full-bleed pages: no gap check
    return { page: i + 1, over, contentBottom: Math.round(bottom), footerTop: Math.round(ftrTop), gap: Math.round(ftrTop - bottom) };
  }));
  console.table(report);
  // Flag problems: anything cut off, or more than ~1.25in of blank space above the footer.
  const bad = report.filter((r) => r.over || r.gap > 120);
  bad.forEach((r) => console.log(`CHECK page ${r.page}: ${r.over ? 'content is cut off' : `${r.gap}px of empty space`}`));
  if (!bad.length) console.log('PAGE CHECK OK: nothing cut off, no big empty gaps');
  await page.pdf({ path: OUT_PDF, width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true });
  if (process.argv.includes('--png')) {
    const REV = path.join(OUT_DIR, 'review');
    fs.mkdirSync(REV, { recursive: true });
    const n = report.length;
    for (let i = 0; i < n; i++) {
      await page.locator('.page').nth(i).screenshot({ path: path.join(REV, `p${pad(i + 1)}.png`) });
    }
  }
  await browser.close();
  console.log('wrote', OUT_PDF);
})();
