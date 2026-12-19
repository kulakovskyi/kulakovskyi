import { writeFileSync } from 'node:fs';

const W = 1280;
const H = 760;
const TW = 76;
const TH = 38;
const OX = W / 2;
const OY = 210;
const GROUND = 14;

function phaseNow() {
  if (process.env.PHASE) return process.env.PHASE;
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: process.env.PROFILE_TZ ?? 'Europe/Kyiv' }).format(new Date()));
  if (hour >= 5 && hour < 9) return 'dawn';
  if (hour >= 9 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'dusk';
  return 'night';
}

const p = (gx, gy, z = 0) => [OX + ((gx - gy) * TW) / 2, OY + ((gx + gy) * TH) / 2 - z];
const pt = (q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`;
const poly = (points, fill, extra = '') => `<polygon points="${points.map(pt).join(' ')}" fill="${fill}"${extra}/>`;

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

let night = false;
const tint = (hex, k = 1) => shade(hex, (night ? 0.5 : 1) * k);

function box(gx, gy, w, d, h, color, z0 = 0) {
  const top = [p(gx, gy, z0 + h), p(gx + w, gy, z0 + h), p(gx + w, gy + d, z0 + h), p(gx, gy + d, z0 + h)];
  const left = [p(gx, gy + d, z0), p(gx + w, gy + d, z0), p(gx + w, gy + d, z0 + h), p(gx, gy + d, z0 + h)];
  const right = [p(gx + w, gy, z0), p(gx + w, gy + d, z0), p(gx + w, gy + d, z0 + h), p(gx + w, gy, z0 + h)];
  return poly(left, tint(color, 0.86)) + poly(right, tint(color, 0.68)) + poly(top, tint(color, 1.08));
}

let seed = 11;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

function windows(gx, gy, w, d, h, z0, { cols = 4, rows = 6, lit = '#ffd76a', glass = '#bcd4f6' } = {}) {
  const out = [];
  const rowH = h / (rows + 1);
  const faces = [
    { axis: 'x', from: gx, span: w, fixed: gy + d, count: cols },
    { axis: 'y', from: gy, span: d, fixed: gx + w, count: cols },
  ];
  for (const face of faces) {
    const step = face.span / face.count;
    for (let c = 0; c < face.count; c++) {
      for (let r = 0; r < rows; r++) {
        const a = face.from + step * (c + 0.25);
        const b = a + step * 0.5;
        const z = z0 + rowH * (r + 0.6);
        const zz = z + rowH * 0.5;
        const q =
          face.axis === 'x'
            ? [p(a, face.fixed, z), p(b, face.fixed, z), p(b, face.fixed, zz), p(a, face.fixed, zz)]
            : [p(face.fixed, a, z), p(face.fixed, b, z), p(face.fixed, b, zz), p(face.fixed, a, zz)];
        const on = random();
        if (night) {
          if (on > 0.35) {
            const blink = on > 0.9 ? ` style="animation: flicker ${(3 + random() * 6).toFixed(1)}s ${(random() * 5).toFixed(1)}s steps(1) infinite"` : '';
            out.push(poly(q, lit, ` opacity="${(0.75 + random() * 0.25).toFixed(2)}"${blink}`));
          } else out.push(poly(q, '#1b2230', ' opacity=".8"'));
        } else {
          out.push(poly(q, face.axis === 'x' ? glass : shade(glass, 0.82), ` opacity="${(0.55 + on * 0.35).toFixed(2)}"`));
        }
      }
    }
  }
  return out.join('');
}

function label(text, x, y, t, dx = 0, dy = 0) {
  const width = text.length * 8.4 + 26;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" class="tag">
  <line x1="${dx}" y1="${6 + dy}" x2="0" y2="20" stroke="${t.line}" stroke-width="1.4"/>
  <g transform="translate(${dx} ${dy})">
    <rect x="${(-width / 2).toFixed(1)}" y="-20" width="${width.toFixed(1)}" height="26" rx="13" fill="${t.pill}" stroke="${t.edge}"/>
    <text y="-2.5" text-anchor="middle" class="label">${text}</text>
  </g>
</g>`;
}

function city(theme, phase) {
  night = phase === 'night' || phase === 'dusk';
  seed = 11;
  const t =
    theme === 'dark'
      ? { pill: '#151a23', edge: '#2d3545', ink: '#e6edf3', line: '#8b949e' }
      : { pill: '#ffffff', edge: '#d0d7de', ink: '#1f2328', line: '#8c959f' };
  const g = GROUND;
  const parts = [];

  parts.push(box(0, 0, 12, 12, g, '#cfdcc8'));
  const road = tint('#8d97a4');
  parts.push(poly([p(0, 5.55, g), p(12, 5.55, g), p(12, 6.45, g), p(0, 6.45, g)], road));
  parts.push(poly([p(5.55, 0, g), p(6.45, 0, g), p(6.45, 12, g), p(5.55, 12, g)], road));
  for (let i = 0.3; i < 12; i += 0.9) {
    if (Math.abs(i - 6) < 0.6) continue;
    parts.push(poly([p(i, 5.97, g), p(i + 0.45, 5.97, g), p(i + 0.45, 6.03, g), p(i, 6.03, g)], tint('#ffffff', 0.9), ' opacity=".8"'));
    parts.push(poly([p(5.97, i, g), p(6.03, i, g), p(6.03, i + 0.45, g), p(5.97, i + 0.45, g)], tint('#ffffff', 0.9), ' opacity=".8"'));
  }

  const carA = `<g class="carA">${box(-0.35, 5.7, 0.6, 0.3, 9, '#ff3b30', g)}${box(-0.25, 5.72, 0.35, 0.26, 6, '#ffffff', g + 9)}</g>`;
  const carB = `<g class="carB">${box(6.05, -0.35, 0.3, 0.6, 9, '#2560e4', g)}${box(6.07, -0.25, 0.26, 0.35, 6, '#ffffff', g + 9)}</g>`;
  parts.push(carA, carB);

  const tree = (gx, gy, s = 1) => {
    const [x, y] = p(gx, gy, g);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><rect x="-2" y="-12" width="4" height="12" fill="${tint('#7a5a3a')}"/><polygon points="0,-44 14,-10 -14,-10" fill="${tint('#3f9a5a')}"/><polygon points="0,-44 14,-10 0,-14" fill="${tint('#2f7d47')}"/></g>`;
  };

  parts.push(box(0.7, 0.7, 3.6, 4.4, 4, '#7cc47f', g));
  for (const [a, b, s] of [[1.0, 1.0, 0.8], [1.2, 4.6, 0.9], [3.9, 4.7, 0.7], [0.9, 2.9, 0.75]]) parts.push(tree(a, b, s));
  const [tx, ty] = p(2.6, 2.9, g + 4);
  const petals = [0, 1, 2, 3, 4, 5, 6, 7]
    .map((i) => `<circle cx="${(-30 + i * 9).toFixed(0)}" cy="-70" r="2.6" fill="#ff9ec4" class="petal" style="animation-delay:${(i * 0.7).toFixed(1)}s"/>`)
    .join('');
  parts.push(`<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)})">
  <path d="M -4 0 L -3 -46 L 3 -46 L 4 0 Z M -2 -40 L -18 -58 L -15 -60 L 0 -44 Z M 2 -36 L 20 -54 L 22 -51 L 3 -32 Z" fill="${tint('#6b4a32')}"/>
  ${[[-24, -66, 22], [0, -80, 28], [24, -64, 22], [-10, -58, 20], [12, -56, 18]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${tint('#f6a6c7')}"/>`).join('')}
  ${[[-14, -76, 10], [10, -88, 12], [26, -70, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${tint('#ffd1e3')}"/>`).join('')}
  <g>${petals}</g>
</g>`);

  parts.push(box(4.25, 0.9, 1.1, 1.6, 40, '#e3efe6', g));
  parts.push(windows(4.25, 0.9, 1.1, 1.6, 40, g, { cols: 2, rows: 2 }));
  parts.push(box(4.2, 0.85, 1.2, 1.7, 6, '#3c9a5f', g + 40));
  const [mx, my] = p(4.8, 1.7, g + 46);
  parts.push(`<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)})"><g class="bob">
  <rect x="-13" y="-26" width="26" height="22" rx="4" fill="${tint('#2bb3a3')}"/><rect x="-13" y="-26" width="26" height="6" fill="${tint('#53d1c2')}"/>
  <rect x="-7" y="-17" width="5" height="5" fill="#0f1a2a"/><rect x="3" y="-17" width="5" height="5" fill="#0f1a2a"/><rect x="-1" y="-32" width="2" height="6" fill="${tint('#2bb3a3')}"/>
  <circle cx="0" cy="-34" r="2.6" fill="#ff5a4f"/>
</g></g>`);

  parts.push(box(7.4, 1.2, 2.2, 2.2, 250, '#2560e4', g));
  parts.push(windows(7.4, 1.2, 2.2, 2.2, 210, g, { cols: 4, rows: 9, glass: '#9cc0ff' }));
  parts.push(box(7.5, 1.3, 2.0, 2.0, 10, '#1d4fc0', g + 250));
  const logoAt = (a, b) => p(a, 3.4, g + 222 + b);
  const unit = 0.36;
  for (const [a, b, color] of [[0, 0, '#ffffff'], [1, 0, '#ffffff'], [1, -1, '#ffffff'], [1, -2, '#c2d2f7'], [2, 0, '#fdba74']]) {
    const a0 = 7.85 + a * unit;
    const z0 = b * 12;
    parts.push(poly([logoAt(a0, z0), logoAt(a0 + unit * 0.8, z0), logoAt(a0 + unit * 0.8, z0 + 9.6), logoAt(a0, z0 + 9.6)], color));
  }
  parts.push(box(8.45, 2.25, 0.1, 0.1, 40, '#c9d1d9', g + 260));
  const [ax, ay] = p(8.5, 2.3, g + 302);
  parts.push(`<circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4" fill="#ff2a2a" class="beacon"/>`);
  parts.push(box(10.4, 1.0, 1.2, 1.4, 30, '#dfe7f3', g), windows(10.4, 1.0, 1.2, 1.4, 30, g, { cols: 2, rows: 2 }));

  parts.push(box(0.6, 6.8, 3.6, 3.6, 8, '#a7b0bc', g));
  parts.push(box(4.4, 7.0, 0.9, 1.1, 34, '#e6e9ee', g));
  parts.push(windows(4.4, 7.0, 0.9, 1.1, 34, g, { cols: 2, rows: 2 }));
  parts.push(box(1.0, 7.2, 0.5, 0.5, 168, '#c0392b', g + 8));
  for (let z = 20; z < 170; z += 22) parts.push(box(1.0, 7.7, 0.9, 0.06, 3, '#c0392b', g + 8 + z));
  const [rx, ry] = p(2.4, 8.6, g + 8);
  const smoke = [0, 1, 2, 3, 4, 5]
    .map((i) => `<circle cx="${(i - 2.5) * 16}" cy="${(i % 2) * 6}" r="16" fill="${night ? '#6a7180' : '#ffffff'}" class="puff" style="animation-delay:${(i * 0.08).toFixed(2)}s"/>`)
    .join('');
  parts.push(`<g transform="translate(${rx.toFixed(1)} ${ry.toFixed(1)})">
  <g class="smoke">${smoke}</g>
  <g class="rocket">
    <g class="flame"><path d="M -7 0 Q 0 46 7 0 Z" fill="#ffb347"/><path d="M -4 0 Q 0 28 4 0 Z" fill="#fff4c2"/></g>
    <path d="M -11 -8 L -20 4 L -11 0 Z M 11 -8 L 20 4 L 11 0 Z" fill="${tint('#3a3f4a')}"/>
    <rect x="-11" y="-118" width="22" height="118" fill="${tint('#f4f5f7')}"/>
    <rect x="1" y="-118" width="10" height="118" fill="${tint('#d9dde3')}"/>
    <rect x="-11" y="-30" width="22" height="7" fill="#ff2a2a"/><rect x="-11" y="-78" width="22" height="7" fill="#ff2a2a"/>
    <path d="M -11 -118 Q 0 -160 11 -118 Z" fill="${tint('#f4f5f7')}"/>
    <rect x="-1" y="-170" width="2" height="16" fill="${tint('#d9dde3')}"/>
  </g>
</g>`);

  parts.push(box(6.8, 6.8, 2.4, 2.2, 72, '#f2e4d4', g));
  parts.push(windows(6.8, 6.8, 2.4, 2.2, 72, g, { cols: 3, rows: 3 }));
  const bx = (a, b, z) => p(a, 9.0, z);
  const board = [bx(7.0, 0, g + 84), bx(9.0, 0, g + 84), bx(9.0, 0, g + 140), bx(7.0, 0, g + 140)];
  parts.push(box(7.5, 7.8, 0.08, 0.08, 14, '#3a3f4a', g + 72), box(8.5, 7.8, 0.08, 0.08, 14, '#3a3f4a', g + 72));
  parts.push(poly(board, tint('#ffffff')));
  const cell = (a0, a1, z0, z1, cls) => `<polygon class="${cls}" points="${[bx(a0, 0, z0), bx(a1, 0, z0), bx(a1, 0, z1), bx(a0, 0, z1)].map(pt).join(' ')}"/>`;
  parts.push(cell(7.15, 7.95, g + 92, g + 132, 'paint1'), cell(8.05, 8.85, g + 112, g + 132, 'paint2'), cell(8.05, 8.85, g + 92, g + 106, 'paint3'));

  parts.push(box(9.9, 6.7, 1.7, 2.3, 52, '#fbf3e6', g));
  for (let i = 0; i < 6; i++) {
    const a = 9.9 + (i * 1.7) / 6;
    const stripe = [p(a, 9.0, g + 40), p(a + 1.7 / 6, 9.0, g + 40), p(a + 1.7 / 6 + 0.04, 9.25, g + 30), p(a + 0.04, 9.25, g + 30)];
    parts.push(poly(stripe, tint(i % 2 ? '#ffffff' : '#e8590c')));
  }
  parts.push(poly([p(10.1, 9.0, g + 6), p(11.4, 9.0, g + 6), p(11.4, 9.0, g + 30), p(10.1, 9.0, g + 30)], night ? '#ffcf73' : '#cfe3f5', ` opacity="${night ? 0.85 : 0.7}"`));
  const [cx, cy] = p(10.75, 9.0, g + 8);
  parts.push(`<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})" fill="${tint('#3d5a3a')}"><rect x="-8" y="-18" width="16" height="4" rx="1"/><rect x="-8" y="-30" width="3" height="16"/><rect x="5" y="-14" width="2" height="12"/><rect x="-8" y="-14" width="2" height="12"/></g>`);

  parts.push(box(9.6, 9.6, 2.4, 2.4, 0.01, '#4aa3df', g - 6));
  parts.push(`<polygon points="${[p(9.6, 9.6, g), p(12, 9.6, g), p(12, 12, g), p(9.6, 12, g)].map(pt).join(' ')}" fill="${tint('#3d8fd0')}" class="water"/>`);
  const [ix, iy] = p(10.8, 10.8, g);
  parts.push(`<ellipse cx="${ix.toFixed(1)}" cy="${(iy + 2).toFixed(1)}" rx="40" ry="18" fill="${tint('#f1dca7')}"/><ellipse cx="${ix.toFixed(1)}" cy="${(iy - 1).toFixed(1)}" rx="28" ry="11" fill="${tint('#7cc47f')}"/>`);
  parts.push(box(10.62, 10.62, 0.36, 0.36, 46, '#ffffff', g + 2));
  for (const z of [10, 26]) parts.push(box(10.61, 10.61, 0.38, 0.38, 6, '#e03131', g + 2 + z));
  parts.push(box(10.58, 10.58, 0.44, 0.44, 8, '#3a3f4a', g + 48));
  const [lx, ly] = p(10.8, 10.8, g + 54);
  parts.push(`<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4" fill="#ffe08a"/>
<g transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)}) scale(1 .45)"><g class="beam"><polygon points="0,0 160,-22 160,22" fill="#fff3b0" opacity="${night ? 0.55 : 0}"/></g></g>`);

  for (const [a, b, s] of [[6.9, 11.3, 0.8], [8.9, 11.2, 0.7], [0.8, 11.4, 0.7], [3.4, 11.3, 0.8], [11.5, 4.6, 0.7]]) parts.push(tree(a, b, s));

  const tags = [
    ['Launch', ...p(2.4, 8.6, g + 214)],
    ['Artboard', ...p(8.0, 7.9, g + 168)],
    ['Showroom', ...p(10.75, 7.85, g + 92)],
    ['Meadow', ...p(2.6, 2.9, g + 124)],
    ['Moss', ...p(4.8, 1.7, g + 108)],
    ['tectra', ...p(8.5, 2.3, g + 336)],
    ['Island', ...p(10.8, 10.8, g + 60), -120, 30],
  ];
  const labels = tags.map(([text, x, y, dx, dy]) => label(text, x, y, t, dx, dy)).join('\n');

  const moveA = p(12.7, 0, 0).map((v, i) => v - p(0, 0, 0)[i]);
  const moveB = p(0, 12.7, 0).map((v, i) => v - p(0, 0, 0)[i]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H - 110}" viewBox="0 30 ${W} ${H - 110}" role="img" aria-label="An isometric city of my projects: the tectra tower, the Launch pad with a rocket, Artboard, Showroom, the Meadow park, the Moss office and Island with a lighthouse.">
<style>
  .label { font: 700 13px/1 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; fill: ${t.ink} }
  .tag { animation: rise .8s both cubic-bezier(.2,.8,.2,1) }
  @keyframes rise { from { opacity: 0; transform: translateY(8px) } }
  .rocket { animation: launch 14s ease-in infinite }
  @keyframes launch { 0%, 52% { transform: translateY(0); opacity: 1 } 78% { transform: translateY(-760px); opacity: 1 } 78.1%, 92% { transform: translateY(0); opacity: 0 } 100% { transform: translateY(0); opacity: 1 } }
  .flame { transform-origin: 0 0; animation: flame 14s linear infinite }
  @keyframes flame { 0%, 44% { transform: scaleY(0) } 50% { transform: scaleY(.6) } 54%, 78% { transform: scaleY(1.6) } 80%, 100% { transform: scaleY(0) } }
  .puff { opacity: 0; transform-box: fill-box; transform-origin: center; animation: puff 14s ease-out infinite }
  @keyframes puff { 0%, 46% { opacity: 0; transform: scale(.2) } 56% { opacity: .9; transform: scale(1.2) } 80% { opacity: .5; transform: scale(2.4) translateY(-6px) } 92%, 100% { opacity: 0; transform: scale(2.8) } }
  .carA { animation: carA 9s linear infinite }
  .carB { animation: carB 12s 2s linear infinite }
  @keyframes carA { from { transform: translate(0, 0) } to { transform: translate(${moveA[0].toFixed(1)}px, ${moveA[1].toFixed(1)}px) } }
  @keyframes carB { from { transform: translate(0, 0) } to { transform: translate(${moveB[0].toFixed(1)}px, ${moveB[1].toFixed(1)}px) } }
  .paint1 { animation: paint 9s steps(1) infinite } .paint2 { animation: paint 9s -3s steps(1) infinite } .paint3 { animation: paint 9s -6s steps(1) infinite }
  @keyframes paint { 0% { fill: #ff2a2a } 33% { fill: #2560e4 } 66% { fill: #22c55e } }
  .petal { opacity: 0; animation: petal 5.6s linear infinite }
  @keyframes petal { 0% { opacity: 0; transform: translate(0, 0) } 10% { opacity: 1 } 100% { opacity: 0; transform: translate(26px, 70px) } }
  .bob { animation: bob 2.4s ease-in-out infinite }
  @keyframes bob { 50% { transform: translateY(-5px) } }
  .beam { transform-origin: 0 0; animation: spin 6s linear infinite }
  @keyframes spin { to { transform: rotate(360deg) } }
  .beacon { animation: flicker 1.6s steps(1) infinite }
  @keyframes flicker { 50% { opacity: .15 } }
  .water { animation: shimmer 3s ease-in-out infinite }
  @keyframes shimmer { 50% { opacity: .82 } }
</style>
${parts.join('\n')}
${labels}
</svg>
`;
}

const phase = phaseNow();
for (const theme of ['dark', 'light']) writeFileSync(new URL(`../assets/city-${theme}.svg`, import.meta.url), city(theme, phase));
console.log(`city written: ${phase}`);
