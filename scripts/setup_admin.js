// 一次性初始化 + 端到端验证脚本（不落盘密钥，全部经环境变量传入）
// 用法: SUPABASE_URL=... SERVICE_ROLE=... ANON_KEY=... node setup_admin.js
const URL = process.env.SUPABASE_URL;
const SR  = process.env.SERVICE_ROLE;
const ANON = process.env.ANON_KEY;
const EMAIL = 'xiyun872@gmail.com';
const PASS = 'MathLeap@' + Math.random().toString(36).slice(2, 10);

// auth: { apiKey, bearer }  —— apikey 只用 anon/service_role，bearer 才放用户 JWT
async function api(path, opts, auth) {
  const res = await fetch(URL + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      'apikey': auth.apiKey,
      'Authorization': 'Bearer ' + auth.bearer,
      ...(opts.headers || {})
    }
  });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, json };
}
const asSR = { apiKey: SR, bearer: SR };
const asAnon = { apiKey: ANON, bearer: ANON };
const asUser = (t) => ({ apiKey: ANON, bearer: t });

(async () => {
  console.log('== 1) 确保管理员账号存在 ==');
  let userId;
  const createRes = await api('/auth/v1/admin/users', {
    method: 'POST',
    body: JSON.stringify({ email: EMAIL, password: PASS, email_confirm: true })
  }, asSR);
  if (createRes.status === 200 || createRes.status === 201) {
    userId = createRes.json.id;
    console.log('  [创建] admin user id =', userId);
  } else if (createRes.status === 409 || createRes.status === 422 ||
             /already been registered|email_exists/i.test((createRes.json && (createRes.json.message || createRes.json.msg)) || '')) {
    const list = await api('/auth/v1/admin/users?per_page=1000', { method: 'GET' }, asSR);
    const u = (list.json.users || []).find(x => x.email === EMAIL);
    if (!u) { console.error('  已存在但查找失败'); process.exit(1); }
    userId = u.id;
    console.log('  [已存在] admin user id =', userId);
  } else {
    console.error('  创建失败:', createRes.status, createRes.json); process.exit(1);
  }

  // 无论新建/已有，统一把密码重置为本次已知值，保证可登录验证
  await api('/auth/v1/admin/users/' + userId, {
    method: 'PUT', body: JSON.stringify({ password: PASS })
  }, asSR);
  console.log('  已将密码重置为本次已知值');

  console.log('== 2) 将账号标记为 admin（写入 profiles）==');
  const prof = await api('/rest/v1/profiles?on_conflict=id', {
    method: 'POST',
    headers: { 'Prefer': 'resolution=merge-duplicates' },
    body: JSON.stringify({ id: userId, email: EMAIL, is_admin: true })
  }, asSR);
  console.log('  profiles upsert ->', prof.status, prof.json);

  console.log('== 3) 以管理员身份登录取 JWT ==');
  const signin = await api('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email: EMAIL, password: PASS })
  }, asAnon);
  if (signin.status !== 200) { console.error('  登录失败:', signin.status, signin.json); process.exit(1); }
  const userToken = signin.json.access_token;
  console.log('  登录成功，获得 user JWT');

  console.log('== 4) 验证 RPC: admin_list_users ==');
  const listRes = await api('/rest/v1/rpc/admin_list_users', { method: 'POST', body: '{}' }, asUser(userToken));
  console.log('  ->', listRes.status, '行数=', Array.isArray(listRes.json) ? listRes.json.length : listRes.json);

  console.log('== 5) 验证 RPC: admin_post_announcement（已存在则跳过）==');
  const existing = await api('/rest/v1/announcements?select=id&status=eq.published', { method: 'GET' }, asUser(userToken));
  let annId;
  if (Array.isArray(existing.json) && existing.json.length > 0) {
    annId = existing.json[0].id;
    console.log('  已有公告，跳过发布，announcement id =', annId);
  } else {
    const annRes = await api('/rest/v1/rpc/admin_post_announcement', {
      method: 'POST',
      body: JSON.stringify({ p_content: '📣 数学跃迁公测上线！欢迎体验题库与错题本，有建议随时在公告栏告诉我～' })
    }, asUser(userToken));
    annId = annRes.json;
    console.log('  ->', annRes.status, 'announcement id =', annId);
  }

  console.log('== 6) 验证 RPC: admin_ban / admin_unban（用临时账号）==');
  const tbRes = await api('/auth/v1/admin/users', {
    method: 'POST',
    body: JSON.stringify({ email: 'throwaway_verify@test.local', password: 'Throwaway@123', email_confirm: true })
  }, asSR);
  const tbId = tbRes.json.id;
  const banRes = await api('/rest/v1/rpc/admin_ban', {
    method: 'POST',
    body: JSON.stringify({ p_user_id: tbId, p_reason: 'verify-only' })
  }, asUser(userToken));
  const bannedCheck = await api('/rest/v1/banned_users?user_id=eq.' + tbId, { method: 'GET' }, asSR);
  const unbanRes = await api('/rest/v1/rpc/admin_unban', {
    method: 'POST',
    body: JSON.stringify({ p_user_id: tbId })
  }, asUser(userToken));
  const bannedCheck2 = await api('/rest/v1/banned_users?user_id=eq.' + tbId, { method: 'GET' }, asSR);
  console.log('  ban ->', banRes.status, '| 封禁后 banned_users 行数=', Array.isArray(bannedCheck.json) ? bannedCheck.json.length : bannedCheck.json);
  console.log('  unban ->', unbanRes.status, '| 解封后 banned_users 行数=', Array.isArray(bannedCheck2.json) ? bannedCheck2.json.length : bannedCheck2.json);
  await api('/auth/v1/admin/users/' + tbId, { method: 'DELETE' }, asSR);
  await api('/rest/v1/admin_actions?target=eq.' + tbId, { method: 'DELETE' }, asSR);
  console.log('  已删除临时账号与测试日志');

  console.log('\n=== 完成 ===');
  console.log('管理员邮箱:', EMAIL);
  console.log('临时密码  :', PASS, '（请登录后修改）');
  console.log('管理员 id :', userId);
  console.log('欢迎公告 id:', annId);
})().catch(e => { console.error('脚本异常:', e); process.exit(1); });
