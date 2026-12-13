"use client";

import { useSyncExternalStore } from "react";
import { getSupabase } from "@/lib/supabase";

/* Сурагчийн нэвтрэлт — багшийн олгосон 8 тэмдэгттэй кодоор (Supabase Auth биш).
   Код + нэр, анги энэ браузерт (localStorage) хадгалагдана. Сорил дуусахад дүн нь
   submit_test_result функцээр сурагчийн багшид очно. */

export type StudentProfile = { code: string; name: string; cls: string; grade: number | null };
export type StudentResult = {
  grade: number;
  chapter: string;
  title: string;
  correct: number;
  total: number;
  pct: number;
  seconds: number | null;
  created_at: string;
};

const KEY = "suragch-session";
const listeners = new Set<() => void>();
let cache: StudentProfile | null | undefined;

export const normalizeCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");

function read(): StudentProfile | null {
  if (cache !== undefined) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as StudentProfile | null;
    cache = v && typeof v.code === "string" && typeof v.name === "string" ? v : null;
  } catch {
    cache = null;
  }
  return cache;
}

function write(p: StudentProfile | null) {
  cache = p;
  try {
    if (p) localStorage.setItem(KEY, JSON.stringify(p));
    else localStorage.removeItem(KEY);
  } catch {
    /* хувийн горим — зөвхөн санах ойд */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = undefined;
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Нэвтэрсэн сурагч (null — нэвтрээгүй) */
export function useStudent() {
  return useSyncExternalStore(subscribe, read, () => null);
}

/** Кодоор нэвтрэх. Алдаа бол мессеж, амжилттай бол null */
export async function studentSignIn(raw: string): Promise<string | null> {
  const code = normalizeCode(raw);
  if (code.length !== 8) return "Код 8 тэмдэгттэй байна (жишээ нь: K7MP-Q2XA).";
  const { data, error } = await getSupabase().rpc("student_login", { p_code: code });
  if (error) return "Холбогдож чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.";
  if (!data) return "Ийм код олдсонгүй. Багшаасаа кодоо дахин шалгана уу.";
  const d = data as { name: string; cls: string; grade: number | null };
  write({ code, name: d.name, cls: d.cls, grade: d.grade ?? null });
  return null;
}

export const studentSignOut = () => write(null);

/** Сорилын дүнг багшид илгээх. Амжилттай бол true */
export async function submitStudentResult(r: {
  grade: number;
  chapter: string;
  title: string;
  correct: number;
  total: number;
  seconds?: number | null;
}): Promise<boolean> {
  const s = read();
  if (!s) return false;
  const { error } = await getSupabase().rpc("submit_test_result", {
    p_code: s.code,
    p_grade: r.grade,
    p_chapter: r.chapter,
    p_title: r.title,
    p_correct: r.correct,
    p_total: r.total,
    p_seconds: r.seconds ?? null,
  });
  if (error?.message === "bad_code") write(null); // багш кодыг шинэчилсэн
  return !error;
}

/** Т1–Т4 даалгаврын дүнг (5-аас) багшид илгээх — records хүснэгтэд сурагчийн нэр дээр орно */
export async function submitTaskResult(r: { task: string; level: number; score: number; date: string }): Promise<boolean> {
  const s = read();
  if (!s) return false;
  const { error } = await getSupabase().rpc("submit_task_result", {
    p_code: s.code,
    p_task: r.task,
    p_level: r.level,
    p_score: r.score,
    p_date: r.date,
  });
  if (error?.message === "bad_code") write(null);
  return !error;
}

export async function fetchStudentResults(): Promise<StudentResult[] | null> {
  const s = read();
  if (!s) return null;
  const { data, error } = await getSupabase().rpc("student_results", { p_code: s.code });
  if (error) return null;
  return (data as StudentResult[]) ?? [];
}

/** K7MPQ2XA → K7MP-Q2XA (уншихад хялбар) */
export const prettyCode = (code: string | null | undefined) => (code ? `${code.slice(0, 4)}-${code.slice(4)}` : "—");
