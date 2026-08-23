// 个人中心 / 设置（所有登录用户可用）
// 整合：基础资料(头像/昵称/改密码) + 公告与建议(公告列表 + 建议提交，admin 可见管理) + 管理后台(仅 admin：用户仓库/通知/日志)
// 依赖 supabase-client.js 的 window.sb；公告/建议/管理均在数据库 RLS 兜底。
(function () {
  if (!window.APP_AUTH_ENABLED || !window.sb) return;
  var sb = window.sb;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
    });
  }
  function fmtTime(t) { return t ? new Date(t).toLocaleString('zh-CN') : '—'; }
  function toast(msg) { if (window.__toast) window.__toast(msg); }

  function getUser() {
    return sb.auth.getUser().then(function (r) { return (r.data && r.data.user) || null; });
  }

  // 管理员判定（带缓存，避免重复 RPC）
  var _admin = null;
  function isAdmin() {
    if (_admin !== null) return Promise.resolve(_admin);
    return sb.rpc('is_admin')
      .then(function (res) { _admin = !!(res && res.data); return _admin; })
      .catch(function () { _admin = false; return false; });
  }

  // 封禁自检（进入个人中心时）
  function bannedCheck(uid) {
    return sb.from('banned_users').select('user_id').eq('user_id', uid).maybeSingle()
      .then(function (r) {
        if (r.data) {
          alert('该账号已被封禁，无法继续使用。如有疑问可联系站点管理员。');
          sb.auth.signOut();
          return true;
        }
        return false;
      })
      .catch(function () { return false; });
  }

  window.renderSettings = function () {
    var c = document.getElementById('content');
    if (!sb.auth) { c.innerHTML = '<div class="empty">账户服务不可用。</div>'; return; }
    getUser().then(function (u) {
      if (!u) { location.hash = '#/home'; return; }
      bannedCheck(u.id).then(function (banned) {
        if (banned) return;
        isAdmin().then(function (admin) {
          window.__isAdmin = admin;
          buildShell(c, u, admin);
        });
      });
    }).catch(function () { location.hash = '#/home'; });
  };

  function buildShell(c, u, admin) {
    var tabs = ['basic', 'ann'];
    if (admin) tabs.push('admin');
    var labels = { basic: '基础', ann: '公告与建议', admin: '管理' };
    c.innerHTML =
      '<div class="settings-shell fade-in">' +
        '<div class="chapter-head">' +
          '<div class="eyebrow">ACCOUNT</div>' +
          '<h1>个人中心</h1>' +
          '<div class="meta"><span class="pill">' + esc(u.email) + '</span>' + (admin ? '<span class="pill">管理员</span>' : '') + '</div>' +
        '</div>' +
        '<div class="settings-tabs" id="setTabs">' +
          tabs.map(function (t) { return '<button class="settings-tab" data-tab="' + t + '">' + labels[t] + '</button>'; }).join('') +
        '</div>' +
        '<div id="setPanel"></div>' +
      '</div>';
    var tabEls = c.querySelectorAll('.settings-tab');
    var panel = c.querySelector('#setPanel');
    tabEls.forEach(function (t) {
      t.addEventListener('click', function () {
        tabEls.forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        renderTab(t.dataset.tab, panel, u, admin);
      });
    });
    tabEls[0].classList.add('active');
    renderTab('basic', panel, u, admin);
  }

  function renderTab(tab, p, u, admin) {
    if (tab === 'basic') renderBasic(p, u);
    else if (tab === 'ann') renderAnnounce(p, u, admin);
    else if (tab === 'admin') renderAdmin(p, u);
  }

  // ===================== Tab 1：基础 =====================
  function renderBasic(p, u) {
    var colors = ['#3b6ef0', '#e0709a', '#2e9e5b', '#c08a1e', '#7a5cf0'];
    var color = colors[(u.id || '').length % colors.length];
    p.innerHTML =
      '<div class="settings-card">' +
        '<div style="display:flex;align-items:center;gap:14px;margin-bottom:12px">' +
          '<div class="avatar" id="avatar" style="background:' + color + '">' + esc((u.email || '?').charAt(0).toUpperCase()) + '</div>' +
          '<div><div style="font-weight:600;font-size:15px" id="dispName">' + esc(u.email.split('@')[0]) + '</div>' +
          '<div class="muted" style="font-size:12px">' + esc(u.email) + '</div></div>' +
        '</div>' +
        '<label style="font-size:13px;color:#5a6377">昵称</label>' +
        '<input type="text" id="nickInput" placeholder="给自己起个昵称" maxlength="20" style="margin-top:6px">' +
        '<div class="auth-msg" id="nickMsg"></div>' +
        '<button class="btn-soft" id="nickSave">保存昵称</button>' +
      '</div>' +
      '<div class="settings-card">' +
        '<h3>修改密码</h3>' +
        '<input type="password" id="setNew" placeholder="新密码（至少 6 位）" autocomplete="new-password">' +
        '<input type="password" id="setConfirm" placeholder="再次输入新密码" autocomplete="new-password">' +
        '<div class="auth-msg" id="setMsg"></div>' +
        '<button class="btn-primary" id="setSave">更新密码</button>' +
        '<p class="muted" style="font-size:12px;color:#8a93a6;margin-top:8px">修改后，下次登录请使用新密码。</p>' +
      '</div>';

    // 载入已有昵称
    sb.from('user_data').select('data').eq('user_id', u.id).eq('key', 'mathhub_nickname').maybeSingle()
      .then(function (r) {
        var v = r.data && r.data.data && r.data.data.value;
        if (v) {
          p.querySelector('#nickInput').value = v;
          p.querySelector('#dispName').textContent = v;
          p.querySelector('#avatar').textContent = v.charAt(0).toUpperCase();
        }
      }).catch(function () {});

    // 保存昵称（写入 user_data，跨设备同步；失败不影响其余功能）
    var nickSave = p.querySelector('#nickSave');
    nickSave.addEventListener('click', function () {
      var nv = p.querySelector('#nickInput').value.trim();
      var nm = p.querySelector('#nickMsg');
      nickSave.disabled = true; nm.textContent = '保存中…'; nm.className = 'auth-msg';
      sb.from('user_data').upsert({ user_id: u.id, key: 'mathhub_nickname', data: { value: nv } })
        .then(function (res) {
          nickSave.disabled = false;
          if (res.error) { nm.textContent = res.error.message; nm.className = 'auth-msg'; return; }
          nm.textContent = '已保存 ✅'; nm.className = 'auth-msg ok';
          p.querySelector('#dispName').textContent = nv || u.email.split('@')[0];
          p.querySelector('#avatar').textContent = (nv || u.email || '?').charAt(0).toUpperCase();
        })
        .catch(function (e) {
          nickSave.disabled = false;
          nm.textContent = (e && e.message) || '保存失败'; nm.className = 'auth-msg';
        });
    });

    // 修改密码
    var msg = p.querySelector('#setMsg'), btn = p.querySelector('#setSave');
    btn.addEventListener('click', function () {
      var np = p.querySelector('#setNew').value, cf = p.querySelector('#setConfirm').value;
      if (np.length < 6) { msg.textContent = '密码至少 6 位'; msg.className = 'auth-msg'; return; }
      if (np !== cf) { msg.textContent = '两次输入不一致'; msg.className = 'auth-msg'; return; }
      btn.disabled = true; msg.textContent = '更新中…'; msg.className = 'auth-msg';
      sb.auth.updateUser({ password: np }).then(function (res) {
        btn.disabled = false;
        if (res.error) { msg.textContent = res.error.message || '更新失败'; msg.className = 'auth-msg'; return; }
        msg.textContent = '密码已更新 ✅'; msg.className = 'auth-msg ok';
        p.querySelector('#setNew').value = ''; p.querySelector('#setConfirm').value = '';
      }).catch(function (e) {
        btn.disabled = false; msg.textContent = (e && e.message) || '更新失败'; msg.className = 'auth-msg';
      });
    });
  }

  // ===================== Tab 2：公告与建议 =====================
  function renderAnnounce(p, u, admin) {
    p.innerHTML =
      '<div class="settings-card">' +
        '<h3>公告' + (admin ? '（管理）' : '') + '</h3>' +
        (admin
          ? '<textarea id="annInput" placeholder="输入新公告内容，发送后所有用户可见…" style="width:100%;box-sizing:border-box;padding:10px;margin-bottom:8px;border:1px solid var(--border,rgba(125,135,155,.3));border-radius:8px;min-height:80px;resize:vertical;font-family:inherit"></textarea>' +
            '<button class="btn-primary" id="annSend">发布公告</button>'
          : '') +
        '<div id="annList" class="muted" style="margin-top:12px">加载中…</div>' +
      '</div>' +
      '<div class="settings-card">' +
        '<h3>建议' + (admin ? '（收到的建议）' : '') + '</h3>' +
        (admin
          ? '<div id="fbList" class="muted">加载中…</div>'
          : '<p class="note">你的建议会随账号提交，帮助把这个站做得更好。</p>' +
            '<textarea id="fbText" rows="4" placeholder="哪里不好用 / 想加什么功能 / 题目有错…" style="width:100%;box-sizing:border-box;padding:10px;margin-bottom:8px;border:1px solid var(--border,rgba(125,135,155,.3));border-radius:8px;font-family:inherit"></textarea>' +
            '<div class="auth-msg" id="fbMsg"></div>' +
            '<button class="btn-soft" id="fbSend">提交建议</button>') +
      '</div>';

    loadAnnList(p, admin);

    if (admin) {
      p.querySelector('#annSend').addEventListener('click', function () {
        var txt = p.querySelector('#annInput').value.trim();
        if (!txt) { alert('公告内容不能为空'); return; }
        var b = this; b.disabled = true;
        sb.rpc('admin_post_announcement', { p_content: txt }).then(function (r) {
          b.disabled = false;
          if (r.error) { alert('发送失败：' + r.error.message); return; }
          p.querySelector('#annInput').value = '';
          loadAnnList(p, admin);
        });
      });
      loadFbList(p);
    } else {
      var fbSend = p.querySelector('#fbSend');
      fbSend.addEventListener('click', function () {
        var txt = p.querySelector('#fbText').value.trim();
        var m = p.querySelector('#fbMsg');
        if (!txt) { m.textContent = '写点什么再提交吧'; m.className = 'auth-msg'; return; }
        fbSend.disabled = true; m.textContent = '提交中…'; m.className = 'auth-msg';
        sb.from('feedback').insert({ user_id: u.id, email: u.email || '', message: txt, page: location.hash || '' })
          .then(function (res) {
            fbSend.disabled = false;
            if (res.error) { m.textContent = '提交失败：' + res.error.message; m.className = 'auth-msg'; return; }
            m.textContent = '已收到，谢谢！'; m.className = 'auth-msg ok';
            p.querySelector('#fbText').value = '';
          })
          .catch(function (e) {
            fbSend.disabled = false; m.textContent = (e && e.message) || '提交失败'; m.className = 'auth-msg';
          });
      });
    }
  }

  function loadAnnList(p, admin) {
    var box = p.querySelector('#annList'); if (!box) return;
    sb.from('announcements').select('*').order('created_at', { ascending: false })
      .then(function (r) {
        if (r.error) { box.innerHTML = '加载失败：' + esc(r.error.message); return; }
        var list = (r.data || []).filter(function (a) { return admin || a.status === 'published'; });
        if (!list.length) { box.innerHTML = '<div class="muted">暂无公告。</div>'; return; }
        box.innerHTML = list.map(function (a) {
          var st = { published: '已发布', hidden: '隐藏', revoked: '已撤回' }[a.status] || a.status;
          var acts = '';
          if (admin) {
            if (a.status === 'published') acts += '<button data-ann="hide" data-id="' + a.id + '">隐藏</button>';
            if (a.status === 'hidden') acts += '<button data-ann="publish" data-id="' + a.id + '">恢复</button>';
            acts += '<button data-ann="revoke" data-id="' + a.id + '">撤回</button>';
            acts += '<button data-ann="del" data-id="' + a.id + '">删除</button>';
          }
          return '<div class="ann-row"><div class="ann-meta">' + fmtTime(a.created_at) + ' · <span class="ann-st ' + a.status + '">' + st + '</span></div>' +
            '<div class="ann-content">' + esc(a.content) + '</div>' + (acts ? '<div class="ann-acts">' + acts + '</div>' : '') + '</div>';
        }).join('');
        if (admin) {
          box.querySelectorAll('[data-ann]').forEach(function (b) {
            b.addEventListener('click', function () {
              var id = b.dataset.id, act = b.dataset.ann;
              var upd = { hide: { status: 'hidden' }, publish: { status: 'published' }, revoke: { status: 'revoked' } }[act];
              if (act === 'del') {
                if (!confirm('确定删除该公告？此操作不可恢复。')) return;
                sb.from('announcements').delete().eq('id', id).then(function (rr) {
                  if (rr.error) alert('删除失败：' + rr.error.message);
                  else { sb.rpc('admin_log', { p_action: 'delete_announcement', p_target: id, p_detail: null }); loadAnnList(p, admin); }
                });
              } else {
                sb.from('announcements').update(upd).eq('id', id).then(function (rr) {
                  if (rr.error) alert('操作失败：' + rr.error.message);
                  else { sb.rpc('admin_log', { p_action: 'announce_' + act, p_target: id, p_detail: null }); loadAnnList(p, admin); }
                });
              }
            });
          });
        }
      });
  }

  function loadFbList(p) {
    var box = p.querySelector('#fbList'); if (!box) return;
    sb.from('feedback').select('*').order('created_at', { ascending: false }).limit(100)
      .then(function (r) {
        if (r.error) { box.innerHTML = '加载失败：' + esc(r.error.message); return; }
        var list = r.data || [];
        if (!list.length) { box.innerHTML = '<div class="muted">还没有收到建议。</div>'; return; }
        box.innerHTML = list.map(function (f) {
          return '<div class="notif-row"><div class="notif-meta">' + fmtTime(f.created_at) + ' · ' + esc(f.email || '匿名') + '</div>' +
            '<div class="notif-body">' + esc(f.message) + '</div></div>';
        }).join('');
      });
  }

  // ===================== Tab 3：管理（仅 admin） =====================
  function renderAdmin(p, u) {
    p.innerHTML =
      '<div class="settings-card" style="padding:0;border:none;background:transparent">' +
        '<div class="admin-tabs" id="admTabs">' +
          '<button class="admin-tab active" data-t="users">用户仓库</button>' +
          '<button class="admin-tab" data-t="notif">站内通知</button>' +
          '<button class="admin-tab" data-t="log">操作日志</button>' +
        '</div>' +
        '<div id="admPanel"></div>' +
      '</div>';
    var tabs = p.querySelectorAll('.admin-tab');
    var panel = p.querySelector('#admPanel');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        admRender(t.dataset.t, panel, u);
      });
    });
    admRender('users', panel, u);
  }

  function admRender(t, p, u) {
    if (t === 'users') admUsers(p);
    else if (t === 'notif') admNotif(p);
    else if (t === 'log') admLog(p);
  }

  function admUsers(p) {
    p.innerHTML = '<div class="note">正在加载用户列表…</div>';
    sb.rpc('admin_list_users').then(function (r) {
      if (r.error) { p.innerHTML = '<div class="note err">加载失败：' + esc(r.error.message) + '</div>'; return; }
      var rows = r.data || [];
      if (!rows.length) { p.innerHTML = '<div class="empty">还没有注册用户。</div>'; return; }
      var html =
        '<div class="admin-toolbar"><input id="userSearch" placeholder="搜索邮箱…"><span class="muted">共 ' + rows.length + ' 人</span></div>' +
        '<table class="admin-table"><thead><tr><th>邮箱</th><th>注册时间</th><th>最后登录</th><th>自测</th><th>正确</th><th>错题</th><th>最近章节</th><th>操作</th></tr></thead><tbody>' +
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
          if (reason === null) return;
          sb.rpc('admin_ban', { p_user_id: uid, p_reason: reason || null }).then(function (rr) {
            if (rr.error) alert('封禁失败：' + rr.error.message);
            else { toast('已封禁'); admUsers(p); }
          });
        });
      });
    }).catch(function (e) { p.innerHTML = '<div class="note err">错误：' + esc(e.message) + '</div>'; });
  }

  function admNotif(p) {
    p.innerHTML =
      '<div class="notif-editor">' +
        '<input id="notifTo" placeholder="收件人邮箱（留空 = 发给所有人）">' +
        '<input id="notifTitle" placeholder="标题">' +
        '<textarea id="notifBody" placeholder="正文（可选）"></textarea>' +
        '<button class="btn-primary" id="notifSend">发送通知</button>' +
      '</div>' +
      '<div id="notifList" class="muted">加载中…</div>';
    loadNotifList(p);
    p.querySelector('#notifSend').addEventListener('click', function () {
      var to = p.querySelector('#notifTo').value.trim();
      var title = p.querySelector('#notifTitle').value.trim();
      var body = p.querySelector('#notifBody').value.trim();
      if (!title) { alert('标题不能为空'); return; }
      var payload = { title: title, body: body || null };
      var b = this;
      if (to) {
        b.disabled = true;
        sb.rpc('admin_user_by_email', { p_email: to }).then(function (rr) {
          b.disabled = false;
          if (rr.error) { alert('查找用户失败：' + rr.error.message); return; }
          if (!rr.data) { alert('未找到该邮箱对应的用户'); return; }
          payload.user_id = rr.data;
          sendNotif(payload, p);
        });
      } else { sendNotif(payload, p); }
    });
  }
  function sendNotif(payload, p) {
    sb.from('notifications').insert(payload).then(function (r) {
      if (r.error) { alert('发送失败：' + r.error.message); return; }
      sb.rpc('admin_log', { p_action: 'notify', p_target: payload.user_id ? String(payload.user_id) : 'all', p_detail: payload.title });
      p.querySelector('#notifTitle').value = '';
      p.querySelector('#notifBody').value = '';
      loadNotifList(p);
    });
  }
  function loadNotifList(p) {
    var box = p.querySelector('#notifList'); if (!box) return;
    sb.from('notifications').select('*').order('created_at', { ascending: false }).limit(50)
      .then(function (r) {
        if (r.error) { box.innerHTML = '加载失败：' + esc(r.error.message); return; }
        var list = r.data || [];
        if (!list.length) { box.innerHTML = '<div class="muted">还没有发送过通知。</div>'; return; }
        box.innerHTML = list.map(function (n) {
          return '<div class="notif-row"><div class="notif-meta">' + fmtTime(n.created_at) + ' · ' + (n.user_id ? '指定用户' : '全员') + '</div>' +
            '<div class="notif-title">' + esc(n.title) + '</div>' + (n.body ? '<div class="notif-body">' + esc(n.body) + '</div>' : '') + '</div>';
        }).join('');
      });
  }

  function admLog(p) {
    p.innerHTML = '<div class="muted">正在加载操作日志…</div>';
    sb.from('admin_actions').select('*').order('created_at', { ascending: false }).limit(100)
      .then(function (r) {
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
