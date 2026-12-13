"use client";

import { useState } from "react";
import { BracketCard } from "@/components/ui/BracketCard";
import { TableWrap } from "@/components/ui/Lists";
import { MASTERED, PARTIAL } from "@/data/diagnostic";
import { GRADES, gradeByNum } from "@/data/grades";
import { cn } from "@/lib/cn";
import { usePublicDashboard } from "@/lib/publicDashboard";
import { DiagChart, LevelChart, ToneLegend, TopicChart, WeekChart } from "./TaskCharts";

/* Нэгдсэн самбар — бүх сурагч, багш, зочин харна. Сурагчийн нэр огт ирэхгүй, зөвхөн нийтийн код;
   3-аас доош сурагчтай бүлэг (анги, бүлэг, долоо хоног) серверээс нуугдана. */

const tone = (p: number) => (p >= MASTERED ? "ok" : p >= PARTIAL ? "mid" : "low");
const TEXT = { ok: "text-ok", mid: "text-warn", low: "text-danger" } as const;
const BAR = { ok: "bg-ok", mid: "bg-warn", low: "bg-danger" } as const;
const cell = "border-b border-s-border px-3 py-2 align-middle";
const head = "border-b border-s-border bg-s-raised px-3 py-2 text-left text-eyebrow uppercase";

function Bar({ v }: { v: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-3 w-full min-w-24 bg-s-border/40" aria-hidden="true">
        <div className={cn("h-full", BAR[tone(v)])} style={{ width: `${Math.max(2, v)}%` }} />
      </div>
      <span className={cn("w-12 shrink-0 text-right font-bold tabular-nums", TEXT[tone(v)])}>{v}%</span>
    </div>
  );
}

export function PublicDashboard() {
  const { d, error } = usePublicDashboard();
  const [grade, setGrade] = useState<number | "all">("all");
  const [boardCls, setBoardCls] = useState("all");

  if (error) return <p className="text-body text-danger">Дүнг ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>;
  if (!d) return <p className="text-body text-s-sub">Ачаалж байна…</p>;

  const chapters = d.by_chapter
    .filter((c) => grade === "all" || c.grade === grade)
    .sort((a, b) => a.grade - b.grade || (a.chapter === "ulsyn" ? 99 : Number(a.chapter)) - (b.chapter === "ulsyn" ? 99 : Number(b.chapter)));
  const weakest = d.by_chapter.filter((c) => c.avg < MASTERED).sort((a, b) => a.avg - b.avg).slice(0, 5);
  const chapterTitle = (g: number, ch: string) =>
    ch === "ulsyn" ? "Улсын шалгалтын жишиг" : (gradeByNum(g)?.chapters.find((c) => String(c.n) === ch)?.title ?? ch);

  return (
    <div className="flex flex-col gap-12">
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ["Сорил өгсөн сурагч", d.students],
          ["Нийт сорил", d.tests],
          ["Дундаж гүйцэтгэл", d.avg === null ? "—" : `${d.avg}%`],
          ["Оролцсон багш", d.teachers],
        ].map(([k, v]) => (
          <BracketCard key={k} className="flex flex-col gap-1 bg-s-raised p-5">
            <dt className="text-eyebrow uppercase text-s-sub">{k}</dt>
            <dd className="font-display text-impact leading-cap font-bold">{v}</dd>
          </BracketCard>
        ))}
      </dl>

      {d.tests === 0 && !d.tasks?.total && (
        <p className="text-body text-s-sub">
          Одоогоор сорилын дүн алга. Сурагчид багшийн өгсөн кодоор нэвтэрч «Анги, сорил» хэсгээс сорил өгөхөд энд нэгтгэгдэж эхэлнэ.
        </p>
      )}

      {d.tasks && d.tasks.total > 0 && (
        <section className="flex flex-col gap-8" aria-labelledby="task-h">
          <div className="flex flex-col gap-2">
            <h2 id="task-h" className="font-display text-title font-bold uppercase">
              Т1–Т4 даалгавар
            </h2>
            <p className="text-body text-s-sub">
              {d.tasks.students} сурагч {d.tasks.total} даалгавар илгээсэн · дундаж оноо {d.tasks.avg ?? "—"}% · {d.tasks.passed ?? "—"}% нь 4–5 оноотой.
            </p>
          </div>
          <div className="grid gap-10 lg:grid-cols-2">
            <LevelChart t={d.tasks} />
            <WeekChart t={d.tasks} />
          </div>
          <TopicChart t={d.tasks} limit={10} />
          <ToneLegend />
        </section>
      )}

      {d.board && d.board.some((b) => b.diag !== null) && (
        <section className="flex flex-col gap-4" aria-labelledby="dg-h">
          <h2 id="dg-h" className="font-display text-title font-bold uppercase">
            Оношлох сорил
          </h2>
          <DiagChart board={d.board} limit={20} />
        </section>
      )}

      {d.by_grade.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="g-h">
          <h2 id="g-h" className="font-display text-title font-bold uppercase">
            Ангийн түвшнээр
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GRADES.map((g) => {
              const x = d.by_grade.find((b) => b.grade === g.grade);
              return (
                <li key={g.grade}>
                  <BracketCard className="flex h-full flex-col gap-3 bg-s-raised p-5">
                    <p className="font-display text-heading font-bold">{g.title}</p>
                    {x ? (
                      <>
                        <Bar v={x.avg} />
                        <p className="text-label text-s-sub">
                          {x.students} сурагч · {x.tests} сорил · {x.mastered}% нь эзэмшсэн түвшинд
                        </p>
                      </>
                    ) : (
                      <p className="text-label text-s-faint">Дүн хангалтгүй (3-аас доош сурагч)</p>
                    )}
                  </BracketCard>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {weakest.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="w-h">
          <h2 id="w-h" className="font-display text-title font-bold uppercase">
            Хамгийн их хоцрогдолтой бүлгүүд
          </h2>
          <ol className="flex flex-col gap-2">
            {weakest.map((c) => (
              <li key={`${c.grade}-${c.chapter}`} className="grid items-center gap-3 border border-s-border px-4 py-3 md:grid-cols-[1fr_minmax(12rem,20rem)]">
                <a href={`/angi/${c.grade}/${c.chapter}`} className="hover:text-accent hover:underline">
                  <b>{c.grade}-р анги</b> · {chapterTitle(c.grade, c.chapter)} <span className="text-label text-s-sub">({c.students} сурагч)</span>
                </a>
                <Bar v={c.avg} />
              </li>
            ))}
          </ol>
        </section>
      )}

      {d.by_chapter.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="c-h">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="c-h" className="font-display text-title font-bold uppercase">
              Бүлэг бүрээр
            </h2>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Ангиар шүүх">
              {(["all", 6, 7, 8, 9] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={grade === g}
                  onClick={() => setGrade(g)}
                  className={cn("cursor-pointer border px-3 py-1.5 text-eyebrow uppercase", grade === g ? "border-accent text-accent" : "border-s-border")}
                >
                  {g === "all" ? "Бүгд" : `${g}-р анги`}
                </button>
              ))}
            </div>
          </div>
          <TableWrap>
            <table className="w-full border-collapse text-body">
              <thead>
                <tr>
                  <th className={head}>Анги</th>
                  <th className={head}>Бүлэг</th>
                  <th className={head}>Сурагч</th>
                  <th className={head}>Сорил</th>
                  <th className={cn(head, "w-1/3")}>Дундаж</th>
                </tr>
              </thead>
              <tbody>
                {chapters.map((c) => (
                  <tr key={`${c.grade}-${c.chapter}`}>
                    <td className={cell}>{c.grade}</td>
                    <td className={cell}>{chapterTitle(c.grade, c.chapter)}</td>
                    <td className={cell}>{c.students}</td>
                    <td className={cell}>{c.tests}</td>
                    <td className={cell}>
                      <Bar v={c.avg} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </section>
      )}

      {d.by_class.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="k-h">
          <h2 id="k-h" className="font-display text-title font-bold uppercase">
            Ангиудаар
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {d.by_class.map((c) => (
              <li key={c.cls} className="grid items-center gap-3 border border-s-border px-4 py-3 sm:grid-cols-[8rem_1fr]">
                <span>
                  <b>{c.cls}</b> <span className="text-label text-s-sub">· {c.students} сурагч</span>
                </span>
                <Bar v={c.avg} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.by_week.length > 1 && (
        <section className="flex flex-col gap-4" aria-labelledby="t-h">
          <h2 id="t-h" className="font-display text-title font-bold uppercase">
            Долоо хоног бүрийн явц
          </h2>
          <ul className="flex flex-col gap-2">
            {d.by_week.map((w) => (
              <li key={w.week} className="grid items-center gap-3 sm:grid-cols-[10rem_6rem_1fr]">
                <span className="text-label">{w.week} -ний долоо хоног</span>
                <span className="text-label text-s-sub">{w.tests} сорил</span>
                <Bar v={w.avg} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.board && d.board.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="b-h">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 id="b-h" className="font-display text-title font-bold uppercase">
                Сурагч бүрийн явц (кодоор)
              </h2>
              <p className="text-label text-s-sub">Нэрийн оронд 6 тэмдэгт нийтийн код харагдана. Өөрийн кодыг багшаасаа асууна уу.</p>
            </div>
            <label className="flex items-center gap-2 text-label">
              Анги
              <select value={boardCls} onChange={(e) => setBoardCls(e.target.value)} className="border border-s-border bg-background px-2 py-1.5">
                <option value="all">Бүгд</option>
                {[...new Set(d.board.map((b) => b.cls))].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <TableWrap>
            <table className="w-full border-collapse text-body">
              <thead>
                <tr>
                  <th className={head}>Код</th>
                  <th className={head}>Анги</th>
                  <th className={head}>Оношлох сорил</th>
                  <th className={head}>Бүлгийн сорил</th>
                  <th className={head}>Т1–Т4 даалгавар</th>
                </tr>
              </thead>
              <tbody>
                {d.board
                  .filter((b) => boardCls === "all" || b.cls === boardCls)
                  .map((b) => (
                    <tr key={b.code}>
                      <td className={cn(cell, "font-mono font-bold tracking-wider")}>{b.code}</td>
                      <td className={cell}>{b.cls}</td>
                      <td className={cn(cell, b.diag !== null && TEXT[tone(b.diag)])}>{b.diag === null ? "—" : `${b.diag}%`}</td>
                      <td className={cell}>
                        {b.tests ? (
                          <>
                            <b className={TEXT[tone(b.test_avg ?? 0)]}>{b.test_avg}%</b> <span className="text-label text-s-sub">· {b.tests}</span>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className={cell}>
                        {b.tasks ? (
                          <>
                            <b className={TEXT[tone(b.task_avg ?? 0)]}>{b.task_avg}%</b> <span className="text-label text-s-sub">· {b.tasks}</span>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </TableWrap>
        </section>
      )}

      <p className="text-label text-s-sub">
        Хувийн мэдээллийг хамгаалах үүднээс энд сурагчийн нэр харагдахгүй, зөвхөн нийтийн код харагдана; 3-аас цөөн сурагчтай анги, бүлгийн дүн харуулахгүй. Сурагч бүрийн дэлгэрэнгүйг тухайн
        сурагчийн багш «Багшийн хуудас»-аас харна.
      </p>
    </div>
  );
}
