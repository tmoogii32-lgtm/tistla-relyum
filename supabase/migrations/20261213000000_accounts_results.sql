-- Багш өөрийн и-мэйл (Gmail) + өөрийн нууц үгээр бүртгүүлнэ; бүртгүүлэхэд сургуулийн «багшийн бүртгэлийн код» шаардана
-- (хуучин нийтлэг нууц үгийн hash-ийг код болгон ашиглана → гадны хүн бүртгүүлж сурагчдын мэдээлэл харахгүй).
-- Багш сурагчдаа бүртгэж, сурагч бүрт 8 тэмдэгттэй нэвтрэх код үүснэ. Сурагч кодоороо нэвтэрч /angi сорил өгөхөд
-- дүн нь test_results-д хадгалагдана. Сурагчийн нэртэй дүнг зөвхөн тухайн сурагчийн багш болон админ харна;
-- нэгдсэн самбар (public_dashboard) нэргүй, 3-аас доош сурагчтай бүлгийг нуусан нэгтгэл л буцаана.

-- ---------- Сурагчийн нэвтрэх код, анги (түвшин) ----------
alter table public.students add column if not exists login_code text;
alter table public.students add column if not exists grade smallint;
do $$ begin
  alter table public.students add constraint students_login_code_check check (login_code ~ '^[A-HJ-NP-Z2-9]{8}$');
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.students add constraint students_grade_check check (grade between 6 and 9);
exception when duplicate_object then null; end $$;
create unique index if not exists students_login_code_key on public.students (login_code);
create index if not exists students_teacher_id_idx on public.students (teacher_id);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- I, O, 0, 1 орохгүй — андуурахгүй
create or replace function private.new_login_code() returns text
language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  c text;
begin
  loop
    c := '';
    for i in 1..8 loop
      c := c || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.students where login_code = c);
  end loop;
  return c;
end $$;

-- ---------- Сорилын дүн ----------
create table if not exists public.test_results (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references public.students (id) on delete cascade,
  teacher_id uuid references auth.users (id) on delete set null,
  grade smallint not null check (grade between 6 and 9),
  chapter text not null check (char_length(chapter) between 1 and 20),
  title text not null check (char_length(title) between 1 and 120),
  correct smallint not null,
  total smallint not null,
  pct smallint generated always as (round(correct * 100.0 / total)::smallint) stored,
  seconds integer check (seconds is null or seconds between 0 and 36000),
  created_at timestamptz not null default now(),
  check (total between 1 and 100 and correct between 0 and total)
);
create index if not exists test_results_student_idx on public.test_results (student_id, created_at);
create index if not exists test_results_teacher_idx on public.test_results (teacher_id);
alter table public.test_results enable row level security;
revoke all on public.test_results from anon;

drop policy if exists "results: own students or admin select" on public.test_results;
create policy "results: own students or admin select" on public.test_results
  for select to authenticated using (
    (select public.is_admin())
    or teacher_id = (select auth.uid())
    or exists (select 1 from public.students s where s.id = test_results.student_id and s.teacher_id = (select auth.uid()))
  );
drop policy if exists "results: own students or admin delete" on public.test_results;
create policy "results: own students or admin delete" on public.test_results
  for delete to authenticated using (
    (select public.is_admin())
    or exists (select 1 from public.students s where s.id = test_results.student_id and s.teacher_id = (select auth.uid()))
  );
-- Insert зөвхөн submit_test_result функцээр

-- ---------- Багш бүртгүүлэх (өөрийн нууц үгтэй) ----------
create or replace function public.teacher_register(p_email text, p_password text, p_invite text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_hash text;
  v_id uuid;
begin
  select hash into v_hash from private.teacher_password where id;
  if v_hash is null then raise exception 'not_configured' using errcode = 'P0001'; end if;
  if length(v_email) > 254 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'bad_email' using errcode = 'P0001';
  end if;
  if p_invite is null or extensions.crypt(p_invite, v_hash) <> v_hash then
    raise exception 'wrong_invite' using errcode = 'P0001';
  end if;
  if p_password is null or length(p_password) < 6 or length(p_password) > 72 then
    raise exception 'weak_password' using errcode = 'P0001';
  end if;
  if exists (select 1 from auth.users u where lower(u.email) = v_email) then
    raise exception 'already_registered' using errcode = 'P0001';
  end if;

  v_id := gen_random_uuid();
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(),
    '', '', '', ''
  );
  insert into auth.identities (user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
  values (
    v_id, v_id::text, 'email',
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true, 'phone_verified', false),
    now(), now(), now()
  );
end $$;
revoke all on function public.teacher_register(text, text, text) from public;
grant execute on function public.teacher_register(text, text, text) to anon, authenticated;

-- Хуучин «нийтлэг нууц үгээр нэвтрэх» функц бүртгэлтэй багшийн нууц үгийг дарж бичдэг байсан —
-- одоо багш бүр өөрийн нууц үгтэй тул зөвхөн бүртгэлгүй и-мэйлд бүртгэл үүсгэнэ, байгаа бүртгэлд хүрэхгүй.
create or replace function public.teacher_prepare_login(p_email text, p_password text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from auth.users u where lower(u.email) = lower(trim(coalesce(p_email, '')))) then
    return;
  end if;
  perform public.teacher_register(p_email, p_password, p_password);
end $$;

-- Админ: багшийн бүртгэлийн кодыг солино (багш нарын нууц үгэнд хүрэхгүй)
create or replace function public.admin_set_teacher_password(p_password text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_password is null or length(p_password) < 4 then raise exception 'too_short' using errcode = 'P0001'; end if;
  insert into private.teacher_password (id, hash) values (true, extensions.crypt(p_password, extensions.gen_salt('bf', 10)))
  on conflict (id) do update set hash = excluded.hash, updated_at = now();
end $$;

-- Админ: нууц үгээ мартсан багшид шинэ нууц үг тохируулна
create or replace function public.admin_reset_password(p_user uuid, p_password text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_password is null or length(p_password) < 6 then raise exception 'weak_password' using errcode = 'P0001'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')),
         email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
   where id = p_user;
end $$;
revoke all on function public.admin_reset_password(uuid, text) from public, anon;
grant execute on function public.admin_reset_password(uuid, text) to authenticated;

-- ---------- Багш сурагчдаа бүртгэх, код олгох ----------
create or replace function public.teacher_add_students(p_cls text, p_grade smallint, p_names text[])
returns table (id text, name text, cls text, grade smallint, login_code text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  c text := trim(coalesce(p_cls, ''));
  n text;
begin
  if auth.uid() is null then raise exception 'forbidden' using errcode = '42501'; end if;
  if char_length(c) not between 1 and 10 then raise exception 'invalid_class' using errcode = 'P0001'; end if;
  if p_grade is not null and p_grade not between 6 and 9 then raise exception 'invalid_grade' using errcode = 'P0001'; end if;
  if cardinality(p_names) not between 1 and 60 then raise exception 'invalid_names' using errcode = 'P0001'; end if;
  foreach n in array p_names loop
    n := regexp_replace(trim(coalesce(n, '')), '\s+', ' ', 'g');
    continue when n = '';
    if char_length(n) > 60 then raise exception 'invalid_names' using errcode = 'P0001'; end if;
    return query
      insert into public.students as s (teacher_id, name, cls, grade, login_code)
      values (auth.uid(), n, c, p_grade, private.new_login_code())
      returning s.id, s.name, s.cls, s.grade, s.login_code;
  end loop;
end $$;
revoke all on function public.teacher_add_students(text, smallint, text[]) from public, anon;
grant execute on function public.teacher_add_students(text, smallint, text[]) to authenticated;

-- Байгаа сурагчид код олгох / шинэчлэх (эзэнгүй сурагчийг энэ багшид оноож авна)
create or replace function public.issue_login_code(p_student text, p_grade smallint default null) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_code text := private.new_login_code();
begin
  if auth.uid() is null then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_grade is not null and p_grade not between 6 and 9 then raise exception 'invalid_grade' using errcode = 'P0001'; end if;
  update public.students
     set login_code = v_code,
         teacher_id = coalesce(teacher_id, auth.uid()),
         grade = coalesce(p_grade, grade)
   where id = p_student
     and (teacher_id is null or teacher_id = auth.uid() or public.is_admin());
  if not found then raise exception 'forbidden' using errcode = '42501'; end if;
  return v_code;
end $$;
revoke all on function public.issue_login_code(text, smallint) from public, anon;
grant execute on function public.issue_login_code(text, smallint) to authenticated;

-- ---------- Сурагч кодоор нэвтрэх, дүнгээ илгээх, өөрийн дүнгээ харах ----------
create or replace function public.student_login(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', s.name, 'cls', s.cls, 'grade', s.grade)
    from public.students s
   where s.login_code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
$$;

create or replace function public.submit_test_result(
  p_code text, p_grade smallint, p_chapter text, p_title text, p_correct smallint, p_total smallint, p_seconds integer
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  s record;
begin
  select id, teacher_id into s from public.students
   where login_code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if not found then raise exception 'bad_code' using errcode = 'P0001'; end if;
  if (select count(*) from public.test_results r where r.student_id = s.id and r.created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'too_many' using errcode = 'P0001';
  end if;
  insert into public.test_results (student_id, teacher_id, grade, chapter, title, correct, total, seconds)
  values (s.id, s.teacher_id, p_grade, left(trim(p_chapter), 20), left(trim(p_title), 120), p_correct, p_total, p_seconds);
end $$;

create or replace function public.student_results(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'grade', r.grade, 'chapter', r.chapter, 'title', r.title, 'correct', r.correct, 'total', r.total,
           'pct', r.pct, 'seconds', r.seconds, 'created_at', r.created_at) order by r.created_at desc), '[]'::jsonb)
    from public.test_results r
    join public.students s on s.id = r.student_id
   where s.login_code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
$$;

revoke all on function public.student_login(text) from public;
revoke all on function public.submit_test_result(text, smallint, text, text, smallint, smallint, integer) from public;
revoke all on function public.student_results(text) from public;
grant execute on function public.student_login(text) to anon, authenticated;
grant execute on function public.submit_test_result(text, smallint, text, text, smallint, smallint, integer) to anon, authenticated;
grant execute on function public.student_results(text) to anon, authenticated;

-- ---------- Нэгдсэн самбар: нэргүй, 3-аас доош сурагчтай бүлгийг нуусан нэгтгэл (хүн бүр харна) ----------
create or replace function public.public_dashboard() returns jsonb
language sql stable security definer set search_path = '' as $$
  with r as (select tr.*, s.cls from public.test_results tr join public.students s on s.id = tr.student_id)
  select jsonb_build_object(
    'students', (select count(distinct student_id) from r),
    'tests', (select count(*) from r),
    'avg', (select round(avg(pct))::int from r),
    'teachers', (select count(distinct teacher_id) from r),
    'by_grade', coalesce((select jsonb_agg(g order by g->>'grade') from (
        select jsonb_build_object('grade', grade, 'students', count(distinct student_id), 'tests', count(*), 'avg', round(avg(pct))::int,
               'mastered', round(100.0 * count(*) filter (where pct >= 80) / count(*))::int) g
          from r group by grade having count(distinct student_id) >= 3) x), '[]'::jsonb),
    'by_chapter', coalesce((select jsonb_agg(g) from (
        select jsonb_build_object('grade', grade, 'chapter', chapter, 'title', max(title), 'students', count(distinct student_id),
               'tests', count(*), 'avg', round(avg(pct))::int) g
          from r group by grade, chapter having count(distinct student_id) >= 3) x), '[]'::jsonb),
    'by_class', coalesce((select jsonb_agg(g order by g->>'cls') from (
        select jsonb_build_object('cls', cls, 'students', count(distinct student_id), 'tests', count(*), 'avg', round(avg(pct))::int) g
          from r group by cls having count(distinct student_id) >= 3) x), '[]'::jsonb),
    'by_week', coalesce((select jsonb_agg(g order by g->>'week') from (
        select jsonb_build_object('week', to_char(date_trunc('week', created_at at time zone 'Asia/Ulaanbaatar'), 'YYYY-MM-DD'),
               'tests', count(*), 'avg', round(avg(pct))::int) g
          from r where created_at > now() - interval '12 weeks'
         group by date_trunc('week', created_at at time zone 'Asia/Ulaanbaatar') having count(distinct student_id) >= 3) x), '[]'::jsonb)
  )
  from (select 1) one;
$$;
revoke all on function public.public_dashboard() from public;
grant execute on function public.public_dashboard() to anon, authenticated;
