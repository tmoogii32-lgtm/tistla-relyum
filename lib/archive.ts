/* Архив: сурагчийн серверт хадгалагдсан дүнгээр энэ төхөөрөмжийн явцыг нөхнө.
   Утас, компьютер сольсон ч кодоороо нэвтрэхэд өмнөх дүн, нээгдсэн түвшин буцаж ирнэ. */

import { TASK_PASS, TASKS_PER_LEVEL, TOPICS } from "@/lib/problems";
import type { StudentResult } from "@/lib/studentSession";
import { topicProgress, type ProgressStore } from "@/lib/taskProgress";

export type Score = { best: number; last: number; date: string; tries: number };
export type Scores = Record<string, Score>;

/** Серверийн бүлгийн сорилын дүнг (test_results) төхөөрөмжийн дүнтэй нэгтгэнэ */
export function mergeServerScores(prev: Scores, results: StudentResult[]): Scores {
  const server: Scores = {};
  for (const r of [...results].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const key = `${r.grade}-${r.chapter === "ulsyn" ? "exam" : r.chapter}`;
    const old = server[key];
    server[key] = { best: Math.max(old?.best ?? 0, r.pct), last: r.pct, date: r.created_at.slice(0, 10), tries: (old?.tries ?? 0) + 1 };
  }
  let changed = false;
  const out: Scores = { ...prev };
  for (const [key, s] of Object.entries(server)) {
    const l = prev[key];
    const merged: Score = l
      ? { best: Math.max(l.best, s.best), last: l.date > s.date ? l.last : s.last, date: l.date > s.date ? l.date : s.date, tries: Math.max(l.tries, s.tries) }
      : s;
    if (!l || l.best !== merged.best || l.tries !== merged.tries || l.date !== merged.date) {
      out[key] = merged;
      changed = true;
    }
  }
  return changed ? out : prev;
}

type TaskRecord = { task: string; level: string; score: number };
const LEVEL_NAMES = ["Суурь", "Дунд", "Ахисан", "Гүнзгий"];

/** Серверийн Т1–Т4 даалгаврын бичлэгээр (records) сурагчийн явцыг сэргээнэ — төхөөрөмжийнхөөс бага бол хөндөхгүй */
export function mergeServerProgress(store: ProgressStore, sid: string, records: TaskRecord[]): ProgressStore {
  const byTitle = new Map(TOPICS.map((t) => [t.title, t.id]));
  const acc = new Map<string, number[]>();
  for (const r of records) {
    const level = LEVEL_NAMES.indexOf(r.level);
    const m = /^(.*) · Даалгавар (\d+)$/.exec(r.task.trim());
    if (level < 0 || !m) continue;
    const topicId = byTitle.get(m[1]);
    const task = Number(m[2]) - 1;
    if (!topicId || task < 0 || task >= TASKS_PER_LEVEL) continue;
    // Сервер дээрх бичлэг бүрийг тооцоод төхөөрөмжийнхтэй хамгийн ихээр нь нэгтгэнэ
    const key = `${topicId}|${level}|${task}`;
    acc.set(key, [...(acc.get(key) ?? []), r.score]);
  }
  let next = store;
  for (const [key, scores] of acc) {
    const [topicId, l, t] = key.split("|");
    const level = Number(l);
    const task = Number(t);
    const tp = topicProgress(next, sid, topicId);
    const cur = tp[level][task];
    const srv = {
      attempts: scores.length,
      best: Math.max(...scores),
      passed: scores.some((s) => s >= TASK_PASS),
      solved: scores.length * 5,
      correct: scores.reduce((a, b) => a + b, 0),
    };
    const merged = {
      attempts: Math.max(cur.attempts, srv.attempts),
      best: Math.max(cur.best, srv.best),
      passed: cur.passed || srv.passed,
      solved: Math.max(cur.solved, srv.solved),
      correct: Math.max(cur.correct, srv.correct),
    };
    if (JSON.stringify(merged) === JSON.stringify(cur)) continue;
    tp[level][task] = merged;
    next = { ...next, [sid]: { ...next[sid], [topicId]: tp } };
  }
  return next;
}
