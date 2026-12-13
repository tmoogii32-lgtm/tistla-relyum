"use client";

import { Fragment, useMemo, useState } from "react";
import { BracketCard } from "@/components/ui/BracketCard";
import { TableWrap } from "@/components/ui/Lists";
import { MASTERED, PARTIAL } from "@/data/diagnostic";
import { gradeByNum } from "@/data/grades";
import { cn } from "@/lib/cn";
import { prettyCode } from "@/lib/studentSession";
import { byClassName, gradeFromClass, type ClassStudent, type TaskRow, type TeacherInfo, type TestResult } from "./useClassData";

/* Багшийн дашбоард: анги бүрийн нэгтгэл → сонгосон ангийн сурагч бүрийн үзүүлэлт (бүлэг бүрийн хамгийн сайн дүн)
   → сурагчийн сорил бүрийн түүх. Админ бүх багшийн ангийг харж, багшаар шүүнэ. */

const cell = "border-b border-s-border px-3 py-2 align-middle";
const head = "border-b border-s-border bg-s-raised px-3 py-2 text-left text-eyebrow uppercase align-bottom";
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);
const tone = (p: number) => (p >= MASTERED ? "ok" : p >= PARTIAL ? "mid" : "low");
const TEXT = { ok: "text-ok", mid: "text-warn", low: "text-danger" } as const;
const BG = { ok: "bg-ok/20", mid: "bg-warn/20", low: "bg-danger/20" } as const;

function Pct({ v }: { v: number | null }) {
  if (v === null) return <span className="text-s-faint">—</span>;
  return <span className={cn("font-bold tabular-nums", TEXT[tone(v)])}>{v}%</span>;
}

type StudentStat = {
  s: ClassStudent;
  /** Т1–Т4 даалгаврын тоо ба дундаж (%) */
  taskN: number;
  taskAvg: number | null;
  /** Оношлох сорилын дүн (%) */
  diag: number | null;
  tests: TestResult[];
  avg: number | null;
  last: TestResult | null;
  best: Map<string, number>;
};

function statsFor(students: ClassStudent[], results: TestResult[], taskRows: TaskRow[]): StudentStat[] {
  const by = new Map<string, TestResult[]>();
  for (const r of results) (by.get(r.student_id) ?? by.set(r.student_id, []).get(r.student_id)!).push(r);
  const tk = new Map<string, TaskRow[]>();
  for (const r of taskRows) (tk.get(r.student_id) ?? tk.set(r.student_id, []).get(r.student_id)!).push(r);
  return students.map((s) => {
    const rows = tk.get(s.id) ?? [];
    const work = rows.filter((r) => r.level !== "Онош");
    const dg = rows.filter((r) => r.level === "Онош");
    const tests = (by.get(s.id) ?? []).sort((a, b) => b.created_at.localeCompare(a.created_at));
    const best = new Map<string, number>();
    for (const t of tests) best.set(t.chapter, Math.max(best.get(t.chapter) ?? 0, t.pct));
    return {
      s,
      taskN: work.length,
      taskAvg: avg(work.map((r) => r.score * 20)),
      diag: avg(dg.map((r) => r.score * 20)),
      tests,
      avg: avg(tests.map((t) => t.pct)),
      last: tests[0] ?? null,
      best,
    };
  });
}

export function ClassDashboard({
  students,
  results,
  tasks,
  teachers,
  isAdmin,
}: {
  students: ClassStudent[];
  results: TestResult[];
  tasks: TaskRow[];
  teachers: TeacherInfo[];
  isAdmin: boolean;
}) {
  const [teacher, setTeacher] = useState("all");
  const [cls, setCls] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const scoped = useMemo(() => (teacher === "all" ? students : students.filter((s) => s.teacher_id === teacher)), [students, teacher]);
  const stats = useMemo(() => statsFor(scoped, results, tasks), [scoped, results, tasks]);

  const classes = useMemo(() => {
    const names = [...new Set(scoped.map((s) => s.cls.trim() || "Ангигүй"))].sort(byClassName);
    return names.map((name) => {
      const rows = stats.filter((x) => (x.s.cls.trim() || "Ангигүй") === name);
      const active = rows.filter((x) => x.tests.length);
      const allTests = rows.flatMap((x) => x.tests);
      return {
        name,
        n: rows.length,
        active: active.length,
        tests: allTests.length,
        avg: avg(allTests.map((t) => t.pct)),
        mastered: active.filter((x) => (x.avg ?? 0) >= MASTERED).length,
        behind: active.filter((x) => (x.avg ?? 0) < PARTIAL).length,
        noCode: rows.filter((x) => !x.s.login_code).length,
      };
    });
  }, [scoped, stats]);

  const total = {
    students: scoped.length,
    active: stats.filter((x) => x.tests.length).length,
    tests: stats.reduce((a, x) => a + x.tests.length, 0),
    avg: avg(stats.flatMap((x) => x.tests.map((t) => t.pct))),
  };

  const selected = cls ?? classes[0]?.name ?? null;
  const rows = stats.filter((x) => (x.s.cls.trim() || "Ангигүй") === selected).sort((a, b) => a.s.name.localeCompare(b.s.name, "mn"));
  const classGrade =
    (selected && gradeFromClass(selected)) ?? rows.find((x) => x.s.grade)?.s.grade ?? rows.find((x) => x.last)?.last?.grade ?? null;
  const gradeInfo = classGrade ? gradeByNum(classGrade) : undefined;
  const columns = gradeInfo
    ? [...gradeInfo.chapters.map((c) => ({ key: String(c.n), label: String(c.n), title: c.title })), ...(classGrade === 9 ? [{ key: "ulsyn", label: "УШ", title: "Улсын шалгалтын жишиг" }] : [])]
    : [];
  const colAvg = (key: string) => avg(rows.map((x) => x.best.get(key)).filter((v): v is number => v !== undefined));

  return (
    <div className="flex flex-col gap-8">
      {isAdmin && teachers.length > 0 && (
        <label className="flex flex-wrap items-center gap-3 text-eyebrow uppercase text-s-sub">
          Багш:
          <select
            value={teacher}
            onChange={(e) => {
              setTeacher(e.target.value);
              setCls(null);
            }}
            className="min-h-11 border border-s-border bg-s-bg px-3 text-label normal-case text-s-fg"
          >
            <option value="all">Бүх багш</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.email}
              </option>
            ))}
          </select>
        </label>
      )}

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ["Сурагч", total.students],
          ["Сорил өгсөн", total.active],
          ["Нийт сорил", total.tests],
          ["Дундаж", total.avg === null ? "—" : `${total.avg}%`],
        ].map(([k, v]) => (
          <BracketCard key={k} className="flex flex-col gap-1 bg-s-raised p-5">
            <dt className="text-eyebrow uppercase text-s-sub">{k}</dt>
            <dd className="font-display text-heading font-bold">{v}</dd>
          </BracketCard>
        ))}
      </dl>

      <section className="flex flex-col gap-4" aria-labelledby="class-h">
        <h2 id="class-h" className="font-display text-title font-bold uppercase">
          Анги тус бүрээр
        </h2>
        {!classes.length ? (
          <p className="text-body text-s-sub">Бүртгэлтэй сурагч алга. «Сурагчид, код» табаас сурагчдаа бүртгэнэ үү.</p>
        ) : (
          <TableWrap>
            <table className="w-full border-collapse text-body">
              <thead>
                <tr>
                  <th className={head}>Анги</th>
                  <th className={head}>Сурагч</th>
                  <th className={head}>Сорил өгсөн</th>
                  <th className={head}>Сорил</th>
                  <th className={head}>Дундаж</th>
                  <th className={head}>Эзэмшсэн (≥{MASTERED}%)</th>
                  <th className={head}>Хоцрогдолтой (&lt;{PARTIAL}%)</th>
                  <th className={head}>Кодгүй</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((c) => (
                  <tr
                    key={c.name}
                    onClick={() => setCls(c.name)}
                    className={cn("cursor-pointer transition-colors hover:bg-accent-muted", c.name === selected && "bg-accent-muted")}
                  >
                    <td className={cn(cell, "font-bold")}>
                      <button type="button" onClick={() => setCls(c.name)} className="cursor-pointer hover:text-accent" aria-pressed={c.name === selected}>
                        {c.name}
                      </button>
                    </td>
                    <td className={cell}>{c.n}</td>
                    <td className={cell}>{c.active}</td>
                    <td className={cell}>{c.tests}</td>
                    <td className={cell}>
                      <Pct v={c.avg} />
                    </td>
                    <td className={cn(cell, "text-ok")}>{c.mastered}</td>
                    <td className={cn(cell, "text-danger")}>{c.behind}</td>
                    <td className={cn(cell, c.noCode > 0 && "text-warn")}>{c.noCode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </section>

      {selected && (
        <section className="flex flex-col gap-4" aria-labelledby="students-h">
          <div className="flex flex-col gap-1">
            <h2 id="students-h" className="font-display text-title font-bold uppercase">
              {selected} анги — сурагч бүрийн үзүүлэлт
            </h2>
            <p className="text-body text-s-sub">
              {gradeInfo ? `Нүд бүр — тухайн бүлгийн сорилын хамгийн сайн дүн (${gradeInfo.title}). ` : ""}Сурагчийн нэр дээр дарж сорил бүрийн түүхийг харна.
            </p>
          </div>
          <TableWrap>
            <table className="w-full border-collapse text-body">
              <thead>
                <tr>
                  <th className={head}>Сурагч</th>
                  <th className={head}>Код (нэвтрэх / нийтийн)</th>
                  <th className={head} title="Оношлох сорил">Онош</th>
                  <th className={head} title="Т1–Т4 даалгавар: тоо · дундаж">Даалгавар</th>
                  <th className={head}>Сорил</th>
                  <th className={head}>Дундаж</th>
                  <th className={head}>Сүүлд</th>
                  {columns.map((c) => (
                    <th key={c.key} className={cn(head, "text-center")} title={c.title}>
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((x) => (
                  <Fragment key={x.s.id}>
                    <tr>
                      <td className={cell}>
                        <button
                          type="button"
                          onClick={() => setOpen(open === x.s.id ? null : x.s.id)}
                          aria-expanded={open === x.s.id}
                          className="cursor-pointer text-left font-medium hover:text-accent"
                        >
                          {x.s.name}
                        </button>
                      </td>
                      <td className={cn(cell, "font-mono text-label whitespace-nowrap")}>
                        <span className={cn(!x.s.login_code && "text-s-faint")}>{prettyCode(x.s.login_code)}</span>
                        <span className="text-s-sub"> / {x.s.public_code ?? "—"}</span>
                      </td>
                      <td className={cell}>
                        <Pct v={x.diag} />
                      </td>
                      <td className={cn(cell, "whitespace-nowrap")}>
                        {x.taskN ? (
                          <>
                            {x.taskN} · <Pct v={x.taskAvg} />
                          </>
                        ) : (
                          <span className="text-s-faint">—</span>
                        )}
                      </td>
                      <td className={cell}>{x.tests.length}</td>
                      <td className={cell}>
                        <Pct v={x.avg} />
                      </td>
                      <td className={cn(cell, "whitespace-nowrap")}>
                        {x.last ? (
                          <>
                            <Pct v={x.last.pct} /> <span className="text-label text-s-sub">{new Date(x.last.created_at).toLocaleDateString("mn-MN")}</span>
                          </>
                        ) : (
                          <span className="text-s-faint">—</span>
                        )}
                      </td>
                      {columns.map((c) => {
                        const v = x.best.get(c.key);
                        return (
                          <td key={c.key} className={cn(cell, "text-center tabular-nums", v !== undefined && BG[tone(v)])} title={`${c.title}: ${v ?? "—"}`}>
                            {v ?? <span className="text-s-faint">·</span>}
                          </td>
                        );
                      })}
                    </tr>
                    {open === x.s.id && (
                      <tr>
                        <td colSpan={7 + columns.length} className="border-b border-s-border bg-s-raised px-4 py-3">
                          {x.tests.length ? (
                            <ul className="flex flex-col gap-1">
                              {x.tests.map((t) => (
                                <li key={t.id} className="flex flex-wrap gap-x-4 text-label">
                                  <span className="text-s-sub">{new Date(t.created_at).toLocaleString("mn-MN")}</span>
                                  <span>{t.title}</span>
                                  <span>
                                    {t.correct}/{t.total} · <Pct v={t.pct} />
                                  </span>
                                  {t.seconds ? <span className="text-s-sub">{Math.round(t.seconds / 60)} мин</span> : null}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-label text-s-sub">Сорил өгөөгүй байна.</p>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
              {columns.length > 0 && rows.length > 0 && (
                <tfoot>
                  <tr>
                    <td className={cn(cell, "font-bold")} colSpan={7}>
                      Ангийн дундаж (бүлгээр)
                    </td>
                    {columns.map((c) => (
                      <td key={c.key} className={cn(cell, "text-center")}>
                        <Pct v={colAvg(c.key)} />
                      </td>
                    ))}
                  </tr>
                </tfoot>
              )}
            </table>
          </TableWrap>
        </section>
      )}
    </div>
  );
}
