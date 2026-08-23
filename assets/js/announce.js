// 官方公告交互（依赖 supabase-client.js 已建 window.sb，auth.js 已建 window.auth）
// 行为：① 拉取 published 公告；② 新公告给一次性弹窗（localStorage 去重，首次访问静默全读）；
//       ③ 左下角圆形 FAB 公告栏，点击展开往期列表。
(function () {
  if (!window.APP_AUTH_ENABLED || !window.sb) return;
  var sb = window.sb;
  var SEEN_KEY = 'mathhub_seen_ann';
  var fab = null, panel = null, panelBuilt = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
    });
  }
  function getSeen() { try { return JSON.parse(localStorage.getItem(SEEN_KEY)) || null; } catch (e) { return null; } }
  function setSeen(arr) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(arr)); } catch (e) {} }

  function loadAnnouncements() {
    sb.from('announcements').select('id,content,created_at,status')
      .eq('status', 'published').order('created_at', { ascending: false })
      .then(function (r) {
        if (r.error) { console.warn('[ann]', r.error); return; }
        var list = r.data || [];
        ensureFab();
        renderPanel(list);
        // 一次性弹窗逻辑
        var seen = getSeen();
        if (seen === null) {
          // 首次访问：静默标记全部已读，避免历史公告轰炸
          setSeen(list.map(function (a) { return a.id; }));
          return;
        }
        var unseen = list.filter(function (a) { return seen.indexOf(a.id) < 0; });
        if (unseen.length) {
          setSeen(list.map(function (a) { return a.id; }));     // 立即标记已读，防止重复弹
          showPopupQueue(unseen.slice().reverse());             // 旧的先弹，新的最后弹
        }
      });
  }
  window.__loadAnnouncements = loadAnnouncements;

  function ensureFab() {
    if (panelBuilt) return;
    panelBuilt = true;
    fab = document.createElement('button');
    fab.className = 'ann-fab'; fab.title = '公告栏';
    fab.setAttribute('aria-label', '公告栏');
    fab.textContent = '📢';
    fab.addEventListener('click', togglePanel);
    document.body.appendChild(fab);

    panel = document.createElement('div');
    panel.className = 'ann-panel';
    panel.hidden = true;
    document.body.appendChild(panel);
  }

  function renderPanel(list) {
    if (!panel) return;
    if (!list || !list.length) {
      panel.innerHTML = '<div class="ann-panel-head">公告栏 · 往期</div><div class="ann-empty">暂无公告</div>';
      return;
    }
    panel.innerHTML = '<div class="ann-panel-head">公告栏 · 往期</div><div class="ann-panel-list">' +
      list.map(function (a) {
        return '<div class="ann-item"><div class="ann-item-time">' + new Date(a.created_at).toLocaleString('zh-CN') + '</div>' +
          '<div class="ann-item-content">' + esc(a.content) + '</div></div>';
      }).join('') + '</div>';
  }

  function togglePanel() { if (panel) panel.hidden = !panel.hidden; }

  function showPopupQueue(queue) {
    function next() {
      if (!queue.length) return;
      var a = queue.shift();
      var mask = document.createElement('div');
      mask.className = 'ann-popup-mask';
      mask.innerHTML =
        '<div class="ann-popup">' +
          '<div class="ann-popup-head">📢 新公告</div>' +
          '<div class="ann-popup-body">' + esc(a.content) + '</div>' +
          '<button class="ann-popup-ok">知道了</button>' +
        '</div>';
      document.body.appendChild(mask);
      mask.querySelector('.ann-popup-ok').addEventListener('click', function () { mask.remove(); next(); });
    }
    next();
  }

  // 登录后加载（auth.js 在认证成功后触发 onReady）
  if (window.auth && typeof window.auth.onReady === 'function') {
    window.auth.onReady(function () { loadAnnouncements(); });
  }
})();
