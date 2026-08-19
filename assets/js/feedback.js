// 建议反馈入口（依赖 supabase-client.js）
// 仅登录态可用；提交写入 feedback 表（关联账号）。本地模式不显示。
(function () {
  if (!window.APP_AUTH_ENABLED || !window.sb) return;

  var fab = document.createElement('button');
  fab.className = 'feedback-fab';
  fab.id = 'feedbackFab';
  fab.textContent = '建议';
  document.body.appendChild(fab);

  var modal = document.createElement('div');
  modal.className = 'modal-mask';
  modal.id = 'feedbackModal';
  modal.hidden = true;
  modal.innerHTML =
    '<div class="modal">' +
      '<div class="modal-head"><span>给站长的建议</span><button id="fbClose">×</button></div>' +
      '<div class="modal-body">' +
        '<p class="note">你的建议会随账号提交，帮助把这个站做得更好。</p>' +
        '<textarea id="fbText" rows="5" placeholder="哪里不好用 / 想加什么功能 / 题目有错…"></textarea>' +
        '<div class="auth-msg" id="fbMsg"></div>' +
        '<button class="btn-soft" id="fbSend">提交建议</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(modal);

  var textEl = modal.querySelector('#fbText');
  var fbMsg = modal.querySelector('#fbMsg');

  fab.addEventListener('click', function () { modal.hidden = false; });
  modal.querySelector('#fbClose').addEventListener('click', function () { modal.hidden = true; });
  modal.addEventListener('click', function (e) { if (e.target === modal) modal.hidden = true; });

  modal.querySelector('#fbSend').addEventListener('click', function () {
    var text = textEl.value.trim();
    if (!text) { fbMsg.textContent = '写点什么再提交吧'; fbMsg.className = 'auth-msg'; return; }
    var sess = window.sb.auth.session ? null : null;
    window.sb.auth.getSession().then(function (r) {
      var u = r.data && r.data.session && r.data.session.user;
      if (!u) { fbMsg.textContent = '请先登录再提交建议。'; fbMsg.className = 'auth-msg'; return; }
      window.sb.from('feedback').insert({
        user_id: u.id,
        email: u.email || '',
        message: text,
        page: location.hash || '',
        created_at: new Date().toISOString()
      }).then(function (res) {
        if (res.error) { fbMsg.textContent = '提交失败：' + res.error.message; fbMsg.className = 'auth-msg'; return; }
        fbMsg.textContent = '已收到，谢谢！'; fbMsg.className = 'auth-msg ok';
        textEl.value = '';
        setTimeout(function () { modal.hidden = true; }, 1200);
      });
    });
  });
})();
