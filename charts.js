// Grafik tambahan Dashboard VF Branch Ambon
(function () {
  const RED = '#E4002B', RED_D = '#7A0016', GREY = '#d6d6dc', DARK = '#3a3a3c';
  const CL = { 'AMBON': '#E4002B', 'KEPULAUAN TUAL': '#3a3a3c', 'SERAM BARAT BURU': '#ff8a9b' };
  const ACH = (v) => v == null ? GREY : v >= 1 ? '#14915a' : v >= 0.7 ? '#d98200' : '#d1001f';
  const W = (el, min) => Math.max(min || 260, el.clientWidth);
  const fresh = (el) => { el.querySelectorAll(':scope > svg, :scope > .g-wrap, :scope > .g-note').forEach(n => n.remove()); };
  const motion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const T = (sel) => motion ? sel.transition().duration(700).ease(d3.easeCubicOut) : sel;

  // 1) Gauge pencapaian target
  dash.draw('gauges', (el) => {
    if (!VF.status(el, 'clusters')) return;
    const c = VF.sel(), r = dash.data('clusters').data.find(x => x.cluster === c); if (!r) return;
    fresh(el);
    const items = [
      ['Inject Trx', r.inj_trx_ach, VF.n0(r.inj_trx_mtd) + ' / ' + VF.n0(r.inj_trx_target)],
      ['Inject Revenue', r.inj_rev_ach, VF.rp(r.inj_rev_mtd) + ' / ' + VF.rp(r.inj_rev_target)],
      ['Redeem Trx', r.red_trx_ach, VF.n0(r.red_trx_mtd) + ' / ' + VF.n0(r.red_trx_target)],
      ['Redeem Revenue', r.red_rev_ach, VF.rp(r.red_rev_mtd) + ' / ' + VF.rp(r.red_rev_target)]
    ];
    const wrap = document.createElement('div'); wrap.className = 'g-wrap gauges-grid'; el.appendChild(wrap);
    items.forEach(([label, ach, sub]) => {
      const card = document.createElement('div'); card.className = 'gauge'; wrap.appendChild(card);
      const w = 180, h = 112, R = 74, th = 16;
      const svg = d3.select(card).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('role', 'img')
        .attr('aria-label', label + ' ' + VF.p1(ach || 0) + ' dari target');
      const g = svg.append('g').attr('transform', `translate(${w / 2},${R + 12})`);
      const arc = d3.arc().innerRadius(R - th).outerRadius(R).cornerRadius(8);
      const a0 = -Math.PI / 2, a1 = Math.PI / 2, v = Math.max(0, Math.min(1, ach || 0));
      g.append('path').attr('d', arc({ startAngle: a0, endAngle: a1 })).style('fill', '#f1f1f3');
      const fg = g.append('path').style('fill', ACH(ach));
      if (motion) fg.transition().duration(900).ease(d3.easeCubicOut).attrTween('d', () => { const i = d3.interpolate(a0, a0 + v * Math.PI); return t => arc({ startAngle: a0, endAngle: i(t) }); });
      else fg.attr('d', arc({ startAngle: a0, endAngle: a0 + v * Math.PI }));
      g.append('text').attr('class', 'g-val').attr('text-anchor', 'middle').attr('y', -6).text(ach == null ? '—' : VF.p1(ach));
      g.append('text').attr('class', 'g-sub').attr('text-anchor', 'middle').attr('y', 12).text('dari target');
      const cap = document.createElement('div'); cap.className = 'gauge-cap';
      const b = document.createElement('b'); b.textContent = label;
      const s = document.createElement('span'); s.textContent = sub;
      cap.append(b, s); card.appendChild(cap);
    });
  });

  // 2) M1 vs MTD per cluster (kolom)
  VF.m1Kind = 'Redeem';
  document.querySelectorAll('#m1Seg button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#m1Seg button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    VF.m1Kind = b.getAttribute('data-k'); dash.draw('m1mtdChart');
  }));
  dash.draw('m1mtdChart', (el) => {
    if (!VF.status(el, 'clusters')) return;
    fresh(el);
    const inj = VF.m1Kind === 'Inject', sel = VF.sel();
    const rows = dash.data('clusters').data.filter(r => r.cluster !== 'BRANCH AMBON').map(r => ({
      c: r.cluster, m1: inj ? r.inj_trx_m1 : r.red_trx_m1, mtd: inj ? r.inj_trx_mtd : r.red_trx_mtd, mom: inj ? r.inj_trx_mom : r.red_trx_mom }));
    const w = W(el, 300), h = 250, m = { t: 34, r: 10, b: 30, l: 10 };
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('height', h).attr('role', 'img')
      .attr('aria-label', (inj ? 'Inject' : 'Redeem') + ' trx M1 vs MTD per cluster');
    const x0 = d3.scaleBand().domain(rows.map(r => r.c)).range([m.l, w - m.r]).paddingInner(0.28).paddingOuter(0.1);
    const x1 = d3.scaleBand().domain(['m1', 'mtd']).range([0, x0.bandwidth()]).padding(0.12);
    const y = d3.scaleLinear().domain([0, d3.max(rows, r => Math.max(r.m1, r.mtd)) * 1.12 || 1]).range([h - m.b, m.t]);
    svg.append('line').attr('x1', m.l).attr('x2', w - m.r).attr('y1', h - m.b).attr('y2', h - m.b).style('stroke', '#e3e3e8');
    const tip = VF.tip(el);
    const g = svg.selectAll('g.cg').data(rows).join('g').attr('transform', r => `translate(${x0(r.c)},0)`)
      .style('opacity', r => sel === 'BRANCH AMBON' || sel === r.c ? 1 : 0.35);
    ['m1', 'mtd'].forEach(k => {
      const bars = g.append('rect').attr('x', x1(k)).attr('width', x1.bandwidth()).attr('rx', 6)
        .style('fill', k === 'm1' ? GREY : RED).attr('y', h - m.b).attr('height', 0);
      T(bars).attr('y', r => y(r[k])).attr('height', r => h - m.b - y(r[k]));
      g.append('text').attr('class', 'g-lbl').attr('text-anchor', 'middle').attr('x', x1(k) + x1.bandwidth() / 2)
        .attr('y', r => y(r[k]) - 5).text(r => VF.n0(r[k]));
    });
    g.append('text').attr('class', 'g-mom').attr('text-anchor', 'middle').attr('x', x0.bandwidth() / 2).attr('y', 16)
      .style('fill', r => r.mom >= 0 ? '#14915a' : '#d1001f').text(r => 'MoM ' + VF.sp(r.mom));
    g.append('text').attr('class', 'g-axis').attr('text-anchor', 'middle').attr('x', x0.bandwidth() / 2).attr('y', h - 10).text(r => VF.short[r.c]);
    g.append('rect').attr('width', x0.bandwidth()).attr('height', h).style('fill', 'transparent')
      .on('pointermove', (ev, r) => VF.showTip(el, tip, ev, [VF.short[r.c] + ' · ' + (inj ? 'Inject' : 'Redeem') + ' trx', 'M1: ' + VF.n0(r.m1), 'MTD: ' + VF.n0(r.mtd), 'MoM: ' + VF.sp(r.mom)]))
      .on('pointerleave', () => { tip.hidden = true; });
  });

  // 3) Donut komposisi stok outlet
  dash.draw('stockDonut', (el) => {
    if (!VF.status(el, 'stock')) return;
    fresh(el);
    const c = VF.sel(), rows = dash.data('stock').data.filter(r => r.cluster === c);
    const tot = d3.sum(rows, r => r.outlets) || 1;
    const w = W(el, 260), h = 250, R = Math.min(105, h / 2 - 12);
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('height', h).attr('role', 'img')
      .attr('aria-label', 'Komposisi outlet PJP per kategori stok, ' + VF.short[c]);
    const cx = Math.min(w / 2, R + 20), g = svg.append('g').attr('transform', `translate(${cx},${h / 2})`);
    const pie = d3.pie().sort(null).value(r => r.outlets).padAngle(0.015);
    const arc = d3.arc().innerRadius(R * 0.62).outerRadius(R).cornerRadius(4);
    const tip = VF.tip(el);
    const paths = g.selectAll('path').data(pie(rows)).join('path').style('fill', (d, i) => VF.stockCol(i))
      .on('pointermove', (ev, d) => VF.showTip(el, tip, ev, ['Stok ' + d.data.stock_category + ' pcs', VF.n0(d.data.outlets) + ' outlet (' + VF.p1(d.data.outlets / tot) + ')']))
      .on('pointerleave', () => { tip.hidden = true; });
    if (motion) paths.transition().duration(800).attrTween('d', d => { const i = d3.interpolate({ startAngle: d.startAngle, endAngle: d.startAngle }, d); return t => arc(i(t)); });
    else paths.attr('d', arc);
    const zero = rows.find(r => r.stock_category === '0');
    g.append('text').attr('class', 'g-val').attr('text-anchor', 'middle').attr('y', 2).text(zero ? VF.p1(zero.outlets / tot) : '—');
    g.append('text').attr('class', 'g-sub').attr('text-anchor', 'middle').attr('y', 20).text('outlet stok 0');
    if (w - (cx + R) > 110) {
      const lg = svg.append('g').attr('transform', `translate(${cx + R + 28},${h / 2 - rows.length * 17 + 12})`);
      rows.forEach((r, i) => {
        const row = lg.append('g').attr('transform', `translate(0,${i * 34})`);
        row.append('rect').attr('width', 12).attr('height', 12).attr('rx', 3).attr('y', -9).style('fill', VF.stockCol(i));
        row.append('text').attr('class', 'g-axis').attr('x', 18).text('Stok ' + r.stock_category);
        row.append('text').attr('class', 'g-lbl').attr('x', 18).attr('y', 13).text(VF.n0(r.outlets) + ' outlet · ' + VF.p1(r.outlets / tot));
      });
    }
  });

  // 4) Redeem per kabupaten (bar horizontal + penanda M1)
  dash.draw('kabChart', (el) => {
    if (!VF.status(el, 'kabupaten')) return;
    fresh(el);
    const c = VF.sel();
    const rows = dash.data('kabupaten').data.filter(r => c === 'BRANCH AMBON' || r.cluster === c).slice().sort((a, b) => b.trx_mtd - a.trx_mtd);
    const w = W(el, 280), rowH = 26, top = 6, lw = Math.min(150, w * 0.38), vw = 92, h = top + rows.length * rowH + 6;
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('height', h).attr('role', 'img').attr('aria-label', 'Redeem trx MTD per kabupaten, garis abu-abu = M1');
    const x = d3.scaleLinear().domain([0, d3.max(rows, r => Math.max(r.trx_mtd, r.trx_m1)) || 1]).range([lw + 8, w - vw]);
    const tip = VF.tip(el);
    const g = svg.selectAll('g').data(rows).join('g').attr('transform', (r, i) => `translate(0,${top + i * rowH})`);
    g.append('text').attr('class', 'g-axis').attr('x', lw).attr('y', rowH / 2).attr('dy', '0.35em').attr('text-anchor', 'end').text(r => r.kabupaten);
    const b = g.append('rect').attr('x', x(0)).attr('y', 5).attr('height', rowH - 10).attr('rx', 5).style('fill', r => r.trx_mom >= 0 ? RED : '#ff8a9b').attr('width', 0);
    T(b).attr('width', r => Math.max(0, x(r.trx_mtd) - x(0)));
    g.append('line').attr('x1', r => x(r.trx_m1)).attr('x2', r => x(r.trx_m1)).attr('y1', 2).attr('y2', rowH - 2).style('stroke', DARK).style('stroke-width', 2);
    g.append('text').attr('class', 'g-lbl').attr('x', w - vw + 6).attr('y', rowH / 2).attr('dy', '0.35em').text(r => VF.n0(r.trx_mtd));
    g.append('text').attr('class', 'g-mom').attr('x', w - 4).attr('y', rowH / 2).attr('dy', '0.35em').attr('text-anchor', 'end')
      .style('fill', r => r.trx_mom >= 0 ? '#14915a' : '#d1001f').text(r => VF.sp(r.trx_mom));
    g.append('rect').attr('width', w).attr('height', rowH).style('fill', 'transparent')
      .on('pointermove', (ev, r) => VF.showTip(el, tip, ev, [r.kabupaten, 'Trx MTD: ' + VF.n0(r.trx_mtd), 'Trx M1: ' + VF.n0(r.trx_m1), 'MoM: ' + VF.sp(r.trx_mom), 'Rev MTD: ' + VF.rp(r.rev_mtd)]))
      .on('pointerleave', () => { tip.hidden = true; });
  });

  // 5) Peta SF: %outlet ST vs pertumbuhan ST
  dash.draw('sfScatter', (el) => {
    if (!VF.status(el, 'sf', 'clusters')) return;
    fresh(el);
    const c = VF.sel(), all = dash.data('sf').data.filter(r => c === 'BRANCH AMBON' || r.cluster === c);
    const rows = all.filter(r => r.st_mom != null && r.pjp >= 20), skip = all.length - rows.length;
    const ref = dash.data('clusters').data.find(x => x.cluster === c);
    const w = W(el, 300), h = 340, m = { t: 22, r: 18, b: 42, l: 66 };
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('height', h).attr('role', 'img')
      .attr('aria-label', 'Sebaran SF: persentase outlet ST terhadap pertumbuhan ST bulan ini');
    const yMax = Math.min(2, Math.max(0.5, d3.max(rows, r => r.st_mom) || 0.5)), yMin = Math.max(-1, Math.min(-0.2, d3.min(rows, r => r.st_mom) || -0.2));
    const x = d3.scaleLinear().domain([0, Math.max(0.5, d3.max(rows, r => r.outlet_st_pct) || 0.5)]).nice().range([m.l, w - m.r]);
    const y = d3.scaleLinear().domain([yMin, yMax + (yMax - yMin) * 0.06]).nice().range([h - m.b, m.t]);
    const rr = d3.scaleSqrt().domain([0, d3.max(rows, r => r.pjp) || 1]).range([3, 13]);
    const ax = svg.append('g').attr('class', 'g-ax');
    ax.append('g').attr('transform', `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(Math.max(3, Math.floor(w / 110))).tickFormat(d3.format('.0%')).tickSizeOuter(0));
    ax.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(d => (d > 0 ? '+' : '') + d3.format('.0%')(d)).tickSizeOuter(0));
    svg.append('line').attr('x1', m.l).attr('x2', w - m.r).attr('y1', y(0)).attr('y2', y(0)).style('stroke', '#9a9aa0').style('stroke-dasharray', '4 4');
    if (ref) svg.append('line').attr('x1', x(ref.outlet_st_pct)).attr('x2', x(ref.outlet_st_pct)).attr('y1', m.t).attr('y2', h - m.b).style('stroke', '#9a9aa0').style('stroke-dasharray', '4 4');
    svg.append('text').attr('class', 'g-q').attr('x', w - m.r - 4).attr('y', m.t + 12).attr('text-anchor', 'end').text('Outlet ST tinggi · tumbuh');
    svg.append('text').attr('class', 'g-q').attr('x', m.l + 6).attr('y', h - m.b - 8).text('Outlet ST rendah · turun');
    svg.append('text').attr('class', 'g-axis').attr('x', (m.l + w - m.r) / 2).attr('y', h - 6).attr('text-anchor', 'middle').text('% outlet PJP yang ada ST (MTD)');
    svg.append('text').attr('class', 'g-axis').attr('transform', `translate(14,${(m.t + h - m.b) / 2}) rotate(-90)`).attr('text-anchor', 'middle').text('Pertumbuhan ST vs M1');
    const tip = VF.tip(el);
    const dots = svg.append('g').selectAll('circle').data(rows).join('circle')
      .attr('cx', r => x(r.outlet_st_pct)).attr('cy', r => y(Math.max(yMin, Math.min(yMax, r.st_mom))))
      .style('fill', r => CL[r.cluster] || RED).style('fill-opacity', 0.78).style('stroke', '#fff').style('stroke-width', 1.5)
      .attr('r', 0)
      .on('pointermove', (ev, r) => VF.showTip(el, tip, ev, [r.sf + ' · ' + (VF.short[r.cluster] || r.cluster), '% Outlet ST: ' + VF.p1(r.outlet_st_pct) + ' (' + VF.n0(r.outlet_st) + '/' + VF.n0(r.pjp) + ')', 'ST MTD: ' + VF.n0(r.st_mtd) + ' · M1: ' + VF.n0(r.st_m1), 'Pertumbuhan: ' + VF.sp(r.st_mom), 'Outlet stok 0: ' + VF.n0(r.outlet_stock0)]))
      .on('pointerleave', () => { tip.hidden = true; });
    T(dots).attr('r', r => rr(r.pjp));
    if (skip > 0) { const n = document.createElement('p'); n.className = 'g-note hint'; n.textContent = skip + ' SF tidak ditampilkan (ST bulan lalu 0 atau PJP < 20 outlet).'; el.appendChild(n); }
  });
  dash.draw('sfLegend', (el) => {
    el.replaceChildren(...Object.entries(CL).map(([k, col]) => { const s = VF.mk('span'); const i = document.createElement('i'); i.style.background = col; s.append(i, document.createTextNode(VF.short[k])); return s; }),
      (() => { const s = VF.mk('span', 'Ukuran titik = jumlah outlet PJP · garis putus-putus = rata-rata cluster & 0%'); return s; })());
  });
})();
