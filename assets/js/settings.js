// 个人设置 / 改密码（所有登录用户可用；依赖 supabase-client.js 的 window.sb）
(function () {
  if (!window.APP_AUTH_ENABLED || !window.sb) return;
  var sb = window.sb;
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
    });
  }
  window.renderSettings = function () {
    var c = document.getElementById('content');
    if (!sb.auth) { c.innerHTML = '<div class="empty">账户服务不可用。</div>'; return; }
    sb.auth.getUser().then(function (r) {
      if (!r.data || !r.data.user) { location.hash = '#/home'; return; }
      var email = r.data.user.email || '';
      c.innerHTML =
        '<div class="settings-shell fade-in">' +
          '<div class="chapter-head">' +
            '<div class="eyebrow">SETTINGS</div>' +
            '<h1>个人设置</h1>' +
            '<div class="meta"><span class="pill">' + esc(email) + '</span></div>' +
          '</div>' +
          '<div class="settings-card">' +
            '<h3>修改密码</h3>' +
            '<input type="password" id="setNew" placeholder="新密码（至少 6 位）" autocomplete="new-password">' +
            '<input type="password" id="setConfirm" placeholder="再次输入新密码" autocomplete="new-password">' +
            '<div class="auth-msg" id="setMsg"></div>' +
            '<button class="btn-primary" id="setSave">更新密码</button>' +
            '<p class="muted" style="font-size:12px;color:#8a93a6;margin-top:8px">修改后，下次登录请使用新密码。</p>' +
          '</div>' +
        '</div>';
      var msg = c.querySelector('#setMsg');
      var btn = c.querySelector('#setSave');
      btn.addEventListener('click', function () {
        var np = c.querySelector('#setNew').value;
        var cf = c.querySelector('#setConfirm').value;
        if (np.length < 6) { msg.textContent = '密码至少 6 位'; msg.className = 'auth-msg'; return; }
        if (np !== cf) { msg.textContent = '两次输入不一致'; msg.className = 'auth-msg'; return; }
        btn.disabled = true; msg.textContent = '更新中…'; msg.className = 'auth-msg';
        sb.auth.updateUser({ password: np }).then(function (res) {
          btn.disabled = false;
          if (res.error) { msg.textContent = res.error.message || '更新失败'; msg.className = 'auth-msg'; return; }
          msg.textContent = '密码已更新 ✅'; msg.className = 'auth-msg ok';
          c.querySelector('#setNew').value = '';
          c.querySelector('#setConfirm').value = '';
        }).catch(function (e) {
          btn.disabled = false;
          msg.textContent = (e && e.message) || '更新失败'; msg.className = 'auth-msg';
        });
      });
    }).catch(function () {
      location.hash = '#/home';
    });
  };
})();
