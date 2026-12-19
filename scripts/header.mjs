import { writeFileSync } from 'node:fs';

const W = 1280;
const H = 400;
const PHASES = {
  night: {
    greeting: "GOOD NIGHT, I'M",
    dark: { sky: ['#05060b', '#0d1020', '#140f22'], stars: 1, clouds: 0, sun: null, ink: '#f2f2f2', soft: '#9aa3b5', star: '#ffffff', accent: '#ff2a2a', glow: '#ff2a2a', orbit: '#ffffff', disc: '#05060b' },
    light: { sky: ['#eef0f6', '#e3e6ef', '#d9dde9'], stars: 0.8, clouds: 0, sun: null, ink: '#111216', soft: '#4f5566', star: '#6d7488', accent: '#e81818', glow: '#ff6a5a', orbit: '#111216', disc: '#f6f6f4' },
  },
  dawn: {
    greeting: "GOOD MORNING, I'M",
    dark: { sky: ['#0b1230', '#3b2a5e', '#ff8f5e'], stars: 0.35, clouds: 0.22, cloud: '#ffd2c2', sun: { x: 1160, y: 430, r: 150, color: '#ffb37a' }, ink: '#ffffff', soft: '#e7d8ea', star: '#ffffff', accent: '#ff3b30', glow: '#ff8a5c', orbit: '#ffffff', disc: '#1a1430' },
    light: { sky: ['#fbf1ea', '#f7dccf', '#ffc09a'], stars: 0, clouds: 0.45, cloud: '#ffffff', sun: { x: 1160, y: 430, r: 150, color: '#ff9a5c' }, ink: '#1b1416', soft: '#5e4a4f', star: '#9a8590', accent: '#e81818', glow: '#ff8a5c', orbit: '#1b1416', disc: '#fff7f1' },
  },
  day: {
    greeting: "HELLO, I'M",
    dark: { sky: ['#0d2547', '#1c4f86', '#5fa6dc'], stars: 0, clouds: 0.5, cloud: '#ffffff', sun: { x: 1190, y: 40, r: 120, color: '#fff1b8' }, ink: '#ffffff', soft: '#d6e7f7', star: '#ffffff', accent: '#ff3b30', glow: '#ffd27a', orbit: '#ffffff', disc: '#0d2547' },
    light: { sky: ['#f4f9ff', '#e2effc', '#cfe5fa'], stars: 0, clouds: 0.8, cloud: '#ffffff', sun: { x: 1190, y: 40, r: 120, color: '#ffd76a' }, ink: '#0f1a2a', soft: '#44546b', star: '#8090a8', accent: '#e81818', glow: '#ffc94a', orbit: '#0f1a2a', disc: '#f7fbff' },
  },
  dusk: {
    greeting: "GOOD EVENING, I'M",
    dark: { sky: ['#120a24', '#57204e', '#ff6a3a'], stars: 0.5, clouds: 0.25, cloud: '#ffb39a', sun: { x: 1120, y: 440, r: 160, color: '#ff7a3d' }, ink: '#ffffff', soft: '#ecd3df', star: '#ffffff', accent: '#ff2a2a', glow: '#ff6a3a', orbit: '#ffffff', disc: '#1c0f26' },
    light: { sky: ['#f8eef5', '#f2d3de', '#ffb593'], stars: 0, clouds: 0.4, cloud: '#ffffff', sun: { x: 1120, y: 440, r: 160, color: '#ff7a3d' }, ink: '#1c1218', soft: '#5f4652', star: '#9a8090', accent: '#e81818', glow: '#ff7a3d', orbit: '#1c1218', disc: '#fff4f6' },
  },
};

function phaseNow() {
  if (process.env.PHASE) return process.env.PHASE;
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: process.env.PROFILE_TZ ?? 'Europe/Kyiv' }).format(new Date()));
  if (hour >= 5 && hour < 9) return 'dawn';
  if (hour >= 9 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'dusk';
  return 'night';
}

const LINES = [
  'Software engineer',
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
    out.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${theme.star}" opacity="${(base * theme.stars).toFixed(2)}" style="animation: twinkle ${duration}s ${delay}s ease-in-out infinite"/>`);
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

function clouds(t) {
  if (!t.clouds) return '';
  const puffs = [
    [140, 70, 1.0], [520, 40, 0.8], [880, 110, 1.2], [1180, 300, 0.9], [330, 330, 1.1], [700, 360, 0.7],
  ];
  const one = puffs
    .map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="0" rx="90" ry="22"/><ellipse cx="-34" cy="-14" rx="44" ry="24"/><ellipse cx="22" cy="-20" rx="52" ry="30"/></g>`)
    .join('');
  return `<g class="clouds" fill="${t.cloud}" opacity="${t.clouds}" filter="url(#soft)">${one}<g transform="translate(${W} 0)">${one}</g></g>`;
}

function sun(t) {
  if (!t.sun) return '';
  return `<circle cx="${t.sun.x}" cy="${t.sun.y}" r="${t.sun.r * 2.6}" fill="url(#sunHalo)"/><circle cx="${t.sun.x}" cy="${t.sun.y}" r="${t.sun.r * 0.42}" fill="${t.sun.color}" opacity=".9"/>`;
}

function header(name, phase) {
  const t = PHASES[phase][name];
  const lines = typed(t);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Andriy Kulakovskyi — software engineer, author of the tectra UI kit">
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
  .clouds { animation: drift 160s linear infinite }
  ${lines.css}
</style>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset=".58" stop-color="${t.sky[1]}"/><stop offset="1" stop-color="${t.sky[2]}"/></linearGradient>
  <radialGradient id="sunHalo"><stop offset="0" stop-color="${t.sun ? t.sun.color : '#000'}" stop-opacity=".55"/><stop offset=".35" stop-color="${t.sun ? t.sun.color : '#000'}" stop-opacity=".18"/><stop offset="1" stop-color="${t.sun ? t.sun.color : '#000'}" stop-opacity="0"/></radialGradient>
  <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <radialGradient id="planet" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="${t.accent}" stop-opacity=".95"/><stop offset=".55" stop-color="${t.accent}" stop-opacity=".35"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>
  <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${t.glow}" stop-opacity=".35"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient>
  <linearGradient id="trail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${t.star}" stop-opacity="0"/><stop offset="1" stop-color="${t.star}"/></linearGradient>
  <path id="track" d="M 830 200 a 180 62 0 1 1 360 0 a 180 62 0 1 1 -360 0"/>
  <clipPath id="frame"><rect width="${W}" height="${H}" rx="18"/></clipPath>
</defs>
<g clip-path="url(#frame)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${sun(t)}
  ${clouds(t)}
  <g class="far">${stars(t)}<g transform="translate(${W} 0)">${(() => { seed = 7; return stars(t); })()}</g></g>
  <circle cx="1010" cy="200" r="230" fill="url(#halo)" class="glow"/>
  <ellipse cx="1010" cy="200" rx="215" ry="76" fill="none" stroke="${t.orbit}" stroke-opacity=".16" stroke-dasharray="2 7" transform="rotate(-14 1010 200)" class="flow"/>
  <ellipse cx="1010" cy="200" rx="180" ry="62" fill="none" stroke="${t.accent}" stroke-opacity=".5" stroke-width="1.4" transform="rotate(-14 1010 200)"/>
  <ellipse cx="1010" cy="200" rx="180" ry="62" fill="none" stroke="${t.accent}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="60 1200" transform="rotate(-14 1010 200)" class="comet" opacity=".7"/>
  <circle cx="1010" cy="200" r="58" fill="url(#planet)"/>
  <circle cx="1010" cy="200" r="34" fill="${t.disc}" stroke="${t.accent}" stroke-width="2"/>
  <path d="M 1002 188 l 17 12 l -17 12" fill="none" stroke="${t.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="rotate(-14 1010 200)"><g>
    <path d="M -12 -5 L 13 0 L -12 5 L -7 0 Z" fill="${t.ink}"/>
    <path d="M -10 -2.5 L -30 0 L -10 2.5 Z" fill="${t.accent}"><animate attributeName="opacity" values="1;.35;1" dur=".2s" repeatCount="indefinite"/></path>
    <animateMotion dur="8s" repeatCount="indefinite" rotate="auto"><mpath href="#track"/></animateMotion>
  </g></g>
  <g class="meteor"><line x1="0" y1="0" x2="120" y2="40" stroke="url(#trail)" stroke-width="2" stroke-linecap="round"/></g>
  <g class="meteor m2"><line x1="0" y1="0" x2="90" y2="30" stroke="url(#trail)" stroke-width="1.6" stroke-linecap="round"/></g>
  <g transform="translate(72 0)">
    <text x="0" y="118" class="kicker in1">${PHASES[phase].greeting}</text>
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

const phase = phaseNow();
const prefix = process.env.HEADER_PREFIX ?? 'header';
for (const name of ['dark', 'light']) writeFileSync(new URL(`../assets/${prefix}-${name}.svg`, import.meta.url), header(name, phase));
console.log(`header written: ${phase}`);
