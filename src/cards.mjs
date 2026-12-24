// Case files: one card per project. The words are written by hand from each project's own code;
// language and date come from GitHub.
import { C, SINE, OUT, n0, n1, n2, random, label, svg } from './style.mjs';

const W = 640, H = 400, ART = 214;

const art = {
  // A wall of time slots. A line passes; one slot opens.
  slots() {
    let g = ''; const pick = [8, 2];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) if (c !== pick[0] || r !== pick[1]) g += `M${40 + c * 47.5} ${36 + r * 40}h34v24h-34z`;
    const x = 40 + pick[0] * 47.5, y = 36 + pick[1] * 40;
    return {
      css: `.ln{animation:ln 7s linear infinite}@keyframes ln{from{transform:translateX(0)}to{transform:translateX(680px)}}
.sl{animation:sl 7s ${OUT} infinite}@keyframes sl{0%,62%{opacity:.25}64%,90%{opacity:1}100%{opacity:.25}}
.rg{opacity:0;transform-origin:${x + 17}px ${y + 12}px;animation:rg 7s ${OUT} infinite}@keyframes rg{0%,62%{opacity:0;transform:scale(.7)}64%{opacity:.9}84%,100%{opacity:0;transform:scale(2.6)}}`,
      defs: `<linearGradient id="ls" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.am}" stop-opacity="0"/><stop offset="1" stop-color="${C.am}" stop-opacity=".22"/></linearGradient>`,
      body: `<path d="${g}" fill="${C.n2}" stroke="${C.fog}" stroke-opacity=".28"/><g class="ln"><rect x="-60" y="20" width="60" height="176" fill="url(#ls)"/><path d="M0 20V196" stroke="${C.hi}" stroke-width="1.5"/></g>
<rect x="${x}" y="${y}" width="34" height="24" fill="${C.n2}" stroke="${C.am}"/><rect class="sl" x="${x}" y="${y}" width="34" height="24" fill="${C.am}"/><rect class="rg" x="${x}" y="${y}" width="34" height="24" fill="none" stroke="${C.hi}" stroke-width="1.5"/>`,
    };
  },
  // A sharp shape that gets softer from left to right, computed with a real separable Gaussian.
  blur() {
    const cols = 40, rows = 13, px = 14; let g = '';
    const src = (x, y) => (Math.abs(((x % 10) + 10) % 10 - 5) + Math.abs(y - 6) < 4.6 ? 1 : 0);
    for (let x = 0; x < cols; x++) {
      const sig = .01 + Math.pow(x / cols, 1.5) * 3.4, k = d => Math.exp(-d * d / (2 * sig * sig));
      let ks = 0; for (let d = -9; d <= 9; d++) ks += k(d);
      for (let y = 0; y < rows; y++) {
        let v = 0; for (let dy = -9; dy <= 9; dy++) { let q = 0; for (let dx = -9; dx <= 9; dx++) q += src(x + dx, y + dy) * k(dx); v += q / ks * k(dy) / ks }
        if (v > .03) g += `<rect x="${40 + x * px}" y="${18 + y * px}" width="${px - 2}" height="${px - 2}" fill-opacity="${n2(v)}"/>`;
      }
    }
    return {
      css: `.pb{animation:pb 9s ${SINE} infinite alternate}@keyframes pb{from{transform:translateX(0)}to{transform:translateX(560px)}}`,
      defs: `<linearGradient id="bg2" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="600" y2="0"><stop offset="0" stop-color="${C.hi}"/><stop offset=".5" stop-color="${C.am}"/><stop offset="1" stop-color="${C.lo}"/></linearGradient>`,
      body: `<g fill="url(#bg2)">${g.replaceAll('<rect ', `<rect fill="url(#bg2)" `)}</g><g class="pb"><path d="M39 10V204" stroke="${C.white}" stroke-opacity=".75" stroke-width="1.5"/><path d="M33 10H45M33 204H45" stroke="${C.white}" stroke-width="1.5"/></g>`,
    };
  },
  // A satellite reads strips of land.
  satellite() {
    const R = random(4); let land = '';
    for (let r = 0; r < 4; r++) { let x = 0; while (x < 660) { const w = n0(R(26, 74)), y = 138 + r * 20, sk = 14, v = R(); land += `<path d="M${x - r * sk} ${y}h${w - 3}l${-sk} 17h${3 - w}z" fill="${v < .16 ? C.am : v < .42 ? C.lo : v < .7 ? C.n4 : C.n3}" fill-opacity="${n2(R(.55, 1))}"/>`; x += w } }
    return {
      css: `.sa{animation:sa 12s ${SINE} infinite alternate}@keyframes sa{from{transform:translate(110px,14px)}50%{transform:translate(320px,0)}to{transform:translate(530px,14px)}}.co{animation:co 3s ${SINE} infinite alternate}@keyframes co{from{opacity:.55}}`,
      defs: `<linearGradient id="cn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.hi}" stop-opacity=".55"/><stop offset="1" stop-color="${C.am}" stop-opacity=".12"/></linearGradient>`,
      body: `${land}<path d="M-10 74Q320 18 650 74" fill="none" stroke="${C.fog}" stroke-opacity=".3" stroke-dasharray="2 7"/>
<g class="sa"><path class="co" d="M0 56L-46 214H46Z" fill="url(#cn)"/><path d="M-9 36h18v18h-18z" fill="${C.text}"/><path d="M-9 45h-7M9 45h7" stroke="${C.text}" stroke-width="2"/><path d="M-46 38h30v14h-30zM16 38h30v14h-30z" fill="${C.n3}" stroke="${C.fog}"/><path d="M-36 38v14M-26 38v14M26 38v14M36 38v14" stroke="${C.fog}" stroke-opacity=".6"/><path d="M0 54v5" stroke="${C.am}" stroke-width="3"/></g>`,
    };
  },
  // Every version of the record stays; the newest lies on top.
  versions() {
    const R = random(9); let b = '';
    for (let i = 0; i < 5; i++) {
      const y = 170 - i * 23, top = i === 4; let line = '', v = 0;
      const p = (u, w) => [n1(112 + u * 292 + w * 124), n1(y + 20 - w * 54 + u * 10)];
      for (let k = 0; k <= 16; k++) { v = Math.max(.12, Math.min(.88, (k ? v : .3) + R(-.13, .17))); line += `${k ? 'L' : 'M'}${p(k / 16, v).join(' ')}` }
      const c = [p(0, 0), p(1, 0), p(1, 1), p(0, 1)].map(q => q.join(' ')).join('L');
      b += `<g class="ve" style="animation-delay:${n2(.2 + i * .16)}s"><g class="fl" style="animation-delay:-${n2(i * .7)}s"><path d="M${c}Z" fill="${top ? C.n3 : C.n2}" fill-opacity="${top ? .96 : .9}" stroke="${top ? C.am : C.fog}" stroke-opacity="${top ? 1 : n2(.4 + i * .1)}"/><path d="${line}" fill="none" stroke="${top ? C.hi : C.fog}" stroke-opacity="${top ? 1 : .6}" stroke-width="${top ? 2.4 : 1.4}" stroke-linejoin="round"/></g></g>`;
    }
    return { css: `.ve{animation:ve 1.6s ${OUT} both}@keyframes ve{from{opacity:0;transform:translateY(-46px)}}.fl{animation:fl 6s ${SINE} infinite alternate}@keyframes fl{to{transform:translateY(-5px)}}`, defs: '', body: b };
  },
  // Five agents pass parcels to each other.
  agents() {
    const p = [[96, 112], [232, 52], [250, 166], [404, 104], [548, 62]], e = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
    let l = '', q = '', n = '', css = `@keyframes mv{0%{opacity:0;transform:none}12%{opacity:1}46%{opacity:1}58%,100%{opacity:0;transform:translate(var(--x),var(--y))}}.mv{animation:mv 6s ${SINE} infinite both}.hl{animation:hl 6s ${SINE} infinite}@keyframes hl{0%,100%{opacity:.12}50%{opacity:.34}}`;
    e.forEach(([a, b], i) => { l += `M${p[a].join(' ')}L${p[b].join(' ')}`; q += `<rect class="mv" x="${p[a][0] - 6}" y="${p[a][1] - 6}" width="12" height="12" fill="${C.am}" style="--x:${p[b][0] - p[a][0]}px;--y:${p[b][1] - p[a][1]}px;animation-delay:${n1([0, 1.4, 2.4, 3.8, 5][i])}s"/>` });
    p.forEach(([x, y], i) => { const r = i === 3 ? 25 : 19, k = r * .42; n += `<circle class="hl" style="animation-delay:-${i * 1.1}s" cx="${x}" cy="${y}" r="${r * 1.9}" fill="${C.am}" fill-opacity=".5"/><path d="M${x - k} ${y - r}h${n1(2 * k)}L${x + r} ${n1(y - k)}v${n1(2 * k)}L${n1(x + k)} ${y + r}h${n1(-2 * k)}L${x - r} ${n1(y + k)}v${n1(-2 * k)}Z" fill="${C.n2}" stroke="${i === 3 ? C.am : C.fog}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="${i === 3 ? 6 : 4}" fill="${i === 3 ? C.hi : C.fog}"/>` });
    return { css, defs: '', body: `<path d="${l}" stroke="${C.fog}" stroke-opacity=".38" stroke-width="1.4" stroke-dasharray="3 6"/>${n.replace(/<circle class="hl"[^>]*>/g, m => m)}${q}` };
  },
  // Two mushrooms, one lamp. Only one of them is safe.
  mushroom() {
    const m = (x, k, c, w, spots) => `<g transform="translate(${x} 34) scale(${k})" fill="${C.n2}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"><path d="M-20 76L-16 150L-28 166H28L16 150L20 76Z"/><path d="M-82 78L-70 42L-36 10H36L70 42L82 78L64 88H-64Z"/><path d="M-50 88L-20 76M-26 88L-10 77M0 88V77M26 88L10 77M50 88L20 76" stroke-opacity=".6"/>${spots ? `<path d="M-44 44h14l6 8-6 8h-14l-6-8zM-6 24h14l6 8-6 8H-6l-6-8zM32 48h12l6 8-6 8H32l-6-8z" fill="${c}" fill-opacity=".85" stroke="none"/>` : ''}</g>`;
    const R = random(12); let sp = '';
    for (let i = 0; i < 16; i++) sp += `<circle class="so" style="animation-delay:-${n1(R(0, 9))}s" cx="${n0(R(356, 520))}" cy="${n0(R(128, 160))}" r="${n1(R(1.2, 2.4))}"/>`;
    return {
      css: `.so{opacity:0;animation:so 9s linear infinite}@keyframes so{0%{opacity:0;transform:none}20%{opacity:.8}100%{opacity:0;transform:translate(26px,-96px)}}.gw{animation:gw 5s ${SINE} infinite alternate}@keyframes gw{from{opacity:.55}}`,
      defs: `<radialGradient id="gm"><stop offset="0" stop-color="${C.am}" stop-opacity=".34"/><stop offset="1" stop-color="${C.am}" stop-opacity="0"/></radialGradient>`,
      body: `<ellipse class="gw" cx="438" cy="110" rx="190" ry="120" fill="url(#gm)"/><path d="M60 201H580" stroke="${C.fog}" stroke-opacity=".35"/>${m(206, 1, C.fog, 1.6, false)}${m(438, 1, C.am, 2, true)}<g fill="${C.hi}">${sp}</g>`,
    };
  },
};

export const CASES = [
  { file: 'case-slot-watcher', repo: 'wedding-slot-watcher', art: 'slots', title: 'Slot watcher', text: ['Checks a booking page about once a minute', 'and raises the alarm when a slot opens.'] },
  { file: 'case-gaussian-blur', repo: 'parallel-image-processing-gaussian-blur', art: 'blur', title: 'Gaussian blur', text: ['One image blur, three ways: step by step,', 'with OpenMP threads, with MPI processes.'] },
  { file: 'case-spark-ml', repo: 'bda-spark-ml', art: 'satellite', title: 'Land from above', text: ['Sorts land cover from synthetic satellite', 'bands with Spark and Dask. Team of two.'] },
  { file: 'case-nasdaq-warehouse', repo: 'nasdaq-cassandra-dw-fin-api', art: 'versions', title: 'Market archive', text: ['Market data that keeps every old version.', 'Built with FastAPI and Cassandra.'] },
  { file: 'case-delivery-agents', repo: 'multi-agent-idcn', art: 'agents', title: 'Delivery agents', text: ['Five agents handle orders, stock and', 'deliveries in a simulation. Team of two.'] },
  { file: 'case-mushrooms', repo: 'data-mining-mushroom-classification', art: 'mushroom', title: 'Safe to eat?', text: ['Tells edible mushrooms from poisonous', 'ones with CatBoost. Team of two.'] },
];

export function card(c, i, repo) {
  const a = art[c.art](), meta = `${repo.language ?? 'mixed'}`.toUpperCase(), date = repo.pushed_at.slice(0, 7);
  return svg({
    w: W, h: H, r: 16, title: c.repo, desc: c.text.join(' '),
    defs: `${a.defs}<linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.n2}"/><stop offset=".56" stop-color="${C.n1}"/><stop offset="1" stop-color="${C.ink}"/></linearGradient><clipPath id="ar"><rect width="${W}" height="${ART}"/></clipPath>`, css: a.css,
    body: `<rect width="${W}" height="${H}" fill="url(#cb)"/><g clip-path="url(#ar)">${a.body}</g><path d="M0 ${ART}H${W}" stroke="${C.fog}" stroke-opacity=".16"/>
${label(`0${i + 1}`, 36, 262, 22, C.am, { w: 10 })}${label(c.title, 90, 262, 22, C.white, { w: 10 })}
${label(c.text[0], 36, 302, 13, C.text, { track: 28 })}${label(c.text[1], 36, 328, 13, C.text, { track: 28 })}
${label(meta, 36, 370, 11, C.mute)}${label(`updated ${date}`, W - 36, 370, 11, C.mute, { end: true })}`,
  });
}
