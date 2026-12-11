/* SiBroMo 3.0 — grafik SVG ringan tanpa pustaka (donut capaian, garis tren, batang, sparkline). Dipakai aplikasi & Mode TV. */
(function () {
  'use strict';
  const A = window.App || (window.App = {});
  const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  if (!document.getElementById('chart-css')) {
    const st = document.createElement('style'); st.id = 'chart-css';
    st.textContent = '.anim-ring{stroke-dasharray:0 1000;animation:ring 1.1s cubic-bezier(.2,.8,.2,1) forwards}@keyframes ring{to{stroke-dasharray:var(--d) 1000}}' +
      '.anim-line{stroke-dasharray:1;stroke-dashoffset:1;animation:dash 1.2s ease forwards}@keyframes dash{to{stroke-dashoffset:0}}' +
      '.anim-bar{transform-origin:bottom;transform-box:fill-box;animation:barup .7s cubic-bezier(.2,.8,.2,1) both}@keyframes barup{from{transform:scaleY(0)}}' +
      '.anim-fade{animation:cfade .6s ease both}@keyframes cfade{from{opacity:0}}@media (prefers-reduced-motion:reduce){.anim-ring,.anim-line,.anim-bar,.anim-fade{animation:none!important;stroke-dasharray:none;stroke-dashoffset:0}.anim-ring{stroke-dasharray:var(--d) 1000}}';
    document.head.appendChild(st);
  }
  const warnaCapai = (x) => (x === null || x === undefined ? 'var(--text-3)' : x >= 1 ? 'var(--good)' : x >= 0.8 ? 'var(--warn)' : 'var(--bad)');
  /** Cincin capaian. */
  function donut(x, o) {
    o = o || {}; const s = o.size || 120, w = o.stroke || 12, r = (s - w) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, x || 0)), col = o.color || warnaCapai(x);
    const d = (v * c).toFixed(1), txt = o.text !== undefined ? o.text : (x === null || x === undefined ? '–' : (x * 100).toFixed(1).replace('.', ',') + '%');
    return '<svg viewBox="0 0 ' + s + ' ' + s + '" width="' + s + '" height="' + s + '" class="donut" role="img" aria-label="' + esc(txt) + '">' +
      '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke="var(--surface-3)" stroke-width="' + w + '"/>' +
      '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" transform="rotate(-90 ' + s / 2 + ' ' + s / 2 + ')" ' +
      (o.anim === false ? 'stroke-dasharray="' + d + ' 1000"' : 'class="anim-ring" style="--d:' + d + '"') + '/>' +
      '<text x="50%" y="' + (o.sub ? '47%' : '50%') + '" text-anchor="middle" dominant-baseline="central" style="font-family:var(--f-h);font-weight:700;font-size:' + (o.fs || s * 0.19) + 'px;fill:' + col + '">' + esc(txt) + '</text>' +
      (o.sub ? '<text x="50%" y="66%" text-anchor="middle" style="font-size:' + s * 0.09 + 'px;fill:var(--text-2)">' + esc(o.sub) + '</text>' : '') + '</svg>';
  }
  function skala(min, max, n) {
    if (max === min) { max = min + 1; }
    const raw = (max - min) / (n || 4), mag = Math.pow(10, Math.floor(Math.log10(Math.abs(raw) || 1))), st = [1, 2, 2.5, 5, 10].map((m) => m * mag).filter((m) => m >= raw)[0] || raw;
    const lo = Math.floor(min / st) * st, hi = Math.ceil(max / st) * st, out = [];
    for (let v = lo; v <= hi + st / 2; v += st) out.push(v);
    return out;
  }
  const fmtM = (v) => (Math.abs(v) >= 1e9 ? (v / 1e9).toFixed(Math.abs(v) >= 1e11 ? 0 : 1).replace('.', ',') : Math.abs(v) >= 1e6 ? (v / 1e9).toFixed(2).replace('.', ',') : (v / 1e9).toFixed(1).replace('.', ','));
  /** Grafik garis: series [{name,data,color,dash,width,area,endLabel}] */
  function garis(o) {
    const W = o.w || 640, H = o.h || 240, P = { l: o.padL || 44, r: o.padR || (o.endLabels ? 92 : 14), t: 14, b: 28 }, lab = o.labels || [];
    const vals = []; o.series.forEach((s) => s.data.forEach((v) => { if (v !== null && v !== undefined) vals.push(v); }));
    if (!vals.length) return '<div class="empty small">Belum ada data</div>';
    const ticks = skala(Math.min(0, Math.min.apply(null, vals)), Math.max.apply(null, vals), 4), y0 = ticks[0], y1 = ticks[ticks.length - 1];
    const n = lab.length, X = (i) => P.l + (n <= 1 ? 0 : i * (W - P.l - P.r) / (n - 1)), Y = (v) => H - P.b - (v - y0) / (y1 - y0) * (H - P.t - P.b);
    const fmt = o.fmt || fmtM;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img" aria-label="' + esc(o.label || 'grafik') + '">';
    ticks.forEach((t) => { s += '<line class="grid-l" x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + Y(t) + '" y2="' + Y(t) + '"/><text x="' + (P.l - 6) + '" y="' + Y(t) + '" text-anchor="end" dominant-baseline="central">' + fmt(t) + '</text>'; });
    const step = Math.ceil(n / (o.maxLab || 12));
    lab.forEach((l, i) => { if (i % step === 0 || i === n - 1) s += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(l) + '</text>'; });
    const ends = [];
    o.series.forEach((se, k) => {
      const pts = []; se.data.forEach((v, i) => { if (v !== null && v !== undefined) pts.push([X(i), Y(v)]); });
      if (!pts.length) return;
      const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
      if (se.area) s += '<path d="' + d + 'L' + pts[pts.length - 1][0] + ' ' + Y(Math.max(0, y0)) + 'L' + pts[0][0] + ' ' + Y(Math.max(0, y0)) + 'Z" fill="' + se.color + '" opacity=".1" class="' + (o.anim === false ? '' : 'anim-fade') + '"/>';
      s += '<path d="' + d + '" fill="none" stroke="' + se.color + '" stroke-width="' + (se.width || 2.4) + '" stroke-linejoin="round" stroke-linecap="round"' + (se.dash ? ' stroke-dasharray="6 5"' : ' pathLength="1" class="' + (o.anim === false ? '' : 'anim-line') + '" style="animation-delay:' + k * 0.12 + 's"') + '/>';
      if (se.dots !== false && pts.length < 40) pts.forEach((p) => { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (se.dash ? 2 : 3) + '" fill="' + se.color + '" class="' + (o.anim === false ? '' : 'anim-fade') + '"/>'; });
      if (o.endLabels) ends.push({ y: pts[pts.length - 1][1], x: pts[pts.length - 1][0], t: se.endLabel || se.name, c: se.color });
    });
    if (ends.length) { ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 13) ends[i].y = ends[i - 1].y + 13; ends.forEach((e) => { s += '<text x="' + (e.x + 8) + '" y="' + e.y + '" dominant-baseline="central" style="fill:' + e.c + ';font-weight:600;font-size:11.5px">' + esc(e.t) + '</text>'; }); }
    return s + '</svg>';
  }
  /** Grafik batang: bars [{v,color,label,top}] + target (garis putus) opsional. */
  function batang(o) {
    const W = o.w || 640, H = o.h || 240, P = { l: o.padL || 40, r: 10, t: 22, b: 30 }, b = o.bars || [];
    if (!b.length) return '<div class="empty small">Belum ada data</div>';
    const mx = Math.max.apply(null, b.map((x) => (x.stack ? x.stack.reduce((s, y) => s + y.v, 0) : x.v)).concat([o.target || 0, 1]));
    const ticks = skala(0, mx, 4), y1 = ticks[ticks.length - 1], Y = (v) => H - P.b - v / y1 * (H - P.t - P.b), bw = (W - P.l - P.r) / b.length, fmt = o.fmt || fmtM;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img" aria-label="' + esc(o.label || 'grafik batang') + '">';
    ticks.forEach((t) => { s += '<line class="grid-l" x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + Y(t) + '" y2="' + Y(t) + '"/><text x="' + (P.l - 6) + '" y="' + Y(t) + '" text-anchor="end" dominant-baseline="central">' + fmt(t) + '</text>'; });
    b.forEach((x, i) => {
      const cx = P.l + bw * i + bw * 0.16, w = bw * 0.68; let base = 0;
      (x.stack || [{ v: x.v, color: x.color }]).forEach((st) => { const h = Math.max(0, Y(base) - Y(base + st.v)); s += '<rect x="' + cx.toFixed(1) + '" y="' + Y(base + st.v).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="4" fill="' + st.color + '" class="' + (o.anim === false ? '' : 'anim-bar') + '" style="animation-delay:' + i * 0.04 + 's"/>'; base += st.v; });
      if (x.top !== undefined) s += '<text x="' + (cx + w / 2) + '" y="' + (Y(base) - 6) + '" text-anchor="middle" style="font-weight:600;fill:var(--text)">' + esc(x.top) + '</text>';
      if (x.label !== undefined && (b.length <= 16 || i % Math.ceil(b.length / 16) === 0)) s += '<text x="' + (cx + w / 2) + '" y="' + (H - 9) + '" text-anchor="middle">' + esc(x.label) + '</text>';
    });
    if (o.target) s += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + Y(o.target) + '" y2="' + Y(o.target) + '" stroke="var(--orange)" stroke-width="2" stroke-dasharray="6 5"/>' + (o.targetLabel ? '<text x="' + (W - P.r) + '" y="' + (Y(o.target) - 6) + '" text-anchor="end" style="fill:var(--orange);font-weight:600">' + esc(o.targetLabel) + '</text>' : '');
    return s + '</svg>';
  }
  function spark(data, color, w, h) {
    w = w || 110; h = h || 30; const v = (data || []).filter((x) => x !== null && x !== undefined); if (v.length < 2) return '';
    const mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), X = (i) => i * (w - 4) / (data.length - 1) + 2, Y = (x) => h - 3 - (x - mn) / ((mx - mn) || 1) * (h - 6);
    const d = data.map((x, i) => (x === null || x === undefined ? '' : (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x).toFixed(1))).join('');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '"><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linecap="round"/></svg>';
  }
  function hbar(x, color) { const v = Math.max(0, Math.min(1, x || 0)); return '<div class="bar-h"><i style="width:' + (v * 100).toFixed(1) + '%;background:' + (color || warnaCapai(x)) + '"></i></div>'; }
  A.Chart = { donut, garis, batang, spark, hbar, warnaCapai, skala, fmtM };
})();
