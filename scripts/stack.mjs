import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire(process.env.SIMPLE_ICONS ?? import.meta.url);
const icons = require('simple-icons');

const W = 1280;
const H = 560;
const CX = W / 2;
const CY = H / 2 - 14;
const SQUASH = 0.4;
const RINGS = [
  { label: 'front end', radius: 220, seconds: 34, reverse: false, keys: ['siAngular', 'siReact', 'siVuedotjs', 'siSvelte', 'siTypescript', 'siJavascript'] },
  { label: 'back end', radius: 360, seconds: 52, reverse: true, keys: ['siNodedotjs', 'siNestjs', 'siExpress', 'siDotnet'] },
  { label: 'tooling', radius: 520, seconds: 80, reverse: false, keys: ['siNx', 'siThreedotjs', 'siWebgl', 'siSass', 'siVitest', 'siGithubactions', 'siCloudflare', 'siFigma', 'siGit'] },
];
const THEMES = {
  dark: { tile: '#151a23', edge: '#2d3545', ink: '#e6edf3', soft: '#8b949e', ring: '#ffffff', accent: '#ff2a2a', dark: '#e6e6e6' },
  light: { tile: '#ffffff', edge: '#d0d7de', ink: '#1f2328', soft: '#59636e', ring: '#1f2328', accent: '#e81818', dark: '#1f2328' },
};
const LOGO = `<rect x="-30" y="-30" width="60" height="60" rx="15" fill="#2560e4"/><rect x="-17" y="-15" width="10" height="10" rx="2.5" fill="#fff"/><rect x="-5" y="-15" width="10" height="10" rx="2.5" fill="#fff"/><rect x="-5" y="-3" width="10" height="10" rx="2.5" fill="#fff"/><rect x="-5" y="9" width="10" height="10" rx="2.5" fill="#c2d2f7"/><rect x="7" y="-15" width="10" height="10" rx="2.5" fill="#fdba74"/>`;

const luminance = (hex) => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

function tile(key, t, name) {
  const icon = icons[key];
  let color = `#${icon.hex}`;
  if (name === 'dark' && luminance(icon.hex) < 0.18) color = t.dark;
  if (name === 'light' && luminance(icon.hex) > 0.85) color = t.dark;
  return `<rect x="-24" y="-24" width="48" height="48" rx="13" fill="${t.tile}" stroke="${t.edge}"/>
<g transform="translate(-13 -13) scale(1.0833)"><path d="${icon.path}" fill="${color}"/></g>
<text y="40" text-anchor="middle" class="label">${icon.title}</text>`;
}

function stack(name) {
  const t = THEMES[name];
  const css = [];
  const rings = RINGS.map((ring, r) => {
    css.push(`.spin${r} { animation: spin ${ring.seconds}s linear infinite ${ring.reverse ? 'reverse' : 'normal'} } .keep${r} { animation: spin ${ring.seconds}s linear infinite ${ring.reverse ? 'normal' : 'reverse'} }`);
    const items = ring.keys
      .map((key, i) => {
        const angle = (i / ring.keys.length) * Math.PI * 2 + r * 0.6;
        const x = Math.cos(angle) * ring.radius;
        const y = Math.sin(angle) * ring.radius;
        return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="keep${r}"><g transform="scale(1 ${(1 / SQUASH).toFixed(4)})">${tile(key, t, name)}</g></g></g>`;
      })
      .join('\n');
    return `<g transform="translate(${CX} ${CY}) scale(1 ${SQUASH})">
  <circle r="${ring.radius}" fill="none" stroke="${t.ring}" stroke-opacity="${(0.22 - r * 0.04).toFixed(2)}" stroke-width="${(1.4 / SQUASH).toFixed(2)}"${r === 1 ? ' stroke-dasharray="4 14"' : ''}/>
  <g class="spin${r}">${items}</g>
</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Stack. Front end: Angular, React, Vue, Svelte, TypeScript, JavaScript. Back end: Node.js, NestJS, Express, .NET. Tooling: Nx, Three.js, WebGL, Sass, Vitest, GitHub Actions, Cloudflare, Figma, Git.">
<style>
  .label { font: 600 10.5px/1 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; fill: ${t.ink} }
  .ring { font: 600 11px/1 ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: .2em; text-transform: uppercase; fill: ${t.soft} }
  .core { font: 700 12px/1 ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: .3em; fill: ${t.accent} }
  @keyframes spin { to { transform: rotate(360deg) } }
  @keyframes pulse { 0%, 100% { opacity: .25; transform: scale(1) } 50% { opacity: .55; transform: scale(1.12) } }
  .halo { transform-box: fill-box; transform-origin: center; animation: pulse 4s ease-in-out infinite }
  ${css.join('\n  ')}
</style>
<defs><radialGradient id="glow"><stop offset="0" stop-color="#2560e4" stop-opacity=".55"/><stop offset="1" stop-color="#2560e4" stop-opacity="0"/></radialGradient></defs>
${rings.join('\n')}
<g transform="translate(${CX} ${CY})">
  <circle r="80" fill="url(#glow)" class="halo"/>
  ${LOGO}
</g>
<g transform="translate(${CX - 230} ${H - 22})">
  ${RINGS.map((ring, r) => `<g transform="translate(${r * 160} 0)"><line x1="0" y1="-4" x2="26" y2="-4" stroke="${t.ring}" stroke-opacity="${(0.5 - r * 0.1).toFixed(2)}" stroke-width="1.6"${r === 1 ? ' stroke-dasharray="3 5"' : ''}/><text x="34" y="0" class="ring">${ring.label}</text></g>`).join('')}
</g>
</svg>
`;
}

for (const name of Object.keys(THEMES)) writeFileSync(new URL(`../assets/stack-${name}.svg`, import.meta.url), stack(name));
console.log('stack written');
