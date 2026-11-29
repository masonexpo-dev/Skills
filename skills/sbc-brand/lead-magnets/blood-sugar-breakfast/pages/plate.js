// "The SBC Plate": plate diagram with food illustrations.
const { g } = require('./food.js');

const AQUA = '#00a888', ORANGE = '#e76624', BLUE = '#338ced'; // validated trio (all pairs, dark)
const cx = 250, cy = 262, r = 214;

const half = `M${cx} ${cy - r}A${r} ${r} 0 0 0 ${cx} ${cy + r}Z`;
const topRight = `M${cx} ${cy}L${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z`;
const botRight = `M${cx} ${cy}L${cx + r} ${cy}A${r} ${r} 0 0 1 ${cx} ${cy + r}Z`;

const tag = (x, y, text, sub, col) => `
  <text x="${x}" y="${y}" text-anchor="middle" font-family="Inter Tight" font-weight="800" font-size="25" fill="#10181C">${text}</text>
  <rect x="${x - 34}" y="${y + 10}" width="68" height="26" rx="13" fill="${col}"/>
  <text x="${x}" y="${y + 29}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="15" fill="#FFFFFF">${sub}</text>`;

const svg = `<svg viewBox="0 0 700 530" width="100%" style="display:block">
  <circle cx="${cx}" cy="${cy}" r="${r + 22}" fill="#D9DFE0"/>
  <circle cx="${cx}" cy="${cy}" r="${r + 6}" fill="#C4CBCE"/>
  <path d="${half}" fill="#D5F3EC"/>
  <path d="${topRight}" fill="#FFE3D1"/>
  <path d="${botRight}" fill="#DCEBFD"/>
  <path d="M${cx} ${cy - r}V${cy + r}M${cx} ${cy}H${cx + r}" stroke="#C4CBCE" stroke-width="5"/>
  ${g('spinach', 62, 150, 88)}${g('tomato', 128, 96, 74)}${g('pepper', 140, 330, 84)}${g('raspberry', 64, 300, 76)}${g('berries', 160, 400, 66)}
  ${tag(132, 262, 'FIBER &amp; COLOR', '½', AQUA)}
  ${g('egg', 262, 150, 84)}${g('yogurt', 352, 168, 80)}
  ${tag(352, 104, 'PROTEIN', '¼', ORANGE)}
  ${g('toast', 268, 360, 76)}${g('oats', 352, 352, 80)}
  ${tag(344, 302, 'SLOW CARB', '¼', BLUE)}
  <circle cx="602" cy="96" r="80" fill="#D9DFE0"/><circle cx="602" cy="96" r="66" fill="#F4F1EC"/>
  ${g('avocado', 548, 46, 72)}${g('almonds', 598, 60, 66)}
  <text x="602" y="206" text-anchor="middle" font-family="Inter Tight" font-weight="800" font-size="20" fill="#FFFFFF">HEALTHY FAT</text>
  <text x="602" y="228" text-anchor="middle" font-family="Inter" font-weight="600" font-size="14" fill="#9AA5A9">a little, on the side</text>
</svg>`;

const row = (col, name, what, eat) => `
  <div style="display:flex;gap:.16in;align-items:flex-start;padding:.1in 0;border-top:1px solid #2A3236">
    <span style="flex:0 0 14px;height:14px;border-radius:4px;background:${col};margin-top:.05in"></span>
    <div style="flex:0 0 1.55in" class="tight"><span style="font-size:13pt">${name}</span></div>
    <div style="font-size:11pt;line-height:1.4;color:#E4E8E9">${what} <span style="color:#9AA5A9">${eat}</span></div>
  </div>`;

module.exports = `
  <div class="xk serif">Every breakfast. Same four parts.</div>
  <div class="xt tight">THE SBC PLATE</div>
  <div style="margin-top:.18in">${svg}</div>
  <div style="margin-top:.12in">
    ${row(ORANGE, 'Protein · ¼', 'Eggs, plain Greek yogurt, cottage cheese, leftover chicken or turkey.', 'Eat it first.')}
    ${row(AQUA, 'Fiber &amp; color · ½', 'Spinach, peppers, tomatoes, onions, berries.', 'As much as you like.')}
    ${row(BLUE, 'Slow carb · ¼', 'Old-fashioned or steel-cut oats, whole-grain toast, a piece of fruit.', 'Eat it last.')}
    ${row('#D9DFE0', 'Healthy fat · a little', 'Avocado, nuts, seeds, olive oil.', 'A small side, not a pile.')}
  </div>
  <div class="xnote">This is the SBC coaching template, not a medical diet. If you take medication for blood sugar, work out your plate with your doctor or a dietitian.</div>
`;
