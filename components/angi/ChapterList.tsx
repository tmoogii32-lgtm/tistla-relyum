"use client";

import Link from "next/link";
import { BracketCard } from "@/components/ui/BracketCard";
import { gradeByNum } from "@/data/grades";
import { MASTERED, PARTIAL } from "@/data/diagnostic";
import { cn } from "@/lib/cn";
import { useScores } from "./useScores";

/** Ангийн бүлгүүд — энэ төхөөрөмж дээрх хамгийн сайн дүнтэйгээ */
export function ChapterList({ grade }: { grade: number }) {
  const g = gradeByNum(grade)!;
  const { scores } = useScores();
  const items = [
    ...g.chapters.map((c) => ({ href: `/angi/${grade}/${c.n}`, key: `${grade}-${c.n}`, n: String(c.n), title: c.title, sub: "20 бодлого" })),
    ...(grade === 9
      ? [{ href: "/angi/9/ulsyn", key: "9-exam", n: "📝", title: "Улсын шалгалтын жишиг", sub: "40 бодлого · 80 минут" }]
      : []),
  ];
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => {
        const s = scores[it.key];
        const tone = s ? (s.best >= MASTERED ? "text-ok" : s.best >= PARTIAL ? "text-warn" : "text-danger") : "";
        return (
          <li key={it.key}>
            <Link href={it.href} className="group block h-full">
              <BracketCard className="flex h-full flex-col gap-2 bg-s-raised p-5 transition-colors group-hover:bg-accent-muted">
                <span className="flex items-center justify-between">
                  <span className="font-display text-heading font-bold text-accent">{it.n}</span>
                  {s ? (
                    <span className={cn("font-display text-title font-bold tabular-nums", tone)}>{s.best}%</span>
                  ) : (
                    <span className="text-eyebrow uppercase text-s-sub">Бодоогүй</span>
                  )}
                </span>
                <span className="text-label leading-display font-medium">{it.title}</span>
                <span className="mt-auto pt-2 text-eyebrow font-semibold uppercase text-s-sub group-hover:text-s-fg">{it.sub} →</span>
              </BracketCard>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
