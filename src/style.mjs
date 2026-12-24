// Shared look: one night palette, one hand-drawn typeface, one motion language.
export const C = { ink: '#05070a', n1: '#090d12', n2: '#111921', n3: '#1c2831', n4: '#2f414d', fog: '#8fa9b8', mute: '#7f8d99', text: '#dfe5ea', white: '#f4f6f8', hi: '#ffe2ae', am: '#f6a83c', lo: '#8a5a1c' };
export const SINE = 'cubic-bezier(.37,0,.63,1)', OUT = 'cubic-bezier(.16,1,.3,1)';
export const n0 = Math.round, n1 = v => +v.toFixed(1), n2 = v => +v.toFixed(2);

// Seeded, so the same data always gives the same file.
export const random = seed => { let s = seed; const r = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; return (a = 0, b = 1) => a + r() * (b - a) };
const noise = seed => {
  const p = [...Array(512)].map((_, i) => { const x = Math.sin((i + 1) * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x) });
  return x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return p[i & 511] * (1 - u) + p[(i + 1) & 511] * u };
};
export const fbm = seed => { const n = noise(seed); return x => n(x) * .55 + n(x * 2.1 + 9) * .28 + n(x * 4.3 + 31) * .17 };

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Own typeface: single line, 45 degree cuts, every glyph 62 wide and 100 high.
export const G={A:'M0 100V28L28 0H34L62 28V100M0 64H62',B:'M0 48H44L58 34V16L42 0H0V100H44L62 82V66L44 48',C:'M62 20L42 0H20L0 20V80L20 100H42L62 80',D:'M0 0H46L62 16V84L46 100H0Z',E:'M60 0H0V100H60M0 50H46',F:'M60 0H0V100M0 50H46',G:'M62 20L42 0H20L0 20V80L20 100H42L62 80V54H36',H:'M0 0V100M62 0V100M0 50H62',I:'M10 0H52M31 0V100M10 100H52',J:'M62 0V80L42 100H20L0 80',K:'M0 0V100M0 50H10L58 2V0M10 50L58 98V100',L:'M0 0V100H60',M:'M0 100V0L31 31L62 0V100',N:'M0 100V0L62 100V0',O:'M24 0H38L62 24V76L38 100H24L0 76V24Z',P:'M0 100V0H42L62 20V38L42 58H0',Q:'M20 0H42L62 20V80L42 100H20L0 80V20ZM40 76L64 100',R:'M0 100V0H42L62 20V38L42 58H0M34 58L62 86V100',S:'M62 18L44 0H18L0 18V32L18 50H44L62 68V82L44 100H18L0 82',T:'M0 0H62M31 0V100',U:'M0 0V90L10 100H52L62 90V0',V:'M0 0V16L31 100L62 16V0',W:'M0 0V100L31 69L62 100V0',X:'M0 0V19L62 81V100M62 0V19L0 81V100',Y:'M0 0V22L31 53L62 22V0M31 53V100',Z:'M0 0H62V16L0 84V100H62',
0:'M20 0H42L62 20V80L42 100H20L0 80V20ZM31 38V62',1:'M8 20L28 0H31V100M8 100H54',2:'M0 18L18 0H44L62 18V38L0 100H62',3:'M0 16L16 0H46L62 16V36L48 50H22M48 50L62 64V84L46 100H16L0 84',4:'M46 100V0L0 60V72H62',5:'M58 0H0V44H42L62 64V80L42 100H18L0 82',6:'M52 0H30L0 30V82L18 100H44L62 82V62L44 44H0',7:'M0 0H62V16L26 56V100',8:'M18 50L4 36V14L18 0H44L58 14V36L44 50H18L0 68V82L18 100H44L62 82V68L44 50',9:'M10 100H32L62 70V18L44 0H18L0 18V38L18 56H62',
'-':'M12 50H50','#':'M24 8L14 92M48 8L38 92M6 34H60M2 66H56','.':'M31 97V100',':':'M31 28V31M31 72V75','/':'M4 100L58 0','>':'M12 18L44 50L12 82','+':'M31 22V78M3 50H59',',':'M31 95V98L25 110','(':'M42 0L26 16V84L42 100',')':'M20 0L36 16V84L20 100',_:'M0 100H62',"'":'M31 0V16','?':'M0 18L18 0H44L62 18V34L46 50H31V66M31 97V100','%':'M58 0L4 100M4 6H16V20H4ZM46 80H58V94H46Z'};

const NAMES = { '#': 'ha', '-': 'dash', '.': 'dot', ':': 'col', '/': 'sl', '>': 'gt', '+': 'pl', ',': 'com', '(': 'lp', ')': 'rp', _: 'un', "'": 'ap', '%': 'pc', '?': 'qm' };
const gid = c => 'g' + (NAMES[c] || c);
let used = new Set();
// Text we do not control (pull request titles) is reduced to the glyphs that exist.
export const plain = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().split('').map(c => c in G ? c : ' ').join('').replace(/ +/g, ' ').trim();
export const clip = (t, n) => { t = plain(t); return t.length > n ? t.slice(0, n - 2).trimEnd() + '..' : t };

export const TRACK = 34;
export const labelW = (t, size, track = TRACK) => (t.length * (62 + track) - track) * size / 100;
// Small text. x,y is the baseline start; size is the cap height. o.delay types it letter by letter.
export const label = (t, x, y, size, fill, o = {}) => {
  const adv = 62 + (o.track ?? TRACK); let b = '';
  t = t.toUpperCase();
  if (o.end) x -= labelW(t, size, o.track);
  [...t].forEach((c, i) => {
    if (c === ' ') return;
    if (!(c in G)) throw new Error(`No glyph for "${c}" in "${t}"`);
    used.add(c);
    b += `<use href="#${gid(c)}" x="${i * adv}"${o.delay != null ? ` class="k" style="animation-delay:${n2(o.delay + i * (o.step ?? .04))}s"` : ''}/>`;
  });
  return `<g class="t" transform="translate(${n1(x)} ${n1(y - size)}) scale(${+(size / 100).toFixed(4)})" stroke="${fill}" stroke-width="${o.w ?? 12}">${b}</g>`;
};
// Large lettering that draws itself.
export const word = (t, gap, delay) => {
  let x = 0, d = '';
  [...t].forEach((c, i) => {
    const at = extra => `pathLength="1" class="dr" style="animation-delay:${n2(delay + i * .1 + extra)}s" transform="translate(${x})"`;
    d += `<path ${at(0)} d="${G[c === 'Ă' ? 'A' : c]}"/>`;
    if (c === 'Ă') d += `<path ${at(.5)} d="M16 -40L25 -31H37L46 -40"/>`;
    x += 62 + gap;
  });
  return { d, w: x - gap };
};
// Terminal lines: [[text, colour], ...] per line, with a cursor that types and then breathes.
export const terminal = (lines, x, y, size, lh, start) => {
  let t = start, b = ''; const adv = (62 + TRACK) / 100 * size, st = .045;
  lines.forEach((l, i) => {
    let col = 0; const n = l.reduce((a, p) => a + p[0].length, 0), Y = y + i * lh, last = i === lines.length - 1, dur = n * st;
    for (const p of l) { b += label(p[0], x + col * adv, Y, size, p[1], { delay: t + col * st, step: st }); col += p[0].length }
    b += `<rect x="${n1(x + (last ? n * adv : 0))}" y="${n1(Y - size * 1.12)}" width="${n1(size * .62)}" height="${n1(size * 1.24)}" fill="${C.am}" ` + (last
      ? `style="animation:on .01s ${n2(t)}s both,cx ${n2(dur)}s ${n2(t)}s steps(${n}) backwards,bk 1.2s ${n2(t + dur)}s ease-in-out infinite;--w:${n1(-n * adv)}px"/>`
      : `opacity="0" style="animation:hop ${n2(dur)}s ${n2(t)}s steps(${n});--w:${n1(n * adv)}px"/>`);
    t += dur + .22;
  });
  return b;
};

const CSS = `.t{fill:none;stroke-linecap:square;stroke-miterlimit:3}
.dr{stroke-dasharray:1 1.2;animation:dr 1.5s ${OUT} both}@keyframes dr{0%{stroke-dashoffset:1.1;opacity:0}12%{opacity:1}100%{stroke-dashoffset:0}}
.k{animation:on .01s both}@keyframes on{from{opacity:0}}@keyframes hop{from{opacity:1;transform:none}to{opacity:1;transform:translateX(var(--w))}}@keyframes cx{from{transform:translateX(var(--w))}}@keyframes bk{0%,45%{opacity:1}55%,95%{opacity:.12}}
.up{animation:up 1.4s ${OUT} both}@keyframes up{from{opacity:0;transform:translateY(10px)}}`;
// Reduced motion comes last and wins: everything rests in its finished state.
const STILL = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';

export const svg = ({ w, h, title, desc, defs = '', css = '', body, r = 18 }) => {
  const gl = [...used].sort().map(c => `<path id="${gid(c)}" d="${G[c]}"/>`).join(''); used = new Set();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="ti de"><title id="ti">${esc(title)}</title><desc id="de">${esc(desc)}</desc><style>${CSS}${css}${STILL}</style><defs><clipPath id="card"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>${gl}${defs}</defs><g clip-path="url(#card)">${body}</g><rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="${r - .7}" fill="none" stroke="${C.fog}" stroke-opacity=".16" stroke-width="1.5"/></svg>\n`;
};
// Section headings sit on GitHub's own background, so they have no card.
export const heading = (t, light) => {
  const w = n0(labelW(t, 15) + 32), b = label('>', 2, 21, 15, light ? '#a8650a' : C.am) + label(t, 28, 21, 15, light ? '#1f2328' : C.text);
  const gl = [...used].sort().map(c => `<path id="${gid(c)}" d="${G[c]}"/>`).join(''); used = new Set();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 28" width="${w}" height="28" role="img"><title>${esc(t)}</title><style>.t{fill:none;stroke-linecap:square;stroke-miterlimit:3}</style><defs>${gl}</defs>${b}</svg>\n`;
};
