-- 数学跃迁 · 管理后台 + 官方公告栏 数据库结构（强制可重复运行版）
-- 在 Supabase 后台 → SQL Editor 中：New query → 粘贴本文件全文 → Run。
-- 本脚本会先删除可能残留的旧对象，再干净重建；此刻还没有任何真实管理员数据，可放心清空。

-- ============ 0) 清理可能残留的旧对象（保证干净重建）============
drop table if exists public.admin_actions cascade;
drop table if exists public.banned_users cascade;
drop table if exists public.notifications cascade;
drop table if exists public.announcements cascade;
drop table if exists public.profiles cascade;

drop function if exists public.is_admin() cascade;
drop function if exists public.admin_list_users() cascade;
drop function if exists public.admin_user_by_email(text) cascade;
drop function if exists public.admin_log(text, text, text) cascade;
drop function if exists public.admin_ban(uuid, text) cascade;
drop function if exists public.admin_unban(uuid) cascade;
drop function if exists public.admin_post_announcement(text) cascade;

-- ============ 0) 管理员标记 profiles ============
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  is_admin   boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

drop policy if exists "profiles_self_read" on public.profiles;
create policy "profiles_self_read" on public.profiles
  for select using (auth.uid() = id);

-- 判定函数：security definer 绕过 RLS 读 profiles，避免无限递归
create or replace function public.is_admin() returns boolean
language sql security definer stable as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- ============ 1) 官方公告 announcements ============
create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  content    text not null,
  status     text not null default 'published',   -- published | hidden | revoked
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.announcements enable row level security;

drop policy if exists "announce_published_read" on public.announcements;
create policy "announce_published_read" on public.announcements
  for select using (status = 'published');

drop policy if exists "announce_admin_all" on public.announcements;
create policy "announce_admin_all" on public.announcements
  for all using (public.is_admin()) with check (public.is_admin());

-- ============ 2) 站内通知 notifications ============
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users(id) on delete cascade,  -- null = 发给所有人
  title      text not null,
  body       text,
  created_at timestamptz not null default now(),
  read       boolean not null default false
);
alter table public.notifications enable row level security;

drop policy if exists "notif_self_or_global_read" on public.notifications;
create policy "notif_self_or_global_read" on public.notifications
  for select using (user_id is null or auth.uid() = user_id);

drop policy if exists "notif_admin_write" on public.notifications;
create policy "notif_admin_write" on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());

-- admin 可读全部（含定向通知，避免管理后台列表缺行）
drop policy if exists "notif_admin_read" on public.notifications;
create policy "notif_admin_read" on public.notifications
  for select using (public.is_admin());

-- ============ 3) 账号封禁 banned_users（软封禁，可恢复）============
create table public.banned_users (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  reason    text,
  banned_at timestamptz not null default now()
);
alter table public.banned_users enable row level security;

drop policy if exists "banned_read" on public.banned_users;
create policy "banned_read" on public.banned_users for select using (true);

drop policy if exists "banned_admin_write" on public.banned_users;
create policy "banned_admin_write" on public.banned_users
  for all using (public.is_admin()) with check (public.is_admin());

-- ============ 4) 操作日志 admin_actions（记录 owner 的管理动作）============
create table public.admin_actions (
  id         uuid primary key default gen_random_uuid(),
  admin_id   uuid references auth.users(id) on delete set null,
  action     text not null,
  target     text,
  detail     text,
  created_at timestamptz not null default now()
);
alter table public.admin_actions enable row level security;

drop policy if exists "admin_actions_admin_read" on public.admin_actions;
create policy "admin_actions_admin_read" on public.admin_actions
  for select using (public.is_admin());

drop policy if exists "admin_actions_admin_write" on public.admin_actions;
create policy "admin_actions_admin_write" on public.admin_actions
  for insert with check (public.is_admin());

-- ============================================================
--  RPC 函数（security definer，内部绕过 RLS，但先校验 is_admin）
-- ============================================================

-- 列出所有用户（仅 admin），聚合学习数据
create or replace function public.admin_list_users()
returns table (
  id uuid, email text, created_at timestamptz, last_sign_in_at timestamptz,
  quizzes int, correct int, mistakes int, last_chapter text
) language plpgsql security definer as $$
begin
  if not public.is_admin() then raise exception 'permission denied'; end if;
  return query
  select u.id, u.email::text, u.created_at, u.last_sign_in_at,
    coalesce((select sum(coalesce((v->>'quizTotal')::int,0))
                from public.user_data ud, jsonb_each(ud.data) d(k,v)
               where ud.user_id=u.id and ud.key='mathhub_progress'), 0)::int,
    coalesce((select sum(coalesce((v->>'quizCorrect')::int,0))
                from public.user_data ud, jsonb_each(ud.data) d(k,v)
               where ud.user_id=u.id and ud.key='mathhub_progress'), 0)::int,
    coalesce((select coalesce(jsonb_array_length(ud.data),0)
                from public.user_data ud
               where ud.user_id=u.id and ud.key='mathhub_mistakes'), 0)::int,
    coalesce((select (ud.data -> greatest(0, jsonb_array_length(ud.data)-1) ->> 'secTitle')
                from public.user_data ud
               where ud.user_id=u.id and ud.key='mathhub_mistakes'
                 and jsonb_array_length(ud.data) > 0), '')
  from auth.users u
  order by u.created_at desc;
end; $$;

-- 按邮箱查用户 id（仅 admin，给站内通知用）
create or replace function public.admin_user_by_email(p_email text)
returns uuid language plpgsql security definer as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'permission denied'; end if;
  select id into uid from auth.users where email = p_email limit 1;
  return uid;
end; $$;

-- 记录一条操作日志
create or replace function public.admin_log(p_action text, p_target text, p_detail text)
returns void language plpgsql security definer as $$
begin
  if not public.is_admin() then raise exception 'permission denied'; end if;
  insert into public.admin_actions (admin_id, action, target, detail)
  values (auth.uid(), p_action, p_target, p_detail);
end; $$;

-- 封禁 / 解封
create or replace function public.admin_ban(p_user_id uuid, p_reason text)
returns void language plpgsql security definer as $$
begin
  if not public.is_admin() then raise exception 'permission denied'; end if;
  insert into public.banned_users (user_id, reason) values (p_user_id, p_reason)
  on conflict (user_id) do update set reason = p_reason, banned_at = now();
  perform public.admin_log('ban', p_user_id::text, p_reason);
end; $$;

create or replace function public.admin_unban(p_user_id uuid)
returns void language plpgsql security definer as $$
begin
  if not public.is_admin() then raise exception 'permission denied'; end if;
  delete from public.banned_users where user_id = p_user_id;
  perform public.admin_log('unban', p_user_id::text, null);
end; $$;

-- 发公告（自动记日志）
create or replace function public.admin_post_announcement(p_content text)
returns uuid language plpgsql security definer as $$
declare new_id uuid;
begin
  if not public.is_admin() then raise exception 'permission denied'; end if;
  insert into public.announcements (content, status) values (p_content, 'published') returning id into new_id;
  perform public.admin_log('announce', new_id::text, p_content);
  return new_id;
end; $$;

-- ============================================================
--  设置你自己的 admin 身份
--  方式 A（推荐）：先用邮箱在网站注册并登录，然后回本对话告诉我，
--                 我直接用 service_role API 把你的账号标成 admin（不用动这下面）。
--  方式 B（手动）：取消下一行注释、把邮箱换成你的，在 SQL Editor 再 Run 一次即可。
--                 （注意：前提是该邮箱的账号已在 auth.users 中存在，即你已注册过）
-- ============================================================
-- insert into public.profiles (id, email, is_admin)
-- select id, email, true from auth.users where email = 'xiyun872@gmail.com'
-- on conflict (id) do update set is_admin = true;
