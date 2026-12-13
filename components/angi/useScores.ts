"use client";

import { useCallback, useEffect } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { mergeServerScores, type Scores } from "@/lib/archive";
import { fetchStudentResults, useStudent } from "@/lib/studentSession";

/* Бүлгийн сорилын дүн: "анги-бүлэг" → хамгийн сайн, сүүлийн дүн.
   Төхөөрөмж дээр хадгалагдахаас гадна кодоор нэвтэрсэн сурагчийн серверт хадгалсан дүн (test_results) нэгтгэгдэнэ —
   өөр утас, компьютерээс нэвтэрсэн ч дүн нь харагдана. */
export type { Score, Scores } from "@/lib/archive";

const isScores = (v: unknown): v is Scores => typeof v === "object" && v !== null && !Array.isArray(v);
const EMPTY: Scores = {};

export function useScores() {
  const [scores, setScores] = useLocalStorage<Scores>("angi-scores", EMPTY, isScores);
  const code = useStudent()?.code ?? null;
  useEffect(() => {
    if (!code) return;
    let live = true;
    void fetchStudentResults().then((rs) => {
      if (live && rs?.length) setScores((prev) => mergeServerScores(prev, rs));
    });
    return () => {
      live = false;
    };
  }, [code, setScores]);
  const save = useCallback(
    (key: string, pct: number) =>
      setScores((prev) => {
        const old = prev[key];
        const date = new Date().toISOString().slice(0, 10);
        return { ...prev, [key]: { best: Math.max(old?.best ?? 0, pct), last: pct, date, tries: (old?.tries ?? 0) + 1 } };
      }),
    [setScores],
  );
  return { scores, save };
}
