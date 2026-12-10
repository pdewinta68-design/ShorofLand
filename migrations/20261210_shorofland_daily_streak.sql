-- Shorofland Daily Streak, activity calendar, student progress and teacher dashboard.
-- Uses a dedicated shorof_ namespace. Existing Kheewar tables are not modified.
create extension if not exists pgcrypto;

create table if not exists public.shorof_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default 'Siswa Shorofland',
  role text not null default 'siswa' check (role in ('siswa','guru')),
  class_name text not null default '',
  school text not null default '',
  subject text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_login_at timestamptz
);

create table if not exists public.shorof_classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.shorof_profiles(id) on delete cascade,
  name text not null,
  join_code text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shorof_class_members (
  class_id uuid not null references public.shorof_classes(id) on delete cascade,
  student_id uuid not null references public.shorof_profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, student_id)
);

create table if not exists public.shorof_student_progress (
  student_id uuid primary key references public.shorof_profiles(id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  score integer not null default 0 check (score >= 0),
  total_correct integer not null default 0 check (total_correct >= 0),
  total_answered integer not null default 0 check (total_answered >= 0),
  coins integer not null default 0 check (coins >= 0),
  stars integer not null default 0 check (stars >= 0),
  gems integer not null default 0 check (gems >= 0),
  avatar text not null default 'Zaid',
  avatar_custom jsonb not null default '{}'::jsonb,
  owned_avatar_items text[] not null default '{}',
  avatar_outfits jsonb not null default '{}'::jsonb,
  best_games jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.shorof_student_streaks (
  student_id uuid primary key references public.shorof_profiles(id) on delete cascade,
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_activity_date date,
  total_active_days integer not null default 0 check (total_active_days >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.shorof_learning_days (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.shorof_profiles(id) on delete cascade,
  activity_date date not null,
  game_ids text[] not null default '{}',
  question_count integer not null default 0,
  correct_count integer not null default 0,
  xp_earned integer not null default 0,
  score_earned integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, activity_date)
);

create table if not exists public.shorof_game_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.shorof_profiles(id) on delete cascade,
  game_id text not null default 'general_practice',
  is_correct boolean not null default false,
  points integer not null default 0,
  xp integer not null default 0,
  activity_date date not null,
  created_at timestamptz not null default now()
);

create table if not exists public.shorof_streak_awards (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.shorof_profiles(id) on delete cascade,
  milestone integer not null,
  title text not null,
  reward_coins integer not null default 0,
  reward_stars integer not null default 0,
  reward_gems integer not null default 0,
  achieved_at timestamptz not null default now(),
  unique (student_id, milestone)
);

create table if not exists public.shorof_notification_preferences (
  student_id uuid primary key references public.shorof_profiles(id) on delete cascade,
  email_activity boolean not null default true,
  email_reminder boolean not null default true,
  push_enabled boolean not null default false,
  teacher_digest boolean not null default true,
  timezone text not null default 'Asia/Jakarta',
  updated_at timestamptz not null default now()
);

create table if not exists public.shorof_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.shorof_profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  device_info text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Idempotency ledger: avoids duplicate daily emails/push if a function or cron is retried.
create table if not exists public.shorof_notification_log (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.shorof_profiles(id) on delete cascade,
  event_type text not null,
  channel text not null check (channel in ('email','push')),
  activity_date date not null,
  sent_at timestamptz not null default now(),
  unique(recipient_id,event_type,channel,activity_date)
);

create index if not exists shorof_class_members_student_idx on public.shorof_class_members(student_id);
create index if not exists shorof_game_attempts_student_date_idx on public.shorof_game_attempts(student_id, activity_date desc);
create index if not exists shorof_game_attempts_game_date_idx on public.shorof_game_attempts(game_id, activity_date desc);
create index if not exists shorof_learning_days_date_idx on public.shorof_learning_days(student_id, activity_date desc);
create index if not exists shorof_classes_teacher_idx on public.shorof_classes(teacher_id);

create or replace function public.shorof_guard_profile_role()
returns trigger language plpgsql set search_path = public as $$
begin
  if old.role is distinct from new.role and coalesce(auth.role(), '') = 'authenticated' then
    raise exception 'Role akun hanya dapat diubah oleh administrator.' using errcode = '42501';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists shorof_profile_role_guard on public.shorof_profiles;
create trigger shorof_profile_role_guard before update on public.shorof_profiles
for each row execute function public.shorof_guard_profile_role();

create or replace function public.shorof_handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public, auth as $$
declare
  v_name text;
begin
  v_name := coalesce(nullif(new.raw_user_meta_data->>'full_name',''), split_part(coalesce(new.email,''),'@',1), 'Siswa Shorofland');
  insert into public.shorof_profiles(id,email,full_name,role,class_name,school)
  values(new.id,new.email,v_name,'siswa',coalesce(new.raw_user_meta_data->>'class_name',''),coalesce(new.raw_user_meta_data->>'school',''))
  on conflict(id) do update set email=excluded.email;
  insert into public.shorof_student_progress(student_id) values(new.id) on conflict do nothing;
  insert into public.shorof_student_streaks(student_id) values(new.id) on conflict do nothing;
  insert into public.shorof_notification_preferences(student_id) values(new.id) on conflict do nothing;
  return new;
end;
$$;
drop trigger if exists shorof_on_auth_user_created on auth.users;
create trigger shorof_on_auth_user_created after insert on auth.users
for each row execute function public.shorof_handle_new_auth_user();

create or replace function public.shorof_ensure_my_profile()
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare v_user auth.users%rowtype; v_profile public.shorof_profiles%rowtype;
begin
  if auth.uid() is null then raise exception 'Autentikasi diperlukan.' using errcode='42501'; end if;
  select * into v_user from auth.users where id=auth.uid();
  insert into public.shorof_profiles(id,email,full_name,role,class_name,school)
  values(v_user.id,v_user.email,coalesce(nullif(v_user.raw_user_meta_data->>'full_name',''),split_part(v_user.email,'@',1),'Siswa Shorofland'),'siswa',coalesce(v_user.raw_user_meta_data->>'class_name',''),coalesce(v_user.raw_user_meta_data->>'school',''))
  on conflict(id) do nothing;
  insert into public.shorof_student_progress(student_id) values(auth.uid()) on conflict do nothing;
  insert into public.shorof_student_streaks(student_id) values(auth.uid()) on conflict do nothing;
  insert into public.shorof_notification_preferences(student_id) values(auth.uid()) on conflict do nothing;
  select * into v_profile from public.shorof_profiles where id=auth.uid();
  return to_jsonb(v_profile);
end;
$$;

create or replace function public.shorof_is_teacher_of_student(p_student_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.shorof_class_members m
    join public.shorof_classes c on c.id=m.class_id
    where m.student_id=p_student_id and c.teacher_id=auth.uid()
  );
$$;

create or replace function public.shorof_create_class(p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_role text; v_class public.shorof_classes%rowtype; v_code text;
begin
  select role into v_role from public.shorof_profiles where id=auth.uid();
  if auth.uid() is null or v_role <> 'guru' then raise exception 'Hanya akun guru yang disetujui dapat membuat kelas.' using errcode='42501'; end if;
  if length(trim(coalesce(p_name,''))) < 2 then raise exception 'Nama kelas minimal 2 karakter.'; end if;
  v_code := upper(substr(encode(gen_random_bytes(5),'hex'),1,8));
  insert into public.shorof_classes(teacher_id,name,join_code) values(auth.uid(),trim(p_name),v_code) returning * into v_class;
  return jsonb_build_object('id',v_class.id,'name',v_class.name,'join_code',v_class.join_code,'created_at',v_class.created_at);
end;
$$;

create or replace function public.shorof_join_class_by_code(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_role text; v_class public.shorof_classes%rowtype;
begin
  select role into v_role from public.shorof_profiles where id=auth.uid();
  if auth.uid() is null or v_role <> 'siswa' then raise exception 'Hanya akun siswa yang dapat bergabung ke kelas.' using errcode='42501'; end if;
  select * into v_class from public.shorof_classes where join_code=upper(trim(p_code));
  if not found then raise exception 'Kode kelas tidak ditemukan.'; end if;
  insert into public.shorof_class_members(class_id,student_id) values(v_class.id,auth.uid()) on conflict do nothing;
  update public.shorof_profiles set class_name=v_class.name where id=auth.uid();
  return jsonb_build_object('class_id',v_class.id,'class_name',v_class.name);
end;
$$;

create or replace function public.shorof_sync_student_progress(p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_role text;
begin
  if auth.uid() is null then raise exception 'Autentikasi diperlukan.' using errcode='42501'; end if;
  select role into v_role from public.shorof_profiles where id=auth.uid();
  if v_role <> 'siswa' then raise exception 'Hanya progres siswa yang dapat disimpan.' using errcode='42501'; end if;
  insert into public.shorof_student_progress(
    student_id,xp,score,total_correct,total_answered,coins,stars,gems,avatar,avatar_custom,owned_avatar_items,avatar_outfits,best_games,updated_at
  ) values (
    auth.uid(),least(10000000,greatest(0,coalesce((p_payload->>'xp')::int,0))),least(10000000,greatest(0,coalesce((p_payload->>'score')::int,0))),
    least(10000000,greatest(0,coalesce((p_payload->>'total_correct')::int,0))),least(10000000,greatest(0,coalesce((p_payload->>'total_answered')::int,0))),
    least(10000000,greatest(0,coalesce((p_payload->>'coins')::int,0))),least(10000000,greatest(0,coalesce((p_payload->>'stars')::int,0))),least(10000000,greatest(0,coalesce((p_payload->>'gems')::int,0))),
    coalesce(nullif(p_payload->>'avatar',''),'Zaid'),coalesce(p_payload->'avatar_custom','{}'::jsonb),
    array(select jsonb_array_elements_text(coalesce(p_payload->'owned_avatar_items','[]'::jsonb))),
    coalesce(p_payload->'avatar_outfits','{}'::jsonb),coalesce(p_payload->'best_games','{}'::jsonb),now()
  ) on conflict(student_id) do update set
    xp=greatest(public.shorof_student_progress.xp,excluded.xp),
    score=greatest(public.shorof_student_progress.score,excluded.score),
    total_correct=greatest(public.shorof_student_progress.total_correct,excluded.total_correct),
    total_answered=greatest(public.shorof_student_progress.total_answered,excluded.total_answered),
    coins=excluded.coins,stars=excluded.stars,gems=excluded.gems,avatar=excluded.avatar,
    avatar_custom=excluded.avatar_custom,owned_avatar_items=excluded.owned_avatar_items,
    avatar_outfits=excluded.avatar_outfits,best_games=excluded.best_games,updated_at=now();
  return jsonb_build_object('ok',true);
end;
$$;

create or replace function public.shorof_import_legacy_streak(p_dates date[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_role text;
  v_today date := (now() at time zone 'Asia/Jakarta')::date;
  v_dates date[];
  v_date date;
  v_previous date := null;
  v_run integer := 0;
  v_current integer := 0;
  v_longest integer := 0;
  v_total integer := 0;
  v_last date := null;
begin
  if auth.uid() is null then raise exception 'Autentikasi diperlukan.' using errcode='42501'; end if;
  select role into v_role from public.shorof_profiles where id=auth.uid();
  if v_role <> 'siswa' then raise exception 'Hanya siswa yang dapat mengimpor streak.' using errcode='42501'; end if;
  if exists(select 1 from public.shorof_learning_days where student_id=auth.uid()) then
    return jsonb_build_object('ok',true,'skipped',true,'reason','cloud_activity_already_exists');
  end if;

  foreach v_date in array coalesce(p_dates,'{}'::date[]) loop
    if v_date is not null and v_date <= v_today and v_date >= v_today - 3650 then
      insert into public.shorof_learning_days(student_id,activity_date,game_ids,question_count)
      values(auth.uid(),v_date,array['legacy_import'],1)
      on conflict(student_id,activity_date) do nothing;
    end if;
  end loop;

  select array_agg(activity_date order by activity_date) into v_dates
  from public.shorof_learning_days where student_id=auth.uid();
  if v_dates is null then return jsonb_build_object('ok',true,'imported_days',0); end if;
  v_total := cardinality(v_dates);
  foreach v_date in array v_dates loop
    if v_previous = v_date - 1 then v_run := v_run + 1; else v_run := 1; end if;
    v_longest := greatest(v_longest,v_run);
    v_previous := v_date;
    v_last := v_date;
  end loop;
  if v_last >= v_today - 1 then v_current := v_run; else v_current := 0; end if;
  insert into public.shorof_student_streaks(student_id,current_streak,longest_streak,last_activity_date,total_active_days)
  values(auth.uid(),v_current,v_longest,v_last,v_total)
  on conflict(student_id) do update set
    current_streak=excluded.current_streak,
    longest_streak=greatest(public.shorof_student_streaks.longest_streak,excluded.longest_streak),
    last_activity_date=excluded.last_activity_date,
    total_active_days=greatest(public.shorof_student_streaks.total_active_days,excluded.total_active_days),
    updated_at=now();
  return jsonb_build_object('ok',true,'imported_days',v_total,'current_streak',v_current,'longest_streak',v_longest);
end;
$$;

create or replace function public.shorof_record_learning_answer(
  p_game_id text, p_is_correct boolean, p_points integer default 10, p_xp integer default 0
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Jakarta')::date;
  v_last date;
  v_current integer := 0;
  v_longest integer := 0;
  v_total integer := 0;
  v_new_day boolean := false;
  v_daily_coins integer := 0;
  v_daily_stars integer := 0;
  v_awards jsonb := '[]'::jsonb;
  v_milestone integer;
  v_title text;
  v_coins integer;
  v_stars integer;
  v_gems integer;
  v_new_award_id uuid;
  v_role text;
begin
  if v_uid is null then raise exception 'Autentikasi diperlukan.' using errcode='42501'; end if;
  select role into v_role from public.shorof_profiles where id=v_uid;
  if v_role <> 'siswa' then raise exception 'Aktivitas belajar hanya dapat dicatat untuk akun siswa.' using errcode='42501'; end if;
  p_game_id := coalesce(nullif(trim(p_game_id),''),'general_practice');
  p_points := greatest(0,least(coalesce(p_points,0),10000));
  p_xp := greatest(0,least(coalesce(p_xp,0),10000));

  insert into public.shorof_game_attempts(student_id,game_id,is_correct,points,xp,activity_date)
  values(v_uid,p_game_id,coalesce(p_is_correct,false),case when p_is_correct then p_points else 0 end,p_xp,v_today);

  insert into public.shorof_learning_days(student_id,activity_date,game_ids,question_count,correct_count,xp_earned,score_earned)
  values(v_uid,v_today,array[p_game_id],1,case when p_is_correct then 1 else 0 end,p_xp,case when p_is_correct then p_points else 0 end)
  on conflict(student_id,activity_date) do update set
    game_ids=(select array(select distinct unnest(public.shorof_learning_days.game_ids || excluded.game_ids))),
    question_count=public.shorof_learning_days.question_count+1,
    correct_count=public.shorof_learning_days.correct_count+excluded.correct_count,
    xp_earned=public.shorof_learning_days.xp_earned+excluded.xp_earned,
    score_earned=public.shorof_learning_days.score_earned+excluded.score_earned,
    updated_at=now();

  select last_activity_date,current_streak,longest_streak,total_active_days
  into v_last,v_current,v_longest,v_total
  from public.shorof_student_streaks where student_id=v_uid for update;
  if not found then
    v_last := null; v_current := 0; v_longest := 0; v_total := 0;
    insert into public.shorof_student_streaks(student_id) values(v_uid) on conflict do nothing;
  end if;

  if v_last is distinct from v_today then
    v_new_day := true;
    if v_last = v_today - 1 then v_current := v_current + 1; else v_current := 1; end if;
    v_total := v_total + 1;
    v_longest := greatest(v_longest,v_current);
    v_daily_coins := 5;
    v_daily_stars := 1;
  end if;

  update public.shorof_student_streaks set current_streak=v_current,longest_streak=v_longest,
    last_activity_date=v_today,total_active_days=v_total,updated_at=now() where student_id=v_uid;

  insert into public.shorof_student_progress(student_id,score,total_correct,total_answered,coins,stars,xp)
  values(v_uid,case when p_is_correct then p_points else 0 end,case when p_is_correct then 1 else 0 end,1,v_daily_coins,v_daily_stars,p_xp)
  on conflict(student_id) do update set
    score=public.shorof_student_progress.score + case when p_is_correct then p_points else 0 end,
    total_correct=public.shorof_student_progress.total_correct + case when p_is_correct then 1 else 0 end,
    total_answered=public.shorof_student_progress.total_answered + 1,
    coins=public.shorof_student_progress.coins + v_daily_coins,
    stars=public.shorof_student_progress.stars + v_daily_stars,
    xp=least(10000000,public.shorof_student_progress.xp + excluded.xp),updated_at=now();

  foreach v_milestone in array array[3,7,14,30,100,365] loop
    if v_current >= v_milestone then
      v_title := case v_milestone when 3 then 'Api Mulai Menyala' when 7 then 'Pekan Konsisten' when 14 then 'Dua Pekan Hebat' when 30 then 'Penjaga Api Bulanan' when 100 then 'Seratus Hari Gemilang' else 'Legenda Istiqamah' end;
      v_coins := case v_milestone when 3 then 10 when 7 then 20 when 14 then 40 when 30 then 100 when 100 then 300 else 1000 end;
      v_stars := case v_milestone when 3 then 2 when 7 then 3 when 14 then 5 when 30 then 10 when 100 then 25 else 50 end;
      v_gems := case v_milestone when 3 then 1 when 7 then 2 when 14 then 4 when 30 then 10 when 100 then 10 when 365 then 50 else 0 end;
      insert into public.shorof_streak_awards(student_id,milestone,title,reward_coins,reward_stars,reward_gems)
      values(v_uid,v_milestone,v_title,v_coins,v_stars,v_gems)
      on conflict(student_id,milestone) do nothing returning id into v_new_award_id;
      if found then
        update public.shorof_student_progress set coins=coins+v_coins,stars=stars+v_stars,gems=gems+v_gems,updated_at=now() where student_id=v_uid;
        v_awards := v_awards || jsonb_build_array(jsonb_build_object('milestone',v_milestone,'title',v_title,'coins',v_coins,'stars',v_stars,'gems',v_gems));
      end if;
    end if;
  end loop;

  return jsonb_build_object(
    'daily_mission_completed',v_new_day,
    'streak',jsonb_build_object('current',v_current,'longest',v_longest,'total_active_days',v_total,'last_activity_date',v_today,'completed_today',true),
    'daily_reward',jsonb_build_object('coins',v_daily_coins,'stars',v_daily_stars),
    'new_awards',v_awards
  );
end;
$$;

create or replace function public.shorof_teacher_dashboard(
  p_class_id uuid default null, p_search text default '', p_game_id text default null,
  p_from date default null, p_to date default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_role text; v_classes jsonb; v_students jsonb; v_activities jsonb; v_game_stats jsonb;
  v_today date := (now() at time zone 'Asia/Jakarta')::date;
begin
  select role into v_role from public.shorof_profiles where id=auth.uid();
  if auth.uid() is null or v_role <> 'guru' then raise exception 'Akses dashboard guru ditolak.' using errcode='42501'; end if;

  select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,'join_code',c.join_code) order by c.created_at), '[]'::jsonb)
  into v_classes from public.shorof_classes c where c.teacher_id=auth.uid();

  select coalesce(jsonb_agg(jsonb_build_object(
    'id',p.id,'name',p.full_name,'email',p.email,'class_name',c.name,'last_login_at',p.last_login_at,
    'xp',coalesce(pr.xp,0),'score',coalesce(pr.score,0),'total_correct',coalesce(pr.total_correct,0),
    'total_answered',coalesce(pr.total_answered,0),'coins',coalesce(pr.coins,0),'level',greatest(1,1+floor(coalesce(pr.xp,0)/100.0)::int),
    'current_streak',case when st.last_activity_date >= v_today - 1 then coalesce(st.current_streak,0) else 0 end,
    'longest_streak',coalesce(st.longest_streak,0),'last_activity_date',st.last_activity_date,
    'total_active_days',coalesce(st.total_active_days,0),
    'accuracy',case when coalesce(pr.total_answered,0)>0 then round(100.0*pr.total_correct/pr.total_answered,1) else 0 end
  ) order by p.full_name), '[]'::jsonb)
  into v_students
  from public.shorof_class_members m
  join public.shorof_classes c on c.id=m.class_id and c.teacher_id=auth.uid()
  join public.shorof_profiles p on p.id=m.student_id
  left join public.shorof_student_progress pr on pr.student_id=p.id
  left join public.shorof_student_streaks st on st.student_id=p.id
  where (p_class_id is null or c.id=p_class_id)
    and (coalesce(p_search,'')='' or p.full_name ilike '%'||p_search||'%' or p.email ilike '%'||p_search||'%');

  select coalesce(jsonb_agg(jsonb_build_object(
    'id',q.id,'student_id',q.student_id,'student_name',q.student_name,'game_id',q.game_id,
    'is_correct',q.is_correct,'points',q.points,'xp',q.xp,'activity_date',q.activity_date,'created_at',q.created_at
  ) order by q.created_at desc), '[]'::jsonb)
  into v_activities
  from (
    select a.id,a.student_id,p.full_name as student_name,a.game_id,a.is_correct,a.points,a.xp,a.activity_date,a.created_at
    from public.shorof_game_attempts a
    join public.shorof_profiles p on p.id=a.student_id
    join public.shorof_class_members m on m.student_id=a.student_id
    join public.shorof_classes c on c.id=m.class_id and c.teacher_id=auth.uid()
    where (p_class_id is null or c.id=p_class_id)
      and (p_game_id is null or a.game_id=p_game_id)
      and (p_from is null or a.activity_date>=p_from)
      and (p_to is null or a.activity_date<=p_to)
      and (coalesce(p_search,'')='' or p.full_name ilike '%'||p_search||'%')
    order by a.created_at desc limit 500
  ) q;

  select coalesce(jsonb_agg(jsonb_build_object(
    'student_id',g.student_id,'student_name',g.student_name,'game_id',g.game_id,
    'total_answered',g.total_answered,'total_correct',g.total_correct,'accuracy',g.accuracy,'score',g.score
  ) order by g.student_name,g.game_id), '[]'::jsonb)
  into v_game_stats
  from (
    select a.student_id,p.full_name as student_name,a.game_id,count(*)::int as total_answered,
      count(*) filter(where a.is_correct)::int as total_correct,
      round(100.0*count(*) filter(where a.is_correct)/nullif(count(*),0),1) as accuracy,
      coalesce(sum(a.points),0)::int as score
    from public.shorof_game_attempts a
    join public.shorof_profiles p on p.id=a.student_id
    join public.shorof_class_members m on m.student_id=a.student_id
    join public.shorof_classes c on c.id=m.class_id and c.teacher_id=auth.uid()
    where (p_class_id is null or c.id=p_class_id)
      and (p_game_id is null or a.game_id=p_game_id)
      and (p_from is null or a.activity_date>=p_from)
      and (p_to is null or a.activity_date<=p_to)
      and (coalesce(p_search,'')='' or p.full_name ilike '%'||p_search||'%')
    group by a.student_id,p.full_name,a.game_id
  ) g;

  return jsonb_build_object('classes',v_classes,'students',v_students,'activities',v_activities,'student_game_stats',v_game_stats);
end;
$$;

-- Row Level Security: students see their own data; teachers only see assigned class members.
alter table public.shorof_profiles enable row level security;
alter table public.shorof_classes enable row level security;
alter table public.shorof_class_members enable row level security;
alter table public.shorof_student_progress enable row level security;
alter table public.shorof_student_streaks enable row level security;
alter table public.shorof_learning_days enable row level security;
alter table public.shorof_game_attempts enable row level security;
alter table public.shorof_streak_awards enable row level security;
alter table public.shorof_notification_preferences enable row level security;
alter table public.shorof_push_subscriptions enable row level security;
alter table public.shorof_notification_log enable row level security;

drop policy if exists shorof_profiles_read_self_or_teacher on public.shorof_profiles;
create policy shorof_profiles_read_self_or_teacher on public.shorof_profiles for select to authenticated
using (id=auth.uid() or public.shorof_is_teacher_of_student(id));
drop policy if exists shorof_profiles_update_self on public.shorof_profiles;
create policy shorof_profiles_update_self on public.shorof_profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());

drop policy if exists shorof_classes_read_assigned on public.shorof_classes;
create policy shorof_classes_read_assigned on public.shorof_classes for select to authenticated
using (teacher_id=auth.uid() or exists(select 1 from public.shorof_class_members m where m.class_id=id and m.student_id=auth.uid()));
drop policy if exists shorof_classes_insert_teacher on public.shorof_classes;
create policy shorof_classes_insert_teacher on public.shorof_classes for insert to authenticated
with check (teacher_id=auth.uid() and exists(select 1 from public.shorof_profiles p where p.id=auth.uid() and p.role='guru'));
drop policy if exists shorof_classes_update_teacher on public.shorof_classes;
create policy shorof_classes_update_teacher on public.shorof_classes for update to authenticated using (teacher_id=auth.uid()) with check (teacher_id=auth.uid());
drop policy if exists shorof_classes_delete_teacher on public.shorof_classes;
create policy shorof_classes_delete_teacher on public.shorof_classes for delete to authenticated using (teacher_id=auth.uid());

drop policy if exists shorof_members_read_self_or_teacher on public.shorof_class_members;
create policy shorof_members_read_self_or_teacher on public.shorof_class_members for select to authenticated
using (student_id=auth.uid() or exists(select 1 from public.shorof_classes c where c.id=class_id and c.teacher_id=auth.uid()));
drop policy if exists shorof_members_teacher_manage on public.shorof_class_members;
create policy shorof_members_teacher_manage on public.shorof_class_members for all to authenticated
using (exists(select 1 from public.shorof_classes c where c.id=class_id and c.teacher_id=auth.uid()))
with check (exists(select 1 from public.shorof_classes c where c.id=class_id and c.teacher_id=auth.uid()));

drop policy if exists shorof_progress_read_self_or_teacher on public.shorof_student_progress;
create policy shorof_progress_read_self_or_teacher on public.shorof_student_progress for select to authenticated
using (student_id=auth.uid() or public.shorof_is_teacher_of_student(student_id));
drop policy if exists shorof_progress_write_self on public.shorof_student_progress;

drop policy if exists shorof_streak_read_self_or_teacher on public.shorof_student_streaks;
create policy shorof_streak_read_self_or_teacher on public.shorof_student_streaks for select to authenticated
using (student_id=auth.uid() or public.shorof_is_teacher_of_student(student_id));
drop policy if exists shorof_days_read_self_or_teacher on public.shorof_learning_days;
create policy shorof_days_read_self_or_teacher on public.shorof_learning_days for select to authenticated
using (student_id=auth.uid() or public.shorof_is_teacher_of_student(student_id));
drop policy if exists shorof_attempts_read_self_or_teacher on public.shorof_game_attempts;
create policy shorof_attempts_read_self_or_teacher on public.shorof_game_attempts for select to authenticated
using (student_id=auth.uid() or public.shorof_is_teacher_of_student(student_id));
drop policy if exists shorof_awards_read_self_or_teacher on public.shorof_streak_awards;
create policy shorof_awards_read_self_or_teacher on public.shorof_streak_awards for select to authenticated
using (student_id=auth.uid() or public.shorof_is_teacher_of_student(student_id));

drop policy if exists shorof_preferences_self on public.shorof_notification_preferences;
create policy shorof_preferences_self on public.shorof_notification_preferences for all to authenticated
using (student_id=auth.uid()) with check (student_id=auth.uid());
drop policy if exists shorof_push_self on public.shorof_push_subscriptions;
create policy shorof_push_self on public.shorof_push_subscriptions for all to authenticated
using (student_id=auth.uid()) with check (student_id=auth.uid());

-- Restrict execution of sensitive RPCs to authenticated users.
revoke all on function public.shorof_is_teacher_of_student(uuid) from public, anon;
grant execute on function public.shorof_is_teacher_of_student(uuid) to authenticated;
revoke all on function public.shorof_ensure_my_profile() from public, anon;
grant execute on function public.shorof_ensure_my_profile() to authenticated;
revoke all on function public.shorof_sync_student_progress(jsonb) from public, anon;
grant execute on function public.shorof_sync_student_progress(jsonb) to authenticated;
revoke all on function public.shorof_import_legacy_streak(date[]) from public, anon;
grant execute on function public.shorof_import_legacy_streak(date[]) to authenticated;
revoke all on function public.shorof_record_learning_answer(text,boolean,integer,integer) from public, anon;
grant execute on function public.shorof_record_learning_answer(text,boolean,integer,integer) to authenticated;
revoke all on function public.shorof_create_class(text) from public, anon;
grant execute on function public.shorof_create_class(text) to authenticated;
revoke all on function public.shorof_join_class_by_code(text) from public, anon;
grant execute on function public.shorof_join_class_by_code(text) to authenticated;
revoke all on function public.shorof_teacher_dashboard(uuid,text,text,date,date) from public, anon;
grant execute on function public.shorof_teacher_dashboard(uuid,text,text,date,date) to authenticated;

-- Explicit grants; RLS policies below/above remain the row-level boundary.
grant select, update on public.shorof_profiles to authenticated;
grant select, insert, update, delete on public.shorof_classes to authenticated;
grant select, insert, update, delete on public.shorof_class_members to authenticated;
grant select on public.shorof_student_progress to authenticated;
grant select on public.shorof_student_streaks to authenticated;
grant select on public.shorof_learning_days to authenticated;
grant select on public.shorof_game_attempts to authenticated;
grant select on public.shorof_streak_awards to authenticated;
grant select, insert, update, delete on public.shorof_notification_preferences to authenticated;
grant select, insert, update, delete on public.shorof_push_subscriptions to authenticated;
revoke all on public.shorof_notification_log from anon, authenticated;
grant all on public.shorof_notification_log to service_role;

-- Existing tables such as kheewar_saves_v13 are intentionally untouched.
