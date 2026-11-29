// "3 Go-To SBC Breakfasts": food cards built on the SBC Plate.
const { icon } = require('./food.js');

const card = (n, title, foods, parts, tip) => `
  <div class="xpanel" style="display:flex;gap:.26in;align-items:center;padding:.22in .28in">
    <div style="flex:0 0 2.1in;display:flex;flex-wrap:wrap;gap:4px;justify-content:center">${foods.map((f) => icon(f, foods.length === 4 ? 84 : 64)).join('')}</div>
    <div style="flex:1">
      <div style="display:flex;align-items:baseline;gap:.12in"><span class="tight o" style="font-size:26pt">${n}</span><span class="tight" style="font-size:19pt">${title}</span></div>
      <div style="margin-top:.08in;display:grid;grid-template-columns:auto 1fr;column-gap:.14in;row-gap:.04in;font-size:10.5pt;line-height:1.35">
        ${parts.map(([k, v]) => `<span style="color:#9AA5A9;font-weight:600;letter-spacing:.08em;font-size:9pt;text-transform:uppercase;padding-top:.02in">${k}</span><span style="color:#E4E8E9">${v}</span>`).join('')}
      </div>
      <div style="margin-top:.08in;font-size:10.5pt;color:var(--o);font-weight:600">${tip}</div>
    </div>
  </div>`;

module.exports = `
  <div class="xk serif">Pick three. Rotate them. Stop deciding.</div>
  <div class="xt tight">3 GO-TO SBC BREAKFASTS</div>
  <div style="display:flex;flex-direction:column;gap:.18in;margin-top:.24in">
    ${card('01', 'Eggs &amp; Greens Plate', ['egg', 'spinach', 'tomato', 'toast', 'avocado', 'pepper'], [
      ['Protein', '3 eggs, scrambled or fried'],
      ['Fiber', 'Spinach, peppers and tomato, cooked right in'],
      ['Slow carb', '1 slice whole-grain toast, eaten last'],
      ['Fat', 'A few slices of avocado'],
    ], 'Under 10 minutes. Walk 10 after.')}
    ${card('02', 'Greek Yogurt Power Bowl', ['yogurt', 'berries', 'raspberry', 'almonds'], [
      ['Protein', '1 cup plain Greek yogurt'],
      ['Fiber', 'Blueberries, raspberries, 1 tbsp chia'],
      ['Slow carb', 'The berries do the job'],
      ['Fat', 'A small handful of almonds'],
    ], 'Zero cooking. Grab-and-go ready.')}
    ${card('03', 'Oats Done Right', ['oats', 'boiled', 'boiled', 'berries', 'coffee'], [
      ['Protein', '2 hard-boiled eggs on the side, or yogurt stirred in'],
      ['Fiber', 'Berries and cinnamon on top'],
      ['Slow carb', '½ cup dry old-fashioned or steel-cut oats'],
      ['Fat', 'A spoon of nut butter or seeds'],
    ], 'Eat the eggs first. Black coffee on the side.')}
  </div>
`;
