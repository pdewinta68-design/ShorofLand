-- Shorofland: student-only mode.
-- Retains each student's own progress, streaks, attempts, awards and private notifications.
-- Existing class tables/data are retained but made inaccessible to anon/authenticated users.
begin;

-- Convert existing teacher profiles into ordinary student profiles; no auth account is deleted.
drop trigger if exists shorof_profile_role_guard on public.shorof_profiles;
update public.shorof_profiles set role='siswa', class_name='', subject='' where role <> 'siswa';
alter table public.shorof_profiles drop constraint if exists shorof_profiles_role_check;
alter table public.shorof_profiles add constraint shorof_profiles_role_check check (role = 'siswa');
create trigger shorof_profile_role_guard before update on public.shorof_profiles
  for each row execute function public.shorof_guard_profile_role();

-- Remove every policy that allowed a teacher to read another student's records.
drop policy if exists shorof_profiles_read_self_or_teacher on public.shorof_profiles;
drop policy if exists shorof_profiles_read_self_only on public.shorof_profiles;
create policy shorof_profiles_read_self_only on public.shorof_profiles
  for select to authenticated using (id = auth.uid());

drop policy if exists shorof_progress_read_self_or_teacher on public.shorof_student_progress;
drop policy if exists shorof_progress_read_self_only on public.shorof_student_progress;
create policy shorof_progress_read_self_only on public.shorof_student_progress
  for select to authenticated using (student_id = auth.uid());

drop policy if exists shorof_streak_read_self_or_teacher on public.shorof_student_streaks;
drop policy if exists shorof_streak_read_self_only on public.shorof_student_streaks;
create policy shorof_streak_read_self_only on public.shorof_student_streaks
  for select to authenticated using (student_id = auth.uid());

drop policy if exists shorof_days_read_self_or_teacher on public.shorof_learning_days;
drop policy if exists shorof_days_read_self_only on public.shorof_learning_days;
create policy shorof_days_read_self_only on public.shorof_learning_days
  for select to authenticated using (student_id = auth.uid());

drop policy if exists shorof_attempts_read_self_or_teacher on public.shorof_game_attempts;
drop policy if exists shorof_attempts_read_self_only on public.shorof_game_attempts;
create policy shorof_attempts_read_self_only on public.shorof_game_attempts
  for select to authenticated using (student_id = auth.uid());

drop policy if exists shorof_awards_read_self_or_teacher on public.shorof_streak_awards;
drop policy if exists shorof_awards_read_self_only on public.shorof_streak_awards;
create policy shorof_awards_read_self_only on public.shorof_streak_awards
  for select to authenticated using (student_id = auth.uid());

-- Disable class rosters and join-code access. Data is retained, not deleted.
drop policy if exists shorof_classes_read_assigned on public.shorof_classes;
drop policy if exists shorof_classes_insert_teacher on public.shorof_classes;
drop policy if exists shorof_classes_update_teacher on public.shorof_classes;
drop policy if exists shorof_classes_delete_teacher on public.shorof_classes;
drop policy if exists shorof_members_read_self_or_teacher on public.shorof_class_members;
drop policy if exists shorof_members_teacher_manage on public.shorof_class_members;
revoke all on public.shorof_classes from anon, authenticated;
revoke all on public.shorof_class_members from anon, authenticated;

-- Remove teacher-only RPC endpoints from the public API.
drop function if exists public.shorof_teacher_dashboard(uuid, text, text, date, date);
drop function if exists public.shorof_create_class(text);
drop function if exists public.shorof_join_class_by_code(text);
drop function if exists public.shorof_is_teacher_of_student(uuid);
alter table public.shorof_profiles drop column if exists last_login_at;

-- No teacher digest preference remains. Student email/push preferences are retained.
alter table public.shorof_notification_preferences drop column if exists teacher_digest;

commit;
