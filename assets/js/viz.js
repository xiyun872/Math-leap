// 可视化组件：单位圆生成正弦 / 二次函数参数滑块 / 圆锥曲线定义动画
// 全部纯 SVG + 原生 JS，无外部依赖。
(function () {
  'use strict';
  const SVGNS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs) => {
    const e = document.createElementNS(SVGNS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };
  const fmt = (n, d = 2) => { const v = Math.round(n * 10 ** d) / 10 ** d; return ('' + v); };

  const W = {};

  // ============ 1. 单位圆生成正弦曲线 ============
  W.unitCircle = function (container) {
    container.innerHTML = `
      <div class="viz-toolbar">
        <button class="vbtn" data-act="play">▶ 播放</button>
        <label>角度 <input type="range" min="0" max="360" step="1" value="30" class="vrange" data-act="angle"><span data-role="ang">30°</span></label>
        <label class="vchk"><input type="checkbox" data-act="cos" checked> 同时显示余弦</label>
        <span class="vreadout" data-role="readout"></span>
      </div>
      <div class="viz-canvas" data-role="stage"></div>
      <p class="viz-tip">拖动角度滑块或点"播放"，观察圆上动点 → 投影到右侧描出正弦（橙）/余弦（青）曲线。同一高度的两点由虚线相连。</p>`;

    const stage = container.querySelector('[data-role=stage]');
    const readout = container.querySelector('[data-role=readout]');
    const Wd = 780, H = 340, R = 110, cx = 150, cy = 170;
    const wx0 = cx + R + 46, wx1 = Wd - 24;
    const span = wx1 - wx0;

    const svg = el('svg', { viewBox: `0 0 ${Wd} ${H}`, class: 'viz-svg' });
    stage.appendChild(svg);

    svg.appendChild(el('line', { x1: cx - R - 36, y1: cy, x2: cx + R + 36, y2: cy, class: 'uc-axis' }));
    svg.appendChild(el('line', { x1: cx, y1: cy - R - 36, x2: cx, y2: cy + R + 36, class: 'uc-axis' }));
    svg.appendChild(el('circle', { cx, cy, r: R, class: 'uc-circle' }));
    svg.appendChild(el('line', { x1: wx0 - 10, y1: cy, x2: wx1 + 10, y2: cy, class: 'uc-axis' }));
    svg.appendChild(el('text', { x: cx, y: cy - R - 44, class: 'uc-label', 'text-anchor': 'middle' })).textContent = '单位圆';
    svg.appendChild(el('text', { x: (wx0 + wx1) / 2, y: cy - R - 44, class: 'uc-label', 'text-anchor': 'middle' })).textContent = '三角函数曲线';

    const refSin = el('path', { class: 'uc-ref' });
    const refCos = el('path', { class: 'uc-ref-cos' });
    const trSin = el('path', { class: 'uc-trace' });
    const trCos = el('path', { class: 'uc-trace-cos' });
    svg.append(refSin, refCos, trSin, trCos);

    const seg = el('line', { class: 'uc-seg' });
    svg.appendChild(seg);
    const pC = el('circle', { r: 5.5, class: 'uc-point' });
    const pW = el('circle', { r: 5.5, class: 'uc-point' });
    const pWc = el('circle', { r: 5.5, class: 'uc-point-cos' });
    svg.append(seg, pC, pW, pWc);

    const waveY = th => cy - R * Math.sin(th);
    const waveX = th => wx0 + (th / (2 * Math.PI)) * span;
    const pathOf = (fn, end, step = 0.04) => {
      let d = '';
      for (let th = 0; th <= end + 1e-9; th += step) {
        const x = waveX(th), y = cy - R * fn(th);
        d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
      }
      return d;
    };
    refSin.setAttribute('d', pathOf(Math.sin, 2 * Math.PI));
    refCos.setAttribute('d', pathOf(Math.cos, 2 * Math.PI));

    let showCos = true, playing = false, raf = null, theta = Math.PI / 6;

    function update() {
      const th = theta;
      const px = cx + R * Math.cos(th), py = cy - R * Math.sin(th);
      const wx = waveX(th), wy = waveY(th);
      pC.setAttribute('cx', px); pC.setAttribute('cy', py);
      pW.setAttribute('cx', wx); pW.setAttribute('cy', wy);
      seg.setAttribute('x1', px); seg.setAttribute('y1', py);
      seg.setAttribute('x2', wx); seg.setAttribute('y2', wy);
      trSin.setAttribute('d', pathOf(Math.sin, th));
      if (showCos) {
        const wyc = cy - R * Math.cos(th);
        pWc.style.display = ''; pWc.setAttribute('cx', wx); pWc.setAttribute('cy', wyc);
        trCos.setAttribute('d', pathOf(Math.cos, th));
        trCos.style.display = ''; refCos.style.display = '';
      } else {
        pWc.style.display = 'none'; trCos.style.display = 'none'; refCos.style.display = 'none';
      }
      readout.textContent = `θ=${Math.round(th * 180 / Math.PI)}°  sinθ=${fmt(Math.sin(th))}  cosθ=${fmt(Math.cos(th))}`;
    }

    function play() {
      if (playing) { cancelAnimationFrame(raf); playing = false; container.querySelector('[data-act=play]').textContent = '▶ 播放'; return; }
      playing = true; container.querySelector('[data-act=play]').textContent = '⏸ 暂停';
      let last = performance.now();
      const tick = now => {
        const dt = (now - last) / 1000; last = now;
        theta += dt * 0.9;
        if (theta > 2 * Math.PI) theta -= 2 * Math.PI;
        const deg = Math.round(theta * 180 / Math.PI);
        const slider = container.querySelector('[data-act=angle]');
        slider.value = deg; container.querySelector('[data-role=ang]').textContent = deg + '°';
        update();
        if (playing) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    container.querySelector('[data-act=play]').addEventListener('click', play);
    container.querySelector('[data-act=angle]').addEventListener('input', e => {
      if (playing) play();
      theta = (+e.target.value) * Math.PI / 180;
      container.querySelector('[data-role=ang]').textContent = e.target.value + '°';
      update();
    });
    container.querySelector('[data-act=cos]').addEventListener('change', e => { showCos = e.target.checked; update(); });
    update();
  };

  // ============ 2. 二次函数参数滑块 ============
  W.quadratic = function (container) {
    container.innerHTML = `
      <div class="viz-toolbar">
        <label>a <input type="range" min="-3" max="3" step="0.1" value="1" data-p="a"><b data-r="a">1</b></label>
        <label>b <input type="range" min="-6" max="6" step="0.1" value="0" data-p="b"><b data-r="b">0</b></label>
        <label>c <input type="range" min="-6" max="6" step="0.1" value="-2" data-p="c"><b data-r="c">-2</b></label>
        <button class="vbtn" data-act="reset">重置</button>
      </div>
      <div class="viz-canvas" data-role="stage"></div>
      <div class="viz-readout" data-role="info"></div>`;

    const stage = container.querySelector('[data-role=stage]');
    const info = container.querySelector('[data-role=info]');
    const Wd = 760, H = 400, X0 = Wd / 2, Y0 = H / 2, S = 42;
    const toX = x => X0 + x * S, toY = y => Y0 - y * S;

    const svg = el('svg', { viewBox: `0 0 ${Wd} ${H}`, class: 'viz-svg' });
    stage.appendChild(svg);

    // 网格
    for (let g = -8; g <= 8; g++) {
      svg.appendChild(el('line', { x1: toX(g), y1: 0, x2: toX(g), y2: H, class: 'q-grid' }));
      svg.appendChild(el('line', { x1: 0, y1: toY(g), x2: Wd, y2: toY(g), class: 'q-grid' }));
    }
    svg.appendChild(el('line', { x1: 0, y1: Y0, x2: Wd, y2: Y0, class: 'q-axis' }));
    svg.appendChild(el('line', { x1: X0, y1: 0, x2: X0, y2: H, class: 'q-axis' }));

    const curve = el('path', { class: 'q-curve' });
    const axisLine = el('line', { class: 'q-axis-line' });
    const vertex = el('circle', { r: 6, class: 'q-vertex' });
    const r1 = el('circle', { r: 5, class: 'q-root' });
    const r2 = el('circle', { r: 5, class: 'q-root' });
    svg.append(curve, axisLine, vertex, r1, r2);

    function update() {
      const a = +container.querySelector('[data-p=a]').value;
      const b = +container.querySelector('[data-p=b]').value;
      const c = +container.querySelector('[data-p=c]').value;
      container.querySelector('[data-r=a]').textContent = fmt(a);
      container.querySelector('[data-r=b]').textContent = fmt(b);
      container.querySelector('[data-r=c]').textContent = fmt(c);

      let d = '';
      for (let x = -8; x <= 8.0001; x += 0.05) {
        const y = a * x * x + b * x + c;
        if (y < -12 || y > 12) { d += ' M'; continue; }
        d += (d.endsWith('M') ? '' : ' L') + toX(x).toFixed(1) + ' ' + toY(y).toFixed(1);
      }
      curve.setAttribute('d', d.replace(/M\s*$/, ''));

      const xv = a !== 0 ? -b / (2 * a) : 0;
      const yv = a * xv * xv + b * xv + c;
      vertex.setAttribute('cx', toX(xv)); vertex.setAttribute('cy', toY(yv));
      axisLine.setAttribute('x1', toX(xv)); axisLine.setAttribute('y1', 0);
      axisLine.setAttribute('x2', toX(xv)); axisLine.setAttribute('y2', H);
      const delta = b * b - 4 * a * c;
      let roots = [];
      if (delta > 1e-9 && a !== 0) { const s = Math.sqrt(delta); roots = [(-b + s) / (2 * a), (-b - s) / (2 * a)]; }
      else if (Math.abs(delta) <= 1e-9 && a !== 0) roots = [-b / (2 * a)];
      r1.style.display = roots[0] !== undefined ? '' : 'none';
      r2.style.display = roots[1] !== undefined ? '' : 'none';
      if (roots[0] !== undefined) { r1.setAttribute('cx', toX(roots[0])); r1.setAttribute('cy', Y0); }
      if (roots[1] !== undefined) { r2.setAttribute('cx', toX(roots[1])); r2.setAttribute('cy', Y0); }

      const open = a > 0 ? '开口向上' : (a < 0 ? '开口向下' : '退化（一次函数）');
      const rootTxt = roots.length === 0 ? '无实根（Δ<0）' : '根 x=' + roots.map(fmt).join(', ');
      info.innerHTML = `y = <b>${fmt(a)}</b>x² + <b>${fmt(b)}</b>x + <b>${fmt(c)}</b> ｜ ${open} ｜ 顶点 (${fmt(xv)}, ${fmt(yv)}) ｜ 对称轴 x=${fmt(xv)} ｜ ${rootTxt}`;
    }

    container.querySelectorAll('input[data-p]').forEach(inp => inp.addEventListener('input', update));
    container.querySelector('[data-act=reset]').addEventListener('click', () => {
      container.querySelector('[data-p=a]').value = 1;
      container.querySelector('[data-p=b]').value = 0;
      container.querySelector('[data-p=c]').value = -2; update();
    });
    update();
  };

  // ============ 3. 圆锥曲线定义动画 ============
  W.conic = function (container) {
    container.innerHTML = `
      <div class="viz-toolbar">
        <button class="vbtn vsel active" data-type="ellipse">椭圆</button>
        <button class="vbtn vsel" data-type="hyperbola">双曲线</button>
        <button class="vbtn vsel" data-type="parabola">抛物线</button>
        <button class="vbtn" data-act="play">▶ 播放</button>
        <span class="vreadout" data-role="readout"></span>
      </div>
      <div class="viz-canvas" data-role="stage"></div>
      <p class="viz-tip" data-role="tip"></p>`;

    const stage = container.querySelector('[data-role=stage]');
    const readout = container.querySelector('[data-role=readout]');
    const tip = container.querySelector('[data-role=tip]');
    const Wd = 760, H = 380, X0 = Wd / 2, Y0 = H / 2, S = 60;
    const toX = x => X0 + x * S, toY = y => Y0 - y * S;

    const svg = el('svg', { viewBox: `0 0 ${Wd} ${H}`, class: 'viz-svg' });
    stage.appendChild(svg);
    svg.appendChild(el('line', { x1: 0, y1: Y0, x2: Wd, y2: Y0, class: 'q-axis' }));
    svg.appendChild(el('line', { x1: X0, y1: 0, x2: X0, y2: H, class: 'q-axis' }));

    const curve = el('path', { class: 'c-curve' });
    const guide = el('line', { class: 'c-guide' });
    const seg1 = el('line', { class: 'c-seg' });
    const seg2 = el('line', { class: 'c-seg' });
    const dirLine = el('line', { class: 'c-directrix' });
    const f1 = el('circle', { r: 5, class: 'c-focus' });
    const f2 = el('circle', { r: 5, class: 'c-focus' });
    const P = el('circle', { r: 6, class: 'c-point' });
    svg.append(curve, dirLine, guide, seg1, seg2, f1, f2, P);

    let type = 'ellipse', t = 0, playing = false, raf = null;

    const PARAMS = {
      ellipse: { a: 2.4, f: 1.5 },
      hyperbola: { a: 1.6, f: 2.2 },
      parabola: { p: 1.6 }
    };

    function drawCurve() {
      let d = '';
      if (type === 'ellipse') {
        const { a, f } = PARAMS.ellipse, b = Math.sqrt(a * a - f * f);
        for (let k = 0; k <= 360; k += 2) {
          const th = k * Math.PI / 180;
          const x = a * Math.cos(th), y = b * Math.sin(th);
          d += (k ? 'L' : 'M') + toX(x).toFixed(1) + ' ' + toY(y).toFixed(1) + ' ';
        }
        d += 'Z';
        f1.setAttribute('cx', toX(-f)); f1.setAttribute('cy', Y0);
        f2.setAttribute('cx', toX(f)); f2.setAttribute('cy', Y0);
        f1.style.display = f2.style.display = '';
        dirLine.style.display = 'none';
      } else if (type === 'hyperbola') {
        const { a, f } = PARAMS.hyperbola, b = Math.sqrt(f * f - a * a);
        for (let k = -200; k <= 200; k += 2) {
          const th = k * Math.PI / 180, sh = Math.sinh(th);
          const x = a * Math.cosh(th), y = b * sh;
          d += (k === -200 ? 'M' : 'L') + toX(x).toFixed(1) + ' ' + toY(y).toFixed(1) + ' ';
          d += 'M' + toX(-x).toFixed(1) + ' ' + toY(y).toFixed(1) + ' ';
        }
        f1.setAttribute('cx', toX(-f)); f1.setAttribute('cy', Y0);
        f2.setAttribute('cx', toX(f)); f2.setAttribute('cy', Y0);
        f1.style.display = f2.style.display = '';
        dirLine.style.display = 'none';
      } else {
        const { p } = PARAMS.parabola;
        for (let y = -3.2; y <= 3.2; y += 0.05) {
          const x = y * y / (4 * p);
          d += (y === -3.2 ? 'M' : 'L') + toX(x).toFixed(1) + ' ' + toY(y).toFixed(1) + ' ';
        }
        f1.setAttribute('cx', toX(p)); f1.setAttribute('cy', Y0);
        f2.style.display = 'none';
        dirLine.setAttribute('x1', toX(-p)); dirLine.setAttribute('y1', 0);
        dirLine.setAttribute('x2', toX(-p)); dirLine.setAttribute('y2', H);
        dirLine.style.display = '';
      }
      curve.setAttribute('d', d);
    }

    function update() {
      let px, py, txt;
      if (type === 'ellipse') {
        const { a, f } = PARAMS.ellipse, b = Math.sqrt(a * a - f * f);
        px = a * Math.cos(t); py = b * Math.sin(t);
        const d1 = Math.hypot(px + f, py), d2 = Math.hypot(px - f, py);
        txt = `|PF₁| + |PF₂| = ${fmt(d1)} + ${fmt(d2)} = ${fmt(d1 + d2)} = 2a`;
        f1.style.display = f2.style.display = '';
        seg1.setAttribute('x1', toX(px)); seg1.setAttribute('y1', toY(py)); seg1.setAttribute('x2', toX(-f)); seg1.setAttribute('y2', Y0);
        seg2.setAttribute('x1', toX(px)); seg2.setAttribute('y1', toY(py)); seg2.setAttribute('x2', toX(f)); seg2.setAttribute('y2', Y0);
        seg1.style.display = seg2.style.display = '';
        dirLine.style.display = 'none';
      } else if (type === 'hyperbola') {
        const { a, f } = PARAMS.hyperbola, b = Math.sqrt(f * f - a * a);
        const side = Math.cos(t) >= 0 ? 1 : -1;
        px = side * a * Math.cosh(t); py = b * Math.sinh(t);
        const d1 = Math.hypot(px + f, py), d2 = Math.hypot(px - f, py);
        txt = `| |PF₁| − |PF₂| | = |${fmt(d1)} − ${fmt(d2)}| = ${fmt(Math.abs(d1 - d2))} = 2a`;
        seg1.setAttribute('x1', toX(px)); seg1.setAttribute('y1', toY(py)); seg1.setAttribute('x2', toX(-f)); seg1.setAttribute('y2', Y0);
        seg2.setAttribute('x1', toX(px)); seg2.setAttribute('y1', toY(py)); seg2.setAttribute('x2', toX(f)); seg2.setAttribute('y2', Y0);
        seg1.style.display = seg2.style.display = '';
      } else {
        const { p } = PARAMS.parabola;
        py = 3.2 * Math.sin(t); px = py * py / (4 * p);
        const dF = Math.hypot(px - p, py), dD = px + p;
        txt = `|PF| = ${fmt(dF)} = 到准线距离 ${fmt(dD)}`;
        seg1.setAttribute('x1', toX(px)); seg1.setAttribute('y1', toY(py)); seg1.setAttribute('x2', toX(p)); seg1.setAttribute('y2', Y0);
        seg2.setAttribute('x1', toX(px)); seg2.setAttribute('y1', toY(py)); seg2.setAttribute('x2', toX(-p)); seg2.setAttribute('y2', toY(py));
        seg1.style.display = seg2.style.display = '';
      }
      P.setAttribute('cx', toX(px)); P.setAttribute('cy', toY(py));
      readout.textContent = txt;
    }

    const TIPS = {
      ellipse: '椭圆：到两定点（焦点）距离之和为常数 2a 的点的轨迹。',
      hyperbola: '双曲线：到两定点距离之差的绝对值为常数 2a 的点的轨迹。',
      parabola: '抛物线：到定点（焦点）与定直线（准线）距离相等的点的轨迹。'
    };
    function setType(tp) {
      type = tp; t = 0;
      container.querySelectorAll('[data-type]').forEach(b => b.classList.toggle('active', b.dataset.type === tp));
      f2.style.display = tp === 'parabola' ? 'none' : '';
      tip.textContent = TIPS[tp];
      drawCurve(); update();
    }

    function play() {
      if (playing) { cancelAnimationFrame(raf); playing = false; container.querySelector('[data-act=play]').textContent = '▶ 播放'; return; }
      playing = true; container.querySelector('[data-act=play]').textContent = '⏸ 暂停';
      let last = performance.now();
      const tick = now => {
        const dt = (now - last) / 1000; last = now;
        t += dt * 0.8;
        if (type === 'ellipse') { if (t > 2 * Math.PI) t -= 2 * Math.PI; }
        else if (t > 3) t = -3;
        update();
        if (playing) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    container.querySelectorAll('[data-type]').forEach(b => b.addEventListener('click', () => setType(b.dataset.type)));
    container.querySelector('[data-act=play]').addEventListener('click', play);
    setType('ellipse');
  };

  window.VizWidgets = W;
})();
