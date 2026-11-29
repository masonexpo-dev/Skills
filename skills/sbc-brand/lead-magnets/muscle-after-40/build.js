// Builds the SBC lead magnet: content.js -> playbook.html -> PDF (+ page PNGs for review).
// Usage: node build.js [--png]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const C = require('./content.js');

const OUT_PDF = 'SBC-40-Plus-Muscle-Playbook.pdf';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pad = (n) => String(n).padStart(2, '0');
const TOTAL = C.sections.length + 4; // cover, intro, sections, CTA, sources

const css = `
@font-face{font-family:'Inter Tight';font-weight:800;src:url(fonts/InterTight-800-normal.woff2)}
@font-face{font-family:'Inter';font-weight:500;src:url(fonts/Inter-500-normal.woff2)}
@font-face{font-family:'Inter';font-weight:600;src:url(fonts/Inter-600-normal.woff2)}
@font-face{font-family:'Instrument Serif';font-style:italic;src:url(fonts/InstrumentSerif-400-italic.woff2)}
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
.cover h1 .l2{color:var(--o);font-size:118pt}
.cover .sub{font-size:24pt;line-height:1.2;margin-top:.34in;max-width:6.2in;color:#E9ECEC}
.cover .bar{width:1.3in;height:6px;background:var(--o);margin-top:.4in;border-radius:3px}
.cover .tag{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;font-size:10.5pt;color:#B8C2C5;position:relative}
.cover .tag .who{font-weight:600;color:#fff;font-size:12pt;letter-spacing:.06em;line-height:1.6}
.cover .tag .fine{max-width:3.2in;text-align:right;line-height:1.45}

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
.src li{font-size:9.6pt;line-height:1.45;margin-top:.085in;color:#2A373C;word-break:break-word}
.src li::marker{color:var(--o);font-weight:600}
.disc{margin-top:.3in;background:var(--soft);border-radius:.14in;padding:.2in .26in;font-size:9.6pt;line-height:1.5;color:#3A474C}
.disc b{color:var(--ink)}
`;

const header = (n) => `<div class="hdr"><div><b>SBC</b>The 40+ Muscle Playbook</div><div>${pad(n)} / ${pad(TOTAL)}</div></div>`;
const footer = () => `<div class="ftr"><div>Stronger By Choice · for 40+</div><div class="dm">DM me <span>${C.keyword}</span> on Instagram</div></div>`;

const cover = `<section class="page cover">
  <div class="brand"><div class="badge">SBC</div><div class="nm">STRONGER BY CHOICE</div></div>
  <div class="chip">FREE GUIDE · FOR MEN &amp; WOMEN 40+</div>
  <h1 class="tight">${esc(C.title[0])}<br><span class="l2">${esc(C.title[1])}</span><br>${esc(C.title[2])}</h1>
  <div class="bar"></div>
  <div class="sub serif">${esc(C.subtitle)}</div>
  <div class="tag"><div class="who">LOSE FAT<br>BUILD MUSCLE<br>CONTROL BLOOD SUGAR</div>
  <div class="fine">${C.sections.length} plays · 4 action steps each · real research, sources on the last page</div></div>
</section>`;

const intro = `<section class="page intro">${header(2)}
  <div class="body">
    <div class="serif o" style="font-size:20pt">Real talk before we start</div>
    <div class="lead tight">${esc(C.intro.lead)}</div>
    ${C.intro.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
    <div class="how"><h3 class="tight">HOW TO USE THIS PLAYBOOK</h3><ol>${C.intro.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol></div>
    <div class="stamp"><div><b>${C.sections.length}</b><span>PLAYS</span></div><div><b>${C.sections.length * 4}</b><span>ACTION STEPS</span></div><div><b>2×</b><span>STRENGTH DAYS A WEEK</span></div></div>
  </div>${footer()}</section>`;

const sections = C.sections.map((s, i) => `<section class="page sec">${header(i + 3)}
  <div class="top"><div class="num tight">${pad(i + 1)}</div><div class="ttl tight"><small>PLAY ${i + 1} OF ${C.sections.length}</small>${esc(s.title)}</div></div>
  <div class="statbox"><div class="big tight">${esc(s.stat)}</div><div class="lbl">${esc(s.statLabel)}${s.src.length ? ` <sup>[${s.src.join(', ')}]</sup>` : ''}</div></div>
  <div class="why"><h4 class="tight">WHY IT MATTERS</h4><p>${esc(s.why)}</p></div>
  <div class="steps"><h4 class="tight">DO THIS TODAY</h4>
    ${s.steps.map((t, j) => `<div class="step"><div class="box"></div><div class="n">${j + 1}</div><p>${esc(t)}</p></div>`).join('')}
  </div>
  <div class="punch"><div class="q">“</div><p>${esc(s.punch)}</p></div>${footer()}</section>`).join('');

const cta = `<section class="page cta">
  <div class="kick serif">You read the playbook. Now let's run it together.</div>
  <h2 class="tight">READY TO GET<br><span class="o">STRONGER?</span></h2>
  <div class="card"><div class="t">DM ME ON INSTAGRAM</div><div class="k tight">${C.keyword}</div><div class="t2">&amp; I'll help you build your plan.</div></div>
  <div class="what">Tell me your age, your goal and how many days a week you can train. <b>I'll point you to the next step</b>, whether you're starting from zero or getting back in the game.</div>
  <div class="sig">SBC · STRONGER BY CHOICE</div>
</section>`;

const sources = `<section class="page src">${header(TOTAL)}
  <div class="body"><h2 class="tight">Sources</h2>
  <ol>${C.sources.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
  <div class="disc"><b>Important:</b> This guide is for general education and is not medical advice. Talk with your doctor before starting a new exercise program, changing your diet or taking supplements, especially if you have diabetes, heart or kidney disease, take medication, or are recovering from an injury. Results vary. The research cited describes average findings in study groups and does not promise any individual result.</div>
  </div>${footer()}</section>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><title>The 40+ Muscle Playbook</title><style>${css}</style></head><body>${cover}${intro}${sections}${cta}${sources}</body></html>`;
fs.writeFileSync('playbook.html', html);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
  await page.goto('file://' + path.resolve('playbook.html'));
  await page.evaluate(() => document.fonts.ready);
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
    return { page: i + 1, over, contentBottom: Math.round(bottom), footerTop: Math.round(ftrTop), gap: Math.round(ftrTop - bottom) };
  }));
  console.table(report);
  await page.pdf({ path: OUT_PDF, width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true });
  if (process.argv.includes('--png')) {
    fs.mkdirSync('review', { recursive: true });
    const n = report.length;
    for (let i = 0; i < n; i++) {
      await page.locator('.page').nth(i).screenshot({ path: `review/p${pad(i + 1)}.png` });
    }
  }
  await browser.close();
  console.log('wrote', OUT_PDF);
})();
