/**
 * Crisp, circular SVG flags matching the app's dark minimalist aesthetic.
 * Using inline SVGs guarantees consistent rendering across macOS, Windows, iOS, and Android.
 */

function euStars() {
  const stars = [];
  const cx = 32;
  const cy = 32;
  const radius = 19;
  for (let i = 0; i < 12; i += 1) {
    const angle = (i * 30 - 90) * (Math.PI / 180);
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    stars.push(
      `<polygon points="0,-3.4 0.9,-1.0 3.4,-1.0 1.4,0.6 2.1,3.1 0,1.6 -2.1,3.1 -1.4,0.6 -3.4,-1.0 -0.9,-1.0" fill="#FFCC00" transform="translate(${x.toFixed(2)},${y.toFixed(2)})"/>`
    );
  }
  return stars.join('');
}

function taiwanSun() {
  const cx = 20;
  const cy = 19;
  const outer = 10.2;
  const inner = 5.4;
  const points = [];
  for (let i = 0; i < 24; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (i * 15 - 90) * (Math.PI / 180);
    points.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return `
    <polygon points="${points.join(' ')}" fill="#FFFFFF"/>
    <circle cx="${cx}" cy="${cy}" r="5.6" fill="#000095"/>
    <circle cx="${cx}" cy="${cy}" r="4.5" fill="#FFFFFF"/>
  `;
}

function usStripes() {
  let out = '<rect width="64" height="64" fill="#FFFFFF"/>';
  const stripeH = 64 / 13;
  for (let i = 0; i < 13; i += 2) {
    out += `<rect y="${(i * stripeH).toFixed(2)}" width="64" height="${stripeH.toFixed(2)}" fill="#B22234"/>`;
  }
  out += '<rect width="34" height="34.5" fill="#3C3B6E"/>';
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const x = 6 + c * 5.8;
      const y = 6 + r * 5.8;
      out += `<circle cx="${x}" cy="${y}" r="1.2" fill="#FFFFFF"/>`;
    }
  }
  return out;
}

const FLAG_BODIES = {
  EUR: () => `<rect width="64" height="64" fill="#003399"/>${euStars()}`,
  TWD: () => `
    <rect width="64" height="64" fill="#FE0000"/>
    <rect width="36" height="34" fill="#000095"/>
    ${taiwanSun()}
  `,
  USD: () => usStripes(),
  JPY: () => `
    <rect width="64" height="64" fill="#FFFFFF"/>
    <circle cx="32" cy="32" r="16" fill="#BC002D"/>
  `,
  KRW: () => `
    <rect width="64" height="64" fill="#FFFFFF"/>
    <g transform="rotate(-30 32 32)">
      <path d="M18,32 A14,14 0 0,1 46,32 A7,7 0 0,1 32,32 A7,7 0 0,0 18,32 Z" fill="#CD2E3A"/>
      <path d="M46,32 A14,14 0 0,1 18,32 A7,7 0 0,1 32,32 A7,7 0 0,0 46,32 Z" fill="#0047A0"/>
    </g>
    <g stroke="#111111" stroke-width="2.2">
      <line x1="12" y1="18" x2="18" y2="12"/><line x1="14.5" y1="20.5" x2="20.5" y2="14.5"/>
      <line x1="46" y1="12" x2="52" y2="18"/><line x1="43.5" y1="14.5" x2="49.5" y2="20.5"/>
      <line x1="12" y1="46" x2="18" y2="52"/><line x1="14.5" y1="43.5" x2="20.5" y2="49.5"/>
      <line x1="46" y1="52" x2="52" y2="46"/><line x1="43.5" y1="49.5" x2="49.5" y2="43.5"/>
    </g>
  `,
  GBP: () => `
    <rect width="64" height="64" fill="#012169"/>
    <path d="M0,0 L64,64 M64,0 L0,64" stroke="#FFFFFF" stroke-width="11"/>
    <path d="M0,0 L64,64 M64,0 L0,64" stroke="#C8102E" stroke-width="5"/>
    <path d="M32,0 V64 M0,32 H64" stroke="#FFFFFF" stroke-width="16"/>
    <path d="M32,0 V64 M0,32 H64" stroke="#C8102E" stroke-width="9"/>
  `,
  CNY: () => `
    <rect width="64" height="64" fill="#DE2910"/>
    <polygon points="18,12 20.2,18.4 27,18.4 21.5,22.4 23.6,28.8 18,24.8 12.4,28.8 14.5,22.4 9,18.4 15.8,18.4" fill="#FFDE00"/>
    <circle cx="31" cy="13" r="2.1" fill="#FFDE00"/>
    <circle cx="35" cy="19" r="2.1" fill="#FFDE00"/>
    <circle cx="35" cy="26" r="2.1" fill="#FFDE00"/>
    <circle cx="31" cy="31" r="2.1" fill="#FFDE00"/>
  `,
  HKD: () => `
    <rect width="64" height="64" fill="#DE2910"/>
    <g fill="#FFFFFF" transform="translate(32,32)">
      <ellipse cx="0" cy="-11" rx="4.2" ry="8.5" transform="rotate(0)"/>
      <ellipse cx="0" cy="-11" rx="4.2" ry="8.5" transform="rotate(72)"/>
      <ellipse cx="0" cy="-11" rx="4.2" ry="8.5" transform="rotate(144)"/>
      <ellipse cx="0" cy="-11" rx="4.2" ry="8.5" transform="rotate(216)"/>
      <ellipse cx="0" cy="-11" rx="4.2" ry="8.5" transform="rotate(288)"/>
      <circle cx="0" cy="0" r="3.5" fill="#DE2910"/>
    </g>
  `,
  SGD: () => `
    <rect width="64" height="32" fill="#EF3340"/>
    <rect y="32" width="64" height="32" fill="#FFFFFF"/>
    <circle cx="22" cy="17" r="9" fill="#FFFFFF"/>
    <circle cx="25.5" cy="17" r="7.5" fill="#EF3340"/>
    <circle cx="30" cy="13" r="1.4" fill="#FFFFFF"/>
    <circle cx="34" cy="16" r="1.4" fill="#FFFFFF"/>
    <circle cx="32.5" cy="21" r="1.4" fill="#FFFFFF"/>
    <circle cx="27.5" cy="21" r="1.4" fill="#FFFFFF"/>
    <circle cx="26" cy="16" r="1.4" fill="#FFFFFF"/>
  `,
  AUD: () => `
    <rect width="64" height="64" fill="#00008B"/>
    <g transform="scale(0.54)">
      <rect width="64" height="64" fill="#012169"/>
      <path d="M0,0 L64,64 M64,0 L0,64" stroke="#FFFFFF" stroke-width="11"/>
      <path d="M0,0 L64,64 M64,0 L0,64" stroke="#C8102E" stroke-width="5"/>
      <path d="M32,0 V64 M0,32 H64" stroke="#FFFFFF" stroke-width="16"/>
      <path d="M32,0 V64 M0,32 H64" stroke="#C8102E" stroke-width="9"/>
    </g>
    <circle cx="19" cy="48" r="4.2" fill="#FFFFFF"/>
    <circle cx="48" cy="18" r="2.4" fill="#FFFFFF"/>
    <circle cx="42" cy="30" r="2.4" fill="#FFFFFF"/>
    <circle cx="53" cy="29" r="2.4" fill="#FFFFFF"/>
    <circle cx="47" cy="45" r="2.8" fill="#FFFFFF"/>
  `,
  CAD: () => `
    <rect width="64" height="64" fill="#FFFFFF"/>
    <rect width="17" height="64" fill="#D80621"/>
    <rect x="47" width="17" height="64" fill="#D80621"/>
    <polygon points="32,16 35,25 42,23 39,29 44,32 36,36 38,41 33,40 33,48 31,48 31,40 26,41 28,36 20,32 25,29 22,23 29,25" fill="#D80621"/>
  `,
  CHF: () => `
    <rect width="64" height="64" fill="#D52B1E"/>
    <rect x="26" y="14" width="12" height="36" fill="#FFFFFF"/>
    <rect x="14" y="26" width="36" height="12" fill="#FFFFFF"/>
  `,
  THB: () => `
    <rect width="64" height="64" fill="#A51931"/>
    <rect y="11" width="64" height="42" fill="#F4F5F8"/>
    <rect y="21" width="64" height="22" fill="#2D2A4A"/>
  `,
  VND: () => `
    <rect width="64" height="64" fill="#DA251D"/>
    <polygon points="32,14 36.2,26.8 49.6,26.8 38.7,34.7 42.9,47.5 32,39.6 21.1,47.5 25.3,34.7 14.4,26.8 27.8,26.8" fill="#FFFF00"/>
  `,
  MYR: () => `
    <rect width="64" height="64" fill="#FFFFFF"/>
    <rect y="0" width="64" height="8" fill="#CC0001"/>
    <rect y="16" width="64" height="8" fill="#CC0001"/>
    <rect y="32" width="64" height="8" fill="#CC0001"/>
    <rect y="48" width="64" height="8" fill="#CC0001"/>
    <rect width="36" height="34" fill="#010066"/>
    <circle cx="19" cy="18" r="8" fill="#FFCC00"/>
    <circle cx="22" cy="18" r="6.5" fill="#010066"/>
    <circle cx="26" cy="18" r="3.2" fill="#FFCC00"/>
  `,
  PHP: () => `
    <rect width="64" height="32" fill="#0038A8"/>
    <rect y="32" width="64" height="32" fill="#CE1126"/>
    <polygon points="0,0 32,32 0,64" fill="#FFFFFF"/>
    <circle cx="13" cy="32" r="5.2" fill="#FCD116"/>
  `,
  IDR: () => `
    <rect width="64" height="32" fill="#CE1126"/>
    <rect y="32" width="64" height="32" fill="#FFFFFF"/>
  `,
  NZD: () => `
    <rect width="64" height="64" fill="#00247D"/>
    <g transform="scale(0.54)">
      <rect width="64" height="64" fill="#012169"/>
      <path d="M0,0 L64,64 M64,0 L0,64" stroke="#FFFFFF" stroke-width="11"/>
      <path d="M0,0 L64,64 M64,0 L0,64" stroke="#C8102E" stroke-width="5"/>
      <path d="M32,0 V64 M0,32 H64" stroke="#FFFFFF" stroke-width="16"/>
      <path d="M32,0 V64 M0,32 H64" stroke="#C8102E" stroke-width="9"/>
    </g>
    <circle cx="48" cy="19" r="3" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.2"/>
    <circle cx="42" cy="31" r="3" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.2"/>
    <circle cx="53" cy="30" r="2.7" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.2"/>
    <circle cx="47" cy="46" r="3.3" fill="#CC142B" stroke="#FFFFFF" stroke-width="1.2"/>
  `,
  INR: () => `
    <rect width="64" height="21.5" fill="#FF9933"/>
    <rect y="21.5" width="64" height="21" fill="#FFFFFF"/>
    <rect y="42.5" width="64" height="21.5" fill="#138808"/>
    <circle cx="32" cy="32" r="7" fill="none" stroke="#000080" stroke-width="2"/>
    <circle cx="32" cy="32" r="1.8" fill="#000080"/>
  `,
  MOP: () => `
    <rect width="64" height="64" fill="#00785E"/>
    <path d="M32,20 C36,27 36,34 32,39 C28,34 28,27 32,20 Z" fill="#FFFFFF"/>
    <path d="M22,27 C27,31 29,36 28,40 C22,38 19,33 22,27 Z" fill="#FFFFFF"/>
    <path d="M42,27 C37,31 35,36 36,40 C42,38 45,33 42,27 Z" fill="#FFFFFF"/>
    <rect x="18" y="42" width="28" height="3" rx="1.5" fill="#FFFFFF"/>
    <circle cx="32" cy="14" r="2.3" fill="#FFDE00"/>
  `,
  SEK: () => `
    <rect width="64" height="64" fill="#006AA7"/>
    <rect x="20" width="11" height="64" fill="#FECC02"/>
    <rect y="26.5" width="64" height="11" fill="#FECC02"/>
  `,
  NOK: () => `
    <rect width="64" height="64" fill="#BA0C2F"/>
    <rect x="19" width="14" height="64" fill="#FFFFFF"/>
    <rect y="25" width="64" height="14" fill="#FFFFFF"/>
    <rect x="22" width="8" height="64" fill="#00205B"/>
    <rect y="28" width="64" height="8" fill="#00205B"/>
  `,
  DKK: () => `
    <rect width="64" height="64" fill="#C60C30"/>
    <rect x="20" width="10" height="64" fill="#FFFFFF"/>
    <rect y="27" width="64" height="10" fill="#FFFFFF"/>
  `,
  PLN: () => `
    <rect width="64" height="32" fill="#FFFFFF"/>
    <rect y="32" width="64" height="32" fill="#DC143C"/>
  `,
  CZK: () => `
    <rect width="64" height="32" fill="#FFFFFF"/>
    <rect y="32" width="64" height="32" fill="#D7141A"/>
    <polygon points="0,0 34,32 0,64" fill="#11457E"/>
  `,
  HUF: () => `
    <rect width="64" height="21.5" fill="#CE2939"/>
    <rect y="21.5" width="64" height="21" fill="#FFFFFF"/>
    <rect y="42.5" width="64" height="21.5" fill="#477050"/>
  `,
  MXN: () => `
    <rect width="21.5" height="64" fill="#006847"/>
    <rect x="21.5" width="21" height="64" fill="#FFFFFF"/>
    <rect x="42.5" width="21.5" height="64" fill="#CE1126"/>
    <circle cx="32" cy="32" r="5" fill="#8B5A2B"/>
  `,
  BRL: () => `
    <rect width="64" height="64" fill="#009B3A"/>
    <polygon points="32,12 54,32 32,52 10,32" fill="#FFDF00"/>
    <circle cx="32" cy="32" r="10.5" fill="#002776"/>
    <path d="M22,30 Q32,26 42,33" fill="none" stroke="#FFFFFF" stroke-width="2.2"/>
  `,
  TRY: () => `
    <rect width="64" height="64" fill="#E30A17"/>
    <circle cx="27" cy="32" r="12" fill="#FFFFFF"/>
    <circle cx="30.5" cy="32" r="9.6" fill="#E30A17"/>
    <polygon points="43,26 44.5,30.5 49,30.5 45.3,33.2 46.7,37.7 43,35 39.3,37.7 40.7,33.2 37,30.5 41.5,30.5" fill="#FFFFFF"/>
  `,
  AED: () => `
    <rect width="64" height="21.5" fill="#00732F"/>
    <rect y="21.5" width="64" height="21" fill="#FFFFFF"/>
    <rect y="42.5" width="64" height="21.5" fill="#000000"/>
    <rect width="18" height="64" fill="#FF0000"/>
  `,
  SAR: () => `
    <rect width="64" height="64" fill="#006C35"/>
    <rect x="16" y="25" width="32" height="5" rx="2" fill="#FFFFFF"/>
    <rect x="18" y="36" width="28" height="2.8" rx="1.4" fill="#FFFFFF"/>
  `,
  ZAR: () => `
    <rect width="64" height="32" fill="#E03C31"/>
    <rect y="32" width="64" height="32" fill="#001489"/>
    <path d="M0,0 L28,28 H64 V36 H28 L0,64 Z" fill="#FFFFFF"/>
    <path d="M0,5 L26,30 H64 V34 H26 L0,59 Z" fill="#007749"/>
    <polygon points="0,12 18,32 0,52" fill="#FFB81C"/>
    <polygon points="0,17 13,32 0,47" fill="#000000"/>
  `,
};

let clipCounter = 0;

export function renderFlagSvg(code, size = 44) {
  clipCounter += 1;
  const clipId = `flag-clip-${code}-${clipCounter}`;
  const body = FLAG_BODIES[code]
    ? FLAG_BODIES[code]()
    : `
      <rect width="64" height="64" fill="#3B4252"/>
      <text x="32" y="38" text-anchor="middle" fill="#ECEFF4" font-size="18" font-weight="700" font-family="system-ui, sans-serif">${code}</text>
    `;

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" class="flag-svg">
      <defs>
        <clipPath id="${clipId}">
          <circle cx="32" cy="32" r="30.5"/>
        </clipPath>
      </defs>
      <g clip-path="url(#${clipId})">${body}</g>
      <circle cx="32" cy="32" r="30.5" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>
    </svg>
  `;
}
