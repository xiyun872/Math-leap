# 管理后台 + 官方公告栏 设计方案

> 状态：Phase 1 已实现（代码就绪，待你在 Supabase 跑 `supabase/admin-schema.sql` + 部署）
> 目标：在网站内为 **owner（你）** 提供一个管理后台，包含「用户仓库」「公告栏」「站内通知」「账号封禁」；普通用户只看到你发的公告/通知，看不到管理入口，也读不到任何用户数据。

---

## 一、核心安全原则（最重要）

纯静态网站的所有 JS 是**公开**的。所以「只有你能看」**不能只靠前端 `if` 隐藏**——别人改个请求照样能调接口。真正的安全必须靠 **Supabase 后端 RLS + security definer 函数** 限制读取与写入。

三条铁律：
1. **权限判定在数据库里做**：`is_admin()` 是个数据库函数，任何人调「列用户/改公告/封禁」的接口，后端都会先校验调用者是不是 admin，不是就返回 403/报错。
2. **admin 标记存数据库，不存前端 config**：`config.js` 是公开的，不能信。你的 admin 身份写在你自己的 `profiles` 表里。
3. **service_role 私钥永不进前端**：仍只放你的 Supabase 后台。

---

## 二、数据库设计

### 1) 管理员标记 `profiles`
```sql
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  is_admin   boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- 用户只读自己；admin 读全部由下面函数兜底
drop policy if exists "profiles_self_read" on public.profiles;
create policy "profiles_self_read" on public.profiles for select using (auth.uid() = id);

-- 判定函数：security definer 绕过 RLS 读 profiles，避免无限递归
create or replace function public.is_admin() returns boolean
language sql security definer stable as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;
```

**设置你的 admin 身份**（你自己在 Supabase SQL Editor 跑，一次性）：
```sql
insert into public.profiles (id, email, is_admin)
select id, email, true from auth.users where email = '你的邮箱@xxx.com'
on conflict (id) do update set is_admin = true;
```

### 2) 官方公告 `announcements`
```sql
create table if not exists public.announcements (
  id         uuid primary key default gen_random_uuid(),
  content    text not null,
  status     text not null default 'published',  -- published | hidden | revoked
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.announcements enable row level security;

-- 普通用户只看 published
drop policy if exists "announce_published_read" on public.announcements;
create policy "announce_published_read" on public.announcements
  for select using (status = 'published');

-- admin 全权
drop policy if exists "announce_admin_all" on public.announcements;
create policy "announce_admin_all" on public.announcements
  for all using (public.is_admin()) with check (public.is_admin());
```

### 3) 站内通知 `notifications`
```sql
create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users(id) on delete cascade, -- null = 发给所有人
  title      text not null,
  body       text,
  created_at timestamptz not null default now(),
  read       boolean not null default false
);
alter table public.notifications enable row level security;

-- 用户可读「自己的」或「全员(null)」
drop policy if exists "notif_self_or_global_read" on public.notifications;
create policy "notif_self_or_global_read" on public.notifications
  for select using (user_id is null or auth.uid() = user_id);

-- admin 可写
drop policy if exists "notif_admin_write" on public.notifications;
create policy "notif_admin_write" on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());
```

### 4) 账号封禁 `banned_users`
> 用「软封禁」而非真删除：可恢复、不丢数据。真删除仍由你在 Supabase 后台做。
```sql
create table if not exists public.banned_users (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  reason    text,
  banned_at timestamptz not null default now()
);
alter table public.banned_users enable row level security;

-- 所有人可读（登录时自己查自己是否封禁）
drop policy if exists "banned_read" on public.banned_users;
create policy "banned_read" on public.banned_users for select using (true);

-- admin 可写
drop policy if exists "banned_admin_write" on public.banned_users;
create policy "banned_admin_write" on public.banned_users
  for all using (public.is_admin()) with check (public.is_admin());
```

### 5) 用户列表函数（仅 admin 可调）
```sql
create or replace function public.admin_list_users()
returns table (
  id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz,
  quizzes int, correct int, mistakes int, last_chapter text
) language plpgsql security definer as $$
begin
  if not public.is_admin() then raise exception 'permission denied'; end if;
  return query
  select u.id, u.email, u.created_at, u.last_sign_in_at,
    coalesce((select sum((v->>'quizTotal')::int) from jsonb_each(ud.data) d(k,v)), 0),
    coalesce((select sum((v->>'quizCorrect')::int) from jsonb_each(ud.data) d(k,v)), 0),
    coalesce(jsonb_array_length(md.data), 0),
    coalesce((md.data -> (jsonb_array_length(md.data)-1) ->> 'secTitle'), '')
  from auth.users u
  left join public.user_data ud on ud.user_id = u.id and ud.key = 'mathhub_progress'
  left join public.user_data md on md.user_id = u.id and md.key = 'mathhub_mistakes'
  order by u.created_at desc;
end; $$;
```

> 数据来源对齐现有存储：`mathhub_progress = {章节id:{visited,quizTotal,quizCorrect}}`，`mathhub_mistakes = [{secTitle,...}]`。实现时若字段名有出入再微调。

---

## 三、前端结构

### 入口
- 登录后，若当前用户 `is_admin=true`，顶栏出现「管理」按钮；否则完全不显示任何管理入口。

### 普通用户界面（朋友看到的部分）
- **公告交互（已确认设计）**：
  - 每次发新公告 → 用户端自动弹**一次性弹窗**（localStorage 按公告 id 去重；首次访问静默标记全部已读，避免历史轰炸）。
  - 往期公告 → 左下角**圆形 FAB 公告栏**（📢），点开查看历史列表。
- **通知中心**：铃铛图标，显示「自己的 + 全员(null)」通知。
- **无管理入口**，且即使他们知道接口，RLS 也挡住用户数据。

### 管理后台页面（仅 admin）
- **Tab 1 · 用户仓库**：表格列 = 邮箱 / 注册时间 / 最后登录 / 自测题数 / 正确数 / 错题数 / 最近章节；每行操作 = 封禁 / 解封；顶部支持搜索。
- **Tab 2 · 官方公告栏**：聊天框式编辑器（输入 → 发送 = published）；已发公告列表每条带「撤回 / 隐藏 / 恢复 / 删除」按钮；隐藏的条目在后台仍可见、可恢复。
- **Tab 3 · 站内通知**：编辑框（指定用户邮箱 或 留空=全员）+ 发送；已发列表。

### 封禁生效逻辑（app.js 登录后）
- 登录成功 → 查 `banned_users` 是否有自己 → 有则 `signOut()` 并提示「账号已被封禁」。

---

## 四、功能映射（你提的需求 → 实现）

| 你的需求 | 实现 |
|---|---|
| 用户仓库（列表） | `admin_list_users()` + 管理页 Tab1 |
| 基础信息 | email / created_at / last_sign_in_at |
| 学习数据 | 自测题数 / 正确数（来自 progress）、错题数、最近章节（来自 mistakes） |
| 封禁 / 删除账号 | `banned_users` 软封禁（可恢复）；真删除保留在 Supabase 后台 |
| 发站内通知 | `notifications` 表（指定用户或全员） |
| 官方公告栏（聊天框式） | `announcements` 表 + 管理页 Tab2 |
| 发出 = 公告 | insert status='published' |
| 撤回 = 大家看不到 | update status='revoked'（前端不显示，包括普通用户） |
| 隐藏 = 用户看不到、管理员能看到 | update status='hidden'（普通用户读不到，admin 后台可见可恢复） |

---

## 五、实现分阶段

- **Phase 1（核心）**：建表 + RLS + `is_admin` 设置 SQL + 用户列表管理页 + 公告栏（发出/撤回/隐藏/恢复）。
- **Phase 2（进阶）**：封禁/解封账号 + 站内通知。
- 每阶段完成后本地预览（`http://127.0.0.1:8088`）自测，再请你审阅，确认后随改动一起推到 `math-leap`。

---

## 六、风险与验证

- **风险 1（误暴露）**：前端若把 admin 判断写在 config 里会失效。→ 已用数据库 `is_admin()` 兜底。
- **风险 2（误删）**：管理页不提供硬删除用户，避免数据丢失。
- **验证**：用两个测试账号（一个 admin、一个普通）实测——普通账号看不到管理入口、调 `admin_list_users` 被拒；admin 能看到全部、能发/撤回/隐藏公告。

---

## 七、已确认决策（2026-08-21）

1. **admin 邮箱**：即你登录管理后台所用的**自己的邮箱**。前端不写死（不安全也无需）——权限完全由数据库 `is_admin()` 判定。你在网站用该邮箱注册登录后，跑一行种子 SQL 把自己的 `profiles.is_admin` 置 true 即获得权限。种子 SQL 见 `supabase/admin-schema.sql` 末尾（邮箱占位，填你自己的）。
2. **公告交互**：每次发新公告 → 用户端**一次性弹窗**；往期 → 左下角**圆形 FAB 公告栏**查看历史（见第三节）。
3. **封禁 = 账号封禁**（软封禁，可恢复）：`banned_users` 表，登录时自检，命中则登出并提示。保留 `reason` 字段记录封禁原因。
4. **操作日志**：要做，且记录的是 **owner（你）的管理操作**（封禁/解封/发公告/撤回/隐藏/删除/发通知），存 `admin_actions` 表，仅 admin 可读。

### 已落地文件
- `supabase/admin-schema.sql`：建表 + RLS + 6 个 RPC（admin_list_users / admin_user_by_email / admin_log / admin_ban / admin_unban / admin_post_announcement）+ admin 种子 SQL（占位邮箱）。
- `assets/js/admin.js`：登录封禁自检 + is_admin 判定 + 顶栏「管理」入口 + `#/admin` 四 Tab（用户仓库 / 公告栏 / 通知 / 操作日志）。
- `assets/js/announce.js`：拉取 published 公告、一次性弹窗、圆形 FAB 公告栏。
- `index.html`：脚本顺序调整 + 新增组件样式 + 路由 `#/admin`。
- `assets/js/app.js`：路由新增 `#/admin` 分支。

### 你这边待执行
1. Supabase SQL Editor 跑 `supabase/admin-schema.sql`。
2. 用你的邮箱在网站注册登录。
3. 把 `admin-schema.sql` 末尾种子 SQL 的邮箱换成你的，跑一次 → 你即成为 admin。
4. 本地 `http://127.0.0.1:8088` 自测后，随改动推到 `math-leap`。
