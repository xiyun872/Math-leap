// 登录 / 注册 门禁（依赖 supabase-client.js 已创建 window.sb）
(function () {
  var btn = document.getElementById('authBtn');
  if (!window.APP_AUTH_ENABLED || !window.sb) {
    if (btn) btn.style.display = 'none';
    return; // 本地模式：不接管登录
  }
  var sb = window.sb;
  var CURRENT_USER = null;
  var CURRENT_UID = null;

  var gate = document.createElement('div');
  gate.className = 'auth-gate';
  gate.id = 'authGate';
  gate.innerHTML =
    '<div class="auth-card">' +
      '<div class="auth-logo">∑ 数学跃迁</div>' +
      '<div class="auth-sub">登录后使用 · 进度云端同步</div>' +
      '<div class="auth-tabs">' +
        '<button class="auth-tab active" data-tab="signin">登录</button>' +
        '<button class="auth-tab" data-tab="signup">注册</button>' +
      '</div>' +
      '<input type="email" id="authEmail" placeholder="邮箱" autocomplete="username">' +
      '<input type="password" id="authPass" placeholder="密码（≥6 位）" autocomplete="current-password">' +
      '<div class="auth-msg" id="authMsg"></div>' +
      '<button class="auth-submit" id="authSubmit">登录</button>' +
      '<div class="auth-hint">仅限受邀好友试用 · 数据按账号隔离</div>' +
    '</div>';
  document.body.appendChild(gate);

  var msg = gate.querySelector('#authMsg');
  var emailEl = gate.querySelector('#authEmail');
  var passEl = gate.querySelector('#authPass');
  var submitBtn = gate.querySelector('#authSubmit');

  function setMsg(t, ok) { msg.textContent = t || ''; msg.className = 'auth-msg' + (ok ? ' ok' : ''); }
  function showGate(v) { gate.hidden = !v; }

  var readyCbs = [];
  window.auth = {
    onReady: function (cb) { if (typeof cb === 'function') readyCbs.push(cb); },
    signOut: function () { sb.auth.signOut().then(function () { location.reload(); }); },
    userId: function () { return CURRENT_UID; }
  };
  function fireReady() { readyCbs.forEach(function (c) { try { c(); } catch (e) { console.warn(e); } }); }

  gate.querySelectorAll('.auth-tab').forEach(function (t) {
    t.addEventListener('click', function () {
      gate.querySelectorAll('.auth-tab').forEach(function (x) { x.classList.remove('active'); });
      t.classList.add('active');
      submitBtn.textContent = t.dataset.tab === 'signup' ? '注册并登录' : '登录';
      setMsg('');
    });
  });

  function applyUser() {
    if (btn) {
      var name = (CURRENT_USER && CURRENT_USER.email) ? CURRENT_USER.email.split('@')[0] : '我';
      btn.textContent = name + ' · 退出';
      btn.onclick = function () { window.auth.signOut(); };
    }
  }
  // 注入「设置」入口：PC 端注入 .topnav 文字链接；手机端（.topnav 隐藏）注入顶栏右侧图标按钮。
  // 同一函数两端同步，后续加入口只改这里，不会分裂。
  function injectSettingsNav() {
    // PC：.topnav 文字链接
    var nav = document.querySelector('.topnav');
    if (nav && !document.getElementById('settingsNav')) {
      var a = document.createElement('a');
      a.href = '#/settings'; a.id = 'settingsNav'; a.dataset.route = 'settings'; a.textContent = '设置';
      nav.appendChild(a);
    }
    // 手机/通用：顶栏右侧账号区旁注入 ⚙️ 图标按钮（始终存在，确保移动端可达）
    var authBtn = document.getElementById('authBtn');
    if (authBtn && !document.getElementById('settingsIconBtn')) {
      var ib = document.createElement('button');
      ib.id = 'settingsIconBtn';
      ib.className = 'settings-icon-btn';
      ib.title = '设置';
      ib.textContent = '⚙';
      ib.onclick = function () { location.hash = '#/settings'; };
      authBtn.parentNode.insertBefore(ib, authBtn);
    }
  }
  function onAuthed() {
    showGate(false);
    applyUser();
    injectSettingsNav();
    fireReady();
  }

  function doSubmit() {
    var email = emailEl.value.trim();
    var pass = passEl.value;
    if (!email || !pass) { setMsg('请填写邮箱与密码'); return; }
    if (pass.length < 6) { setMsg('密码至少 6 位'); return; }
    submitBtn.disabled = true;
    var mode = gate.querySelector('.auth-tab.active').dataset.tab;
    setMsg('处理中…');
    var p = mode === 'signup'
      ? sb.auth.signUp({ email: email, password: pass })
      : sb.auth.signInWithPassword({ email: email, password: pass });
    Promise.resolve(p).then(function (res) {
      if (res.error) throw res.error;
      if (!res.data.session && mode === 'signup') {
        setMsg('注册成功，若开启邮箱确认请先查收验证邮件后再登录。', true);
        submitBtn.disabled = false;
        return;
      }
      CURRENT_USER = (res.data.session && res.data.session.user) || null;
      CURRENT_UID = CURRENT_USER ? CURRENT_USER.id : null;
      onAuthed();
    }).catch(function (err) {
      submitBtn.disabled = false;
      setMsg((err && err.message) || '操作失败');
    });
  }
  submitBtn.addEventListener('click', doSubmit);
  passEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSubmit(); });
  emailEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSubmit(); });

  sb.auth.getSession().then(function (r) {
    var s = r.data && r.data.session;
    if (s) {
      CURRENT_USER = s.user || null;
      CURRENT_UID = CURRENT_USER ? CURRENT_USER.id : null;
      onAuthed();
    } else {
      showGate(true);
    }
  });
  sb.auth.onAuthStateChange(function (event, session) {
    CURRENT_USER = (session && session.user) || null;
    CURRENT_UID = CURRENT_USER ? CURRENT_USER.id : null;
    if (event === 'SIGNED_OUT') { showGate(true); location.reload(); }
    else if (session && !gate.hidden) { onAuthed(); }
  });

  if (btn) {
    btn.addEventListener('click', function () { if (!CURRENT_UID) showGate(true); });
  }
})();
