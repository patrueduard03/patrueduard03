// Live panels.
import { C, SINE, OUT, n0, n1, n2, random, label, labelW, clip, svg } from './style.mjs';

const LEVEL = ['#131c24', '#5f4117', '#a87224', C.am, C.hi]; // one hue, dark to light
const BG = `<linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.n2}"/><stop offset="1" stop-color="${C.ink}"/></linearGradient>`;
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const num = n => n.toLocaleString('en-US');
// A number on its own, with the thousands comma tucked in.
const figure = (v, x, y, size, fill) => num(v).split(',').map((part, i) => { const b = (i ? label(',', x - size * .29, y, size, fill, { w: 9 }) : ''); if (i) x += size * .32; const g = b + label(part, x, y, size, fill, { w: 9 }); x += labelW(part, size) + size * .1; return g }).join('');

// The year as windows in the dark, one per day, with a bar for every month under it.
export function calendar({ days, weeks, total }, phone) {
  const W = phone ? 640 : 1280, rows = phone ? 2 : 1, per = Math.ceil(weeks.length / rows), left = phone ? 34 : 112, right = phone ? 34 : 60;
  const px = (W - left - right) / per, cw = px * .7, ch = px * .76, top = phone ? 292 : 172, blockH = 7 * px + (phone ? 46 : 0);
  const barH = phone ? 96 : 84, base = n0(top + rows * blockH + 34 + barH), H = base + (phone ? 84 : 78), fs = phone ? 13 : 12;
  const active = days.filter(d => d.count), sorted = active.map(d => d.count).sort((x, y) => x - y), cut = [.25, .5, .75].map(q => sorted[Math.floor(q * (sorted.length - 1))]);
  // Brightness compares a day with the other active days of this year, so one huge day does not dim the rest.
  const level = n => n ? 1 + cut.filter(c => n > c).length : 0;
  const best = days.reduce((m, d) => d.count > m.count ? d : m, days[0]), R = random(6), day = d => `${MONTH[+d.slice(5, 7) - 1]} ${+d.slice(8)}`;
  const months = []; let dark = '', lit = '', names = '', bars = '', lastX = -99, lastRow = -1;
  weeks.forEach((w, i) => {
    const row = Math.floor(i / per), x = left + (i % per) * px, y0 = top + row * blockH;
    for (const d of w) {
      const y = y0 + d.weekday * px, box = `x="${n1(x)}" y="${n1(y)}" width="${n1(cw)}" height="${n1(ch)}"`, l = level(d.count), key = d.date.slice(0, 7);
      if (months.at(-1)?.key !== key) months.push({ key, name: MONTH[+key.slice(5) - 1], x: months.length && d.weekday ? x + px : x, sum: 0 });
      months.at(-1).sum += d.count;
      dark += `M${n1(x)} ${n1(y)}h${n1(cw)}v${n1(ch)}h${n1(-cw)}z`;
      if (l) lit += `<g class="wi" style="animation-delay:${n2(.3 + i * .025 + R(0, .4))}s">${l > 3 ? `<rect class="gl" style="animation-delay:-${n1(R(0, 8))}s" x="${n1(x - px * .8)}" y="${n1(y - px * .8)}" width="${n1(cw + px * 1.6)}" height="${n1(ch + px * 1.6)}" fill="url(#wg)"/>` : ''}<rect ${box} rx="1.5" fill="${LEVEL[l]}"/></g>`;
    }
    const first = w.find(d => d.date.endsWith('-01')) ?? (i % per === 0 ? w[0] : null);
    if (phone && first && (row !== lastRow || x - lastX > 54)) { const m = MONTH[+first.date.slice(5, 7) - 1]; if (x + labelW(m, fs) < W - right + 6) { names += label(m, x, y0 + 7 * px + 22, fs, C.mute); lastX = x; lastRow = row } }
  });
  const top1 = months.reduce((m, x) => x.sum > m.sum ? x : m, months[0]), slot = (W - left - right) / months.length;
  months.forEach((m, i) => {
    // On a wide screen a bar stands right under the days it adds up. On a phone the bars share one row.
    const x = phone ? left + i * slot : m.x, width = (phone ? slot : (months[i + 1]?.x ?? left + per * px) - m.x) - (phone ? 8 : px - cw), h = Math.max(total ? m.sum / top1.sum * barH : 0, 2), v = m.sum < 1000 ? String(m.sum) : `${n1(m.sum / 1000)}K`;
    bars += `<rect class="ba" style="animation-delay:${n2(.6 + i * .07)}s" x="${n1(x)}" y="${n1(base - h)}" width="${n1(width)}" height="${n1(h)}" rx="1.5" fill="${m === top1 && total ? C.am : LEVEL[2]}"/>`;
    if (width >= labelW('Dec', fs)) bars += label(v, x, base - h - 9, fs, m === top1 && total ? C.hi : C.text) + label(m.name, x, base + 24, fs, C.mute);
  });
    const s = [[active.length, `active days of ${days.length}`], [top1.sum, total ? `busiest month, ${top1.name}` : 'busiest month'], [best.count, total ? `best day, ${day(best.date)}` : 'best day']];
  if (phone) s.push([active.length ? n0(total / active.length) : 0, 'per active day']);
  // The small numbers end at the right edge on a wide screen, and stand two by two on a phone.
  let at = W - right + 48; const pos = s.map(([, n]) => labelW(n, fs)).reverse().map(l => at -= l + 48).reverse();
  const big = phone ? 34 : 60, spot = i => phone ? [[34, 162], [360, 162], [34, 234], [360, 234]][i] : [pos[i], 100];
  return svg({
    w: W, h: H, r: phone ? 16 : 18, title: 'My last 12 months',
    desc: `${num(total)} contributions in the 12 months up to ${days.at(-1).date}, on ${active.length} of ${days.length} days. ${total ? `Busiest month: ${top1.name} with ${num(top1.sum)}. Best day: ${best.count} on ${best.date}.` : ''}`,
    defs: `${BG}<radialGradient id="wg"><stop offset="0" stop-color="${C.am}" stop-opacity=".5"/><stop offset="1" stop-color="${C.am}" stop-opacity="0"/></radialGradient>`,
    css: `.wi{animation:wi 1.2s ${OUT} both}@keyframes wi{0%{opacity:0}30%{opacity:.9}45%{opacity:.35}100%{opacity:1}}.gl{animation:gl 8s ${SINE} infinite}@keyframes gl{50%{opacity:.45}}.ba{transform-box:fill-box;transform-origin:50% 100%;animation:ba 1.4s ${OUT} both}@keyframes ba{from{transform:scaleY(0)}}`,
    body: `<rect width="${W}" height="${H}" fill="url(#cb)"/><g class="up">${figure(total, big, phone ? 80 : 100, 56, C.am)}${label('contributions in the last 12 months', big, phone ? 108 : 128, fs, C.text)}${s.map(([v, n], i) => { const [x, y] = spot(i); return figure(v, x, y, 30, C.white) + label(n, x, y + 28, fs, C.mute) }).join('')}</g>
<path d="${dark}" fill="${LEVEL[0]}"/>${lit}${names}${phone ? '' : [[1, 'Mon'], [3, 'Wed'], [5, 'Fri']].map(([d, n]) => label(n, 60, top + d * px + ch - 2, fs, C.mute)).join('')}
<path d="M${left} ${base + .5}H${n1(W - right)}" stroke="${C.n4}"/>${bars}${legend(phone ? 34 : 60, H - 20)}${label(`up to ${days.at(-1).date}`, W - right, H - 20, 11, C.mute, { end: true })}`,
  });
}
const legend = (x, y) => { let b = label('quiet', x, y, 11, C.mute); x += labelW('quiet', 11) + 12; LEVEL.forEach((c, i) => b += `<rect x="${n1(x + i * 17)}" y="${y - 12}" width="11" height="12.500" fill="${c}"${i ? '' : ` stroke="${C.fog}" stroke-opacity=".3"`}/>`); return b + label('busy', x + 5 * 17 + 6, y, 11, C.mute) };

// Each pull request is a branch that leaves the main line. Merged ones come back.
export function pulls({ total, items }, commits) {
  const W = 640, H = 400, shown = items.slice(0, 16).reverse(), merged = items.filter(i => i.state === 'merged').length, open = items.filter(i => i.state === 'open').length;
  const complete = items.length === total, x0 = 44, step = (W - 88 - 26) / Math.max(shown.length, 1), y = 214; let b = '';
  shown.forEach((p, i) => {
    const x = x0 + i * step, u = i % 2 ? 1 : -1, h = 22 + (i % 4 > 1 ? 14 : 0), e = Math.min(step + 18, 52), dl = `style="animation-delay:${n2(.5 + i * .07)}s"`;
    const up = `M${n1(x)} ${y}l${n1(e * .3)} ${u * h}h${n1(e * .4)}`, dot = `<circle cx="${n1(x + e * .5)}" cy="${y + u * h}" r="4" fill="${p.state === 'merged' ? C.am : C.ink}" stroke="${p.state === 'merged' ? C.am : C.fog}" stroke-width="1.6"/>`;
    b += p.state === 'merged' ? `<path class="br" pathLength="1" ${dl} d="${up}l${n1(e * .3)} ${-u * h}" stroke="${C.am}" stroke-opacity=".75"/><g class="wi" ${dl}>${dot}</g>` : `<path d="${up}" stroke="${C.fog}" stroke-opacity=".6" stroke-dasharray="3 4"/>${dot}`;
  });
  let list = ''; items.slice(0, 3).forEach((p, i) => { const Y = 304 + i * 26; list += label(p.date.slice(0, 7), 36, Y, 11, C.mute) + label(clip(p.title, 44), 126, Y, 11, C.text, { track: 28 }) });
  const parts = [`${merged} merged`]; if (open) parts.push(`${open} open`); if (complete && total - merged - open) parts.push(`${total - merged - open} closed`);
  const sub = complete ? parts.join(', ') : `last ${items.length}: ${parts.join(', ')}`;
  return svg({
    w: W, h: H, r: 16, title: 'Pull requests', desc: `${num(total)} public pull requests: ${sub}. ${num(commits)} public commits.`, defs: BG,
    css: `.br{stroke-dasharray:1 1.1;animation:br 1.4s ${OUT} both}@keyframes br{from{stroke-dashoffset:1.05}}.wi{animation:wi .9s ${OUT} both}@keyframes wi{from{opacity:0}}.cm{animation:cm 7s linear infinite}@keyframes cm{0%{opacity:0;transform:none}8%,90%{opacity:1}100%{opacity:0;transform:translateX(${W - 88}px)}}`,
    body: `<rect width="${W}" height="${H}" fill="url(#cb)"/>${label(num(total), 36, 92, 52, C.white, { w: 8 })}${label('public pull requests', 58 + labelW(num(total), 52), 62, 13, C.text)}${label(sub, 58 + labelW(num(total), 52), 90, 11, C.mute)}${label(`${num(commits)} public commits`, 36, 130, 13, C.text)}
<g fill="none" stroke-width="1.8" stroke-linejoin="round"><path d="M${x0 - 8} ${y}H${W - 36}" stroke="${C.fog}" stroke-opacity=".5"/>${b}</g><circle class="cm" cx="44" cy="${y}" r="3" fill="${C.hi}"/>${list}`,
  });
}

// Size on disk by language, top five and the rest. One hue: the label carries the name.
// The public part is read every day. The private part is a fixed total per language, without any names.
export function languages(list, hidden) {
  const add = { ...hidden.bytes }; let rest = add.Other ?? 0; delete add.Other;
  for (const l of list) add[l.name] = (add[l.name] ?? 0) + l.bytes;
  if (![rest, ...Object.values(add)].every(v => Number.isFinite(v) && v >= 0)) throw new Error('A language total is not a number');
  const named = Object.entries(add).map(([name, bytes]) => ({ name, bytes })).sort((a, b) => b.bytes - a.bytes), top = named.slice(0, 5);
  rest += named.slice(5).reduce((a, l) => a + l.bytes, 0);
  const W = 640, H = 400, sum = rest + top.reduce((a, l) => a + l.bytes, 0);
  const rows = rest ? [...top, { name: 'Other', bytes: rest }] : top, max = Math.max(...rows.map(r => r.bytes)), x = 268, bw = W - x - 108; let b = '';
  const pct = v => v / sum < .01 ? 'under 1%' : `${n0(v / sum * 100)}%`;
  rows.forEach((r, i) => {
    const y = 144 + i * 37, w = Math.max(3, r.bytes / max * bw);
    b += `${label(clip(r.name, 17), 36, y + 6, 13, C.text, { track: 28 })}<path d="M${x} ${y}h${bw}" stroke="${C.n3}" stroke-width="2"/><path class="ba" style="animation-delay:${n2(.3 + i * .09)}s" d="M${x} ${y - 5}h${n1(w - 5)}l5 5l-5 5h${n1(5 - w)}z" fill="${r.name === 'Other' ? C.n4 : C.am}"/>${label(pct(r.bytes), W - 36, y + 6, 13, C.text, { end: true, track: 28 })}`;
  });
  return svg({
    w: W, h: H, r: 16, title: 'Languages', desc: `Share of code size in my own public and private repositories: ${rows.map(r => `${r.name} ${pct(r.bytes)}`).join(', ')}. Private part counted on ${hidden.counted}.`, defs: BG,
    css: `.ba{transform-origin:${x}px 0;animation:ba 1.6s ${OUT} both}@keyframes ba{from{transform:scaleX(0)}}`,
    body: `<rect width="${W}" height="${H}" fill="url(#cb)"/>${label('languages', 36, 62, 22, C.white, { w: 10 })}${label('share of code size, public and private repos', 36, 92, 11, C.mute)}${b}`,
  });
}

// Tools hang on a rail and sway a little.
// Used in public projects, or in at least two of all my projects. General names only.
export const TOOLS = [
  'TypeScript', 'React', 'Next.js', 'Tailwind', 'Supabase', 'Vite', 'C#',
  'Python', 'Pandas', 'NumPy', 'Scikit-learn', 'Spark', 'Dask', 'DuckDB', 'CatBoost',
  'FastAPI', 'Flask', 'Cassandra', 'C++', 'OpenMP', 'MPI', 'Docker', 'GitHub Actions',
];
export function tools(phone) {
  const W = phone ? 640 : 1280, size = 13, gap = 14, pad = 15, R = random(21);
  // Spread the tags evenly, so no row ends up with a single one.
  const tags = TOOLS.map(t => [t, labelW(t, size, 28) + 2 * pad]), all = tags.reduce((a, [, w]) => a + w + gap, 0), count = Math.ceil(all / (W - 72)), rows = [...Array(count)].map(() => []);
  let at = 0; for (const t of tags) { rows[Math.min(count - 1, Math.floor((at + t[1] / 2) / all * count))].push(t); at += t[1] + gap }
  const rowH = 108, H = rows.length * rowH + 30; let b = '';
  rows.forEach((r, j) => {
    const y = 32 + j * rowH, tagsW = r.reduce((a, [, w]) => a + w, 0), g = Math.min(48, (W - 72 - tagsW) / (r.length - 1 || 1)), full = tagsW + g * (r.length - 1); let x = (W - full) / 2;
    b += `<path d="M24 ${y}H${W - 24}" stroke="${C.fog}" stroke-opacity=".4" stroke-width="2"/>`;
    for (const [t, w] of r) { const drop = n0(R(22, 44)), cx = n1(x + w / 2); b += `<g class="sw" style="transform-origin:${cx}px ${y}px;animation-duration:${n1(R(4.5, 7))}s;animation-delay:-${n1(R(0, 7))}s"><path d="M${cx} ${y}v${drop}" stroke="${C.fog}" stroke-opacity=".5"/><circle cx="${cx}" cy="${y}" r="3" fill="${C.am}"/><path d="M${n1(x + 8)} ${y + drop}h${n1(w - 16)}l8 8v20l-8 8h${n1(16 - w)}l-8 -8v-20z" fill="${C.n2}" stroke="${C.fog}" stroke-opacity=".45"/>${label(t, x + pad, y + drop + 24.5, size, C.text, { track: 28 })}</g>`; x += w + g }
  });
  return svg({ w: W, h: H, r: phone ? 16 : 18, title: 'Tools', desc: TOOLS.join(', '), defs: BG, css: `.sw{animation:sw 6s ${SINE} infinite alternate}@keyframes sw{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}`, body: `<rect width="${W}" height="${H}" fill="url(#cb)"/>${b}` });
}
