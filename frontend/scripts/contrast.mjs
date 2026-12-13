// Cek kontras WCAG pasangan token. Jalankan: node scripts/contrast.mjs
const L = (hex) => {
  const c = hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const themes = {
  light: { canvas: 'f4f5f9', surface: 'ffffff', s2: 'eceef5', ink: '151a30', muted: '4a5170', accent: '4350c8', accentInk: 'ffffff', success: '166534', warning: '92400e', danger: 'b91c1c' },
  dark: { canvas: '0f1120', surface: '181b2e', s2: '212540', ink: 'eef0fa', muted: 'aeb4d2', accent: '8b95f5', accentInk: '0f1120', success: '4ade80', warning: 'fbbf24', danger: 'fca5a5' },
};
let fail = 0;
for (const [name, t] of Object.entries(themes)) {
  const pairs = [['ink', 'canvas'], ['ink', 's2'], ['muted', 'canvas'], ['muted', 'surface'], ['muted', 's2'], ['accent', 'canvas'], ['accent', 'surface'], ['accentInk', 'accent'], ['success', 'surface'], ['warning', 'surface'], ['danger', 'surface'], ['canvas', 'ink']];
  for (const [f, b] of pairs) {
    const r = ratio(t[f], t[b]);
    if (r < 4.5) fail++;
    console.log(`${name.padEnd(5)} ${f.padEnd(9)} on ${b.padEnd(7)} ${r.toFixed(2)} ${r >= 4.5 ? 'OK' : 'FAIL'}`);
  }
}
process.exit(fail ? 1 : 0);
