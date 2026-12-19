import { writeFileSync } from 'node:fs';

const W = 1280;
const H = 400;
const THEMES = {
  dark: { bg1: '#05060b', bg2: '#0d1020', ink: '#f2f2f2', soft: '#9aa3b5', star: '#ffffff', accent: '#ff2a2a', glow: '#ff2a2a', orbit: '#ffffff' },
  light: { bg1: '#f6f6f4', bg2: '#e7e7ea', ink: '#111216', soft: '#5d6270', star: '#7b8190', accent: '#e81818', glow: '#ff6a5a', orbit: '#111216' },
};
const LINES = [
  'Angular developer',
  'React, Vue and Svelte when the project asks',
  'NestJS, Express and .NET on the back end',
  'author of tectra — 175 components on signals',
  'building WebGL scroll stories for fun',
  'npm i tectra-ng',
];

let seed = 7;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

function stars(theme) {
  const out = [];
  for (let i = 0; i < 140; i++) {
    const x = (random() * W).toFixed(1);
    const y = (random() * H).toFixed(1);
    const r = (random() * 1.1 + 0.25).toFixed(2);
    const delay = (random() * 6).toFixed(2);
    const duration = (3 + random() * 5).toFixed(2);
    const base = (0.25 + random() * 0.6).toFixed(2);
    out.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${theme.star}" opacity="${base}" style="animation: twinkle ${duration}s ${delay}s ease-in-out infinite"/>`);
  }
  return out.join('');
}

function typed(theme) {
  const per = 4.5;
  const total = per * LINES.length;
  const groups = LINES.map((line, i) => {
    const width = line.length * 13.2 + 4;
    const start = ((i * per) / total) * 100;
    const typedAt = ((i * per + 1.6) / total) * 100;
    const holdTo = ((i * per + 3.6) / total) * 100;
    const end = (((i + 1) * per) / total) * 100;
    const name = `type${i}`;
    const steps = line.length;
    const keyframes = `@keyframes ${name} { 0%, ${start.toFixed(2)}% { width: 0 } ${typedAt.toFixed(2)}% { width: ${width}px } ${holdTo.toFixed(2)}% { width: ${width}px } ${end.toFixed(2)}%, 100% { width: 0 } }`;
    const show = `@keyframes show${i} { 0%, ${start.toFixed(2)}% { opacity: 0 } ${(start + 0.01).toFixed(2)}%, ${end.toFixed(2)}% { opacity: 1 } ${(end + 0.01).toFixed(2)}%, 100% { opacity: 0 } }`;
    return {
      css: `${keyframes} ${show} .t${i} { animation: ${name} ${total}s steps(${steps}, end) infinite } .g${i} { animation: show${i} ${total}s linear infinite }`,
      svg: `<g class="g${i}"><clipPath id="c${i}"><rect class="t${i}" x="0" y="0" width="0" height="40"/></clipPath><text x="0" y="28" class="mono" clip-path="url(#c${i})">${line.replace('&', '&amp;')}</text></g>`,
    };
  });
  return {
    css: groups.map((g) => g.css).join('\n'),
    svg: groups.map((g) => g.svg).join(''),
    total,
  };
}

function header(name) {
  const t = THEMES[name];
  const lines = typed(t);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Andriy Kulakovskyi — Angular developer, author of the tectra UI kit">
<style>
  .name { font: 700 64px/1 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; letter-spacing: 0.14em; fill: ${t.ink} }
  .kicker { font: 600 15px/1 ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.32em; fill: ${t.accent} }
  .mono { font: 500 22px/1 ui-monospace, 'SF Mono', Menlo, Consolas, monospace; fill: ${t.soft} }
  .caret { fill: ${t.accent}; animation: blink 1s steps(1) infinite }
  @keyframes blink { 50% { opacity: 0 } }
  @keyframes twinkle { 0%, 100% { opacity: .15 } 50% { opacity: 1 } }
  @keyframes rise { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
  @keyframes spin { to { transform: rotate(360deg) } }
  @keyframes pulse { 0%, 100% { opacity: .35 } 50% { opacity: .8 } }
  @keyframes drift { from { transform: translateX(0) } to { transform: translateX(-${W}px) } }
  .in1 { animation: rise .9s .1s both cubic-bezier(.2,.8,.2,1) }
  .in2 { animation: rise .9s .35s both cubic-bezier(.2,.8,.2,1) }
  .in3 { animation: rise .9s .6s both cubic-bezier(.2,.8,.2,1) }
  .flow { animation: dash 30s linear infinite }
  .comet { animation: dash2 13s linear infinite }
  @keyframes dash { to { stroke-dashoffset: -400 } }
  @keyframes dash2 { from { stroke-dashoffset: 0 } to { stroke-dashoffset: -760 } }
  .meteor { opacity: 0; animation: meteor 9s 2s linear infinite }
  .m2 { animation-delay: 6.5s; animation-duration: 11s }
  @keyframes meteor { 0% { opacity: 0; transform: translate(520px, 20px) } 2% { opacity: 1 } 9% { opacity: 0; transform: translate(760px, 100px) } 100% { opacity: 0; transform: translate(760px, 100px) } }
  .glow { animation: pulse 4s ease-in-out infinite }
  .far { animation: drift 120s linear infinite }
  ${lines.css}
</style>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/></linearGradient>
  <radialGradient id="planet" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="${t.accent}" stop-opacity=".95"/><stop offset=".55" stop-color="${t.accent}" stop-opacity=".35"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>
  <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${t.glow}" stop-opacity=".35"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient>
  <linearGradient id="trail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${t.star}" stop-opacity="0"/><stop offset="1" stop-color="${t.star}"/></linearGradient>
  <path id="track" d="M 830 200 a 180 62 0 1 1 360 0 a 180 62 0 1 1 -360 0"/>
  <clipPath id="frame"><rect width="${W}" height="${H}" rx="18"/></clipPath>
</defs>
<g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <g class="far">${stars(t)}<g transform="translate(${W} 0)">${(() => { seed = 7; return stars(t); })()}</g></g>
  <circle cx="1010" cy="200" r="230" fill="url(#halo)" class="glow"/>
  <ellipse cx="1010" cy="200" rx="215" ry="76" fill="none" stroke="${t.orbit}" stroke-opacity=".16" stroke-dasharray="2 7" transform="rotate(-14 1010 200)" class="flow"/>
  <ellipse cx="1010" cy="200" rx="180" ry="62" fill="none" stroke="${t.accent}" stroke-opacity=".5" stroke-width="1.4" transform="rotate(-14 1010 200)"/>
  <ellipse cx="1010" cy="200" rx="180" ry="62" fill="none" stroke="${t.accent}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="60 1200" transform="rotate(-14 1010 200)" class="comet" opacity=".7"/>
  <circle cx="1010" cy="200" r="58" fill="url(#planet)"/>
  <circle cx="1010" cy="200" r="34" fill="${t.bg1}" stroke="${t.accent}" stroke-width="2"/>
  <path d="M 1002 188 l 17 12 l -17 12" fill="none" stroke="${t.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="rotate(-14 1010 200)"><g>
    <path d="M -12 -5 L 13 0 L -12 5 L -7 0 Z" fill="${t.ink}"/>
    <path d="M -10 -2.5 L -30 0 L -10 2.5 Z" fill="${t.accent}"><animate attributeName="opacity" values="1;.35;1" dur=".2s" repeatCount="indefinite"/></path>
    <animateMotion dur="8s" repeatCount="indefinite" rotate="auto"><mpath href="#track"/></animateMotion>
  </g></g>
  <g class="meteor"><line x1="0" y1="0" x2="120" y2="40" stroke="url(#trail)" stroke-width="2" stroke-linecap="round"/></g>
  <g class="meteor m2"><line x1="0" y1="0" x2="90" y2="30" stroke="url(#trail)" stroke-width="1.6" stroke-linecap="round"/></g>
  <g transform="translate(72 0)">
    <text x="0" y="118" class="kicker in1">HELLO, I'M</text>
    <text x="-4" y="192" class="name in2">ANDRIY</text>
    <text x="-4" y="262" class="name in2">KULAKOVSKYI</text>
    <g transform="translate(0 296)"><g class="in3">
      <text x="0" y="28" class="mono" style="fill:${t.accent}">&gt;</text>
      <g transform="translate(26 0)">${lines.svg}</g>
    </g></g>
  </g>
  <rect x="0" y="${H - 3}" width="${W}" height="3" fill="${t.accent}" opacity=".9"/>
</g>
</svg>
`;
}

for (const name of Object.keys(THEMES)) writeFileSync(new URL(`../assets/header-${name}.svg`, import.meta.url), header(name));
console.log('header written');
