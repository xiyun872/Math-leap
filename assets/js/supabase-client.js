// 初始化 Supabase 客户端（依赖 CDN 提供的全局 supabase）
(function () {
  window.sb = null;
  var url = window.SUPABASE_URL, key = window.SUPABASE_ANON_KEY;
  if (url && key && window.supabase && typeof window.supabase.createClient === 'function') {
    try {
      window.sb = window.supabase.createClient(url, key, {
        auth: { persistSession: true, autoRefreshToken: true }
      });
    } catch (e) {
      console.warn('[supabase] 初始化失败：', e);
    }
  }
  window.APP_AUTH_ENABLED = !!window.sb;
  if (!window.APP_AUTH_ENABLED) {
    console.info('[auth] 未配置 Supabase，进入本地模式（无登录门禁、数据仅存本机）。');
  }
})();
