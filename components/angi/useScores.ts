"use client";

import { useCallback } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";

/* Бүлгийн сорилын дүн энэ төхөөрөмж дээр хадгалагдана: "анги-бүлэг" → хамгийн сайн, сүүлийн дүн */
export type Score = { best: number; last: number; date: string; tries: number };
export type Scores = Record<string, Score>;

const isScores = (v: unknown): v is Scores => typeof v === "object" && v !== null && !Array.isArray(v);
const EMPTY: Scores = {};

export function useScores() {
  const [scores, setScores] = useLocalStorage<Scores>("angi-scores", EMPTY, isScores);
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
