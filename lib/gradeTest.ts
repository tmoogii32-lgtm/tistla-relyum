/* Бүлгийн сорил үүсгэх: генераторуудыг ээлжлэн, хөнгөнөөс хүнд рүү эрэмбэлж,
   сүүлийн 2 бодлогыг (боломжтой бол) задгай хариулттай болгоно. */

import { display, rng, type Generator, type Level, type Problem } from "@/lib/problems/core";
import { makeChoices, toAnswerable } from "@/lib/problems";
import type { Answerable } from "@/data/interaktiv";

export type TestItem = { p: Problem; level: Level; mode: "choice" | "input"; choices: string[]; right: string; ans: Answerable | null };

export function levelFor(i: number, size: number, shift: number): Level {
  return Math.min(3, Math.floor((i / size) * 4 * (0.8 + shift * 0.4))) as Level;
}

export function makeTest(gens: Generator[], seed: string, opts: { size?: number; open?: number; shift?: number } = {}): TestItem[] {
  const size = opts.size ?? 20;
  const open = opts.open ?? 2;
  const shift = opts.shift ?? 0;
  const out: TestItem[] = [];
  const seen = new Set<string>();
  const order = rng(`${seed}|order`).shuffle(gens.map((_, i) => i));
  for (let i = 0; i < size; i++) {
    const level = levelFor(i, size, shift);
    const g = gens[order[i % gens.length]];
    let p: Problem = g(level, rng(`${seed}|${i}|0`));
    for (let k = 1; seen.has(p.text) && k < 12; k++) p = g(level, rng(`${seed}|${i}|${k}`));
    seen.add(p.text);
    const ans = toAnswerable(p);
    const mode = i >= size - open && ans ? "input" : "choice";
    out.push({ p, level, mode, choices: makeChoices(p, `${seed}|${i}`), right: display(p.ans), ans });
  }
  return out;
}
