import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire(process.env.SIMPLE_ICONS ?? import.meta.url);
const icons = require('simple-icons');

const LINKEDIN =
  'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z';
const GLOBE =
  'M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm7.9 7h-3.3a17 17 0 0 0-1.4-4.3A10 10 0 0 1 19.9 7zM12 2.1c.9 1.2 1.7 2.9 2.2 4.9H9.8c.5-2 1.3-3.7 2.2-4.9zM2.4 14a10 10 0 0 1 0-4h3.8a19 19 0 0 0 0 4H2.4zm.9 2h3.3c.3 1.6.8 3 1.4 4.3A10 10 0 0 1 3.3 16zM6.6 7H3.3a10 10 0 0 1 4.7-4.3C7.4 4 6.9 5.4 6.6 7zM12 21.9c-.9-1.2-1.7-2.9-2.2-4.9h4.4c-.5 2-1.3 3.7-2.2 4.9zM14.5 14h-5a17 17 0 0 1 0-4h5a17 17 0 0 1 0 4zm.7 6.3c.6-1.3 1.1-2.7 1.4-4.3h3.3a10 10 0 0 1-4.7 4.3zm2.6-6.3a19 19 0 0 0 0-4h3.8a10 10 0 0 1 0 4h-3.8z';

export const CONTACTS = [
  { id: 'site', label: 'tectra-ng.com', path: GLOBE, color: '#ff2a2a' },
  { id: 'telegram', label: 'Telegram', path: icons.siTelegram.path, color: `#${icons.siTelegram.hex}` },
  { id: 'linkedin', label: 'LinkedIn', path: LINKEDIN, color: '#0A66C2' },
  { id: 'instagram', label: 'Instagram', path: icons.siInstagram.path, color: `#${icons.siInstagram.hex}` },
  { id: 'gmail', label: 'Email', path: icons.siGmail.path, color: `#${icons.siGmail.hex}` },
];
const THEMES = {
  dark: { pill: '#151a23', edge: '#2d3545', ink: '#e6edf3' },
  light: { pill: '#ffffff', edge: '#d0d7de', ink: '#1f2328' },
};

function pill(contact, name) {
  const t = THEMES[name];
  const width = 58 + contact.label.length * 8.6;
  const height = 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width.toFixed(0)}" height="${height}" viewBox="0 0 ${width.toFixed(0)} ${height}" role="img" aria-label="${contact.label}">
<style>
  .label { font: 600 15px/1 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; fill: ${t.ink} }
  .shine { animation: shine 5s ease-in-out infinite }
  @keyframes shine { 0%, 70% { transform: translateX(-80px) } 100% { transform: translateX(${(width + 40).toFixed(0)}px) } }
</style>
<defs>
  <clipPath id="r"><rect width="${width.toFixed(0)}" height="${height}" rx="22"/></clipPath>
  <linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="${name === 'dark' ? 0.09 : 0.5}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<g clip-path="url(#r)">
  <rect x="0.5" y="0.5" width="${(width - 1).toFixed(0)}" height="${height - 1}" rx="21.5" fill="${t.pill}" stroke="${t.edge}"/>
  <polygon class="shine" points="16,0 66,0 50,${height} 0,${height}" fill="url(#g)"/>
  <g transform="translate(16 12) scale(0.84)"><path d="${contact.path}" fill="${contact.color}"/></g>
  <text x="46" y="27.5" class="label">${contact.label}</text>
</g>
</svg>
`;
}

for (const contact of CONTACTS) {
  for (const name of Object.keys(THEMES)) {
    writeFileSync(new URL(`../assets/contact-${contact.id}-${name}.svg`, import.meta.url), pill(contact, name));
  }
}
console.log('contacts written');
