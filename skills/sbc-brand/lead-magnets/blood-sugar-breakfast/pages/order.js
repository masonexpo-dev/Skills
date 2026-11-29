// "The Order Effect": food sequence + bar chart (Shukla 2015, source 5).
const { icon } = require('./food.js');

const data = [ // % lower blood sugar, protein + veggies first vs carbs first
  { t: '30 min', v: 29 }, { t: '60 min', v: 37 }, { t: '120 min', v: 17 },
];

const W = 700, H = 330, L = 56, R = 16, T = 24, B = 46;
const max = 40, iw = W - L - R, ih = H - T - B;
const y = (v) => T + ih - (v / max) * ih;
const bw = 120, gap = (iw - bw * data.length) / data.length;

const grid = [0, 10, 20, 30, 40].map((v) => `
  <line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? '#5C6A70' : '#232B2F'}" stroke-width="${v === 0 ? 1.5 : 1}"/>
  <text x="${L - 12}" y="${y(v) + 4}" text-anchor="end" font-size="13" fill="#9AA5A9">${v}%</text>`).join('');

const bars = data.map((d, i) => {
  const x = L + gap / 2 + i * (bw + gap), top = y(d.v), h = y(0) - top;
  return `<path d="M${x} ${y(0)}V${top + 6}q0-6 6-6h${bw - 12}q6 0 6 6V${y(0)}z" fill="#e76624"/>
    <text x="${x + bw / 2}" y="${top - 10}" text-anchor="middle" font-size="26" font-family="Inter Tight" font-weight="800" fill="#FFFFFF">${d.v}%</text>
    <text x="${x + bw / 2}" y="${H - 16}" text-anchor="middle" font-size="14" fill="#D9DFE0">${d.t}</text>`;
}).join('');

const step = (n, name, label, sub) => `
  <div style="flex:1;display:flex;flex-direction:column;align-items:center;text-align:center">
    <div style="position:relative">${icon(name, 96)}<div style="position:absolute;left:-6px;top:-4px;width:30px;height:30px;border-radius:50%;background:var(--o);color:#000;font-family:'Inter Tight';font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center">${n}</div></div>
    <div class="tight" style="font-size:17pt;margin-top:.08in">${label}</div>
    <div style="font-size:10.5pt;color:#9AA5A9;margin-top:.02in">${sub}</div>
  </div>`;
const arrow = `<svg width="40" height="96" viewBox="0 0 40 96"><path d="M6 48h24M22 38l10 10-10 10" stroke="#FF7A1A" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

module.exports = `
  <div class="xk serif">Same food. Different order.</div>
  <div class="xt tight">THE ORDER EFFECT</div>
  <div class="xd">Eat your veggies and protein first, and your carbs last. In a small Weill Cornell pilot of adults with type 2 diabetes, that one switch led to a lower blood sugar spike than eating the carbs first.</div>
  <div class="xpanel" style="margin-top:.24in;display:flex;align-items:flex-start;padding:.24in .2in">
    ${step(1, 'spinach', 'Veggies', 'spinach, peppers, tomato')}${arrow}
    ${step(2, 'egg', 'Protein', 'eggs, yogurt, cottage cheese')}${arrow}
    ${step(3, 'toast', 'Carbs last', 'toast, oats, fruit')}
  </div>
  <div class="xpanel" style="margin-top:.2in">
    <div class="xh">How much lower blood sugar was</div>
    <div class="xsub">Protein and veggies first vs. carbs first, minutes after eating</div>
    <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;margin-top:.1in;font-family:Inter">${grid}${bars}</svg>
  </div>
  <div class="xnote">Shukla AP, et al. Diabetes Care 2015 <sup>[5]</sup>. A small pilot study in adults with type 2 diabetes; percentages as reported in coverage of the study (28.6%, 36.7% and 16.8%). Results in your body may differ. On medication? Talk with your doctor.</div>
`;
