import { fmt, parseDay } from './logic.js';
const day = (s) => parseDay(s).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' });
const NS = 'http://www.w3.org/2000/svg';
const el = (n, a, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; };

/** Linjediagram for én serie: points = [{date, y}], eldste først. */
export function lineChart(box, points, unit) {
  const draw = () => {
    const w = box.clientWidth, h = box.clientHeight; if (!w) return;
    box.replaceChildren();
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': `Utvikling i ${unit}, fra ${fmt(points[0].y, 1)} til ${fmt(points.at(-1).y, 1)}` });
    const ys = points.map((p) => p.y), lo0 = Math.min(...ys), hi0 = Math.max(...ys), span = hi0 - lo0 || Math.max(1, hi0 * 0.1);
    const step = [1, 2, 2.5, 5, 10].map((m) => m * 10 ** Math.floor(Math.log10(span / 3))).find((s) => span / s <= 4) || span / 3;
    const lo = Math.max(0, Math.floor((lo0 - span * 0.1) / step) * step), hi = Math.ceil((hi0 + span * 0.1) / step) * step;
    const L = 46, R = 14, T = 30, B = 26, t0 = +parseDay(points[0].date), t1 = +parseDay(points.at(-1).date);
    const X = (p, i) => (t1 === t0 ? (points.length === 1 ? (L + w - R) / 2 : L + (i * (w - L - R)) / (points.length - 1)) : L + ((parseDay(p.date) - t0) / (t1 - t0)) * (w - L - R));
    const Y = (y) => T + (1 - (y - lo) / (hi - lo)) * (h - T - B);
    for (let y = lo; y <= hi + step / 1e3; y += step) {
      svg.append(el('line', { x1: L, x2: w - R, y1: Y(y), y2: Y(y), stroke: '#313931' }), el('text', { x: L - 8, y: Y(y) + 4, 'text-anchor': 'end' }, fmt(y, 1)));
    }
    if (t1 === t0) svg.append(el('text', { x: (L + w - R) / 2, y: h - 5, 'text-anchor': 'middle' }, day(points[0].date)));
    else svg.append(el('text', { x: L, y: h - 5 }, day(points[0].date)), el('text', { x: w - R, y: h - 5, 'text-anchor': 'end' }, day(points.at(-1).date)));
    const xy = points.map((p, i) => [X(p, i), Y(p.y)]);
    svg.append(el('path', { d: 'M' + xy.map((p) => p.join(' ')).join('L'), fill: 'none', stroke: '#a4ee1f', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    if (points.length <= 40) for (const [x, y] of xy) svg.append(el('circle', { cx: x, cy: y, r: 4.5, fill: '#a4ee1f', stroke: '#0b0d0b', 'stroke-width': 2 }));
    const cross = el('line', { y1: T, y2: h - B, stroke: '#a9b3a5', visibility: 'hidden' }); svg.append(cross);
    const tip = document.createElement('div'); tip.className = 'tip';
    box.append(svg, tip);
    const show = (i, moving) => {
      const [x] = xy[i]; tip.textContent = `${fmt(points[i].y, 1)} ${unit}, ${day(points[i].date)}`;
      tip.style.left = Math.max(0, Math.min(w - tip.offsetWidth, x - tip.offsetWidth / 2)) + 'px';
      cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('visibility', moving ? 'visible' : 'hidden');
    };
    show(points.length - 1);
    svg.onpointermove = svg.onpointerdown = (e) => { const x = e.clientX - box.getBoundingClientRect().left; show(xy.reduce((b, p, i) => (Math.abs(p[0] - x) < Math.abs(xy[b][0] - x) ? i : b), 0), true); };
    svg.onpointerleave = () => show(points.length - 1);
  };
  const ro = new ResizeObserver(draw); ro.observe(box);
}
