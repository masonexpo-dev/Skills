// Flat food illustrations (SVG, 100x100 box) for the breakfast playbook.
// icon('egg', 80) returns an <svg> sized 80px.

const F = {
  egg: `
    <path d="M18 56c-6-14 6-30 22-30 6-9 22-11 32-2 13 2 19 16 14 27 6 11-2 25-16 25-9 7-25 7-33 0-14 1-24-9-19-20z" fill="#FAF7F0"/>
    <circle cx="52" cy="52" r="15" fill="#FFB320"/><circle cx="47" cy="47" r="4.5" fill="#FFD46B"/>`,
  boiled: `
    <ellipse cx="50" cy="56" rx="30" ry="36" fill="#FAF7F0"/>
    <ellipse cx="50" cy="62" rx="15" ry="16" fill="#FFB320"/><ellipse cx="45" cy="57" rx="4" ry="4.5" fill="#FFD46B"/>`,
  yogurt: `
    <path d="M10 46h80c0 24-17 40-40 40S10 70 10 46z" fill="#E9ECEC"/>
    <path d="M10 46h80c0 4-2 8-4 11H14c-2-3-4-7-4-11z" fill="#C9CFD1"/>
    <ellipse cx="50" cy="46" rx="40" ry="9" fill="#FFFFFF"/>
    <circle cx="36" cy="43" r="6" fill="#3D5BD9"/><circle cx="48" cy="40" r="6" fill="#2F49B8"/><circle cx="60" cy="44" r="6" fill="#3D5BD9"/>
    <circle cx="70" cy="40" r="5" fill="#D9344A"/><circle cx="28" cy="40" r="4.5" fill="#D9344A"/>`,
  berries: `
    <circle cx="34" cy="58" r="16" fill="#3D5BD9"/><circle cx="62" cy="52" r="17" fill="#2F49B8"/><circle cx="50" cy="76" r="15" fill="#4A68E6"/>
    <circle cx="70" cy="76" r="12" fill="#3D5BD9"/>
    <path d="M30 50l4 4 4-4M58 43l4 4 4-4M46 68l4 4 4-4M66 70l4 4 4-4" stroke="#1C2C78" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="28" cy="53" r="3.5" fill="#8EA2FF" opacity=".6"/><circle cx="56" cy="45" r="3.5" fill="#8EA2FF" opacity=".6"/>`,
  raspberry: `
    <path d="M50 22c-8 0-12 6-10 10h20c2-4-2-10-10-10z" fill="#3FA34D"/>
    <g fill="#D9344A"><circle cx="38" cy="44" r="10"/><circle cx="56" cy="42" r="10"/><circle cx="66" cy="58" r="10"/><circle cx="48" cy="58" r="10"/><circle cx="32" cy="60" r="10"/><circle cx="40" cy="74" r="10"/><circle cx="58" cy="74" r="10"/></g>
    <g fill="#F2667A"><circle cx="35" cy="41" r="3"/><circle cx="53" cy="39" r="3"/><circle cx="45" cy="55" r="3"/><circle cx="63" cy="55" r="3"/></g>`,
  avocado: `
    <path d="M50 10c16 0 22 22 26 38 6 22-6 42-26 42S18 70 24 48c4-16 10-38 26-38z" fill="#2F6B2A"/>
    <path d="M50 17c12 0 17 19 20 33 5 18-5 34-20 34S25 68 30 50c3-14 8-33 20-33z" fill="#C9E37A"/>
    <circle cx="50" cy="60" r="13" fill="#8A5A2B"/><circle cx="46" cy="56" r="4" fill="#B07A44"/>`,
  spinach: `
    <path d="M50 88C20 78 14 46 26 26c10-14 34-16 46-2 14 18 8 52-22 64z" fill="#2E9E46"/>
    <path d="M50 88V30M50 46l-14-8M50 58l16-10M50 70l-14-8" stroke="#1F7334" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  tomato: `
    <circle cx="50" cy="56" r="32" fill="#E3402F"/><circle cx="40" cy="46" r="7" fill="#FF7B66" opacity=".7"/>
    <path d="M50 26l-12-6 6 10-12 2 14 4 4 10 4-10 14-4-12-2 6-10z" fill="#3FA34D"/>`,
  toast: `
    <path d="M22 88V44c-10-2-12-18 0-26 12-8 44-8 56 0 12 8 10 24 0 26v44z" fill="#B9773A"/>
    <path d="M29 82V44c-8-3-8-14 1-19 10-6 30-6 40 0 9 5 9 16 1 19v38z" fill="#E7B877"/>
    <g fill="#B9773A" opacity=".55"><circle cx="40" cy="50" r="2"/><circle cx="58" cy="58" r="2"/><circle cx="46" cy="68" r="2"/><circle cx="60" cy="74" r="1.8"/><circle cx="52" cy="40" r="1.8"/></g>`,
  oats: `
    <path d="M10 46h80c0 24-17 40-40 40S10 70 10 46z" fill="#E9ECEC"/>
    <path d="M10 46h80c0 4-2 8-4 11H14c-2-3-4-7-4-11z" fill="#C9CFD1"/>
    <ellipse cx="50" cy="46" rx="40" ry="9" fill="#D9B98A"/>
    <g fill="#F3DDB8"><ellipse cx="30" cy="45" rx="4" ry="2"/><ellipse cx="44" cy="42" rx="4" ry="2"/><ellipse cx="58" cy="47" rx="4" ry="2"/><ellipse cx="68" cy="43" rx="4" ry="2"/><ellipse cx="50" cy="49" rx="4" ry="2"/></g>
    <circle cx="40" cy="44" r="4.5" fill="#3D5BD9"/><circle cx="62" cy="41" r="4.5" fill="#3D5BD9"/><circle cx="52" cy="42" r="4" fill="#D9344A"/>`,
  coffee: `
    <path d="M76 44h6c9 0 9 20 0 20h-6" stroke="#E9ECEC" stroke-width="6" fill="none"/>
    <path d="M18 36h60v34c0 10-8 18-18 18H36c-10 0-18-8-18-18z" fill="#E9ECEC"/>
    <ellipse cx="48" cy="36" rx="30" ry="6" fill="#4A2C17"/>
    <path d="M38 26c-4-6 4-8 0-16M52 26c-4-6 4-8 0-16" stroke="#9AA5A9" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  almonds: `
    <g transform="rotate(-25 40 50)"><ellipse cx="40" cy="50" rx="12" ry="20" fill="#A8672F"/><path d="M40 32c-4 10-4 26 0 36" stroke="#C9884C" stroke-width="2" fill="none"/></g>
    <g transform="rotate(20 64 46)"><ellipse cx="64" cy="46" rx="12" ry="20" fill="#B8763A"/><path d="M64 28c-4 10-4 26 0 36" stroke="#D49A5E" stroke-width="2" fill="none"/></g>
    <g transform="rotate(80 54 76)"><ellipse cx="54" cy="76" rx="10" ry="17" fill="#9A5D28"/></g>`,
  chicken: `
    <path d="M20 60c0-20 18-34 38-30 18 4 26 22 20 36-6 16-26 22-42 16-10-4-16-12-16-22z" fill="#D99A55"/>
    <path d="M28 58c4-12 20-20 34-16M30 70c8 4 22 6 34-2" stroke="#B87634" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  juice: `
    <path d="M30 20h40l-6 66H36z" fill="#F4A623"/><path d="M30 20h40l-1.5 14h-37z" fill="#FFD27A"/>
    <path d="M30 20h40l-6 66H36z" fill="none" stroke="#E9ECEC" stroke-width="3"/>`,
  muffin: `
    <path d="M26 56h48l-6 32H32z" fill="#C98A4B"/><path d="M32 56v32M42 56v32M52 56v32M62 56l-2 32" stroke="#A86C33" stroke-width="2"/>
    <path d="M20 58c-4-22 14-36 30-36s34 14 30 36z" fill="#8A5530"/>
    <g fill="#3B2213"><circle cx="38" cy="40" r="3"/><circle cx="56" cy="36" r="3"/><circle cx="64" cy="48" r="3"/><circle cx="46" cy="50" r="3"/></g>`,
  cottage: `
    <path d="M10 46h80c0 24-17 40-40 40S10 70 10 46z" fill="#E9ECEC"/>
    <path d="M10 46h80c0 4-2 8-4 11H14c-2-3-4-7-4-11z" fill="#C9CFD1"/>
    <ellipse cx="50" cy="46" rx="40" ry="9" fill="#FFFFFF"/>
    <g fill="#E3E6E2"><circle cx="34" cy="44" r="4"/><circle cx="46" cy="42" r="4"/><circle cx="58" cy="45" r="4"/><circle cx="66" cy="42" r="3.5"/><circle cx="40" cy="48" r="3.5"/></g>
    <path d="M58 34c4-6 12-6 14 0 0 6-6 10-7 10s-7-4-7-10z" fill="#D9344A"/>`,
  pepper: `
    <path d="M50 26c-4-8 4-14 10-12" stroke="#3FA34D" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M30 40c0-10 10-14 20-14s22 4 22 14c4 18-4 44-22 48-18-4-24-30-20-48z" fill="#F07B1D"/>
    <path d="M44 34c-6 10-6 30 0 46" stroke="#FFB36B" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`,
  emptyplate: `
    <circle cx="50" cy="54" r="38" fill="#E9ECEC"/><circle cx="50" cy="54" r="27" fill="#FFFFFF"/>
    <path d="M10 18l12 12M22 18L10 30" stroke="#e76624" stroke-width="5" stroke-linecap="round"/>`,
};

const icon = (name, size = 64, extra = '') =>
  `<svg viewBox="0 0 100 100" width="${size}" height="${size}" ${extra}>${F[name]}</svg>`;
const g = (name, x, y, size) => // place inside another SVG
  `<g transform="translate(${x} ${y}) scale(${size / 100})">${F[name]}</g>`;

module.exports = { icon, g, names: Object.keys(F) };
