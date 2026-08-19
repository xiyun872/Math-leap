// 云端同步桥（依赖 auth.js 已暴露 window.auth）
// 登录后：拉取该用户 user_data → 写入 localStorage → 通知 app 重载；
// 本地每次 save() 经 window.__onSave 钩子 debounce 后 upsert 回 Supabase。
(function () {
  if (!window.APP_AUTH_ENABLED || !window.sb || !window.auth) return;
  var sb = window.sb;
  var TABLE = 'user_data';
  var pending = {};
  var timer = null;

  function flush() {
    var uid = window.auth.userId();
    if (!uid) return;
    var rows = Object.keys(pending).map(function (k) {
      return { user_id: uid, key: k, data: pending[k], updated_at: new Date().toISOString() };
    });
    pending = {};
    if (!rows.length) return;
    sb.from(TABLE).upsert(rows).then(function (r) {
      if (r.error) console.warn('[sync] 上传失败', r.error);
    });
  }
  function upsert(key, value) {
    if (!window.auth.userId()) return;
    pending[key] = value;
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, 600);
  }

  // 拦截 app.js 的所有 save()
  window.__onSave = function (k, v) { upsert(k, v); };

  window.auth.onReady(function () {
    var uid = window.auth.userId();
    if (!uid) return;
    sb.from(TABLE).select('key,data').eq('user_id', uid).then(function (r) {
      if (r.error) { console.warn('[sync] 拉取失败', r.error); return; }
      (r.data || []).forEach(function (row) {
        try { localStorage.setItem(row.key, JSON.stringify(row.data)); } catch (e) {}
      });
      if (window.__reloadFromLS) window.__reloadFromLS();
      if (window.__rerender) window.__rerender();
    });
  });
})();
