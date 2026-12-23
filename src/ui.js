import portrait from './img/portrait.webp';
import laptop from './img/laptop.webp';
import wave from './img/wave.webp';
import think from './img/think.webp';
import joy from './img/joy.webp';
import support from './img/support.webp';

const DOGS = { portrait, laptop, wave, think, joy, support };
export const mascot = (pose, cls = '') => `<img class="dog ${cls}" src="${DOGS[pose]}" alt="Шнауцер Academy" draggable="false">`;

const P = {
  home: '<path fill="currentColor" stroke="none" d="M12 3l9 8h-2.5v9h-4.7v-6h-3.600v6H5.500v-9H3z"/>',
  db: '<ellipse cx="12" cy="5.500" rx="7" ry="2.800"/><path d="M5 5.500v13c0 1.600 3.100 2.800 7 2.800s7-1.200 7-2.800v-13M5 12c0 1.600 3.100 2.800 7 2.800s7-1.200 7-2.800"/>',
  book: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v13"/>',
  dumb: '<path d="M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10"/>',
  chart: '<path stroke-width="4" d="M5 20v-6M12 20V9M19 20V4"/>',
  cup: '<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1.500 4 3.500 4.500M17 6h3c0 3-1.500 4-3.500 4.500M12 14v4M8 20h8"/>',
  gear: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" stroke-dasharray="3 2.500" stroke-width="3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  play: '<path fill="currentColor" d="M8 5l11 7-11 7z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7"/>',
  star: '<path fill="currentColor" d="M12 3l2.700 5.600 6.100.8-4.500 4.200 1.100 6-5.400-3-5.400 3 1.100-6L3.200 9.400l6.100-.8z"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 017.500-2"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.500 11v2h7v-2A6 6 0 0012 3z"/>',
};
export const icon = n => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

export const cylinder = `
<svg class="cyl" viewBox="0 0 80 96" aria-hidden="true">
  <defs>
    <linearGradient id="cylSide" x1="0" x2="1">
      <stop offset="0%" stop-color="#087e79"/>
      <stop offset="35%" stop-color="#19aaa0"/>
      <stop offset="70%" stop-color="#45c9bc"/>
      <stop offset="100%" stop-color="#087e79"/>
    </linearGradient>

    <linearGradient id="cylTop" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#a1f3e7"/>
      <stop offset="55%" stop-color="#54d6c9"/>
      <stop offset="100%" stop-color="#20a99f"/>
    </linearGradient>
  </defs>

  ${[58, 36, 14].map(y => `
    <path d="M8 ${y}v20c0 7 14 12 32 12s32-5 32-12V${y}z"
      fill="url(#cylSide)"/>
    <path d="M10 ${y+3}v17c0 5 3 8 7 10"
      fill="none" stroke="#a1f3e7" stroke-width="2" opacity=".55"/>
    <ellipse cx="40" cy="${y}" rx="32" ry="11"
      fill="url(#cylTop)"/>
    <ellipse cx="40" cy="${y}" rx="25" ry="7"
      fill="none" stroke="#d4fff8" stroke-width="1" opacity=".55"/>
    <circle cx="18" cy="${y + 19}" r="3" fill="#d4fff8"/>
  `).join('')}
</svg>`;