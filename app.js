(function () {
  'use strict';
  const D = window.__DATA__ || {}, H = (window.__HISTORY__ || []).slice();
  // Outlet lists: rows may be compact arrays; Branch lists are rebuilt from the cluster lists (top/bottom 10 of the union is exact).
  (function normOutlets() {
    const O = D.outlets; if (!O) return; const K = ['st_top', 'st_bottom', 'stock_top', 'stock_bottom'];
    for (const s in O) for (const k of K) if (O[s][k]) O[s][k] = O[s][k].map(r => Array.isArray(r) ? { id: r[0], nama: r[1], kec: r[2], sf: r[3], st_m1: r[4], st_mtd: r[5], stock: r[6], cluster: s } : r);
    const B = O['BRANCH AMBON']; if (!B || B.st_top) return;
    const all = (k) => ['AMBON', 'KEPULAUAN TUAL', 'SERAM BARAT BURU'].flatMap(c => (O[c] && O[c][k]) || []);
    const by = (k, f) => all(k).sort(f).slice(0, 10);
    B.st_top = by('st_top', (a, b) => b.st_mtd - a.st_mtd || b.st_m1 - a.st_m1);
    B.st_bottom = by('st_bottom', (a, b) => a.st_mtd - b.st_mtd || (a.st_mtd - a.st_m1) - (b.st_mtd - b.st_m1));
    B.stock_top = by('stock_top', (a, b) => b.stock - a.stock || b.st_mtd - a.st_mtd);
    B.stock_bottom = by('stock_bottom', (a, b) => a.stock - b.stock || b.st_mtd - a.st_mtd);
  })();
  // ---------- Theme: Digital (default, dark neon) or Klasik (light, red-navy). ?tema=klasik|digital overrides the saved choice.
  const PAL = {
    classic: { RED: '#E4002B', RED_D: '#7A0016', NAVY: '#1B2A5E', MID: '#8E1840', OK: '#14915a', BAD: '#d1001f', WARN: '#d98200', GRID: '#f0f0f2', ZERO: '#d8d8de', TXT: '#333', TXT2: '#55555c', TXT3: '#8a8a92', TGT: '#9aa0b4', TRACK: '#eef0f7', INK: '#1d1d1f', HOLLOW: '#fff', GLOW: false },
    digital: { RED: '#FF2D55', RED_D: '#FF8FA6', NAVY: '#2A6BFF', MID: '#B0187A', OK: '#2BE5A0', BAD: '#FF4D6D', WARN: '#FFB547', GRID: 'rgba(0,212,255,0.09)', ZERO: 'rgba(0,212,255,0.35)', TXT: '#E6EEFF', TXT2: '#A9BEE6', TXT3: '#7FA3D6', TGT: '#6B7DA6', TRACK: 'rgba(0,212,255,0.08)', INK: '#00E0FF', HOLLOW: '#0B1430', GLOW: true }
  };
  let RED, RED_D, NAVY, MID, OK, BAD, WARN, GRID, ZERO, TXT, TXT2, TXT3, TGT, TRACK, INK, HOLLOW, GLOW, THEME = 'digital';
  try { const q = new URLSearchParams(location.search).get('tema'), sv = localStorage.getItem('dashvf_tema'); THEME = q === 'klasik' ? 'classic' : q === 'digital' ? 'digital' : (sv === 'classic' || sv === 'digital') ? sv : 'digital'; } catch (e) { }
  function applyTheme(t) { THEME = t; ({ RED, RED_D, NAVY, MID, OK, BAD, WARN, GRID, ZERO, TXT, TXT2, TXT3, TGT, TRACK, INK, HOLLOW, GLOW } = PAL[t]);
    document.body.classList.toggle('digital', t === 'digital'); document.querySelectorAll('#theme button').forEach(b => b.setAttribute('aria-pressed', b.dataset.th === t)); try { localStorage.setItem('dashvf_tema', t); } catch (e) { } }
  const glow = (sel, col, r) => { if (GLOW) sel.style('filter', `drop-shadow(0 0 ${r || 4}px ${col})`); return sel; };
  const S = { scope: 'BRANCH AMBON', metric: 'red_trx', sort: 'st' };
  const METRICS = [
    { k: 'red_trx', l: 'Redeem Trx', kind: 'Redeem', u: 'trx', date: 'red' },
    { k: 'red_rev', l: 'Redeem Rev', kind: 'Redeem', u: 'rev', date: 'red' },
    { k: 'inj_trx', l: 'Inject Trx', kind: 'Inject', u: 'trx', date: 'inj' },
    { k: 'inj_rev', l: 'Inject Rev', kind: 'Inject', u: 'rev', date: 'inj' },
    { k: 'st', l: 'ST PV (outlet)', kind: null, u: 'trx', date: 'inj' }
  ];
  const M = () => METRICS.find(m => m.k === S.metric);
  const SCOPES = ['AMBON', 'KEPULAUAN TUAL', 'SERAM BARAT BURU'];
  const $ = (s) => document.querySelector(s);
  const fi = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
  const n0 = (v) => v == null || isNaN(v) ? '–' : fi.format(Math.round(v));
  const sh = (v) => { if (v == null || isNaN(v)) return '–'; const a = Math.abs(v); if (a >= 1e9) return (v / 1e9).toFixed(2).replace('.', ',') + ' M'; if (a >= 1e6) return (v / 1e6).toFixed(1).replace('.', ',') + ' jt'; if (a >= 1e4) return (v / 1e3).toFixed(1).replace('.', ',') + ' rb'; return fi.format(Math.round(v)); };
  const val = (m, v) => m.u === 'rev' ? 'Rp ' + sh(v) : (Math.abs(v) >= 1e5 ? sh(v) : n0(v));
  const pc = (v, d = 1) => v == null || !isFinite(v) ? '–' : (v * 100).toFixed(d).replace('.', ',') + '%';
  const sp = (v) => v == null || !isFinite(v) ? '–' : (v > 0 ? '▲ +' : v < 0 ? '▼ ' : '') + pc(v);
  const cl = (v) => v == null || !isFinite(v) ? 'mu' : v >= 0 ? 'up' : 'dn';
  const achC = (v) => v == null ? 'mu' : v >= 1 ? 'up' : v >= 0.8 ? 'wa' : 'dn';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const short = (s) => { const t = String(s || '').replace(/^SF-/, ''); return t.length > 26 ? t.slice(0, 25) + '…' : t; };
  const scopeName = (s) => s === 'BRANCH AMBON' ? 'Branch Ambon' : s.replace(/\b\w+/g, w => w[0] + w.slice(1).toLowerCase());
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = (sel) => reduced ? sel : sel.transition().duration(650).ease(d3.easeCubicOut);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const dlab = (iso) => { const [y, m, d] = iso.split('-'); return +d + ' ' + MON[+m - 1]; };

  // Current-row accessors
  const row = (scope, snap) => (snap ? snap.clusters : D.clusters).find(c => c.cluster === scope) || {};
  function trip(r, m) {
    if (m.k === 'st') return { mtd: r.st_mtd, m1: r.st_m1, tgt: null, ach: null, mom: r.st_m1 ? r.st_mtd / r.st_m1 - 1 : null };
    const mtd = r[m.k + '_mtd'], m1 = r[m.k + '_m1'], tgt = r[m.k + '_target'];
    return { mtd, m1, tgt, ach: tgt ? mtd / tgt : null, mom: m1 ? mtd / m1 - 1 : null };
  }
  const pen = (r) => r.pjp ? r.outlet_st / r.pjp : null;

  // Tooltip
  const tip = document.createElement('div'); tip.className = 'tip'; tip.style.display = 'none'; document.body.appendChild(tip);
  function showTip(ev, html) { tip.innerHTML = html; tip.style.display = 'block'; const w = tip.offsetWidth; let x = ev.pageX + 12; if (x + w > window.scrollX + innerWidth - 8) x = ev.pageX - w - 12; tip.style.left = x + 'px'; tip.style.top = (ev.pageY - 10) + 'px'; }
  const hideTip = () => { tip.style.display = 'none'; };

  // Gradient helper: id of a linearGradient (horizontal unless vertical=true), stops [[offset, color, opacity]].
  function grad(svg, stops, vertical) { const id = 'g' + Math.random().toString(36).slice(2, 8);
    const g = svg.append('defs').append('linearGradient').attr('id', id).attr('x1', 0).attr('y1', 0).attr('x2', vertical ? 0 : 1).attr('y2', vertical ? 1 : 0);
    stops.forEach(([o, c, a]) => g.append('stop').attr('offset', o).attr('stop-color', c).attr('stop-opacity', a == null ? 1 : a)); return `url(#${id})`; }
  function svgIn(el, h) { el.innerHTML = ''; const w = el.clientWidth || 600; const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('height', h); return { svg, w, h }; }

  // ---------- Header / tabs / KPIs
  function header() {
    const m = D._meta || {};
    $('#injDate').textContent = m.injDate || '–'; $('#redDate').textContent = m.redDate || '–';
    const last = H[H.length - 1]; $('#month').textContent = last ? MON[+last.red.slice(5, 7) - 1] + ' ' + last.red.slice(0, 4) : '–';
    $('#srcName').textContent = (m.fileName || 'file monitoring') + (m.outletsDate ? ' · data outlet per ' + m.outletsDate : '');
  }
  function tabs() {
    $('#metricTabs').innerHTML = METRICS.map(m => `<button data-k="${m.k}" aria-pressed="${m.k === S.metric}">${m.l}</button>`).join('');
  }
  function kpis() {
    const r = row(S.scope);
    $('#kpis').innerHTML = METRICS.map(m => { const t = trip(r, m);
      const d2 = m.k === 'st' ? `<span class="mu">Penetrasi ${pc(pen(r))}</span>` : `<span class="${achC(t.ach)}">Ach ${pc(t.ach)}</span>`;
      return `<div class="kpi${m.k === S.metric ? ' on' : ''}" data-k="${m.k}" role="button" tabindex="0"><div class="l">${m.l} · MTD</div><div class="v">${val(m, t.mtd)}</div><div class="d"><span class="${cl(t.mom)}">MoM ${sp(t.mom)}</span>${d2}</div></div>`; }).join('');
  }

  // ---------- Trend (line, MTD vs M1, target pace)
  // One point per month: the latest snapshot whose redeem date falls in that month.
  function monthSnaps() { const by = new Map(); for (const s of H) by.set((s.red || s.inj).slice(0, 7), s); return [...by].map(([k, s]) => ({ k, s })); }
  function series(m, scope) {
    return monthSnaps().map(({ k, s }) => { const r = row(scope, s); const t = trip(r, m); const end = s[m.date] || s.red;
      const [y, mo, d] = end.split('-').map(Number); const dim = new Date(y, mo, 0).getDate();
      return { iso: k, lab: MON[mo - 1], end, endLab: dlab(end), partial: d < dim - 1, mtd: t.mtd, m1: t.m1, tgt: t.tgt, mom: t.mom, ach: t.ach, pen: pen(r), ost: r.outlet_st, pjp: r.pjp }; });
  }
  function trend() {
    const m = M(), P = series(m, S.scope), r = row(S.scope), t = trip(r, m);
    const yr = P.length ? P[P.length - 1].iso.slice(0, 4) : '';
    $('#trendTitle').textContent = `${m.l} per bulan ${yr} — ${scopeName(S.scope)}`;
    $('#trio').innerHTML = `<div><small>MTD bulan ini</small><b>${val(m, t.mtd)}</b></div><div><small>M1 (periode sama bulan lalu)</small><b>${val(m, t.m1)}</b><em class="${cl(t.mom)}">MoM ${sp(t.mom)}</em></div>` +
      (t.tgt != null ? `<div><small>Target bulan ini</small><b>${val(m, t.tgt)}</b><em class="${achC(t.ach)}">Ach ${pc(t.ach)}</em></div>` : '') +
      (m.k !== 'st' ? `<div><small>Total ${yr} (YTD)</small><b>${val(m, d3.sum(P, p => p.mtd || 0))}</b></div>` : '');
    const el = $('#trendChart'); const { svg, w, h } = svgIn(el, 300); const mg = { t: 30, r: 20, b: 30, l: 56 };
    const x = d3.scalePoint().domain(P.map(p => p.iso)).range([mg.l + 14, w - mg.r - 14]).padding(0.2);
    const mx = d3.max(P, p => Math.max(p.mtd || 0, p.tgt || 0, p.m1 || 0)) || 1;
    const y = d3.scaleLinear().domain([0, mx * 1.15]).nice().range([h - mg.b, mg.t]);
    svg.append('g').selectAll('line').data(y.ticks(5)).join('line').attr('x1', mg.l).attr('x2', w - mg.r).attr('y1', y).attr('y2', y).attr('stroke', GRID);
    svg.append('g').selectAll('text').data(y.ticks(5)).join('text').attr('x', mg.l - 8).attr('y', d => y(d) + 3).attr('text-anchor', 'end').attr('font-size', 10).attr('fill', TXT3).text(d => sh(d));
    svg.append('g').selectAll('text').data(P).join('text').attr('x', p => x(p.iso)).attr('y', h - 10).attr('text-anchor', 'middle').attr('font-size', 10.5).attr('fill', TXT2).text(p => p.lab + (p.partial ? '*' : ''));
    const line = (f) => d3.line().x(p => x(p.iso)).y(p => y(f(p))).defined(p => f(p) != null);
    const hasT = P.some(p => p.tgt != null);
    if (hasT) svg.append('path').datum(P).attr('fill', 'none').attr('stroke', TGT).attr('stroke-width', 1.4).attr('stroke-dasharray', '5 4').attr('d', line(p => p.tgt));
    const areaF = grad(svg, [[0, RED, .32], [.55, MID, .12], [1, NAVY, .03]], true);
    svg.insert('path', 'g').datum(P.filter(p => p.mtd != null)).attr('fill', areaF).attr('d', d3.area().x(p => x(p.iso)).y0(y(0)).y1(p => y(p.mtd)));
    glow(svg.append('path').datum(P).attr('fill', 'none').attr('stroke', NAVY).attr('stroke-width', 2).attr('d', line(p => p.m1)), NAVY, 4);
    svg.append('g').selectAll('circle').data(P.filter(p => p.m1 != null)).join('circle').attr('cx', p => x(p.iso)).attr('cy', p => y(p.m1)).attr('r', 2.6).attr('fill', NAVY);
    const path = glow(svg.append('path').datum(P).attr('fill', 'none').attr('stroke', RED).attr('stroke-width', 2.8).attr('d', line(p => p.mtd)), RED, 5);
    if (!reduced) { const L = path.node().getTotalLength(); path.attr('stroke-dasharray', L).attr('stroke-dashoffset', L).transition().duration(900).attr('stroke-dashoffset', 0); }
    const Q = P.filter(p => p.mtd != null);
    svg.append('g').selectAll('circle').data(Q).join('circle').attr('cx', p => x(p.iso)).attr('cy', p => y(p.mtd)).attr('r', 4).attr('fill', p => p.partial ? HOLLOW : RED).attr('stroke', RED).attr('stroke-width', 2);
    svg.append('g').selectAll('text').data(Q).join('text').attr('x', p => x(p.iso)).attr('y', p => y(p.mtd) - 10).attr('text-anchor', 'middle').attr('font-size', 10).attr('font-weight', 700).attr('fill', RED_D).text(p => sh(p.mtd));
    const lg = svg.append('g').attr('transform', `translate(${mg.l},10)`).attr('font-size', 10.5).attr('fill', TXT2);
    [['MTD akhir bulan', RED, null], ['M1 (periode sama bln lalu)', NAVY, null], ['Target bulan', TGT, '5 4']].filter((l, i) => i < 2 || hasT).forEach((l, i) => {
      const g = lg.append('g').attr('transform', `translate(${[0, 112, 282][i]},0)`); g.append('line').attr('x2', 16).attr('stroke', l[1]).attr('stroke-width', 2.4).attr('stroke-dasharray', l[2]); g.append('text').attr('x', 21).attr('y', 3.5).text(l[0]); });
    const bw = P.length > 1 ? x(P[1].iso) - x(P[0].iso) : 60;
    svg.append('g').selectAll('rect').data(P).join('rect').attr('x', p => x(p.iso) - bw / 2).attr('width', bw).attr('y', mg.t).attr('height', h - mg.t - mg.b).attr('fill', 'transparent')
      .on('mousemove', (ev, p) => showTip(ev, `<div>${p.lab} ${p.iso.slice(0, 4)}${p.partial ? ' (data s.d. ' + p.endLab + ')' : ''}</div>MTD: <b>${val(m, p.mtd)}</b><br>M1: ${val(m, p.m1)} · MoM <span class="${cl(p.mom)}">${sp(p.mom)}</span>${p.tgt != null ? `<br>Target: ${val(m, p.tgt)} · Ach ${pc(p.ach)}` : ''}`)).on('mouseleave', hideTip);
  }

  // ---------- MoM mini line
  function mom() {
    const m = M(), P = series(m, S.scope), last = P[P.length - 1] || {};
    $('#momBig').innerHTML = `<span class="${cl(last.mom)}">${sp(last.mom)}</span>`;
    $('#momSub').textContent = `${m.l} bulan ini vs periode sama bulan lalu · garis = MoM tiap bulan`;
    const el = $('#momChart'); const { svg, w, h } = svgIn(el, 110); const mg = { t: 18, r: 22, b: 20, l: 22 };
    const x = d3.scalePoint().domain(P.map(p => p.iso)).range([mg.l, w - mg.r]).padding(0.3);
    const ext = d3.extent(P.map(p => p.mom).concat([0]).filter(v => v != null)); const pad = Math.max(0.05, (ext[1] - ext[0]) * 0.25);
    const y = d3.scaleLinear().domain([ext[0] - pad, ext[1] + pad]).range([h - mg.b, mg.t]);
    svg.append('line').attr('x1', mg.l).attr('x2', w - mg.r).attr('y1', y(0)).attr('y2', y(0)).attr('stroke', ZERO).attr('stroke-dasharray', '3 3');
    glow(svg.append('path').datum(P.filter(p => p.mom != null)).attr('fill', 'none').attr('stroke', grad(svg, [[0, NAVY], [1, RED]])).attr('stroke-width', 2.2), RED, 4).attr('d', d3.line().x(p => x(p.iso)).y(p => y(p.mom)));
    const g = svg.append('g').selectAll('g').data(P.filter(p => p.mom != null)).join('g').attr('transform', p => `translate(${x(p.iso)},${y(p.mom)})`);
    g.append('circle').attr('r', 3.8).attr('fill', p => p.mom >= 0 ? NAVY : RED).attr('stroke', HOLLOW).attr('stroke-width', 1.5);
    g.append('text').attr('y', p => p.mom >= 0 ? -8 : 14).attr('text-anchor', 'middle').attr('font-size', P.length > 8 ? 8.5 : 10).attr('font-weight', 700).attr('fill', p => p.mom >= 0 ? NAVY : RED).text(p => P.length > 8 ? Math.round(p.mom * 100) + '%' : pc(p.mom));
    svg.append('g').selectAll('text').data(P).join('text').attr('x', p => x(p.iso)).attr('y', h - 4).attr('text-anchor', 'middle').attr('font-size', 9.5).attr('fill', TXT3).text(p => p.lab);
  }

  // ---------- %Ach bars per wilayah (or MoM for ST)
  function bars() {
    const m = M(); const isSt = m.k === 'st';
    $('#barTitle').textContent = isSt ? 'MoM ST per wilayah' : '%Ach target per wilayah';
    $('#barSub').textContent = isSt ? 'ST MTD vs ST M1' : `${m.l} MTD ÷ target bulan`;
    const rows = SCOPES.concat(['BRANCH AMBON']).map(s => { const t = trip(row(s), m); return { s, v: isSt ? t.mom : t.ach }; });
    const el = $('#barChart'); const { svg, w, h } = svgIn(el, 150); const mg = { t: 6, r: 70, b: 6, l: 104 };
    const yb = d3.scaleBand().domain(rows.map(r => r.s)).range([mg.t, h - mg.b]).padding(0.28);
    const barF = grad(svg, [[0, NAVY], [1, RED]]);
    const lo = isSt ? Math.min(0, d3.min(rows, r => r.v) || 0) : 0, hi = Math.max(isSt ? 0.05 : 1, d3.max(rows, r => r.v) || 0);
    const x = d3.scaleLinear().domain([lo, hi * 1.05]).range([mg.l, w - mg.r]);
    svg.append('g').selectAll('text').data(rows).join('text').attr('x', mg.l - 8).attr('y', r => yb(r.s) + yb.bandwidth() / 2 + 3.5).attr('text-anchor', 'end').attr('font-size', 10.5).attr('font-weight', r => r.s === S.scope ? 700 : 500).attr('fill', TXT).text(r => scopeName(r.s));
    const b = svg.append('g').selectAll('rect').data(rows).join('rect').attr('y', r => yb(r.s)).attr('height', yb.bandwidth()).attr('rx', 3).attr('x', x(0)).attr('width', 0)
      .attr('fill', barF).attr('opacity', r => r.s === S.scope ? 1 : 0.45);
    T(b).attr('x', r => x(Math.min(0, r.v || 0))).attr('width', r => Math.abs(x(r.v || 0) - x(0)));
    svg.append('g').selectAll('text').data(rows).join('text').attr('x', r => x(Math.max(0, r.v || 0)) + 5).attr('y', r => yb(r.s) + yb.bandwidth() / 2 + 3.5).attr('font-size', 10.5).attr('font-weight', 700).attr('fill', TXT).text(r => isSt ? sp(r.v) : pc(r.v));
    if (!isSt) svg.append('line').attr('x1', x(1)).attr('x2', x(1)).attr('y1', mg.t - 2).attr('y2', h - mg.b + 2).attr('stroke', RED_D).attr('stroke-dasharray', '3 3');
    else svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', mg.t).attr('y2', h - mg.b).attr('stroke', TGT);
  }

  // ---------- Penetration area
  function penetration() {
    const P = series(METRICS[4], S.scope).filter(p => p.pen != null), r = row(S.scope);
    $('#penScope').textContent = scopeName(S.scope);
    const t1 = P.length > 1 ? P[P.length - 1].pen - P[P.length - 2].pen : null;
    $('#penTrio').innerHTML = `<div><small>Penetrasi</small><b>${pc(pen(r))}</b>${t1 != null ? `<em class="${cl(t1)}">${t1 >= 0 ? '+' : ''}${(t1 * 100).toFixed(1).replace('.', ',')} poin vs bulan lalu</em>` : ''}</div><div><small>Outlet ST</small><b>${n0(r.outlet_st)}</b></div><div><small>Outlet PJP</small><b>${n0(r.pjp)}</b></div>`;
    const el = $('#penChart'); const { svg, w, h } = svgIn(el, 170); const mg = { t: 22, r: 26, b: 22, l: 40 };
    const x = d3.scalePoint().domain(P.map(p => p.iso)).range([mg.l, w - mg.r]).padding(0.25);
    const y = d3.scaleLinear().domain([0, Math.max(0.5, (d3.max(P, p => p.pen) || 0) * 1.3)]).nice().range([h - mg.b, mg.t]);
    svg.append('g').selectAll('line').data(y.ticks(4)).join('line').attr('x1', mg.l).attr('x2', w - mg.r).attr('y1', y).attr('y2', y).attr('stroke', GRID);
    svg.append('g').selectAll('text').data(y.ticks(4)).join('text').attr('x', mg.l - 6).attr('y', d => y(d) + 3).attr('text-anchor', 'end').attr('font-size', 9.5).attr('fill', TXT3).text(d => Math.round(d * 100) + '%');
    const fillP = grad(svg, [[0, RED, .38], [.6, MID, .16], [1, NAVY, .05]], true), lineP = grad(svg, [[0, NAVY], [1, RED]]);
    const Q = P.filter(p => p.pen != null);
    svg.append('path').datum(Q).attr('fill', fillP).attr('d', d3.area().x(p => x(p.iso)).y0(y(0)).y1(p => y(p.pen)).curve(d3.curveMonotoneX));
    glow(svg.append('path').datum(Q).attr('fill', 'none').attr('stroke', lineP).attr('stroke-width', 2.6), RED, 5).attr('d', d3.line().x(p => x(p.iso)).y(p => y(p.pen)).curve(d3.curveMonotoneX));
    const g = svg.append('g').selectAll('g').data(Q).join('g').attr('transform', p => `translate(${x(p.iso)},${y(p.pen)})`);
    g.append('circle').attr('r', 4).attr('fill', HOLLOW).attr('stroke', NAVY).attr('stroke-width', 2);
    g.append('text').attr('y', -9).attr('text-anchor', 'middle').attr('font-size', 10.5).attr('font-weight', 700).attr('fill', NAVY).text(p => pc(p.pen));
    g.on('mousemove', (ev, p) => showTip(ev, `<div>${p.lab}</div>${n0(p.ost)} dari ${n0(p.pjp)} outlet PJP`)).on('mouseleave', hideTip);
    svg.append('g').selectAll('text').data(P).join('text').attr('x', p => x(p.iso)).attr('y', h - 5).attr('text-anchor', 'middle').attr('font-size', 9.5).attr('fill', TXT3).text(p => p.lab);
  }

  // ---------- Outlet top/bottom tables
  function outlets() {
    const O = (D.outlets || {})[S.scope];
    const st = S.sort === 'st';
    $('#outTitle').textContent = `Top 10 & Bottom 10 Outlet — ${scopeName(S.scope)}` + ((D._meta || {}).outletsDate ? ` (data outlet per ${(D._meta).outletsDate})` : '');
    if (!O) { $('#outlets').innerHTML = '<div class="empty">Data per outlet akan muncul setelah update data berikutnya.</div>'; return; }
    const tbl = (list, kind) => {
      const head = `<tr><th class="l">#</th><th class="l">Outlet ID</th><th class="l">Nama Outlet</th><th class="l">Kecamatan</th><th class="l">Cluster</th><th class="l">SF</th><th>ST M1</th><th>ST MTD</th><th>MoM</th><th>Stok</th></tr>`;
      const body = list.map((o, i) => { const mo = o.st_m1 ? o.st_mtd / o.st_m1 - 1 : null;
        return `<tr><td class="l mu">${i + 1}</td><td class="l">${esc(o.id)}</td><td class="l nm" title="${esc(o.nama)}">${esc(o.nama)}</td><td class="l">${esc(o.kec)}</td><td class="l">${esc(scopeName(o.cluster))}</td><td class="l" title="${esc(o.sf)}">${esc(short(o.sf))}</td><td>${n0(o.st_m1)}</td><td class="${st ? 'hl' : ''}">${n0(o.st_mtd)}</td><td class="${mo == null ? 'mu' : cl(mo)}">${mo == null ? (o.st_mtd > 0 ? 'baru' : '–') : sp(mo)}</td><td class="${!st ? 'hl' : ''} ${o.stock <= 0 ? 'dn' : ''}">${n0(o.stock)}</td></tr>`; }).join('');
      return `<div class="tw"><table><thead>${head}</thead><tbody>${body || '<tr><td colspan="10" class="l mu">Tidak ada outlet</td></tr>'}</tbody></table></div>`;
    };
    const top = st ? O.st_top : O.stock_top, bot = st ? O.st_bottom : O.stock_bottom;
    $('#outlets').innerHTML = `<p class="note" style="margin:0 0 6px">${n0(O.total)} outlet · aktif ST bulan lalu ${n0(O.active_m1)} · aktif ST bulan ini ${n0(O.active_mtd)} · outlet aktif dengan stok 0: <b class="dn">${n0(O.stock0_active)}</b></p>
      <div style="display:flex;flex-direction:column;gap:10px"><div><div class="cap g">▲ Top 10 — ${st ? 'ST MTD tertinggi' : 'stok terbanyak'}</div>${tbl(top)}</div>
      <div><div class="cap r">▼ Bottom 10 — ${st ? 'ST MTD terendah (outlet yang aktif bulan lalu)' : 'stok paling tipis (outlet aktif)'}</div>${tbl(bot)}</div></div>`;
  }

  // ---------- Ranking table
  function ranking() {
    const m = M(), isSt = m.k === 'st';
    $('#rankTitle').textContent = `Peringkat wilayah — ${m.l}`;
    const rs = SCOPES.map(s => Object.assign({ s }, trip(row(s), m), { pen: pen(row(s)) }));
    rs.sort((a, b) => (isSt ? (b.mom ?? -9) - (a.mom ?? -9) : (b.ach ?? -9) - (a.ach ?? -9)));
    const br = Object.assign({ s: 'BRANCH AMBON' }, trip(row('BRANCH AMBON'), m), { pen: pen(row('BRANCH AMBON')) });
    const kab = (D.kabupaten || []).filter(k => SCOPES.includes(S.scope) ? k.cluster === S.scope : true);
    const tr = (r, i) => `<tr class="${r.s === 'BRANCH AMBON' ? 'tot' : ''}"><td class="l">${i == null ? '' : i + 1}</td><td class="l">${scopeName(r.s)}${r.s === S.scope ? ' ●' : ''}</td>${isSt ? '' : `<td>${val(m, r.tgt)}</td>`}<td>${val(m, r.m1)}</td><td class="hl">${val(m, r.mtd)}</td>${isSt ? '' : `<td class="${achC(r.ach)} hl">${pc(r.ach)}</td>`}<td class="${cl(r.mom)}">${sp(r.mom)}</td><td>${pc(r.pen)}</td></tr>`;
    let html = `<thead><tr><th class="l">#</th><th class="l">Wilayah</th>${isSt ? '' : '<th>Target</th>'}<th>M1</th><th>MTD</th>${isSt ? '' : '<th>%Ach</th>'}<th>MoM</th><th>Penetrasi ST</th></tr></thead><tbody>${rs.map(tr).join('')}${tr(br, null)}</tbody>`;
    if (m.kind === 'Redeem' && kab.length) {
      const f = m.u === 'rev' ? 'rev' : 'trx'; const ks = kab.slice().sort((a, b) => (b[f + '_mtd'] || 0) - (a[f + '_mtd'] || 0));
      html += `<tbody><tr><td colspan="8" class="l" style="padding-top:12px;font-weight:700;border-bottom:2px solid var(--red)">Redeem per kabupaten${SCOPES.includes(S.scope) ? ' — ' + scopeName(S.scope) : ''}</td></tr>` +
        ks.map((k, i) => `<tr><td class="l">${i + 1}</td><td class="l">${esc(k.kabupaten)} <span class="mu">· ${scopeName(k.cluster)}</span></td><td></td><td>${val(m, k[f + '_m1'])}</td><td class="hl">${val(m, k[f + '_mtd'])}</td><td></td><td class="${cl(k[f + '_mom'])}">${sp(k[f + '_mom'])}</td><td></td></tr>`).join('') + '</tbody>';
    }
    $('#rankTable').innerHTML = html;
  }

  // ---------- Total table (rows = metrics, columns = snapshots)
  function totals() {
    $('#totTitle').textContent = `Total per bulan — ${scopeName(S.scope)}`;
    const cols = monthSnaps().map(({ k, s }) => { const e = s.red || s.inj; const [y, mo, d] = e.split('-').map(Number); return { s, lab: MON[mo - 1] + (d < new Date(y, mo, 0).getDate() - 1 ? '*' : '') }; });
    const r = row(S.scope);
    const rowsDef = METRICS.map(m => ({ l: m.l, m, ytd: true, get: (rr) => trip(rr, m).mtd, fmt: (v) => val(m, v), cur: trip(r, m) }))
      .concat([{ l: 'Outlet ST', get: rr => rr.outlet_st, fmt: n0, cur: { m1: null, tgt: null } }, { l: 'Penetrasi ST', get: pen, fmt: pc, cur: { m1: null, tgt: null } }]);
    $('#totTable').innerHTML = `<thead><tr><th class="l">Metrik</th>${cols.map(c => `<th>${c.lab}</th>`).join('')}<th>YTD</th><th>Target bln ini</th><th>%Ach</th><th>MoM</th></tr></thead><tbody>` +
      rowsDef.map(d => { const vals = cols.map(c => d.get(row(S.scope, c.s)));
        return `<tr${d.m && d.m.k === S.metric ? ' class="tot"' : ''}><td class="l">${d.l}</td>${vals.map((v, i) => `<td class="${i === cols.length - 1 ? 'hl' : ''}">${v == null ? '–' : d.fmt(v)}</td>`).join('')}<td class="hl">${d.ytd ? d.fmt(d3.sum(vals, v => v || 0)) : '–'}</td><td>${d.cur.tgt != null ? d.fmt(d.cur.tgt) : '–'}</td><td class="${achC(d.cur.ach)}">${pc(d.cur.ach)}</td><td class="${cl(d.cur.mom)}">${sp(d.cur.mom)}</td></tr>`; }).join('') + '</tbody>';
  }

  // ---------- Products (actual vs target)
  function products() {
    const m = M(); const kind = m.kind || 'Redeem'; const isRev = m.u === 'rev';
    $('#prodTitle').textContent = `Produk fokus ${kind} — ${scopeName(S.scope)} (${isRev ? 'revenue' : 'trx'}, batang = aktual, garis hitam = target)`;
    const P = (D.products || []).filter(p => p.kind === kind && p.cluster === S.scope).map(p => ({ n: p.product, a: isRev ? p.rev : p.trx, t: isRev ? p.target_rev : p.target_trx })).sort((a, b) => (b.t || 0) - (a.t || 0));
    const el = $('#prodChart'); const rh = 26, h = P.length * rh + 22; el.style.height = h + 'px'; const { svg, w } = svgIn(el, h); const mg = { t: 4, r: 96, b: 18, l: 110 };
    const y = d3.scaleBand().domain(P.map(p => p.n)).range([mg.t, h - mg.b]).padding(0.3);
    const x = d3.scaleLinear().domain([0, d3.max(P, p => Math.max(p.a || 0, p.t || 0)) || 1]).nice().range([mg.l, w - mg.r]);
    svg.append('g').selectAll('text').data(P).join('text').attr('x', mg.l - 8).attr('y', p => y(p.n) + y.bandwidth() / 2 + 3.5).attr('text-anchor', 'end').attr('font-size', 10.5).attr('fill', TXT).text(p => p.n);
    svg.append('g').selectAll('rect.bg').data(P).join('rect').attr('x', mg.l).attr('y', p => y(p.n)).attr('height', y.bandwidth()).attr('width', p => x(p.t || 0) - mg.l).attr('fill', TRACK).attr('rx', 3);
    const b = svg.append('g').selectAll('rect.v').data(P).join('rect').attr('x', mg.l).attr('y', p => y(p.n)).attr('height', y.bandwidth()).attr('rx', 3).attr('width', 0).attr('fill', grad(svg, [[0, NAVY], [1, RED]]));
    T(b).attr('width', p => x(p.a || 0) - mg.l);
    svg.append('g').selectAll('line').data(P.filter(p => p.t)).join('line').attr('x1', p => x(p.t)).attr('x2', p => x(p.t)).attr('y1', p => y(p.n) - 3).attr('y2', p => y(p.n) + y.bandwidth() + 3).attr('stroke', INK).attr('stroke-width', 2);
    svg.append('g').selectAll('text.v').data(P).join('text').attr('x', p => Math.max(x(p.a || 0), x(p.t || 0)) + 6).attr('y', p => y(p.n) + y.bandwidth() / 2 + 3.5).attr('font-size', 10.5).attr('fill', TXT)
      .html(p => `<tspan font-weight="700">${isRev ? sh(p.a) : n0(p.a)}</tspan><tspan fill="${p.t ? (p.a / p.t >= 1 ? OK : p.a / p.t >= 0.8 ? WARN : BAD) : TGT}"> ${p.t ? pc(p.a / p.t, 0) : ''}</tspan>`);
    svg.append('g').selectAll('rect.h').data(P).join('rect').attr('x', 0).attr('width', w).attr('y', p => y(p.n)).attr('height', y.bandwidth()).attr('fill', 'transparent')
      .on('mousemove', (ev, p) => showTip(ev, `<div>${esc(p.n)}</div>Aktual: <b>${isRev ? 'Rp ' + n0(p.a) : n0(p.a)}</b><br>Target: ${isRev ? 'Rp ' + n0(p.t) : n0(p.t)}<br>Ach: ${pc(p.t ? p.a / p.t : null)}`)).on('mouseleave', hideTip);
  }

  // ---------- Kabupaten redeem
  function kab() {
    const m = M(); const f = m.u === 'rev' ? 'rev' : 'trx';
    const K = (D.kabupaten || []).filter(k => S.scope === 'BRANCH AMBON' || k.cluster === S.scope).slice().sort((a, b) => (b[f + '_mtd'] || 0) - (a[f + '_mtd'] || 0));
    const el = $('#kabChart'); const rh = 28, h = K.length * rh + 10; el.style.height = h + 'px'; const { svg, w } = svgIn(el, h); const mg = { t: 4, r: 110, b: 6, l: 130 };
    const y = d3.scaleBand().domain(K.map(k => k.kabupaten)).range([mg.t, h - mg.b]).padding(0.3);
    const x = d3.scaleLinear().domain([0, d3.max(K, k => Math.max(k[f + '_mtd'] || 0, k[f + '_m1'] || 0)) || 1]).nice().range([mg.l, w - mg.r]);
    svg.append('g').selectAll('text').data(K).join('text').attr('x', mg.l - 8).attr('y', k => y(k.kabupaten) + y.bandwidth() / 2 + 3.5).attr('text-anchor', 'end').attr('font-size', 10.5).attr('fill', TXT).text(k => k.kabupaten);
    const b = svg.append('g').selectAll('rect').data(K).join('rect').attr('x', mg.l).attr('y', k => y(k.kabupaten)).attr('height', y.bandwidth()).attr('rx', 3).attr('width', 0).attr('fill', grad(svg, [[0, NAVY], [1, RED]]));
    T(b).attr('width', k => x(k[f + '_mtd'] || 0) - mg.l);
    svg.append('g').selectAll('line').data(K).join('line').attr('x1', k => x(k[f + '_m1'] || 0)).attr('x2', k => x(k[f + '_m1'] || 0)).attr('y1', k => y(k.kabupaten) - 3).attr('y2', k => y(k.kabupaten) + y.bandwidth() + 3).attr('stroke', INK).attr('stroke-width', 2.2);
    svg.append('g').selectAll('text.v').data(K).join('text').attr('x', k => Math.max(x(k[f + '_mtd'] || 0), x(k[f + '_m1'] || 0)) + 6).attr('y', k => y(k.kabupaten) + y.bandwidth() / 2 + 3.5).attr('font-size', 10.5)
      .html(k => `<tspan font-weight="700" fill="${TXT}">${f === 'rev' ? sh(k.rev_mtd) : n0(k.trx_mtd)}</tspan><tspan fill="${k[f + '_mom'] >= 0 ? OK : BAD}"> ${sp(k[f + '_mom'])}</tspan>`);
    svg.append('g').selectAll('rect.h').data(K).join('rect').attr('x', 0).attr('width', w).attr('y', k => y(k.kabupaten)).attr('height', y.bandwidth()).attr('fill', 'transparent')
      .on('mousemove', (ev, k) => showTip(ev, `<div>${esc(k.kabupaten)}</div>Redeem MTD: <b>${f === 'rev' ? 'Rp ' + n0(k.rev_mtd) : n0(k.trx_mtd) + ' trx'}</b><br>M1: ${f === 'rev' ? 'Rp ' + n0(k.rev_m1) : n0(k.trx_m1) + ' trx'}`)).on('mouseleave', hideTip);
  }

  // ---------- SF table (sortable)
  let sfSort = { k: 'st_mtd', d: -1 };
  function sfTable() {
    const cols = [['sf', 'SF', 'l'], ['cluster', 'Cluster', 'l'], ['pjp', 'Outlet PJP'], ['outlet_st', 'Outlet ST'], ['outlet_st_pct', 'Penetrasi'], ['st_m1', 'ST M1'], ['st_mtd', 'ST MTD'], ['st_mom', 'MoM'], ['stock', 'Stok'], ['outlet_stock0', 'Outlet stok 0']];
    const L = (D.sf || []).filter(s => S.scope === 'BRANCH AMBON' || s.cluster === S.scope).slice().sort((a, b) => { const A = a[sfSort.k], B = b[sfSort.k]; return (typeof A === 'string' ? String(A).localeCompare(B) : (A ?? -1e15) - (B ?? -1e15)) * sfSort.d; });
    const f = (k, v) => k === 'outlet_st_pct' ? pc(v) : k === 'st_mom' ? `<span class="${cl(v)}">${sp(v)}</span>` : k === 'cluster' ? scopeName(v) : k === 'sf' ? esc(v) : n0(v);
    $('#sfTable').innerHTML = `<thead><tr>${cols.map(c => `<th class="${c[2] || ''}" data-k="${c[0]}" style="cursor:pointer;position:sticky;top:0">${c[1]}${sfSort.k === c[0] ? (sfSort.d < 0 ? ' ▼' : ' ▲') : ''}</th>`).join('')}</tr></thead><tbody>` +
      L.map(s => `<tr>${cols.map(c => `<td class="${c[2] || ''}${c[0] === 'st_mtd' ? ' hl' : ''}">${f(c[0], s[c[0]])}</td>`).join('')}</tr>`).join('') + '</tbody>';
  }

  function render() { kpis(); trend(); mom(); bars(); penetration(); outlets(); ranking(); totals(); products(); kab(); sfTable(); }

  document.addEventListener('DOMContentLoaded', () => {
    if (!window.d3 || !D.clusters) { document.querySelector('.wrap').insertAdjacentHTML('afterbegin', '<div class="panel empty">Gagal memuat data atau pustaka grafik. Coba muat ulang halaman.</div>'); return; }
    applyTheme(THEME); header(); tabs(); render();
    $('#theme').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.th === THEME) return; applyTheme(b.dataset.th); render(); });
    $('#scopeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.scope = b.dataset.v; document.querySelectorAll('#scopeSeg button').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); });
    const setMetric = (k) => { S.metric = k; tabs(); render(); };
    $('#metricTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMetric(b.dataset.k); });
    $('#kpis').addEventListener('click', e => { const b = e.target.closest('.kpi'); if (b) setMetric(b.dataset.k); });
    $('#kpis').addEventListener('keydown', e => { const b = e.target.closest('.kpi'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setMetric(b.dataset.k); } });
    $('#outSort').addEventListener('change', e => { S.sort = e.target.value; outlets(); });
    $('#sfTable').addEventListener('click', e => { const th = e.target.closest('th'); if (!th) return; const k = th.dataset.k; sfSort = { k, d: sfSort.k === k ? -sfSort.d : (k === 'sf' || k === 'cluster' ? 1 : -1) }; sfTable(); });
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(render, 150); });
  });
})();
