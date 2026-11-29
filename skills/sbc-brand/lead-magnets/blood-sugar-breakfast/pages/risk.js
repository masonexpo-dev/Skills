// "What your morning is linked to": diverging bar chart + two unit charts.
// Sources: Muraki 2013 [8], Chen 2014 [9], coffee meta-analysis [11], Ballon 2019 [2], CDC [1], Quagliani [6].
const { g } = require('./food.js');

const LOW = '#338ced', HIGH = '#e76624'; // validated pair on black (dataviz validator)
const rows = [
  { food: 'berries', label: 'Blueberries, 3×/week', v: -26, src: 8 },
  { food: 'yogurt', label: 'Yogurt, 1 a day', v: -18, src: 9 },
  { food: 'coffee', label: 'Coffee, per daily cup', v: -6, src: 11 },
  { food: 'emptyplate', label: 'Skipping breakfast', v: 22, src: 2 },
];

const W = 700, rowH = 62, T = 10, H = T + rows.length * rowH + 30;
const mid = 440, scale = 5.5; // percent → px each side of zero
const x = (v) => mid + v * scale;

const chart = rows.map((r, i) => {
  const cy = T + i * rowH + rowH / 2, bh = 30;
  const x0 = Math.min(x(0), x(r.v)), w = Math.abs(x(r.v) - x(0));
  const col = r.v < 0 ? LOW : HIGH;
  // 4px rounded end on the data end only
  const path = r.v < 0
    ? `M${x(0)} ${cy - bh / 2}H${x0 + 4}q-4 0-4 4v${bh - 8}q0 4 4 4H${x(0)}z`
    : `M${x(0)} ${cy - bh / 2}H${x0 + w - 4}q4 0 4 4v${bh - 8}q0 4-4 4H${x(0)}z`;
  const vx = r.v < 0 ? x0 - 10 : x0 + w + 10, anchor = r.v < 0 ? 'end' : 'start';
  return `${g(r.food, 0, cy - 24, 48)}
    <text x="58" y="${cy + 5}" font-size="14" fill="#E4E8E9">${r.label}</text>
    <path d="${path}" fill="${col}"/>
    <text x="${vx}" y="${cy + 7}" text-anchor="${anchor}" font-size="20" font-family="Inter Tight" font-weight="800" fill="#FFFFFF">${r.v > 0 ? '+' : '−'}${Math.abs(r.v)}%</text>`;
}).join('');
const axis = `<line x1="${x(0)}" x2="${x(0)}" y1="${T - 4}" y2="${H - 24}" stroke="#5C6A70" stroke-width="1.5"/>
  <text x="${x(-15)}" y="${H - 6}" text-anchor="middle" font-size="12" fill="#9AA5A9">◀ lower risk</text>
  <text x="${x(15)}" y="${H - 6}" text-anchor="middle" font-size="12" fill="#9AA5A9">higher risk ▶</text>`;

// unit charts: people (prediabetes) and dots (fiber)
const person = (cx, fill) => `<g transform="translate(${cx} 0)" fill="${fill}"><circle cx="14" cy="10" r="9"/><path d="M0 52v-16c0-8 6-14 14-14s14 6 14 14v16z"/></g>`;
const people = Array.from({ length: 10 }, (_, i) => person(i * 30, i < 8 ? HIGH : '#3A454A')).join('');
const dots = Array.from({ length: 100 }, (_, i) => `<circle cx="${(i % 20) * 15 + 6}" cy="${Math.floor(i / 20) * 15 + 6}" r="5.5" fill="${i < 5 ? LOW : '#2A3236'}"/>`).join('');

module.exports = `
  <div class="xk serif">The research, at a glance.</div>
  <div class="xt tight">WHAT YOUR MORNING IS LINKED TO</div>
  <div class="xpanel" style="margin-top:.22in">
    <div class="xh">Type 2 diabetes risk linked with each habit</div>
    <div class="xsub">Each bar comes from a different large study. These are links, not proof of cause.</div>
    <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;margin-top:.12in;font-family:Inter">${chart}${axis}</svg>
    <div style="display:flex;gap:.3in;margin-top:.06in;font-size:10pt;color:#B8C2C5">
      <span><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${LOW};vertical-align:-1px;margin-right:6px"></span>Lower risk</span>
      <span><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${HIGH};vertical-align:-1px;margin-right:6px"></span>Higher risk</span>
    </div>
  </div>
  <div style="display:flex;gap:.2in;margin-top:.2in">
    <div class="xpanel" style="flex:1">
      <div class="xh">Prediabetes</div>
      <div class="tight" style="font-size:30pt;margin-top:.06in"><span class="o">8 in 10</span></div>
      <div style="font-size:11pt;color:#E4E8E9;margin-top:.02in">adults who have it don't know it</div>
      <svg viewBox="0 0 300 52" width="100%" style="display:block;margin-top:.16in">${people}</svg>
    </div>
    <div class="xpanel" style="flex:1">
      <div class="xh">Fiber</div>
      <div class="tight" style="font-size:30pt;margin-top:.06in"><span style="color:${LOW}">~5 in 100</span></div>
      <div style="font-size:11pt;color:#E4E8E9;margin-top:.02in">Americans get enough fiber</div>
      <svg viewBox="0 0 300 75" width="100%" style="display:block;margin-top:.16in">${dots}</svg>
    </div>
  </div>
  <div class="xnote">Blueberries: Muraki 2013 <sup>[8]</sup>. Yogurt: Chen 2014 <sup>[9]</sup>. Coffee: 2018 meta-analysis <sup>[11]</sup>. Skipping breakfast: Ballon 2019, after adjusting for body weight <sup>[2]</sup>. Prediabetes: CDC <sup>[1]</sup>. Fiber: Quagliani 2017 <sup>[6]</sup>.</div>
`;
