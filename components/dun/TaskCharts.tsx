"use client";

import { MASTERED, PARTIAL } from "@/data/diagnostic";
import { cn } from "@/lib/cn";
import { LEVELS, type BoardRow, type Dash } from "@/lib/publicDashboard";

/* Т1–Т4 даалгаврын нэгдсэн график — нүүр хуудас болон /dun хоёуланд.
   Нэг өнгийн багана (тоо хэмжээ), төлөвийн өнгө зөвхөн хувь + бичигтэй хамт. Нэр огт харагдахгүй. */

type Tasks = NonNullable<Dash["tasks"]>;

const tone = (p: number) => (p >= MASTERED ? "ok" : p >= PARTIAL ? "mid" : "low");
const BAR = { ok: "bg-ok", mid: "bg-warn", low: "bg-danger" } as const;

/** Хулгана аваачихад (эсвэл Tab-аар очиход) гарах тайлбар */
function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap border border-s-border bg-background px-3 py-2 text-label normal-case shadow-lg group-hover:block group-focus-visible:block"
    >
      {children}
    </span>
  );
}

function HBar({ label, v, note, tip }: { label: React.ReactNode; v: number; note?: string; tip: React.ReactNode }) {
  return (
    <li tabIndex={0} className="group relative grid items-center gap-x-3 gap-y-1 outline-none sm:grid-cols-[minmax(8rem,14rem)_1fr_3.5rem]">
      <span className="truncate text-label">{label}</span>
      <div className="h-3.5 w-full bg-s-border/40" aria-hidden="true">
        <div className={cn("h-full rounded-r-[4px]", BAR[tone(v)])} style={{ width: `${Math.max(2, v)}%` }} />
      </div>
      <span className="text-right font-bold tabular-nums">{v}%</span>
      {note && <span className="text-label text-s-sub sm:col-start-2 sm:col-end-4">{note}</span>}
      <Tip>{tip}</Tip>
    </li>
  );
}

/** Төлөвийн өнгөний тайлбар — өнгө ганцаараа утга илэрхийлэхгүй, хувь үргэлж бичигдэнэ */
export function ToneLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-label text-s-sub" aria-label="Өнгөний тайлбар">
      <li className="flex items-center gap-2">
        <span className="size-3 bg-ok" aria-hidden="true" /> {MASTERED}% ба дээш — эзэмшсэн
      </li>
      <li className="flex items-center gap-2">
        <span className="size-3 bg-warn" aria-hidden="true" /> {PARTIAL}–{MASTERED - 1}% — дутуу
      </li>
      <li className="flex items-center gap-2">
        <span className="size-3 bg-danger" aria-hidden="true" /> {PARTIAL}%-иас доош — хоцрогдолтой
      </li>
    </ul>
  );
}

export function LevelChart({ t }: { t: Tasks }) {
  return (
    <figure className="flex flex-col gap-4">
      <figcaption className="flex flex-col gap-1">
        <span className="font-display text-heading font-bold">Түвшин бүрийн амжилт</span>
        <span className="text-label text-s-sub">4–5 оноо авсан даалгаврын хувь</span>
      </figcaption>
      <ul className="flex flex-col gap-3">
        {[0, 1, 2, 3].map((l) => {
          const x = t.by_level.find((b) => b.level === l);
          if (!x)
            return (
              <li key={l} className="grid items-center gap-3 sm:grid-cols-[minmax(8rem,14rem)_1fr]">
                <span className="text-label">{LEVELS[l]}</span>
                <span className="text-label text-s-faint">Одоогоор ажилласан даалгавар алга</span>
              </li>
            );
          return (
            <HBar
              key={l}
              label={LEVELS[l]}
              v={x.passed}
              note={`${x.tasks} даалгавар · ${x.students} сурагч`}
              tip={
                <>
                  <b>{LEVELS[l]}</b>: {x.tasks} даалгавар, {x.students} сурагч · амжилт {x.passed}% · дундаж оноо {x.avg}%
                </>
              }
            />
          );
        })}
      </ul>
    </figure>
  );
}

export function WeekChart({ t }: { t: Tasks }) {
  const weeks = t.by_week.slice(-12);
  if (!weeks.length) return null;
  const max = Math.max(...weeks.map((w) => w.tasks), 1);
  return (
    <figure className="flex flex-col gap-4">
      <figcaption className="flex flex-col gap-1">
        <span className="font-display text-heading font-bold">Долоо хоног бүрийн даалгавар</span>
        <span className="text-label text-s-sub">Сүүлийн {weeks.length} долоо хоног · илгээсэн даалгаврын тоо</span>
      </figcaption>
      <div className="flex h-48 items-end gap-1.5 border-b border-s-border sm:gap-2.5">
        {weeks.map((w) => (
          <div key={w.week} tabIndex={0} className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1 outline-none">
            <span className="text-label font-bold tabular-nums">{w.tasks}</span>
            <div
              className="w-full max-w-12 rounded-t-[4px] bg-accent transition-opacity group-hover:opacity-80"
              style={{ height: `${Math.max(2, (w.tasks / max) * 85)}%` }}
              aria-hidden="true"
            />
            <Tip>
              <b>{w.week.slice(5)}</b>-ний долоо хоног: {w.tasks} даалгавар, {w.students} сурагч · дундаж {w.avg}%
            </Tip>
          </div>
        ))}
      </div>
      <div className="flex gap-1.5 sm:gap-2.5" aria-hidden="true">
        {weeks.map((w) => (
          <span key={w.week} className="min-w-0 flex-1 truncate text-center text-[0.7rem] text-s-sub tabular-nums">
            {w.week.slice(5).replace("-", ".")}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Долоо хоног бүрийн даалгавар</caption>
        <tbody>
          {weeks.map((w) => (
            <tr key={w.week}>
              <th>{w.week}</th>
              <td>{w.tasks} даалгавар</td>
              <td>{w.students} сурагч</td>
              <td>{w.avg}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export function TopicChart({ t, limit = 6 }: { t: Tasks; limit?: number }) {
  const topics = t.by_topic.slice(0, limit);
  if (!topics.length) return null;
  return (
    <figure className="flex flex-col gap-4">
      <figcaption className="flex flex-col gap-1">
        <span className="font-display text-heading font-bold">Хамгийн их ажилласан сэдвүүд</span>
        <span className="text-label text-s-sub">Дундаж оноо (5 онооноос, хувиар)</span>
      </figcaption>
      <ul className="flex flex-col gap-3">
        {topics.map((x) => (
          <HBar
            key={x.topic}
            label={x.topic}
            v={x.avg}
            note={`${x.tasks} даалгавар · ${x.students} сурагч`}
            tip={
              <>
                <b>{x.topic}</b>: {x.tasks} даалгавар, {x.students} сурагч · дундаж {x.avg}%
              </>
            }
          />
        ))}
      </ul>
    </figure>
  );
}

/** Оношлох сорилын дүн ангиар (нийтийн самбарын board-оос, 3-аас доош сурагчтай анги харагдахгүй) */
export function DiagChart({ board, limit = 8 }: { board: BoardRow[]; limit?: number }) {
  const by = new Map<string, number[]>();
  for (const b of board) if (b.diag !== null) by.set(b.cls, [...(by.get(b.cls) ?? []), b.diag]);
  const rows = [...by.entries()]
    .filter(([, v]) => v.length >= 3)
    .map(([cls, v]) => ({ cls, n: v.length, avg: Math.round(v.reduce((a, b) => a + b, 0) / v.length) }))
    .sort((a, b) => a.avg - b.avg)
    .slice(0, limit);
  if (!rows.length) return null;
  return (
    <figure className="flex flex-col gap-4">
      <figcaption className="flex flex-col gap-1">
        <span className="font-display text-heading font-bold">Оношлох сорил ангиар</span>
        <span className="text-label text-s-sub">Дундаж гүйцэтгэл · хамгийн их хоцрогдолтой {rows.length} анги</span>
      </figcaption>
      <ul className="flex flex-col gap-3">
        {rows.map((x) => (
          <HBar
            key={x.cls}
            label={`${x.cls} анги`}
            v={x.avg}
            note={`${x.n} сурагч`}
            tip={
              <>
                <b>{x.cls}</b>: {x.n} сурагч оношлогдсон · дундаж {x.avg}%
              </>
            }
          />
        ))}
      </ul>
    </figure>
  );
}
