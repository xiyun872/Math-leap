// 问答台：本地 FAQ 检索 + "去问布布"入口（无需 API Key）
(function () {
  const panel = document.getElementById('agentPanel');
  const fab = document.getElementById('agentFab');
  const close = document.getElementById('agentClose');
  const search = document.getElementById('agentSearch');
  const results = document.getElementById('agentResults');
  const askBubu = document.getElementById('askBubu');

  const list = window.FAQ || [];

  function render(keyword) {
    const kw = (keyword || '').trim();
    const items = kw
      ? list.filter(f => f.q.includes(kw) || f.a.includes(kw))
      : list;
    if (!items.length) {
      results.innerHTML = '<div class="empty">没搜到，点下方"去问布布"把问题复制给我吧～</div>';
      return;
    }
    results.innerHTML = items.map((f, i) => `
      <div class="faq-item" data-i="${i}">
        <div class="q">${f.q}</div>
        <div class="a">${f.a}</div>
      </div>`).join('');
  }

  function open() { panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); render(''); search.focus(); }
  function hide() { panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); }

  fab.addEventListener('click', () => panel.classList.contains('open') ? hide() : open());
  close.addEventListener('click', hide);
  search.addEventListener('input', e => render(e.target.value));
  results.addEventListener('click', e => {
    const it = e.target.closest('.faq-item');
    if (it) it.classList.toggle('open');
  });
  askBubu.addEventListener('click', () => {
    const kw = search.value.trim();
    const text = kw
      ? `【数学跃迁·想问布布】${kw}（这是我在复习站里没搜到的，请帮我详解～）`
      : `【数学跃迁·想问布布】帮我详细讲讲这道题/这个知识点～（把题目或疑惑粘贴在这里）`;
    navigator.clipboard?.writeText(text).then(() => {
      askBubu.textContent = '已复制问题，去对话框粘贴给我 ✓';
      setTimeout(() => askBubu.textContent = '去问布布（站外深度答疑）', 2200);
    }).catch(() => {
      askBubu.textContent = '复制失败，手动复制也行～';
    });
  });

  // 暴露给全局，便于其它模块唤起
  window.__openAgent = open;
})();
