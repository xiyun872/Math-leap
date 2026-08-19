// 页脚版本号显示（依赖 version.js 先加载）
(function () {
  function render() {
    var el = document.getElementById('siteFoot');
    if (!el) return;
    var v = window.__APP_VERSION__ || 'dev';
    var d = window.__APP_RELEASE__ ? ' · ' + window.__APP_RELEASE__ : '';
    var c = window.__APP_CODENAME__ ? ' (' + window.__APP_CODENAME__ + ')' : '';
    el.textContent = '数学跃迁 · 复习与预习站 · v' + v + d + c;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
