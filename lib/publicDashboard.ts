"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

/* public_dashboard RPC — нэргүй нэгдсэн дүн. /dun болон нүүр хуудас хоёулаа хэрэглэнэ. */

export type Agg = { students: number; tests: number; avg: number };
export type TaskLevel = { level: number; tasks: number; students: number; avg: number; passed: number };
export type TaskTopic = { topic: string; tasks: number; students: number; avg: number };
export type TaskWeek = { week: string; tasks: number; students: number; avg: number };
export type BoardRow = {
  /** Нийтийн код — нэвтрэх кодоос тусдаа, нэр огт ирэхгүй */
  code: string;
  cls: string;
  grade: number | null;
  tests: number;
  test_avg: number | null;
  tasks: number;
  task_avg: number | null;
  diag: number | null;
};
export type Dash = {
  students: number;
  tests: number;
  avg: number | null;
  teachers: number;
  by_grade: (Agg & { grade: number; mastered: number })[];
  by_chapter: (Agg & { grade: number; chapter: string; title: string })[];
  by_class: (Agg & { cls: string })[];
  by_week: { week: string; tests: number; avg: number }[];
  /** Т1–Т4 даалгавар (шинэ migration-ы дараа ирнэ) */
  tasks?: { total: number; students: number; avg: number | null; passed: number | null; by_level: TaskLevel[]; by_topic: TaskTopic[]; by_week: TaskWeek[] };
  board?: BoardRow[];
};

export const LEVELS = ["Т1 · Суурь", "Т2 · Дунд", "Т3 · Ахисан", "Т4 · Гүнзгий"] as const;

export function usePublicDashboard() {
  const [d, setD] = useState<Dash | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const { data, error } = await getSupabase().rpc("public_dashboard");
        if (!live) return;
        if (error) setError(true);
        else setD(data as Dash);
      } catch {
        if (live) setError(true);
      }
    })();
    return () => {
      live = false;
    };
  }, []);
  return { d, error };
}
