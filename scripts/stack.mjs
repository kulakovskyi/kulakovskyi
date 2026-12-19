import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire(process.env.SIMPLE_ICONS ?? import.meta.url);
const icons = require('simple-icons');

const STACK = [
  'siAngular',
  'siReact',
  'siVuedotjs',
  'siSvelte',
  'siTypescript',
  'siJavascript',
  'siSass',
  'siThreedotjs',
  'siWebgl',
  'siNx',
  'siNodedotjs',
  'siNestjs',
  'siExpress',
  'siDotnet',
  'siVitest',
  'siGithubactions',
  'siCloudflare',
  'siFigma',
  'siGit',
];
const PER_ROW = 10;
const THEMES = {
  dark: { pill: '#151a23', edge: '#262d3a', ink: '#c9d1d9', dark: '#e6e6e6' },
  light: { pill: '#f6f8fa', edge: '#d8dee4', ink: '#30363d', dark: '#1f2328' },
};

const luminance = (hex) => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

function stack(name) {
  const t = THEMES[name];
  const size = 64;
  const gap = 14;
  const rows = Math.ceil(STACK.length / PER_ROW);
  const width = PER_ROW * size + (PER_ROW - 1) * gap;
  const rowHeight = size + 40;
  const height = rows * rowHeight - 6;
  const items = STACK.map((key, i) => {
    const icon = icons[key];
    const row = Math.floor(i / PER_ROW);
    const inRow = row === rows - 1 ? STACK.length - row * PER_ROW : PER_ROW;
    const offset = ((PER_ROW - inRow) * (size + gap)) / 2;
    const x = offset + (i % PER_ROW) * (size + gap);
    const y = row * rowHeight;
    let color = `#${icon.hex}`;
    if (name === 'dark' && luminance(icon.hex) < 0.18) color = t.dark;
    if (name === 'light' && luminance(icon.hex) > 0.85) color = t.dark;
    const delay = (i * 0.07).toFixed(2);
    return `<g transform="translate(${x} ${y})"><g class="pop" style="animation-delay:${delay}s"><g class="bob" style="animation-delay:${(i * 0.31).toFixed(2)}s">
  <rect x="0.5" y="0.5" width="${size - 1}" height="${size - 1}" rx="16" fill="${t.pill}" stroke="${t.edge}"/>
  <g transform="translate(${size / 2 - 15} ${size / 2 - 15}) scale(1.25)"><path d="${icon.path}" fill="${color}"/></g>
  <text x="${size / 2}" y="${size + 22}" text-anchor="middle" class="label">${icon.title}</text>
</g></g></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Stack: ${STACK.map((k) => icons[k].title).join(', ')}">
<style>
  .label { font: 600 10.5px/1 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; fill: ${t.ink} }
  .pop { animation: pop .6s both cubic-bezier(.2,1.4,.4,1) }
  .bob { animation: bob 4.8s ease-in-out infinite }
  @keyframes pop { from { opacity: 0; transform: translateY(16px) scale(.8) } to { opacity: 1; transform: none } }
  @keyframes bob { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-3px) } }
</style>
${items.join('\n')}
</svg>
`;
}

for (const name of Object.keys(THEMES)) writeFileSync(new URL(`../assets/stack-${name}.svg`, import.meta.url), stack(name));
console.log('stack written');
