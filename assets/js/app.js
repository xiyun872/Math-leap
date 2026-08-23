// 数学跃迁 · 主程序：路由 / 渲染 / 自测判分 / 错题本 / 进度 / 思维导图
(function () {
  'use strict';

  // 版本守卫：部署新版本后，自动强刷一次以突破浏览器/微信缓存
  (function () {
    try {
      var LV = localStorage.getItem('hs_math_ver');
      var CV = window.__APP_VERSION__ || '';
      if (LV && LV !== CV) { localStorage.setItem('hs_math_ver', CV); location.reload(true); }
      else { localStorage.setItem('hs_math_ver', CV); }
    } catch (e) {}
  })();

  // ---------- 状态 ----------
  const LS_PROG = 'mathhub_progress';
  const LS_MIST = 'mathhub_mistakes';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const save = (k, v) => { localStorage.setItem(k, JSON.stringify(v)); if (window.__onSave) { try { window.__onSave(k, v); } catch (e) {} } };
  let progress = load(LS_PROG, {});
  let mistakes = load(LS_MIST, []).map(m => Object.assign({ cause: '未分类', rep: 0, ivl: 0, due: m.ts || Date.now() }, m));

  // ---------- 工具 ----------
  const $ = (s, r = document) => r.querySelector(s);
  const content = $('#content');
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  function findOutline(id) {
    for (const grp of ['review', 'preview', 'special', 'viz']) {
      const hit = (window.OUTLINE[grp] || []).find(x => x.id === id);
      if (hit) return { grp, ...hit };
    }
    return null;
  }

  // ---------- 侧边导航 ----------
  function renderSidebar(activeId) {
    const prefix = { review: 'r', preview: 'p', special: 's', viz: 'v' };
    const fill = (sel, grp) => {
      $(sel).innerHTML = (window.OUTLINE[grp] || []).map(o => `
        <li><a href="#/${prefix[grp]}/${o.id}"
              class="${o.weak ? 'weak' : ''} ${o.stub ? 'stub' : ''} ${o.id === activeId ? 'active' : ''}">
            <span class="t">${o.title}</span><span class="tag">${o.tag}</span></a></li>`).join('');
    };
    fill('#navReview', 'review');
    fill('#navPreview', 'preview');
    fill('#navSpecial', 'special');
    fill('#navViz', 'viz');
  }

  // ---------- 首页 ----------
  function renderHome() {
    const weakCount = (window.OUTLINE.review || []).length;
    const specialCount = (window.OUTLINE.special || []).length;
    const vizCount = (window.OUTLINE.viz || []).length;
    content.innerHTML = `
      <section class="home-hero fade-in">
        <h1>把<em>函数 · 几何 · 概率</em>三块短板，<br>变成你的提分引擎。</h1>
        <p>高一升高二 · 满分 150 当前 100+。复习区专攻弱项，预习区先发制人（高二上·选必一），专项区按主题拔高，可视化把抽象变直观，随时点右下角问布布。</p>
        <div class="home-cards">
          <a class="home-card" href="#/r/func-ch1"><div class="k">复</div><h3>复习区</h3><p>${weakCount} 个专题：函数 / 几何 / 概率 全面复习</p></a>
          <a class="home-card" href="#/p/x1-ch1"><div class="k">预</div><h3>预习区</h3><p>选必一三章，下学期的内容现在就吃透</p></a>
          <a class="home-card home-card-special" href="#/s"><div class="k">专</div><h3>专项区</h3><p>${specialCount} 个主题专项：基础→拔高→压轴 横向串联</p></a>
          <a class="home-card home-card-viz" href="#/v"><div class="k">视</div><h3>可视化</h3><p>${vizCount} 个动态演示：单位圆 / 二次函数 / 圆锥曲线</p></a>
          <a class="home-card" href="#/bank"><div class="k">库</div><h3>超级题库</h3><p>跨 ${weakCount + specialCount} 章全量检索，一键联网搜</p></a>
          <a class="home-card" href="#/mistakes"><div class="k">错</div><h3>错题本</h3><p>自测错题自动收集，反复打磨</p></a>
          <a class="home-card" href="#/progress"><div class="k">进</div><h3>学习进度</h3><p>正确率与完成度一目了然</p></a>
        </div>
      </section>`;
  }

  // ---------- 概览页 ----------
  function renderOverview(grp) {
    const map = {
      review:  ['复习区 · 弱项攻坚', 'REVIEW', '复习区', '聚焦函数 / 几何 / 概率'],
      preview: ['预习区 · 选必一', 'PREVIEW', '预习区', '下学期预习'],
      special: ['专项区 · 拔高突破', 'SPECIAL', '专项区', '按主题横向串联 · 基础→拔高→压轴'],
      viz:     ['可视化 · 动态演示', 'VISUAL', '可视化', '把抽象变直观 · 拖动即懂']
    };
    const [title, code, navLabel, pill] = map[grp] || map.review;
    const items = window.OUTLINE[grp] || [];
    const prefix = { review: 'r', preview: 'p', special: 's', viz: 'v' }[grp];
    content.innerHTML = `
      <div class="chapter-head fade-in">
        <div class="eyebrow">${code}</div>
        <h1>${title}</h1>
        <div class="meta"><span class="pill">${items.length} 个${navLabel === '专项区' ? '专项' : '专题'}</span>
          <span class="pill">${pill}</span></div>
      </div>
      <div class="home-cards">
        ${items.map(o => `
          <a class="home-card ${grp === 'special' ? 'home-card-special' : ''}" href="#/${prefix}/${o.id}">
            <div class="k">${o.stub ? '·' : '✓'}</div>
            <h3>${o.title}</h3><p>${o.tag}${o.stub ? ' · 筹备中' : ''}</p>
          </a>`).join('')}
      </div>`;
  }

  // ---------- 章节渲染 ----------
  let blockIdx = 0;
  const R_BLOCKS = [
    { key: 'lecture',  title: '知识精讲' },
    { key: 'examples', title: '典型例题' },
    { key: 'pitfalls', title: '易错点总结' },
    { key: 'mindmap',  title: '思维导图' },
    { key: 'quiz',     title: '自测练习' }
  ];

  function renderSection(grp, id) {
    const meta = findOutline(id);
    const src = grp === 'special' ? window.SPECIALS : grp === 'viz' ? window.VIZ : window.SECTIONS;
    const sec = src && src[id];
    if (!meta) { content.innerHTML = '<div class="stub fade-in"><h3>未找到该章节</h3></div>'; return; }

    // 标记已访问
    progress[id] = progress[id] || {};
    progress[id].visited = true; save(LS_PROG, progress);

    if (!sec) { renderStub(meta); return; }

    const head = `
      <div class="chapter-head fade-in">
        <div class="eyebrow">${sec.eyebrow || (grp === 'review' ? '复习区' : grp === 'preview' ? '预习区' : grp === 'viz' ? '可视化' : '专项区')}</div>
        <h1>${sec.title}</h1>
        <div class="meta">
          ${(sec.tags || [meta.tag]).map(t => `<span class="pill ${sec.weak ? 'weak' : ''}">${t}</span>`).join('')}
        </div>
      </div>`;

    let body = '';
    blockIdx = 0;
    sec.blocks.forEach(b => {
      if (b.kind === 'lecture')  body += block(R_BLOCKS[0].title, renderLecture(b));
      else if (b.kind === 'examples') body += block(R_BLOCKS[1].title, renderExamples(b));
      else if (b.kind === 'pitfalls') body += block(R_BLOCKS[2].title, renderPitfalls(b));
      else if (b.kind === 'mindmap')  body += block(R_BLOCKS[3].title, renderMindmap(b));
      else if (b.kind === 'quiz')     body += block(R_BLOCKS[4].title, renderQuiz(b, id, sec.title));
      else if (b.kind === 'viz')      body += block(b.title || '动态演示', renderViz(b));
    });
    content.innerHTML = head + body;
    activeTreeRoots.forEach(({ id, tree }) => {
      const el = document.getElementById(id);
      if (el) TreeMindmap.render(el, tree);
    });
    activeTreeRoots = [];
    content.querySelectorAll('.viz-widget').forEach(el => {
      const w = el.dataset.widget;
      if (window.VizWidgets && window.VizWidgets[w]) {
        try { window.VizWidgets[w](el); }
        catch (e) { el.innerHTML = '<div class="note">可视化组件加载失败：' + esc(e.message) + '</div>'; }
      }
      // 全屏：把整个 widget（含工具栏控件）放大
      el.querySelectorAll('[data-fs]').forEach(btn => {
        btn.addEventListener('click', () => {
          const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
          if (!fsEl) {
            const fn = el.requestFullscreen || el.webkitRequestFullscreen || function () {};
            try { fn.call(el); } catch (e) {}
          } else {
            const ex = document.exitFullscreen || document.webkitExitFullscreen;
            if (ex) ex.call(document);
          }
        });
      });
    });
  }

  function renderViz(b) {
    return `<div class="viz-widget" data-widget="${esc(b.widget || '')}"></div>` +
      (b.caption ? `<p class="viz-caption">${esc(b.caption)}</p>` : '');
  }

  function block(title, inner) {
    const idx = ++blockIdx;
    return `<div class="block fade-in"><div class="block-head"><span class="idx">${idx}</span><h2>${title}</h2></div>${inner}</div>`;
  }

  function renderLecture(b) { return `<div class="lecture">${b.html}</div>`; }

  const LV_CLASS = { '基础': 'lv-base', '拔高': 'lv-mid', '压轴': 'lv-hard' };
  function renderExamples(b) {
    return b.items.map((ex, i) => {
      const lv = ex.level ? `<span class="lv ${LV_CLASS[ex.level] || ''}">${esc(ex.level)}</span>` : '';
      return `
      <div class="example">
        <div class="example-q"><span class="lab">例${i + 1}</span>${lv}${esc(ex.q)}</div>
        <div class="example-tools">
          <button data-act="ex-toggle" data-ex="${i}">显示解析</button>
        </div>
        <div class="example-body" id="exbody-${i}">
          <p class="hint"><b>提示：</b>${esc(ex.hint || '')}</p>
          ${ex.steps.map(s => `<div class="step">${esc(s)}</div>`).join('')}
          <p class="ans">答案：${esc(ex.answer || '')}</p>
        </div>
      </div>`;
    }).join('');
  }

  function renderPitfalls(b) {
    return b.items.map(p => `
      <div class="pitfall">
        <div class="pt">${esc(p.point)}</div>
        <div class="why">错因：${esc(p.why || '')}</div>
        <div class="fix">正解：${esc(p.fix || '')}</div>
      </div>`).join('');
  }

  // ---------- 规整横向树状思维导图 ----------
  const TreeMindmap = (function () {
    const NODE_H = 34;
    const GAP_X = 52;
    const GAP_Y = 14;
    let treeId = 0;

    function textWidth(t) {
      let w = 0;
      for (const ch of String(t || '')) w += (ch.charCodeAt(0) > 127 ? 14.5 : 8.5);
      return Math.max(74, w + 30);
    }

    function measure(node, depth) {
      node._w = textWidth(node.label);
      const hasChildren = node.children && node.children.length;
      if (node._expanded === undefined) node._expanded = depth < 2; // 默认展开前两层
      if (!hasChildren || node._expanded === false) {
        node._boxH = NODE_H + GAP_Y;
        return;
      }
      let th = 0;
      node.children.forEach(c => measure(c, depth + 1));
      node.children.forEach(c => th += c._boxH);
      node._boxH = Math.max(NODE_H + GAP_Y, th);
    }

    function assign(node, x, y, boxH) {
      node._x = x;
      node._y = y + boxH / 2 - NODE_H / 2;
      if (!node.children || node.children.length === 0 || node._expanded === false) return;
      let cy = y;
      node.children.forEach(c => {
        assign(c, x + node._w + GAP_X, cy, c._boxH);
        cy += c._boxH;
      });
    }

    function render(container, root) {
      container.innerHTML = '';
      measure(root, 0);
      assign(root, 0, 0, root._boxH);

      const all = [];
      function collect(n) {
        all.push(n);
        if (n.children && n._expanded !== false) n.children.forEach(collect);
      }
      collect(root);

      const maxX = Math.max(12, ...all.map(n => n._x + n._w));
      const maxY = Math.max(12, ...all.map(n => n._y + NODE_H));
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'tree-svg');
      svg.setAttribute('width', maxX + 24);
      svg.setAttribute('height', maxY + 24);
      svg.setAttribute('viewBox', `-6 -6 ${maxX + 12} ${maxY + 12}`);
      svg.style.minWidth = (maxX + 24) + 'px';

      // 连线
      all.forEach(n => {
        if (n.children && n._expanded !== false) {
          n.children.forEach(c => {
            const path = document.createElementNS(svgNS, 'path');
            const x1 = n._x + n._w, y1 = n._y + NODE_H / 2;
            const x2 = c._x, y2 = c._y + NODE_H / 2;
            const cx1 = x1 + GAP_X * 0.45, cx2 = x2 - GAP_X * 0.45;
            path.setAttribute('d', `M${x1},${y1} C${cx1},${y1} ${cx2},${y2} ${x2},${y2}`);
            path.setAttribute('class', 'tree-link');
            svg.appendChild(path);
          });
        }
      });

      // 节点
      all.forEach(n => {
        const g = document.createElementNS(svgNS, 'g');
        g.setAttribute('class', 'tree-node' + (n.children ? ' has-children' : ''));
        g.style.cursor = n.children ? 'pointer' : 'default';
        let _c = 0, _tm = null;
        g.addEventListener('click', () => {
          _c++;
          if (_tm) clearTimeout(_tm);
          _tm = setTimeout(() => {
            const clicks = _c; _c = 0; _tm = null;
            if (clicks >= 3) {
              if (TreeMindmap.onTripleClick) TreeMindmap.onTripleClick(n.label);
            } else if (n.children) {
              n._expanded = !n._expanded;
              render(container, root);
            }
          }, 260);
        });

        const rect = document.createElementNS(svgNS, 'rect');
        rect.setAttribute('x', n._x);
        rect.setAttribute('y', n._y);
        rect.setAttribute('width', n._w);
        rect.setAttribute('height', NODE_H);
        rect.setAttribute('rx', 8);
        rect.setAttribute('class', 'tree-rect' + (n === root ? ' tree-root' : ''));

        const text = document.createElementNS(svgNS, 'text');
        text.setAttribute('x', n._x + n._w / 2);
        text.setAttribute('y', n._y + NODE_H / 2 + 4.5);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('class', 'tree-text');
        text.textContent = n.label;

        g.appendChild(rect);
        g.appendChild(text);

        if (n.children) {
          const cx = n._x + n._w - 10, cy = n._y + 10, r = 5.5;
          const circle = document.createElementNS(svgNS, 'circle');
          circle.setAttribute('cx', cx); circle.setAttribute('cy', cy); circle.setAttribute('r', r);
          circle.setAttribute('class', 'tree-toggle');
          const mark = document.createElementNS(svgNS, 'text');
          mark.setAttribute('x', cx); mark.setAttribute('y', cy + 3);
          mark.setAttribute('text-anchor', 'middle');
          mark.setAttribute('class', 'tree-toggle-text');
          mark.textContent = n._expanded === false ? '+' : '−';
          g.appendChild(circle); g.appendChild(mark);
        }

        svg.appendChild(g);
      });

      container.appendChild(svg);
    }

    return {
      nextId() { return 'tree-' + (++treeId); },
      render,
      onTripleClick: null
    };
  })();

  let activeTreeRoots = [];
  function renderMindmap(b) {
    const tree = b.tree;
    if (!tree) return '<div class="mindmap">（暂无思维导图）</div>';
    const id = TreeMindmap.nextId();
    activeTreeRoots.push({ id, tree: JSON.parse(JSON.stringify(tree)) });
    return `<div class="mindmap"><div class="tree-wrap" id="${id}"></div><p class="mm-hint">连续点击同一节点三下 ↘ 可跳转到对应知识点区块</p></div>`;
  }

  // 三击导图节点 → 在本章内定位并高亮对应知识点区块
  TreeMindmap.onTripleClick = function (label) {
    if (!label) return;
    const blocks = Array.from(content.querySelectorAll('.block'));
    let target = null;
    for (const blk of blocks) { if (blk.textContent.indexOf(label) >= 0) { target = blk; break; } }
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.remove('flash'); void target.offsetWidth; // 重启动画
    target.classList.add('flash');
    setTimeout(() => target && target.classList.remove('flash'), 1700);
  };

  function renderQuiz(b, secId, secTitle) {
    return b.items.map((q, i) => `
      <div class="quiz" data-qi="${i}">
        <div class="q">${i + 1}. ${esc(q.q)}</div>
        <div class="opts">
          ${q.options.map((o, oi) => `<div class="opt" data-oi="${oi}"><span class="mk">${'ABCD'[oi]}</span><span>${esc(o)}</span></div>`).join('')}
        </div>
        <div class="exp"><b>解析：</b>${esc(q.explain || '')}</div>
      </div>`).join('') + `<div class="note" style="margin-top:14px">提交答案后自动判分并计入进度；答错会进入<strong>错题本</strong>。</div>`;
  }

  function renderStub(meta) {
    const isReview = meta.grp === 'review';
    const plan = isReview
      ? ['知识精讲（概念/公式/定理）', '典型例题 3–5 道（含分步解析）', '易错点总结（红字高亮 + 错因）', '思维导图（Mermaid 可折叠）', '自测练习（即时判分）']
      : ['概念引入（生活 / 历史情境）', '核心定义与公式', '基础练习（由浅入深，带提示与答案）'];
    content.innerHTML = `
      <div class="chapter-head fade-in">
        <div class="eyebrow">${isReview ? 'REVIEW' : 'PREVIEW'}</div>
        <h1>${meta.title}</h1>
        <div class="meta"><span class="pill">${meta.tag}</span>${meta.weak ? '<span class="pill weak">弱项</span>' : ''}</div>
      </div>
      <div class="stub fade-in">
        <h3>内容筹备中</h3>
        <p>这一讲的标准结构已规划如下，正按"质量优先"逐步填充：</p>
        <ul class="plan">${plan.map(p => `<li>${p}</li>`).join('')}</ul>
      </div>`;
  }

  // ---------- 错题本 / 进度 ----------
  const CAUSES = ['未分类', '概念不清', '计算失误', '理解偏差', '审题错误'];
  const DAY = 86400000;
  function sm2Remember(m) {
    m.rep = (m.rep || 0) + 1;
    if (m.rep === 1) m.ivl = 1;
    else if (m.rep === 2) m.ivl = 3;
    else m.ivl = Math.round((m.ivl || 1) * 2);
    m.due = Date.now() + m.ivl * DAY;
    m.lapses = m.lapses || 0;
  }
  function sm2Forget(m) { m.rep = 0; m.ivl = 0; m.due = Date.now(); m.lapses = (m.lapses || 0) + 1; }

  function renderMistakes() {
    const now = Date.now();
    mistakes.forEach(m => { m.cause = m.cause || '未分类'; m.level = m.level || ''; m.topic = m.topic || ''; });
    const dueCount = mistakes.filter(m => now >= m.due).length;
    const chapters = Array.from(new Set(mistakes.map(m => m.secTitle || '未分类章节'))).sort();
    const causes = Array.from(new Set(mistakes.map(m => m.cause))).sort();

    const html = mistakes.length ? `
      <div class="mistake-shell">
        <div class="mistake-summary">
          <div class="ms-item"><b>${mistakes.length}</b><span>总错题</span></div>
          <div class="ms-item due"><b>${dueCount}</b><span>待复习</span></div>
          <div class="ms-item"><b>${chapters.length}</b><span>涉及章节</span></div>
          <button class="btn-soft mf-export" id="mfExport">⬇ 导出 Markdown</button>
        </div>
        <div class="mistake-filters">
          <select id="mfChap" class="bank-sel"><option value="">全部章节</option>${chapters.map(c => `<option>${esc(c)}</option>`).join('')}</select>
          <select id="mfCause" class="bank-sel"><option value="">全部错因</option>${causes.map(c => `<option>${esc(c)}</option>`).join('')}</select>
          <select id="mfLv" class="bank-sel"><option value="">全部难度</option><option value="基础">基础</option><option value="拔高">拔高</option><option value="压轴">压轴</option><option value="未标注">未标注</option></select>
          <label class="mf-label"><input type="checkbox" id="mfDue"> 仅看待复习</label>
        </div>
        <div id="mistakeTree" class="mistake-tree"></div>
      </div>`
      : '<div class="empty">还没有错题。做完自测练习，答错的会自动出现在这里。</div>';
    openModal('错题本（' + mistakes.length + '）· 待复习 ' + dueCount, html);
    if (!mistakes.length) return;

    const tree = $('#mistakeTree');
    function renderTree() {
      const chapF = $('#mfChap').value;
      const causeF = $('#mfCause').value;
      const lvF = $('#mfLv').value;
      const onlyDue = $('#mfDue').checked;
      const list = mistakes.map((m, i) => ({ ...m, i })).filter(m => {
        if (chapF && m.secTitle !== chapF) return false;
        if (causeF && m.cause !== causeF) return false;
        if (lvF) {
          if (lvF === '未标注') { if (m.level) return false; }
          else if (m.level !== lvF) return false;
        }
        if (onlyDue && now < m.due) return false;
        return true;
      });
      if (!list.length) { tree.innerHTML = '<div class="empty">没有匹配条件的错题。</div>'; return; }
      const groups = {};
      list.forEach(m => { const c = m.secTitle || '未分类章节'; (groups[c] = groups[c] || []).push(m); });
      tree.innerHTML = Object.keys(groups).sort().map(chap => `
        <details class="mg-group" open>
          <summary class="mg-head"><span class="mg-title">${esc(chap)}</span><span class="mg-count">${groups[chap].length}</span></summary>
          <div class="mg-body">${groups[chap].map(m => mistakeItem(m, m.i)).join('')}</div>
        </details>`).join('');
    }
    function mistakeItem(m, i) {
      const isDue = now >= m.due;
      const causeSel = `<select class="cause-sel" data-act="cause" data-i="${i}">${CAUSES.map(o => `<option ${o === m.cause ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
      const lvBadge = m.level ? `<span class="lv ${LV_CLASS[m.level] || ''}">${esc(m.level)}</span>` : '';
      const topicBadge = m.topic ? `<span class="mg-topic">${esc(m.topic)}</span>` : '';
      return `
        <div class="mistake-item ${isDue ? 'due' : ''}">
          <div class="src">${esc(m.secTitle || '')} ${topicBadge} ${lvBadge} ${isDue ? '<span class="due-tag">待复习</span>' : ''}</div>
          <div class="q">${esc(m.q)}</div>
          <div class="note"><b>正解：</b>${esc(m.ans || '')}</div>
          <div class="mistake-actions">
            <span class="cause-wrap">错因：${causeSel}</span>
            <button class="btn-soft" data-act="remember" data-i="${i}">记得 ✓</button>
            <button class="btn-soft" data-act="forget" data-i="${i}">忘了 ✗</button>
            <button class="btn-soft" data-act="del-mistake" data-i="${i}">删除</button>
            <span class="ivl-info">已复习 ${m.rep || 0} 次${m.ivl ? ' · 下次间隔 ' + m.ivl + ' 天' : ''}</span>
          </div>
        </div>`;
    }
    renderTree();
    $('#mfChap').addEventListener('change', renderTree);
    $('#mfCause').addEventListener('change', renderTree);
    $('#mfLv').addEventListener('change', renderTree);
    $('#mfDue').addEventListener('change', renderTree);
    $('#mfExport').addEventListener('click', () => exportMistakes(mistakes, now));
  }

  function downloadText(name, text) {
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 100);
  }

  function exportMistakes(list, now) {
    if (!list.length) { alert('暂无错题可导出'); return; }
    const escMd = s => (s || '').replace(/([\\`*_#>\-\[\]])/g, '\\$1').replace(/\n+/g, ' ');
    const groups = {};
    list.forEach(m => { const c = m.secTitle || '未分类章节'; (groups[c] = groups[c] || []).push(m); });
    let md = '# 错题本导出\n\n> 导出时间：' + new Date().toLocaleString('zh-CN') + '\n> 共 ' + list.length + ' 道错题\n\n';
    Object.keys(groups).sort().forEach(chap => {
      md += '## ' + escMd(chap) + '\n\n';
      groups[chap].forEach(m => {
        const lv = m.level ? '【' + m.level + '】' : '';
        const tp = m.topic ? '（' + m.topic + '）' : '';
        const cs = m.cause ? ' · 错因：' + m.cause : '';
        const ivl = (m.rep ? ' · 已复习' + m.rep + '次' : '') + (m.ivl ? ' · 下次间隔' + m.ivl + '天' : '');
        md += '- ' + lv + tp + ' ' + escMd(m.q) + '\n';
        md += '  - 正解：' + escMd(m.ans) + cs + ivl + '\n';
      });
      md += '\n';
    });
    downloadText('错题本_' + new Date().toISOString().slice(0, 10) + '.md', md);
  }

  function renderProgress() {
    const ids = Object.keys(progress).filter(k => progress[k].visited);
    let totalQ = 0, totalC = 0;
    const rows = ids.map(id => {
      const p = progress[id];
      const t = (p.quizTotal || 0), c = (p.quizCorrect || 0);
      totalQ += t; totalC += c;
      const pct = t ? Math.round(c / t * 100) : 0;
      const meta = findOutline(id);
      return `<div class="progress-row"><span>${meta ? meta.title : id}</span>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <span>${t ? c + '/' + t + ' (' + pct + '%)' : '未自测'}</span></div>`;
    }).join('');
    const overall = totalQ ? Math.round(totalC / totalQ * 100) : 0;

    // 掌握度雷达图（按复习区 10 章自测正确率）
    const REVIEW_AXES = [
      { id: 'set-ch1', l: '集合逻辑' }, { id: 'ineq-ch1', l: '不等式' },
      { id: 'func-ch1', l: '函数(一)' }, { id: 'func-ch2', l: '函数(二)' },
      { id: 'trig-ch1', l: '三角函数' }, { id: 'vec-ch1', l: '平面向量' },
      { id: 'complex-ch1', l: '复数' }, { id: 'geo-ch1', l: '立体几何' },
      { id: 'stat-ch1', l: '统计' }, { id: 'prob-ch1', l: '概率' }
    ];
    const radarAxes = REVIEW_AXES.map(a => {
      const p = progress[a.id] || {};
      const t = p.quizTotal || 0, c = p.quizCorrect || 0;
      return { l: a.l, pct: t ? Math.round(c / t * 100) : 0 };
    });
    const radar = radarSVG(radarAxes);

    const html = `
      <div class="rd-wrap">${radar}<div class="rd-cap">各章自测正确率（未做记 0%）· 弱项一览</div></div>
      <div class="progress-row" style="font-weight:600"><span>总体正确率</span><div class="bar"><i style="width:${overall}%"></i></div><span>${totalQ ? totalC + '/' + totalQ + ' (' + overall + '%)' : '—'}</span></div>
      <hr style="border:none;border-top:1px solid var(--border);margin:10px 0">
      ${rows || '<div class="empty">还没有学习记录，去刷几道题吧。</div>'}
      <div class="note" style="margin-top:16px">登录后进度与错题自动云端同步（按账号隔离）；未登录时仅存本机浏览器。</div>`;
    openModal('学习进度', html);
  }

  function radarSVG(axes) {
    const N = axes.length, cx = 190, cy = 195, R = 128;
    const ang = i => -Math.PI / 2 + i * 2 * Math.PI / N;
    let g = '';
    [25, 50, 75, 100].forEach(p => {
      const pts = axes.map((_, i) => {
        const r = R * p / 100;
        return (cx + r * Math.cos(ang(i))).toFixed(1) + ',' + (cy + r * Math.sin(ang(i))).toFixed(1);
      }).join(' ');
      g += `<polygon points="${pts}" class="rd-ring"/>`;
    });
    axes.forEach((a, i) => {
      const x = cx + R * Math.cos(ang(i)), y = cy + R * Math.sin(ang(i));
      g += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="rd-axis"/>`;
      const lx = cx + (R + 24) * Math.cos(ang(i)), ly = cy + (R + 24) * Math.sin(ang(i));
      g += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" class="rd-label" text-anchor="middle">${a.l}</text>`;
    });
    const dp = axes.map((a, i) => {
      const r = R * (a.pct || 0) / 100;
      return (cx + r * Math.cos(ang(i))).toFixed(1) + ',' + (cy + r * Math.sin(ang(i))).toFixed(1);
    }).join(' ');
    g += `<polygon points="${dp}" class="rd-data"/>`;
    axes.forEach((a, i) => {
      const r = R * (a.pct || 0) / 100;
      const x = cx + r * Math.cos(ang(i)), y = cy + r * Math.sin(ang(i));
      g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" class="rd-dot"/>`;
    });
    return `<svg viewBox="0 0 380 410" class="rd-svg">${g}</svg>`;
  }

  // ---------- 超级题库 ----------
  function buildBank() {
    const bank = [];
    const add = (store, grpLabel) => {
      Object.keys(store || {}).forEach(id => {
        const s = store[id]; if (!s || !s.blocks) return;
        const chap = s.title || id;
        s.blocks.forEach(b => {
          if (b.kind === 'examples') (b.items || []).forEach(e => bank.push({
            chap, grp: grpLabel, type: '例题',
            level: e.level || '', topic: e.topic || '', tags: e.tags || [], source: e.source || '', isMother: !!e.isMother,
            q: e.q, hint: e.hint || '', steps: e.steps || [], answer: e.answer || ''
          }));
          else if (b.kind === 'quiz') (b.items || []).forEach(q => bank.push({
            chap, grp: grpLabel, type: '自测',
            level: q.level || '', topic: q.topic || '', tags: q.tags || [], source: q.source || '', isMother: !!q.isMother,
            q: q.q, opts: q.options || [], ansIdx: q.answer, explain: q.explain || ''
          }));
        });
      });
    };
    add(window.SECTIONS, '复习/预习');
    add(window.SPECIALS, '专项');
    (window.BANK || []).forEach(b => bank.push(b));
    // 题目去重：按「章节+归一化题干」指纹去重，母题优先保留
    const norm = s => (s || '').toLowerCase().replace(/[\s\-—–_.，。、（）()]/g, '').replace(/[₀₁₂₃₄₅₆₇₈₉0-9]/g, '#');
    const seen = new Map();
    const deduped = [];
    let dupCount = 0;
    bank.forEach(b => {
      const key = (b.chap || '') + '|' + norm(b.q);
      if (seen.has(key)) {
        dupCount++;
        const prev = seen.get(key);
        if (b.isMother && !prev.isMother) { // 用母题版本替换非母题
          const idx = deduped.indexOf(prev);
          if (idx >= 0) deduped[idx] = b;
          seen.set(key, b);
        }
        return;
      }
      seen.set(key, b);
      deduped.push(b);
    });
    return deduped;
  }

  function openNet(kind) {
    const kw = ($('#bankSearch') && $('#bankSearch').value.trim()) || '高考数学 复习';
    const q = encodeURIComponent(kw);
    const urls = {
      bili: 'https://search.bilibili.com/all?keyword=' + q,
      baidu: 'https://www.baidu.com/s?wd=' + q,
      zxxk: 'https://www.zxxk.com/so/?k=' + q,
      gaokao: 'https://www.baidu.com/s?wd=' + q + '%20%E9%AB%98%E8%80%83%E7%9C%9F%E9%A2%98'
    };
    const u = urls[kind]; if (u) window.open(u, '_blank', 'noopener');
  }

  function canonTopic(t) {
    if (!t) return '';
    const rules = [
      [/椭圆/, '椭圆'],
      [/双曲线/, '双曲线'],
      [/抛物线/, '抛物线'],
      [/空间向量|空间坐标|空间基底/, '空间向量'],
      [/向量|共线|数量积|模长|基底|投影|平行四边|几何意义|线性运算|夹角|阿波罗尼斯|坐标条件/, '平面向量'],
      [/三角|正弦|余弦|诱导|辅助角|解三角形|图象变换|五点法|由图象求解析|Asin|参数读取|周期/, '三角函数与解三角形'],
      [/函数|单调|奇偶|对称|分段|定义域|值域|零点|周期性/, '函数性质'],
      [/指数|对数|幂|方程|比大小/, '指数与对数'],
      [/线面|二面角|异面|法向量|点到平面|正四面体|截面|外接球|内切球|三视图|体积|表面积|面面|线面垂直|对棱|线线/, '立体几何'],
      [/集合|子集|交并补|元素/, '集合'],
      [/命题|充要|逻辑|否定|量词|全称|存在/, '逻辑用语'],
      [/不等式|不等关系|线性规划/, '不等式'],
      [/复数|实部|虚部|共轭/, '复数'],
      [/统计|概率|古典|分布|期望|方差|抽样|回归/, '统计与概率'],
      [/圆方程|圆心|半径|圆的切线|圆与直线|圆与圆|圆的弦|圆|点到直线距离|直线斜率|直线截距|两平行直线/, '直线与圆'],
      [/圆锥|焦点|离心率|渐近线|准线|弦|轨迹|焦距/, '圆锥曲线']
    ];
    for (const [re, label] of rules) if (re.test(t)) return label;
    return t;
  }

  function renderBank() {
    const bank = buildBank();
    bank.forEach(b => { b._canon = canonTopic(b.topic); });
    const chapters = Array.from(new Set(bank.map(b => b.chap))).sort();
    const topics = Array.from(new Set(bank.map(b => b._canon).filter(Boolean))).sort();
    const lvClass = { '基础': 'lv-base', '拔高': 'lv-mid', '压轴': 'lv-hard' };
    const motherCount = bank.filter(b => b.isMother).length;
    content.innerHTML = `
      <div class="chapter-head fade-in">
        <div class="eyebrow">BANK</div>
        <h1>超级题库</h1>
        <div class="meta"><span class="pill">${bank.length} 道题 · 跨 ${chapters.length} 个章节</span><span class="pill">${motherCount} 道母题</span><span class="pill">本地检索 + 一键联网搜</span></div>
      </div>
      <div class="bank-bar">
        <input id="bankSearch" class="bank-input" placeholder="搜索关键词（题干 / 考点 / 出处，如：零点、离心率、五三）…" />
        <select id="bankChap" class="bank-sel"><option value="">全部章节</option>${chapters.map(c => `<option>${esc(c)}</option>`).join('')}</select>
        <label class="mf-label"><input type="checkbox" id="bankMother"> 仅看母题</label>
      </div>
      <div class="bank-caps">
        <div class="cap-row"><span class="cap-label">知识点</span><div class="cap-group" id="capTopic">${topics.map(t => `<button class="cap" data-cap="topic" data-val="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>
        <div class="cap-row"><span class="cap-label">难度</span><div class="cap-group" id="capLv">${['基础','拔高','压轴'].map(t => `<button class="cap" data-cap="lv" data-val="${t}">${t}</button>`).join('')}</div></div>
      </div>
      <div class="bank-net">
        联网搜索当前关键词：
        <button class="btn-soft" data-act="net" data-net="bili">B站</button>
        <button class="btn-soft" data-act="net" data-net="baidu">百度</button>
        <button class="btn-soft" data-act="net" data-net="zxxk">学科网</button>
        <button class="btn-soft" data-act="net" data-net="gaokao">高考真题</button>
      </div>
      <div class="bank-legend">
        难度梯度 ·
        <span class="lv lv-base">基础</span> 单一知识点 · 直接套用公式（1–2 步）
        <span class="sep">｜</span>
        <span class="lv lv-mid">拔高</span> 多步综合 · 需建系/选方法（2–4 步）
        <span class="sep">｜</span>
        <span class="lv lv-hard">压轴</span> 真考难度 · 证明/最值/定值
        <span class="sep">｜</span>
        <span class="bk-mother">母题</span> 代表性核心题（建议优先刷）
      </div>
      <div id="bankResults" class="bank-results"></div>`;

    const results = $('#bankResults');
    const selTopic = new Set(), selLv = new Set();
    function renderResults() {
      const kw = ($('#bankSearch').value || '').trim().toLowerCase();
      const chap = $('#bankChap').value;
      const onlyMother = $('#bankMother').checked;
      let list = bank.filter(b => {
        if (chap && b.chap !== chap) return false;
        if (selTopic.size && !selTopic.has(b._canon)) return false; // 知识点：多选 OR（归一化类目）
        if (selLv.size && !selLv.has(b.level)) return false;       // 难度：多选 OR
        if (onlyMother && !b.isMother) return false;
        if (kw) {
          const hay = [b.q, b.hint, b.answer, b.explain, b.topic, b.source, (b.tags || []).join(' ')].join(' ').toLowerCase();
          if (hay.indexOf(kw) < 0) return false;
        }
        return true;
      });
      const total = list.length;
      if (total > 80) list = list.slice(0, 80);
      if (!total) { results.innerHTML = '<div class="empty">没有匹配的题目，换个关键词试试。</div>'; return; }
      results.innerHTML = `<div class="bank-count">共 ${total} 道${total > 80 ? '（显示前 80）' : ''}</div>` + list.map(b => {
        const lvBadge = b.level ? `<span class="lv ${lvClass[b.level] || ''}">${esc(b.level)}</span>` : '';
        const motherBadge = b.isMother ? `<span class="bk-mother">母题</span>` : '';
        const topicBadge = b.topic ? `<span class="bk-topic">${esc(b.topic)}</span>` : '';
        const tags = (b.tags || []).map(t => `<span class="bk-tag">${esc(t)}</span>`).join('');
        const ans = b.type === '例题'
          ? `<p class="hint"><b>提示：</b>${esc(b.hint)}</p>${b.steps.map(s => `<div class="step">${esc(s)}</div>`).join('')}<p class="ans">答案：${esc(b.answer)}</p>`
          : `<div class="opts">${b.opts.map((o, oi) => `<div class="opt ${oi === b.ansIdx ? 'correct' : ''}"><span class="mk">${'ABCD'[oi]}</span><span>${esc(o)}</span></div>`).join('')}</div><p class="exp"><b>解析：</b>${esc(b.explain)}</p>`;
        return `<div class="bank-card ${b.isMother ? 'mother' : ''}">
          <div class="bk-top"><span class="bk-type">${b.type}</span>${motherBadge}${lvBadge}<span class="bk-chap">${esc(b.chap)}</span></div>
          <div class="bk-q">${esc(b.q)}</div>
          <div class="bk-meta">${topicBadge}${tags}${b.source ? '<span class="bk-source">出处：' + esc(b.source) + '</span>' : ''}</div>
          <div class="bk-tools"><button data-act="bk-toggle">显示答案</button></div>
          <div class="bk-answrap">${ans}</div>
        </div>`;
      }).join('');
    }
    renderResults();
    $('#bankSearch').addEventListener('input', renderResults);
    $('#bankChap').addEventListener('change', renderResults);
    $('#bankMother').addEventListener('change', renderResults);
    content.querySelectorAll('.cap').forEach(btn => btn.addEventListener('click', () => {
      const grp = btn.dataset.cap, val = btn.dataset.val;
      const store = grp === 'topic' ? selTopic : selLv;
      if (store.has(val)) { store.delete(val); btn.classList.remove('on'); }
      else { store.add(val); btn.classList.add('on'); }
      renderResults();
    }));
  }

  // ---------- 浮层 ----------
  const mask = $('#modalMask');
  function openModal(title, body) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = body;
    mask.classList.add('open'); mask.setAttribute('aria-hidden', 'false');
  }
  function closeModal() { mask.classList.remove('open'); mask.setAttribute('aria-hidden', 'true'); }
  $('#modalClose').addEventListener('click', closeModal);
  mask.addEventListener('click', e => { if (e.target === mask) closeModal(); });

  // 全屏状态变化：同步"全屏/退出"按钮文案
  const onFsChange = () => {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (fs) { const b = fs.querySelector('[data-fs]'); if (b) b.textContent = '⛶ 退出'; }
    else { document.querySelectorAll('.viz-widget [data-fs]').forEach(b => b.textContent = '⛶ 全屏'); }
  };
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);

  // 错题本内部交互（浮层在 #content 之外，需单独委托）
  $('#modalBody').addEventListener('click', e => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act, i = +t.dataset.i;
    if (act === 'del-mistake') { mistakes.splice(i, 1); save(LS_MIST, mistakes); renderMistakes(); }
    else if (act === 'remember') { sm2Remember(mistakes[i]); save(LS_MIST, mistakes); renderMistakes(); }
    else if (act === 'forget') { sm2Forget(mistakes[i]); save(LS_MIST, mistakes); renderMistakes(); }
  });
  $('#modalBody').addEventListener('change', e => {
    const t = e.target.closest('[data-act="cause"]');
    if (!t) return;
    mistakes[+t.dataset.i].cause = t.value; save(LS_MIST, mistakes);
  });

  // ---------- 交互（事件委托） ----------
  content.addEventListener('click', e => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    if (act === 'ex-toggle') {
      const body = $('#exbody-' + t.dataset.ex);
      const open = body.classList.toggle('open');
      t.textContent = open ? '收起解析' : '显示解析';
    } else if (act === 'bk-toggle') {
      const card = t.closest('.bank-card');
      const w = card && card.querySelector('.bk-answrap');
      if (w) { const open = w.classList.toggle('open'); t.textContent = open ? '收起答案' : '显示答案'; }
    } else if (act === 'net') {
      openNet(t.dataset.net);
    } else if (act === 'del-mistake') {
      mistakes.splice(+t.dataset.i, 1); save(LS_MIST, mistakes); renderMistakes();
    }
  });

  // 自测判分（委托，锁定后不再计分）
  content.addEventListener('click', e => {
    const opt = e.target.closest('.opt');
    if (!opt) return;
    const quiz = opt.closest('.quiz');
    if (quiz.dataset.done) return;
    const qi = +quiz.dataset.qi;
    const oi = +opt.dataset.oi;
    const sec = window.__CUR_SEC;
    if (!sec) return;
    const q = sec.blocks.find(b => b.kind === 'quiz').items[qi];
    const correct = oi === q.answer;
    opt.classList.add('sel', correct ? 'correct' : 'wrong');
    quiz.dataset.done = '1';
    quiz.querySelector('.exp').classList.add('open');
    // 记录进度
    const pid = window.__CUR_ID;
    progress[pid] = progress[pid] || {};
    progress[pid].quizTotal = (progress[pid].quizTotal || 0) + 1;
    progress[pid].quizCorrect = (progress[pid].quizCorrect || 0) + (correct ? 1 : 0);
    save(LS_PROG, progress);
    if (!correct) {
      mistakes.push({ secId: pid, secTitle: sec.title, q: q.q, ans: q.explain, ts: Date.now(), level: q.level || '', topic: q.topic || '' });
      save(LS_MIST, mistakes);
    }
  });

  // ---------- 路由 ----------
  function router() {
    const hash = location.hash.replace(/^#\/?/, '');
    const parts = hash.split('/').filter(Boolean);
    if (!parts.length) { renderHome(); setActive(null); return; }
    const [a, b] = parts;
    if (a === 'r' && b) { renderSection('review', b); setActive(b); }
    else if (a === 'p' && b) { renderSection('preview', b); setActive(b); }
    else if (a === 's' && b) { renderSection('special', b); setActive(b); }
    else if (a === 'v' && b) { renderSection('viz', b); setActive(b); }
    else if (a === 'r') { renderOverview('review'); setActive(null); }
    else if (a === 'p') { renderOverview('preview'); setActive(null); }
    else if (a === 's') { renderOverview('special'); setActive(null); }
    else if (a === 'v') { renderOverview('viz'); setActive(null); }
    else if (a === 'mistakes') { renderMistakes(); setActive('mistakes'); }
    else if (a === 'progress') { renderProgress(); setActive('progress'); }
    else if (a === 'bank') { renderBank(); setActive('bank'); }
    else if (a === 'settings') { if (window.renderSettings) window.renderSettings(); setActive('settings'); }
    else { renderHome(); setActive(null); }
    // 已登录用户进入网站时，检查是否有未读新公告并弹窗
    if (window.maybeShowAnnouncements && sb.auth && typeof sb.auth.getUser === 'function') {
      sb.auth.getUser().then(function (r) { if (r.data && r.data.user) window.maybeShowAnnouncements(); });
    }
    window.scrollTo(0, 0);
    // 移动端点击后收起侧栏
    $('#sidebar').classList.remove('open');
  }

  function setActive(id) {
    renderSidebar(id);
    document.querySelectorAll('.topnav a').forEach(a => {
      a.classList.toggle('active', a.dataset.route === (id || '') ||
        (id && (a.dataset.route === 'review' && window.OUTLINE.review.find(o => o.id === id))) ||
        (id && (a.dataset.route === 'preview' && window.OUTLINE.preview.find(o => o.id === id))) ||
        (id && (a.dataset.route === 'special' && window.OUTLINE.special.find(o => o.id === id))) ||
        (id && (a.dataset.route === 'viz' && window.OUTLINE.viz.find(o => o.id === id))));
    });
  }

  // 在渲染章节时记录当前章节，供判分使用
  const _origRender = renderSection;
  renderSection = function (grp, id) {
    const src = grp === 'special' ? window.SPECIALS : grp === 'viz' ? window.VIZ : window.SECTIONS;
    const sec = src && src[id];
    window.__CUR_ID = id;
    window.__CUR_SEC = sec || null;
    _origRender(grp, id);
  };

  // ---------- 移动端侧栏 ----------
  $('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

  // ---------- 启动 ----------
  if (window.mermaid) window.mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'loose' });

  // 供云端同步桥调用：重新从 localStorage 载入进度/错题并刷新视图
  window.__reloadFromLS = function () {
    progress = load(LS_PROG, {});
    mistakes = load(LS_MIST, []).map(m => Object.assign({ cause: '未分类', rep: 0, ivl: 0, due: m.ts || Date.now() }, m));
  };
  window.__rerender = router;

  window.addEventListener('hashchange', router);
  router();
})();
