"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchAll } from "@/components/hotsrogdol/useTracker";
import { getSupabase } from "@/lib/supabase";

/* Багшийн хуудасны өгөгдөл (Supabase):
   - сурагчид: багш — өөрийн сурагчид, админ — бүх сурагч
   - сорилын дүн (test_results): RLS-ээр багш зөвхөн өөрийн сурагчдынхыг, админ бүгдийг харна
   - админд: багш нарын и-мэйл (admin_teachers) — багшаар шүүхэд */

export type ClassStudent = {
  id: string;
  name: string;
  cls: string;
  grade: number | null;
  login_code: string | null;
  teacher_id: string | null;
  created_at: string;
  /** Нийтийн самбарт харагдах код */
  public_code: string | null;
  parent_token: string | null;
};
/** Т1–Т4 даалгавар ба оношлох сорилын бүлгийн дүн (records, 5-аас) */
export type TaskRow = { student_id: string; task: string; level: string; score: number; created_at: string };
export type TestResult = {
  id: string;
  student_id: string;
  teacher_id: string | null;
  grade: number;
  chapter: string;
  title: string;
  correct: number;
  total: number;
  pct: number;
  seconds: number | null;
  created_at: string;
};
export type TeacherInfo = { id: string; email: string };

const STUDENT_COLS = "id,name,cls,grade,login_code,teacher_id,created_at,public_code,parent_token";

export function useClassData(uid: string | null, isAdmin: boolean) {
  const [students, setStudents] = useState<ClassStudent[]>([]);
  const [results, setResults] = useState<TestResult[]>([]);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [teachers, setTeachers] = useState<TeacherInfo[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    if (!uid) return;
    let live = true;
    (async () => {
      try {
        const [st, rs, tk] = await Promise.all([
          fetchAll<ClassStudent>("students", STUDENT_COLS, isAdmin ? undefined : uid),
          fetchAll<TestResult>("test_results", "id,student_id,teacher_id,grade,chapter,title,correct,total,pct,seconds,created_at"),
          fetchAll<TaskRow>("records", "student_id,task,level,score,created_at"),
        ]);
        let ts: TeacherInfo[] = [];
        if (isAdmin) {
          const { data } = await getSupabase().rpc("admin_teachers");
          ts = ((data as TeacherInfo[] | null) ?? []).map((t) => ({ id: t.id, email: t.email }));
        }
        if (!live) return;
        setStudents(st);
        setResults(rs);
        const ids = new Set(st.map((x) => x.id));
        setTasks(tk.filter((x) => ids.has(x.student_id)));
        setTeachers(ts);
        setStatus("ready");
      } catch {
        if (live) setStatus("error");
      }
    })();
    return () => {
      live = false;
    };
  }, [uid, isAdmin, version]);

  return { students, results, tasks, teachers, status, reload, setStudents };
}

/** Ангийн нэрээр эрэмбэлэх (6а, 6б, 7а …) */
export const byClassName = (a: string, b: string) => a.localeCompare(b, "mn", { numeric: true });

/** Ангийн нэрээс түвшин (7б → 7) */
export function gradeFromClass(cls: string): number | null {
  const m = /^\s*([6-9])/.exec(cls);
  return m ? Number(m[1]) : null;
}

/** Олон сурагчийг нэг дор бүртгэж, код олгоно (teacher_add_students) */
export async function addStudents(cls: string, grade: number | null, names: string[]) {
  const { data, error } = await getSupabase().rpc("teacher_add_students", { p_cls: cls, p_grade: grade, p_names: names });
  if (error) throw error;
  return data as ClassStudent[];
}

/** Сурагчид шинэ код олгоно (эзэнгүй сурагчийг өөрийн болгоно) */
export async function issueCode(studentId: string, grade: number | null) {
  const { data, error } = await getSupabase().rpc("issue_login_code", { p_student: studentId, p_grade: grade });
  if (error) throw error;
  return data as string;
}

/** Нэр, ангиар хайж, багшгүй (сорил кодгүй өгсөн) сурагчдыг олох */
export async function fetchUnassigned(cls: string) {
  const { data, error } = await getSupabase()
    .from("students")
    .select(STUDENT_COLS)
    .is("teacher_id", null)
    .ilike("cls", cls.trim())
    .order("name");
  if (error) throw error;
  return data as ClassStudent[];
}
