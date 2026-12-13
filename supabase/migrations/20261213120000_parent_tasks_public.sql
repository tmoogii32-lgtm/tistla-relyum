-- 1) Эцэг эхийн холбоос (20261123000000_parent_report.sql-ийн parent_token) + хүүхдийн кодоор нэвтрэх
-- 2) Сурагч кодоороо Т1–Т4 даалгавар бодоход дүн нь records хүснэгтэд багшийнх нь нэр дээр орно
-- 3) Нийтэд харагдах нууц биш код (public_code) — нэгдсэн самбарт сурагчийг нэрээр биш кодоор харуулна
-- 4) public_dashboard: даалгаврын нэгтгэл (түвшин, сэдэв, долоо хоног) ба сурагч бүрийн кодтой самбар
-- Байгаа мөрүүдэд зөвхөн шинэ багана нэмнэ — өгөгдөл устгахгүй.

-- ---------- Эцэг эхийн токен ----------
alter table public.students add column if not exists parent_token uuid not null default gen_random_uuid();
create unique index if not exists students_parent_token_key on public.students (parent_token);

-- ---------- Нийтэд харагдах код (нэвтрэх кодоос тусдаа, нэвтрэхэд ашиглагдахгүй) ----------
alter table public.students add column if not exists public_code text;
update public.students set public_code = upper(substr(md5(gen_random_uuid()::text), 1, 6)) where public_code is null;
alter table public.students alter column public_code set default upper(substr(md5(gen_random_uuid()::text), 1, 6));
alter table public.students alter column public_code set not null;
create unique index if not exists students_public_code_key on public.students (public_code);

-- ---------- Сурагчийн бүрэн тайлан (эцэг эх, сурагч өөрөө) ----------
create or replace function private.student_report(p_student text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'name', s.name,
    'cls', s.cls,
    'grade', s.grade,
    'public_code', s.public_code,
    'records', coalesce((
      select jsonb_agg(jsonb_build_object('task', r.task, 'level', r.level, 'score', r.score, 'date', r.date, 'created_at', r.created_at)
                       order by r.created_at)
      from public.records r where r.student_id = s.id
    ), '[]'::jsonb),
    'diag', coalesce((
      select jsonb_agg(jsonb_build_object('answers', d.answers, 'self', d.self, 'date', d.date) order by d.created_at)
      from public.diag_submissions d where d.student_id = s.id
    ), '[]'::jsonb),
    'tests', coalesce((
      select jsonb_agg(jsonb_build_object('grade', t.grade, 'chapter', t.chapter, 'title', t.title, 'correct', t.correct,
                                          'total', t.total, 'pct', t.pct, 'created_at', t.created_at) order by t.created_at)
      from public.test_results t where t.student_id = s.id
    ), '[]'::jsonb)
  )
  from public.students s where s.id = p_student;
$$;
revoke all on function private.student_report(text) from public;

create or replace function public.parent_report(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  tok uuid;
  sid text;
begin
  begin
    tok := p_token::uuid;
  exception when invalid_text_representation then
    return null;
  end;
  select id into sid from public.students where parent_token = tok;
  if sid is null then return null; end if;
  return private.student_report(sid);
end $$;

-- Эцэг эх хүүхдийнхээ нэвтрэх кодоор
create or replace function public.parent_report_by_code(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  sid text;
begin
  select id into sid from public.students
   where login_code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if sid is null then return null; end if;
  return private.student_report(sid);
end $$;

revoke all on function public.parent_report(text) from public;
revoke all on function public.parent_report_by_code(text) from public;
grant execute on function public.parent_report(text) to anon, authenticated;
grant execute on function public.parent_report_by_code(text) to anon, authenticated;

-- ---------- Сурагч кодоор Т1–Т4 даалгаврын дүн илгээх ----------
create or replace function public.submit_task_result(p_code text, p_task text, p_level smallint, p_score smallint, p_date date)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  s record;
  d date := coalesce(p_date, current_date);
  lvl text;
begin
  select id, teacher_id into s from public.students
   where login_code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if not found then raise exception 'bad_code' using errcode = 'P0001'; end if;
  if p_level is null or p_level not between 0 and 3 then raise exception 'invalid_level' using errcode = 'P0001'; end if;
  if p_score is null or p_score not between 0 and 5 then raise exception 'invalid_score' using errcode = 'P0001'; end if;
  if char_length(trim(coalesce(p_task, ''))) not between 1 and 200 then raise exception 'invalid_task' using errcode = 'P0001'; end if;
  if (select count(*) from public.records r where r.student_id = s.id and r.created_at > now() - interval '10 minutes') >= 60 then
    raise exception 'too_many' using errcode = 'P0001';
  end if;
  if d not between current_date - 1 and current_date + 1 then d := current_date; end if;
  lvl := (array['Суурь', 'Дунд', 'Ахисан', 'Гүнзгий'])[p_level + 1];
  insert into public.records (teacher_id, student_id, task, level, score, date)
  values (s.teacher_id, s.id, trim(p_task), lvl, p_score, d);
end $$;
revoke all on function public.submit_task_result(text, text, smallint, smallint, date) from public;
grant execute on function public.submit_task_result(text, text, smallint, smallint, date) to anon, authenticated;

-- ---------- Нэгдсэн самбар: сорил + даалгавар + сурагч бүр кодоор ----------
create or replace function public.public_dashboard() returns jsonb
language sql stable security definer set search_path = '' as $$
  with r as (select tr.*, s.cls from public.test_results tr join public.students s on s.id = tr.student_id),
  t as (
    select rc.*, s.cls, split_part(rc.task, ' · ', 1) as topic,
           array_position(array['Суурь', 'Дунд', 'Ахисан', 'Гүнзгий'], rc.level) - 1 as lvl
      from public.records rc join public.students s on s.id = rc.student_id
     where rc.level <> 'Онош'
  ),
  dg as (
    select rc.student_id, round(avg(rc.score) * 20)::int as pct
      from public.records rc where rc.level = 'Онош' group by rc.student_id
  )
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
         group by date_trunc('week', created_at at time zone 'Asia/Ulaanbaatar') having count(distinct student_id) >= 3) x), '[]'::jsonb),
    'tasks', jsonb_build_object(
      'total', (select count(*) from t),
      'students', (select count(distinct student_id) from t),
      'avg', (select round(avg(score) * 20)::int from t),
      'passed', (select round(100.0 * count(*) filter (where score >= 4) / nullif(count(*), 0))::int from t),
      'by_level', coalesce((select jsonb_agg(g order by (g->>'level')::int) from (
          select jsonb_build_object('level', lvl, 'tasks', count(*), 'students', count(distinct student_id),
                 'avg', round(avg(score) * 20)::int, 'passed', round(100.0 * count(*) filter (where score >= 4) / count(*))::int) g
            from t where lvl is not null group by lvl) x), '[]'::jsonb),
      'by_topic', coalesce((select jsonb_agg(g order by (g->>'tasks')::int desc) from (
          select jsonb_build_object('topic', topic, 'tasks', count(*), 'students', count(distinct student_id), 'avg', round(avg(score) * 20)::int) g
            from t group by topic having count(distinct student_id) >= 3 order by count(*) desc limit 10) x), '[]'::jsonb),
      'by_week', coalesce((select jsonb_agg(g order by g->>'week') from (
          select jsonb_build_object('week', to_char(date_trunc('week', created_at at time zone 'Asia/Ulaanbaatar'), 'YYYY-MM-DD'),
                 'tasks', count(*), 'students', count(distinct student_id), 'avg', round(avg(score) * 20)::int) g
            from t where created_at > now() - interval '12 weeks'
           group by date_trunc('week', created_at at time zone 'Asia/Ulaanbaatar')) x), '[]'::jsonb)
    ),
    -- Сурагч бүр: нэргүй, зөвхөн нийтийн код + анги
    'board', coalesce((select jsonb_agg(b order by b->>'cls', b->>'code') from (
        select jsonb_build_object(
                 'code', s.public_code, 'cls', s.cls, 'grade', s.grade,
                 'tests', (select count(*) from public.test_results x where x.student_id = s.id),
                 'test_avg', (select round(avg(pct))::int from public.test_results x where x.student_id = s.id),
                 'tasks', (select count(*) from public.records x where x.student_id = s.id and x.level <> 'Онош'),
                 'task_avg', (select round(avg(score) * 20)::int from public.records x where x.student_id = s.id and x.level <> 'Онош'),
                 'diag', (select pct from dg where dg.student_id = s.id)) b
          from public.students s
         where exists (select 1 from public.test_results x where x.student_id = s.id)
            or exists (select 1 from public.records x where x.student_id = s.id)
         limit 1000) y), '[]'::jsonb)
  )
  from (select 1) one;
$$;
revoke all on function public.public_dashboard() from public;
grant execute on function public.public_dashboard() to anon, authenticated;
