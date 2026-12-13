"use client";

import { CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Tooltip, type ChartOptions } from "chart.js";
import { useMemo, useState } from "react";
import { Line } from "react-chartjs-2";
import { MARK } from "@/components/admin/Charts";
import { BracketCard } from "@/components/ui/BracketCard";
import { Button } from "@/components/ui/Button";
import { TableWrap } from "@/components/ui/Lists";
import { MASTERED, PARTIAL } from "@/data/diagnostic";
import { cn } from "@/lib/cn";
import { prettyCode } from "@/lib/studentSession";
import { downloadXlsx, type Cell } from "@/lib/xlsx";
import { byClassName, type ClassStudent, type TaskRow, type TeacherInfo, type TestResult } from "./useClassData";

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend);

/* «Анализ»: ангиудын эрэмбэ → сонгосон ангийн сурагчдын эрэмбэ → сурагч бүрийн явцын график
   (сорил бүрийн оноо, ангийн дундажтай харьцуулалт, ангидаа эзэлсэн байр). Бүгдийг Excel-ээр татна.
   Бүх өгөгдөл Supabase-ээс — ямар ч төхөөрөмжөөс ижил харагдана. */

const cell = "border-b border-s-border px-3 py-2 align-middle";
const head = "border-b border-s-border bg-s-raised px-3 py-2 text-left text-eyebrow uppercase align-bottom";
const AVG_LINE = "#8a8f94";
const GRID = "#dfe5e9";
const INK = "#535450";

const mean = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);
const tone = (p: number) => (p >= MASTERED ? "ok" : p >= PARTIAL ? "mid" : "low");
const TEXT = { ok: "text-ok", mid: "text-warn", low: "text-danger" } as const;
const BAR = { ok: "bg-ok", mid: "bg-warn", low: "bg-danger" } as const;
const day = (iso: string) => iso.slice(0, 10);
const testKey = (t: { grade: number; chapter: string }) => `${t.grade}-${t.chapter}`;
const clsOf = (s: ClassStudent) => s.cls.trim() || "Ангигүй";

/** Өрсөлдөөний байр: 1, 2, 2, 4 … (утгагүй нь байргүй) */
function ranks<T>(rows: T[], val: (r: T) => number | null) {
  const sorted = rows.map(val).filter((v): v is number => v !== null).sort((a, b) => b - a);
  return (r: T) => {
    const v = val(r);
    return v === null ? null : sorted.indexOf(v) + 1;
  };
}

function Pct({ v }: { v: number | null }) {
  if (v === null) return <span className="text-s-faint">—</span>;
  return <span className={cn("font-bold tabular-nums", TEXT[tone(v)])}>{v}%</span>;
}

function MeterCell({ v }: { v: number | null }) {
  if (v === null) return <span className="text-s-faint">—</span>;
  return (
    <div className="flex items-center gap-3">
      <div className="h-2.5 w-full min-w-20 bg-s-border/40" aria-hidden="true">
        <div className={cn("h-full rounded-r-[4px]", BAR[tone(v)])} style={{ width: `${Math.max(2, v)}%` }} />
      </div>
      <span className="w-11 shrink-0 text-right font-bold tabular-nums">{v}%</span>
    </div>
  );
}

type Row = {
  s: ClassStudent;
  tests: TestResult[];
  /** Сорил бүрийн хамгийн сайн дүн */
  best: Map<string, number>;
  avg: number | null;
  last: TestResult | null;
  taskN: number;
  taskAvg: number | null;
  diag: number | null;
};

function buildRows(students: ClassStudent[], results: TestResult[], tasks: TaskRow[]): Row[] {
  const rs = new Map<string, TestResult[]>();
  for (const r of results) (rs.get(r.student_id) ?? rs.set(r.student_id, []).get(r.student_id)!).push(r);
  const tk = new Map<string, TaskRow[]>();
  for (const r of tasks) (tk.get(r.student_id) ?? tk.set(r.student_id, []).get(r.student_id)!).push(r);
  return students.map((s) => {
    const tests = (rs.get(s.id) ?? []).slice().sort((a, b) => a.created_at.localeCompare(b.created_at));
    const best = new Map<string, number>();
    for (const t of tests) best.set(testKey(t), Math.max(best.get(testKey(t)) ?? 0, t.pct));
    const rows = tk.get(s.id) ?? [];
    const work = rows.filter((r) => r.level !== "Онош");
    return {
      s,
      tests,
      best,
      avg: mean(tests.map((t) => t.pct)),
      last: tests.at(-1) ?? null,
      taskN: work.length,
      taskAvg: mean(work.map((r) => r.score * 20)),
      diag: mean(rows.filter((r) => r.level === "Онош").map((r) => r.score * 20)),
    };
  });
}

export function Analysis({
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
  const scoped = useMemo(() => (teacher === "all" ? students : students.filter((s) => s.teacher_id === teacher)), [students, teacher]);
  const rows = useMemo(() => buildRows(scoped, results, tasks), [scoped, results, tasks]);
  const classNames = useMemo(() => [...new Set(scoped.map(clsOf))].sort(byClassName), [scoped]);

  const classStats = useMemo(() => {
    const list = classNames.map((name) => {
      const rs = rows.filter((r) => clsOf(r.s) === name);
      const all = rs.flatMap((r) => r.tests.map((t) => t.pct));
      return {
        name,
        n: rs.length,
        active: rs.filter((r) => r.tests.length).length,
        tests: all.length,
        avg: mean(all),
        taskAvg: mean(rs.flatMap((r) => (r.taskAvg === null ? [] : [r.taskAvg]))),
      };
    });
    const rank = ranks(list, (c) => c.avg);
    return list.map((c) => ({ ...c, rank: rank(c) })).sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9) || byClassName(a.name, b.name));
  }, [classNames, rows]);

  const [clsPick, setClsPick] = useState<string | null>(null);
  const cls = clsPick && classNames.includes(clsPick) ? clsPick : (classNames[0] ?? null);
  const classRows = useMemo(() => {
    const rs = rows.filter((r) => cls !== null && clsOf(r.s) === cls);
    const rank = ranks(rs, (r) => r.avg);
    return rs
      .map((r) => ({ ...r, rank: rank(r) }))
      .sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9) || a.s.name.localeCompare(b.s.name, "mn"));
  }, [rows, cls]);

  const [pick, setPick] = useState<string | null>(null);
  const current = classRows.find((r) => r.s.id === pick) ?? classRows.find((r) => r.tests.length) ?? classRows[0] ?? null;

  if (!scoped.length) return <p className="text-body text-s-sub">Одоогоор бүртгэсэн сурагч алга. «Сурагчид, код» табаас сурагчаа бүртгэнэ үү.</p>;

  const exportAll = () => {
    const nameOf = new Map(scoped.map((s) => [s.id, s]));
    const classSheet: Cell[][] = [
      ["Байр", "Анги", "Сурагч", "Сорил өгсөн", "Сорилын тоо", "Сорилын дундаж %", "Даалгаврын дундаж %"],
      ...classStats.map((c) => [c.rank ?? "", c.name, c.n, c.active, c.tests, c.avg ?? "", c.taskAvg ?? ""]),
    ];
    const studentSheet: Cell[][] = [
      ["Анги", "Ангидаа эзэлсэн байр", "Сурагч", "Нэвтрэх код", "Нийтийн код", "Сорилын тоо", "Сорилын дундаж %", "Сүүлийн сорил %", "Т1–Т4 даалгавар", "Даалгаврын дундаж %", "Оношлох %"],
    ];
    for (const name of classNames) {
      const rs = rows.filter((r) => clsOf(r.s) === name);
      const rank = ranks(rs, (r) => r.avg);
      rs.map((r) => ({ r, k: rank(r) }))
        .sort((a, b) => (a.k ?? 1e9) - (b.k ?? 1e9) || a.r.s.name.localeCompare(b.r.s.name, "mn"))
        .forEach(({ r, k }) =>
          studentSheet.push([
            name,
            k ?? "",
            r.s.name,
            prettyCode(r.s.login_code),
            r.s.public_code ?? "",
            r.tests.length,
            r.avg ?? "",
            r.last?.pct ?? "",
            r.taskN,
            r.taskAvg ?? "",
            r.diag ?? "",
          ]),
        );
    }
    const archive: Cell[][] = [["Огноо", "Анги", "Сурагч", "Код", "Сорил", "Зөв", "Нийт", "Хувь %", "Хугацаа (мин)"]];
    results
      .filter((t) => nameOf.has(t.student_id))
      .slice()
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .forEach((t) => {
        const s = nameOf.get(t.student_id)!;
        archive.push([day(t.created_at), clsOf(s), s.name, prettyCode(s.login_code), t.title, t.correct, t.total, t.pct, t.seconds ? Math.round(t.seconds / 6) / 10 : ""]);
      });
    const taskSheet: Cell[][] = [["Огноо", "Анги", "Сурагч", "Даалгавар", "Түвшин", "Оноо (5-аас)"]];
    tasks
      .filter((t) => nameOf.has(t.student_id))
      .slice()
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .forEach((t) => {
        const s = nameOf.get(t.student_id)!;
        taskSheet.push([day(t.created_at), clsOf(s), s.name, t.task, t.level, t.score]);
      });
    downloadXlsx(`angiin-analiz-${day(new Date().toISOString())}`, [
      { name: "Ангиудын эрэмбэ", rows: classSheet },
      { name: "Сурагчдын эрэмбэ", rows: studentSheet },
      { name: "Сорилын архив", rows: archive },
      { name: "Даалгаврын архив", rows: taskSheet },
    ]);
  };

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div className="flex flex-wrap items-end gap-4">
          {isAdmin && (
            <label className="flex flex-col gap-1 text-eyebrow uppercase">
              Багш
              <select value={teacher} onChange={(e) => setTeacher(e.target.value)} className="border border-s-border bg-background px-3 py-2 text-body normal-case">
                <option value="all">Бүх багш</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.email}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="flex flex-col gap-1 text-eyebrow uppercase">
            Анги
            <select
              value={cls ?? ""}
              onChange={(e) => {
                setClsPick(e.target.value);
                setPick(null);
              }}
              className="border border-s-border bg-background px-3 py-2 text-body normal-case"
            >
              {classNames.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Button onClick={exportAll}>Excel татах</Button>
      </div>

      {/* Ангиудын эрэмбэ */}
      <section className="flex flex-col gap-4" aria-labelledby="an-cls">
        <div className="flex flex-col gap-1">
          <h2 id="an-cls" className="font-display text-title font-bold uppercase">
            Ангиудын эрэмбэ
          </h2>
          <p className="text-label text-s-sub">Бүх бүлгийн сорилын дунджаар. Мөр дээр дарж тухайн ангийг сонгоно.</p>
        </div>
        <TableWrap>
          <table className="w-full border-collapse text-body">
            <thead>
              <tr>
                <th className={cn(head, "w-14")}>Байр</th>
                <th className={head}>Анги</th>
                <th className={head}>Сурагч</th>
                <th className={head}>Сорил</th>
                <th className={cn(head, "w-1/3")}>Сорилын дундаж</th>
                <th className={head}>Даалгавар</th>
              </tr>
            </thead>
            <tbody>
              {classStats.map((c) => (
                <tr
                  key={c.name}
                  onClick={() => {
                    setClsPick(c.name);
                    setPick(null);
                  }}
                  className={cn("cursor-pointer hover:bg-s-raised", c.name === cls && "bg-accent/10")}
                >
                  <td className={cn(cell, "font-display text-heading font-bold tabular-nums")}>{c.rank ?? "—"}</td>
                  <td className={cell}>
                    <button type="button" className="cursor-pointer font-bold hover:text-accent" aria-pressed={c.name === cls}>
                      {c.name}
                    </button>
                  </td>
                  <td className={cell}>
                    {c.active}/{c.n}
                  </td>
                  <td className={cn(cell, "tabular-nums")}>{c.tests}</td>
                  <td className={cell}>
                    <MeterCell v={c.avg} />
                  </td>
                  <td className={cell}>
                    <Pct v={c.taskAvg} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </section>

      {/* Сонгосон ангийн сурагчдын эрэмбэ */}
      {cls && (
        <section className="flex flex-col gap-4" aria-labelledby="an-st">
          <div className="flex flex-col gap-1">
            <h2 id="an-st" className="font-display text-title font-bold uppercase">
              {cls} анги — сурагчдын эрэмбэ
            </h2>
            <p className="text-label text-s-sub">Бүх сорилын дунджаар. Сурагчийн нэр дээр дарж явцын графикийг харна.</p>
          </div>
          <TableWrap>
            <table className="w-full border-collapse text-body">
              <thead>
                <tr>
                  <th className={cn(head, "w-14")}>Байр</th>
                  <th className={head}>Сурагч</th>
                  <th className={head}>Код</th>
                  <th className={head}>Сорил</th>
                  <th className={cn(head, "w-1/4")}>Дундаж</th>
                  <th className={head}>Сүүлийн</th>
                  <th className={head}>Т1–Т4</th>
                  <th className={head}>Онош</th>
                </tr>
              </thead>
              <tbody>
                {classRows.map((r) => (
                  <tr key={r.s.id} className={cn(current?.s.id === r.s.id && "bg-accent/10")}>
                    <td className={cn(cell, "font-display text-heading font-bold tabular-nums")}>{r.rank ?? "—"}</td>
                    <td className={cell}>
                      <button type="button" onClick={() => setPick(r.s.id)} className="cursor-pointer text-left font-bold hover:text-accent hover:underline">
                        {r.s.name}
                      </button>
                    </td>
                    <td className={cn(cell, "font-mono text-label whitespace-nowrap")}>
                      {prettyCode(r.s.login_code)}
                      {r.s.public_code && <span className="block text-s-sub">{r.s.public_code}</span>}
                    </td>
                    <td className={cn(cell, "tabular-nums")}>{r.tests.length}</td>
                    <td className={cell}>
                      <MeterCell v={r.avg} />
                    </td>
                    <td className={cell}>
                      <Pct v={r.last?.pct ?? null} />
                    </td>
                    <td className={cell}>
                      {r.taskN ? (
                        <>
                          <Pct v={r.taskAvg} /> <span className="text-label text-s-sub">· {r.taskN}</span>
                        </>
                      ) : (
                        <span className="text-s-faint">—</span>
                      )}
                    </td>
                    <td className={cell}>
                      <Pct v={r.diag} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </section>
      )}

      {current && <StudentProgress row={current} classRows={classRows} cls={cls ?? ""} />}

      {cls && <ClassArchive cls={cls} rows={classRows} />}
    </div>
  );
}

/** Сурагчийн сорил бүрийн оноо, тухайн сорилын ангийн дундаж, ангидаа эзэлсэн байр */
function StudentProgress({ row, classRows, cls }: { row: Row & { rank: number | null }; classRows: (Row & { rank: number | null })[]; cls: string }) {
  const [family] = useState(() => (typeof window === "undefined" ? undefined : getComputedStyle(document.body).fontFamily));
  const points = row.tests.map((t) => {
    const k = testKey(t);
    const mates = classRows.map((r) => r.best.get(k)).filter((v): v is number => v !== undefined);
    const classAvg = mean(mates);
    const better = mates.filter((v) => v > t.pct).length;
    return { t, classAvg, rank: better + 1, of: Math.max(mates.length, 1) };
  });
  const above = points.filter((p) => p.classAvg !== null && p.t.pct >= p.classAvg).length;
  const labels = points.map((p, i) => `${i + 1}. ${day(p.t.created_at).slice(5).replace("-", ".")}`);

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { position: "top", align: "start", labels: { color: INK, font: { family, size: 12 }, usePointStyle: true, boxHeight: 8 } },
      tooltip: {
        callbacks: {
          title: (items) => {
            const p = points[items[0].dataIndex];
            return `${p.t.title} · ${day(p.t.created_at)}`;
          },
          label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y ?? "—"}%`,
          afterBody: (items) => {
            const p = points[items[0].dataIndex];
            return `Ангидаа ${p.rank}/${p.of}-р байр · ${p.t.correct}/${p.t.total} зөв`;
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { color: INK, font: { family, size: 11 } } },
      y: {
        min: 0,
        max: 100,
        grid: { color: GRID },
        border: { display: false },
        ticks: { color: INK, stepSize: 20, font: { family, size: 11 }, callback: (v) => `${v}%` },
      },
    },
  };

  const exportOne = () =>
    downloadXlsx(`${row.s.name}-yavts`, [
      {
        name: row.s.name,
        rows: [
          ["Огноо", "Сорил", "Зөв", "Нийт", "Оноо %", "Ангийн дундаж %", "Зөрүү", "Ангидаа эзэлсэн байр"],
          ...points.map((p) => [
            day(p.t.created_at),
            p.t.title,
            p.t.correct,
            p.t.total,
            p.t.pct,
            p.classAvg ?? "",
            p.classAvg === null ? "" : p.t.pct - p.classAvg,
            `${p.rank}/${p.of}`,
          ]),
        ],
      },
    ]);

  return (
    <section className="flex flex-col gap-6" aria-labelledby="an-one">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-eyebrow uppercase text-accent">Сурагчийн явц</p>
          <h2 id="an-one" className="font-display text-title font-bold uppercase">
            {row.s.name}
          </h2>
          <p className="text-label text-s-sub">
            {cls} анги · код {prettyCode(row.s.login_code)}
          </p>
        </div>
        {points.length > 0 && (
          <Button variant="link" onClick={exportOne}>
            Энэ сурагчийн дүнг Excel-ээр
          </Button>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {(
          [
            ["Ангидаа эзэлсэн байр", row.rank ? `${row.rank}/${classRows.filter((r) => r.avg !== null).length}` : "—"],
            ["Сорилын дундаж", row.avg === null ? "—" : `${row.avg}%`],
            ["Өгсөн сорил", row.tests.length],
            ["Ангийн дунджаас дээш", points.length ? `${above}/${points.length}` : "—"],
          ] as [string, string | number][]
        ).map(([k, v]) => (
          <BracketCard key={k} className="flex flex-col gap-1 bg-s-raised p-5">
            <dt className="text-eyebrow uppercase text-s-sub">{k}</dt>
            <dd className="font-display text-impact leading-cap font-bold tabular-nums">{v}</dd>
          </BracketCard>
        ))}
      </dl>

      {points.length === 0 ? (
        <p className="text-body text-s-sub">Энэ сурагч бүлгийн сорил хараахан өгөөгүй байна.</p>
      ) : (
        <>
          <BracketCard className="flex flex-col gap-3 bg-s-bg p-5 sm:p-6">
            <p className="font-display text-heading font-bold">Сорил бүрийн оноо ба ангийн дундаж</p>
            <div className="relative h-72 w-full">
              <Line
                role="img"
                aria-label={`${row.s.name}-ийн сорил бүрийн оноо, ангийн дундажтай харьцуулсан график`}
                options={options}
                data={{
                  labels,
                  datasets: [
                    {
                      label: row.s.name,
                      data: points.map((p) => p.t.pct),
                      borderColor: MARK,
                      backgroundColor: MARK,
                      borderWidth: 2,
                      pointRadius: 5,
                      pointHoverRadius: 7,
                      pointBorderColor: "#fff",
                      pointBorderWidth: 2,
                      tension: 0,
                    },
                    {
                      label: "Ангийн дундаж",
                      data: points.map((p) => p.classAvg),
                      borderColor: AVG_LINE,
                      backgroundColor: AVG_LINE,
                      borderWidth: 2,
                      borderDash: [6, 4],
                      pointRadius: 4,
                      pointStyle: "rectRot",
                      tension: 0,
                    },
                  ],
                }}
              />
            </div>
          </BracketCard>

          <TableWrap>
            <table className="w-full border-collapse text-body">
              <thead>
                <tr>
                  <th className={head}>#</th>
                  <th className={head}>Огноо</th>
                  <th className={head}>Сорил</th>
                  <th className={head}>Оноо</th>
                  <th className={head}>Ангийн дундаж</th>
                  <th className={head}>Зөрүү</th>
                  <th className={head}>Ангидаа байр</th>
                </tr>
              </thead>
              <tbody>
                {points
                  .map((p, i) => ({ p, i }))
                  .reverse()
                  .map(({ p, i }) => {
                    const diff = p.classAvg === null ? null : p.t.pct - p.classAvg;
                    return (
                      <tr key={p.t.id}>
                        <td className={cn(cell, "tabular-nums text-s-sub")}>{i + 1}</td>
                        <td className={cn(cell, "whitespace-nowrap tabular-nums")}>{day(p.t.created_at)}</td>
                        <td className={cell}>{p.t.title}</td>
                        <td className={cell}>
                          <Pct v={p.t.pct} /> <span className="text-label text-s-sub">· {p.t.correct}/{p.t.total}</span>
                        </td>
                        <td className={cn(cell, "tabular-nums")}>{p.classAvg === null ? "—" : `${p.classAvg}%`}</td>
                        <td className={cn(cell, "font-bold tabular-nums", diff !== null && (diff >= 0 ? "text-ok" : "text-danger"))}>
                          {diff === null ? "—" : `${diff > 0 ? "+" : diff < 0 ? "−" : "±"}${Math.abs(diff)}`}
                        </td>
                        <td className={cn(cell, "tabular-nums")}>
                          <b>{p.rank}</b>/{p.of}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </TableWrap>
        </>
      )}
    </section>
  );
}

/** Ангийн бүх сорилын архив (серверт хадгалагдсан, шинээс хуучин руу) */
function ClassArchive({ cls, rows }: { cls: string; rows: Row[] }) {
  const all = rows
    .flatMap((r) => r.tests.map((t) => ({ t, s: r.s })))
    .sort((a, b) => b.t.created_at.localeCompare(a.t.created_at));
  return (
    <section className="flex flex-col gap-3" aria-labelledby="an-arc">
      <h2 id="an-arc" className="font-display text-title font-bold uppercase">
        Архив
      </h2>
      <p className="text-label text-s-sub">
        Сурагчдын жагсаалт, сорил, даалгаврын дүн бүгд серверт хадгалагддаг тул утас, компьютер аль алинаас нэвтэрсэн ч ижил харагдана. Төхөөрөмж
        сольсон ч алга болохгүй.
      </p>
      <details className="text-body">
        <summary className="cursor-pointer text-eyebrow font-medium uppercase text-s-sub hover:text-accent">
          {cls} ангийн сорилын түүх ({all.length})
        </summary>
        {all.length === 0 ? (
          <p className="mt-3 text-s-sub">Одоогоор сорил алга.</p>
        ) : (
          <TableWrap className="mt-3">
            <table className="w-full border-collapse text-body">
              <thead>
                <tr>
                  <th className={head}>Огноо</th>
                  <th className={head}>Сурагч</th>
                  <th className={head}>Сорил</th>
                  <th className={head}>Дүн</th>
                </tr>
              </thead>
              <tbody>
                {all.map(({ t, s }) => (
                  <tr key={t.id}>
                    <td className={cn(cell, "whitespace-nowrap tabular-nums")}>{day(t.created_at)}</td>
                    <td className={cell}>{s.name}</td>
                    <td className={cell}>{t.title}</td>
                    <td className={cell}>
                      <Pct v={t.pct} /> <span className="text-label text-s-sub">· {t.correct}/{t.total}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </details>
    </section>
  );
}
