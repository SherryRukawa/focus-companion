// One-off icon generator (not part of the app or its dependencies).
// Renders the witch ghost from src/components/Ghost.tsx into PNG app icons.

import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

// Ghost artwork from src/components/Ghost.tsx (witch costume, focus mood).
// viewBox 0 0 220 260.
const GHOST = `
  <g transform="translate(0,0)">
    <path d="M110 18 C60 18 38 62 38 118 L38 210 Q50 196 62 212 Q74 226 86 210 Q98 196 110 212 Q122 196 134 210 Q146 226 158 212 Q170 196 182 210 L182 118 C182 62 160 18 110 18 Z" fill="#f7f4ff" stroke="#cfc4f0" stroke-width="3"/>
    <circle cx="76" cy="128" r="10" fill="#ffb3c7" opacity="0.7"/>
    <circle cx="144" cy="128" r="10" fill="#ffb3c7" opacity="0.7"/>
    <ellipse cx="88" cy="114" rx="8" ry="10" fill="#2b2140"/>
    <ellipse cx="132" cy="114" rx="8" ry="10" fill="#2b2140"/>
    <circle cx="91" cy="110" r="3" fill="#ffffff"/>
    <circle cx="135" cy="110" r="3" fill="#ffffff"/>
    <path d="M78 100 L98 106" stroke="#2b2140" stroke-width="4" stroke-linecap="round"/>
    <path d="M142 100 L122 106" stroke="#2b2140" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="110" cy="138" rx="7" ry="9" fill="#2b2140"/>
    <path d="M110 8 L78 78 Q110 62 142 78 Z" fill="#6d28d9" stroke="#4c1d95" stroke-width="3"/>
    <ellipse cx="110" cy="76" rx="52" ry="12" fill="#6d28d9" stroke="#4c1d95" stroke-width="3"/>
    <path d="M82 58 Q110 46 138 58 L136 68 Q110 56 84 68 Z" fill="#f59e0b"/>
    <rect x="104" y="52" width="12" height="12" rx="2" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>
  </g>`;

function iconSvg(size, ghostHeight, rounded) {
  const scale = ghostHeight / 260;
  const ghostWidth = 220 * scale;
  const tx = (size - ghostWidth) / 2;
  const ty = (size - ghostHeight) / 2;
  const radius = rounded ? Math.round(size * 0.19) : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="#1e1208"/>
  <rect width="${size}" height="${size}" rx="${radius}" fill="none" stroke="#c9a35c" stroke-opacity="0.35" stroke-width="${Math.max(2, size / 96)}"/>
  <g transform="translate(${tx} ${ty}) scale(${scale})">${GHOST}</g>
</svg>`;
}

mkdirSync('public/icons', { recursive: true });

const jobs = [
  { file: 'public/icons/icon-192.png', svg: iconSvg(192, 150, true) },
  { file: 'public/icons/icon-512.png', svg: iconSvg(512, 400, true) },
  { file: 'public/icons/icon-maskable-512.png', svg: iconSvg(512, 290, false) },
];

for (const job of jobs) {
  await sharp(Buffer.from(job.svg)).png().toFile(job.file);
  console.log('wrote', job.file);
}
