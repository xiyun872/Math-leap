// 管理后台（依赖 supabase-client.js 已建 window.sb，auth.js 已建 window.auth）
// 仅 owner（is_admin）可见；封禁判定、公告、通知、操作日志均在数据库 RLS 兜底。
(function () {
  if (!window.APP_AUTH_ENABLED || !window.sb) return;
  var sb = window.sb;
  window.__isAdmin = false;

  function fmtTime(t) { return t ? new Date(t).toLocaleString('zh-CN') : '—'; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
    });
  }

  // 登录后：封禁自检 + 管理员判定（抽成 initAdmin，多处触发以消除时序竞态）
  function initAdmin() {
    var uid = window.auth && window.auth.userId();
    if (!uid) return;
    sb.from('banned_users').select('user_id').eq('user_id', uid).maybeSingle()
      .then(function (r) {
        if (r.error) { console.warn('[admin] 封禁检查失败', r.error); return; }
        if (r.data) {
          alert('该账号已被封禁，无法继续使用。如有疑问可联系站点管理员。');
          window.auth.signOut();
          return;
        }
        return sb.rpc('is_admin').then(function (res) {
          window.__isAdmin = !!(res && res.data);
          if (window.__isAdmin) {
            injectAdminNav();
            if (typeof window.__loadAnnouncements === 'function') window.__loadAnnouncements();
          }
        });
      })
      .catch(function (e) { console.warn('[admin] 初始化失败', e); });
  }

  if (window.auth && typeof window.auth.onReady === 'function') {
    window.auth.onReady(initAdmin);
  }
  // 多重触发：登录态变化 & 已有会话，确保入口出现（不依赖单一 onReady 时机）
  if (sb.auth && typeof sb.auth.onAuthStateChange === 'function') {
    sb.auth.onAuthStateChange(function (event, session) {
      if (session) setTimeout(initAdmin, 0);
    });
  }
  if (sb.auth && typeof sb.auth.getSession === 'function') {
    sb.auth.getSession().then(function (r) {
      if (r.data && r.data.session) setTimeout(initAdmin, 0);
    }).catch(function () {});
  }

  function injectAdminNav() {
    var nav = document.querySelector('.topnav');
    if (!nav || document.getElementById('adminNav')) return;
    var a = document.createElement('a');
    a.href = '#/admin'; a.id = 'adminNav'; a.dataset.route = 'admin'; a.textContent = '管理';
    nav.appendChild(a);
  }

  // ===== 管理后台渲染 =====
  window.renderAdmin = function () {
    if (!window.__isAdmin) { location.hash = '#/home'; return; }
    var c = document.getElementById('content');
    c.innerHTML =
      '<div class="admin-shell fade-in">' +
        '<div class="chapter-head">' +
          '<div class="eyebrow">ADMIN</div>' +
          '<h1>管理后台</h1>' +
          '<div class="meta"><span class="pill">仅所有者可见</span></div>' +
        '</div>' +
        '<div class="admin-tabs">' +
          '<button class="admin-tab active" data-tab="users">用户仓库</button>' +
          '<button class="admin-tab" data-tab="ann">官方公告栏</button>' +
          '<button class="admin-tab" data-tab="notif">站内通知</button>' +
          '<button class="admin-tab" data-tab="log">操作日志</button>' +
        '</div>' +
        '<div id="adminPanel"></div>' +
      '</div>';
    var tabs = c.querySelectorAll('.admin-tab');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        renderTab(t.dataset.tab);
      });
    });
    renderTab('users');
  };

  function renderTab(tab) {
    var p = document.getElementById('adminPanel');
    if (tab === 'users') renderUsers(p);
    else if (tab === 'ann') renderAnn(p);
    else if (tab === 'notif') renderNotif(p);
    else if (tab === 'log') renderLog(p);
  }

  // ---- Tab 1：用户仓库 ----
  function renderUsers(p) {
    p.innerHTML = '<div class="note">正在加载用户列表…</div>';
    sb.rpc('admin_list_users').then(function (r) {
      if (r.error) { p.innerHTML = '<div class="note err">加载失败：' + esc(r.error.message) + '</div>'; return; }
      var rows = r.data || [];
      if (!rows.length) { p.innerHTML = '<div class="empty">还没有注册用户。</div>'; return; }
      var html =
        '<div class="admin-toolbar"><input id="userSearch" placeholder="搜索邮箱…"><span class="muted">共 ' + rows.length + ' 人</span></div>' +
        '<table class="admin-table"><thead><tr>' +
          '<th>邮箱</th><th>注册时间</th><th>最后登录</th><th>自测</th><th>正确</th><th>错题</th><th>最近章节</th><th>操作</th>' +
        '</tr></thead><tbody>' +
        rows.map(function (u) {
          return '<tr><td>' + esc(u.email || '—') + '</td><td>' + fmtTime(u.created_at) + '</td><td>' + fmtTime(u.last_sign_in_at) + '</td>' +
            '<td>' + (u.quizzes || 0) + '</td><td>' + (u.correct || 0) + '</td><td>' + (u.mistakes || 0) + '</td><td>' + esc(u.last_chapter || '—') + '</td>' +
            '<td><button class="btn-soft" data-ban="' + u.id + '">封禁</button></td></tr>';
        }).join('') + '</tbody></table>';
      p.innerHTML = html;

      var search = p.querySelector('#userSearch');
      search.addEventListener('input', function () {
        var q = this.value.trim().toLowerCase();
        p.querySelectorAll('tbody tr').forEach(function (tr) {
          tr.style.display = tr.textContent.toLowerCase().indexOf(q) >= 0 ? '' : 'none';
        });
      });
      p.querySelectorAll('[data-ban]').forEach(function (b) {
        b.addEventListener('click', function () {
          var uid = b.dataset.ban;
          var reason = prompt('封禁原因（可选，会记入操作日志）：', '');
          if (reason === null) return; // 取消
          sb.rpc('admin_ban', { p_user_id: uid, p_reason: reason || null }).then(function (rr) {
            if (rr.error) alert('封禁失败：' + rr.error.message);
            else { window.__toast && window.__toast('已封禁'); renderUsers(p); }
          });
        });
      });
    }).catch(function (e) { p.innerHTML = '<div class="note err">错误：' + esc(e.message) + '</div>'; });
  }

  // ---- Tab 2：官方公告栏 ----
  function renderAnn(p) {
    p.innerHTML =
      '<div class="ann-editor">' +
        '<textarea id="annInput" placeholder="输入新公告内容，发送后所有用户会收到一次性弹窗…"></textarea>' +
        '<button class="btn-primary" id="annSend">发送公告</button>' +
      '</div>' +
      '<div id="annList" class="muted">加载中…</div>';
    loadAnnList(p);
    p.querySelector('#annSend').addEventListener('click', function () {
      var txt = p.querySelector('#annInput').value.trim();
      if (!txt) { alert('公告内容不能为空'); return; }
      var btn = this; btn.disabled = true;
      sb.rpc('admin_post_announcement', { p_content: txt }).then(function (r) {
        btn.disabled = false;
        if (r.error) { alert('发送失败：' + r.error.message); return; }
        p.querySelector('#annInput').value = '';
        loadAnnList(p);
      });
    });
  }

  function loadAnnList(p) {
    var box = p.querySelector('#annList');
    if (!box) return;
    sb.from('announcements').select('*').order('created_at', { ascending: false }).then(function (r) {
      if (r.error) { box.innerHTML = '加载失败：' + esc(r.error.message); return; }
      var list = r.data || [];
      if (!list.length) { box.innerHTML = '<div class="muted">还没有公告。</div>'; return; }
      box.innerHTML = list.map(function (a) {
        var st = { published: '已发布', hidden: '隐藏', revoked: '已撤回' }[a.status] || a.status;
        var acts = '';
        if (a.status === 'published') acts += '<button data-ann="hide" data-id="' + a.id + '">隐藏</button>';
        if (a.status === 'hidden') acts += '<button data-ann="publish" data-id="' + a.id + '">恢复</button>';
        acts += '<button data-ann="revoke" data-id="' + a.id + '">撤回</button>';
        acts += '<button data-ann="del" data-id="' + a.id + '">删除</button>';
        return '<div class="ann-row"><div class="ann-meta">' + fmtTime(a.created_at) + ' · <span class="ann-st ' + a.status + '">' + st + '</span></div>' +
          '<div class="ann-content">' + esc(a.content) + '</div><div class="ann-acts">' + acts + '</div></div>';
      }).join('');
      box.querySelectorAll('[data-ann]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.dataset.id, act = b.dataset.ann;
          var upd = { hide: { status: 'hidden' }, publish: { status: 'published' }, revoke: { status: 'revoked' } }[act];
          if (act === 'del') {
            if (!confirm('确定删除该公告？此操作不可恢复。')) return;
            sb.from('announcements').delete().eq('id', id).then(function (rr) {
              if (rr.error) alert('删除失败：' + rr.error.message);
              else { sb.rpc('admin_log', { p_action: 'delete_announcement', p_target: id, p_detail: null }); loadAnnList(p); }
            });
          } else {
            sb.from('announcements').update(upd).eq('id', id).then(function (rr) {
              if (rr.error) alert('操作失败：' + rr.error.message);
              else { sb.rpc('admin_log', { p_action: 'announce_' + act, p_target: id, p_detail: null }); loadAnnList(p); }
            });
          }
        });
      });
    });
  }

  // ---- Tab 3：站内通知 ----
  function renderNotif(p) {
    p.innerHTML =
      '<div class="notif-editor">' +
        '<input id="notifTo" placeholder="收件人邮箱（留空 = 发给所有人）">' +
        '<input id="notifTitle" placeholder="标题">' +
        '<textarea id="notifBody" placeholder="正文（可选）"></textarea>' +
        '<button class="btn-primary" id="notifSend">发送通知</button>' +
      '</div>' +
      '<div id="notifList" class="muted">加载中…</div>';
    loadNotif(p);
    p.querySelector('#notifSend').addEventListener('click', function () {
      var to = p.querySelector('#notifTo').value.trim();
      var title = p.querySelector('#notifTitle').value.trim();
      var body = p.querySelector('#notifBody').value.trim();
      if (!title) { alert('标题不能为空'); return; }
      var payload = { title: title, body: body || null };
      var btn = this;
      if (to) {
        btn.disabled = true;
        sb.rpc('admin_user_by_email', { p_email: to }).then(function (rr) {
          btn.disabled = false;
          if (rr.error) { alert('查找用户失败：' + rr.error.message); return; }
          if (!rr.data) { alert('未找到该邮箱对应的用户'); return; }
          payload.user_id = rr.data;
          sendNotif(payload, p);
        });
      } else {
        sendNotif(payload, p);
      }
    });
  }
  function sendNotif(payload, p) {
    sb.from('notifications').insert(payload).then(function (r) {
      if (r.error) { alert('发送失败：' + r.error.message); return; }
      sb.rpc('admin_log', { p_action: 'notify', p_target: payload.user_id ? String(payload.user_id) : 'all', p_detail: payload.title });
      p.querySelector('#notifTitle').value = '';
      p.querySelector('#notifBody').value = '';
      loadNotif(p);
    });
  }
  function loadNotif(p) {
    var box = p.querySelector('#notifList'); if (!box) return;
    sb.from('notifications').select('*').order('created_at', { ascending: false }).limit(50).then(function (r) {
      if (r.error) { box.innerHTML = '加载失败：' + esc(r.error.message); return; }
      var list = r.data || [];
      if (!list.length) { box.innerHTML = '<div class="muted">还没有发送过通知。</div>'; return; }
      box.innerHTML = list.map(function (n) {
        return '<div class="notif-row"><div class="notif-meta">' + fmtTime(n.created_at) + ' · ' + (n.user_id ? '指定用户' : '全员') + '</div>' +
          '<div class="notif-title">' + esc(n.title) + '</div>' + (n.body ? '<div class="notif-body">' + esc(n.body) + '</div>' : '') + '</div>';
      }).join('');
    });
  }

  // ---- Tab 4：操作日志 ----
  function renderLog(p) {
    p.innerHTML = '<div class="muted">正在加载操作日志…</div>';
    sb.from('admin_actions').select('*').order('created_at', { ascending: false }).limit(100).then(function (r) {
      if (r.error) { p.innerHTML = '<div class="note err">加载失败：' + esc(r.error.message) + '</div>'; return; }
      var list = r.data || [];
      if (!list.length) { p.innerHTML = '<div class="empty">暂无操作记录。</div>'; return; }
      p.innerHTML = '<table class="admin-table"><thead><tr><th>时间</th><th>操作</th><th>对象</th><th>详情</th></tr></thead><tbody>' +
        list.map(function (a) {
          return '<tr><td>' + fmtTime(a.created_at) + '</td><td>' + esc(a.action) + '</td><td>' + esc(a.target || '—') + '</td><td>' + esc(a.detail || '—') + '</td></tr>';
        }).join('') + '</tbody></table>';
    });
  }
})();
