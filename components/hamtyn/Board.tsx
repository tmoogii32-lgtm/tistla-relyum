"use client";

import { useMemo, useState } from "react";
import { AccountBar, LoginCard } from "@/components/hotsrogdol/TeacherAuth";
import { useTracker } from "@/components/hotsrogdol/useTracker";
import { BracketCard } from "@/components/ui/BracketCard";
import { Button } from "@/components/ui/Button";
import { TableWrap } from "@/components/ui/Lists";
import { DIAG_STRANDS, MASTERED, PARTIAL } from "@/data/diagnostic";
import { diagnose, rtiTier, statusOf, type Diagnosis } from "@/lib/diagnosis";
import { cn } from "@/lib/cn";

/* Багш нарын хамтын самбар: бүх багшийн сурагчдын оношлох сорилын СҮҮЛИЙН дүнг ангиар нэгтгэнэ.
   Сурагчийн нэр харагдахгүй — зөвхөн нэгтгэсэн үзүүлэлт (хувийн мэдээллийг хамгаална). */

const TONE = { ok: "text-ok", mid: "text-warn", low: "text-danger" } as const;
const cell = "border-b border-s-border px-3 py-2";
const head = "border-b border-s-border bg-s-raised px-3 py-2 text-left text-eyebrow uppercase";

type Row = { cls: string; d: Diagnosis; tier: 1 | 2 | 3 };
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);

function Pct({ v }: { v: number | null }) {
  if (v === null) return <span className="text-s-faint">—</span>;
  return <span className={cn("font-bold tabular-nums", TONE[statusOf(v)])}>{v}%</span>;
}

export function Board() {
  const { status, email, state, diag } = useTracker();
  const [cls, setCls] = useState<string>("all");

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    for (const s of state.students) {
      const attempts = diag[s.id];
      if (!attempts?.length) continue;
      const d = diagnose(attempts[attempts.length - 1]);
      const prev = attempts.length > 1 ? diagnose(attempts[attempts.length - 2]) : null;
      out.push({ cls: s.cls?.trim() || "Ангигүй", d, tier: rtiTier(d, prev) });
    }
    return out;
  }, [state.students, diag]);

  const classes = useMemo(() => [...new Set(rows.map((r) => r.cls))].sort((a, b) => a.localeCompare(b, "mn")), [rows]);
  const shown = cls === "all" ? rows : rows.filter((r) => r.cls === cls);

  const byClass = useMemo(
    () =>
      classes.map((c) => {
        const rs = rows.filter((r) => r.cls === c);
        const strandPct = DIAG_STRANDS.map((st) => {
          const v = rs.map((r) => r.d.byStrand.find((x) => x.strand === st)?.pct).filter((x): x is number => x !== undefined);
          return v.length ? avg(v) : null;
        });
        return {
          cls: c,
          n: rs.length,
          pct: avg(rs.map((r) => r.d.pct)),
          behind: rs.filter((r) => r.d.pct < MASTERED).length,
          strandPct,
        };
      }),
    [classes, rows],
  );

  const weakTopics = useMemo(() => {
    const m = new Map<string, { n: number; sum: number }>();
    for (const r of shown)
      for (const t of r.d.weakTopics) {
        const x = m.get(t.topic) ?? { n: 0, sum: 0 };
        x.n += 1;
        x.sum += t.pct;
        m.set(t.topic, x);
      }
    return [...m.entries()]
      .map(([topic, x]) => ({ topic, n: x.n, share: shown.length ? Math.round((x.n / shown.length) * 100) : 0 }))
      .sort((a, b) => b.n - a.n)
      .slice(0, 10);
  }, [shown]);

  if (status === "loading") return <p className="text-body text-s-sub">Ачаалж байна…</p>;
  if (status === "signedOut") return <LoginCard />;

  const tiers = [1, 2, 3].map((t) => shown.filter((r) => r.tier === t).length);
  const total = shown.length;

  return (
    <div className="flex flex-col gap-10">
      <AccountBar email={email} />

      {rows.length === 0 ? (
        <BracketCard className="flex max-w-2xl flex-col gap-3 bg-s-raised p-6">
          <p className="text-body leading-display">
            Одоогоор оношлох сорил өгсөн сурагч алга. Сурагчдаа бүртгээд сорилын холбоосыг өгөхөд энд бүх багшийн дүн нэгтгэгдэнэ.
          </p>
          <Button href="/hotsrogdol">Хоцрогдлыг тооцох самбар</Button>
        </BracketCard>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Ангиар шүүх">
            {["all", ...classes].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cls === c}
                onClick={() => setCls(c)}
                className={cn(
                  "cursor-pointer border px-3 py-2 text-eyebrow font-semibold uppercase transition-colors",
                  cls === c ? "border-accent bg-accent text-foreground" : "border-s-border hover:border-accent",
                )}
              >
                {c === "all" ? "Бүх анги" : c}
              </button>
            ))}
          </div>

          {/* Гол үзүүлэлт */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Сорил өгсөн сурагч", value: String(total) },
              { label: "Дундаж гүйцэтгэл", value: `${avg(shown.map((r) => r.d.pct))}%` },
              { label: `Хоцрогдолтой (< ${MASTERED}%)`, value: `${shown.filter((r) => r.d.pct < MASTERED).length}` },
              { label: `Ноцтой (< ${PARTIAL}%)`, value: `${shown.filter((r) => r.d.pct < PARTIAL).length}` },
            ].map((k) => (
              <BracketCard key={k.label} className="flex flex-col gap-1 bg-s-raised p-5">
                <span className="font-display text-heading font-bold tabular-nums">{k.value}</span>
                <span className="text-eyebrow uppercase text-s-sub">{k.label}</span>
              </BracketCard>
            ))}
          </div>

          {/* RTI шат */}
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-title font-bold uppercase">Дэмжлэгийн шатаар</h2>
            <div className="flex h-8 w-full overflow-hidden border border-s-border" aria-hidden="true">
              {tiers.map((n, i) =>
                n ? <span key={i} className={cn(["bg-ok", "bg-warn", "bg-danger"][i])} style={{ width: `${(n / total) * 100}%` }} /> : null,
              )}
            </div>
            <p className="text-body">
              1-р шат (ангийн): <b>{tiers[0]}</b> · 2-р шат (бага бүлэг): <b>{tiers[1]}</b> · 3-р шат (ганцаарчилсан): <b>{tiers[2]}</b>
            </p>
          </section>

          {/* Анги × хүрээ */}
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-title font-bold uppercase">Анги × хүрээний дулааны зураглал</h2>
            <TableWrap>
              <table className="w-full min-w-[44rem] border-collapse text-body">
                <thead>
                  <tr>
                    <th className={head}>Анги</th>
                    <th className={head}>Сурагч</th>
                    <th className={head}>Дундаж</th>
                    <th className={head}>Хоцрогдолтой</th>
                    {DIAG_STRANDS.map((s) => (
                      <th key={s} className={head}>
                        {s}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {byClass.map((c) => (
                    <tr key={c.cls}>
                      <th scope="row" className={cn(cell, "text-left font-display uppercase")}>
                        {c.cls}
                      </th>
                      <td className={cn(cell, "tabular-nums")}>{c.n}</td>
                      <td className={cell}>
                        <Pct v={c.pct} />
                      </td>
                      <td className={cn(cell, "tabular-nums")}>
                        {c.behind} ({c.n ? Math.round((c.behind / c.n) * 100) : 0}%)
                      </td>
                      {c.strandPct.map((v, i) => (
                        <td key={i} className={cell}>
                          <Pct v={v} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </section>

          {/* Нийтлэг сул сэдэв */}
          <section className="flex flex-col gap-3">
            <h2 className="font-display text-title font-bold uppercase">Нийтлэг сул сэдэв — хамтдаа анхаарах</h2>
            <p className="max-w-3xl text-body leading-display text-s-sub">
              Олон сурагчид давтагдсан сул сэдвийг багш нар хамтдаа хэлэлцэж, судалгаат хичээл (Lesson Study), нэгдсэн Т1–Т2 даалгавар
              бэлтгэхэд ашиглаарай.
            </p>
            <ol className="flex flex-col gap-2">
              {weakTopics.map((t, i) => (
                <li key={t.topic} className="grid grid-cols-[2rem_minmax(0,14rem)_1fr_4rem] items-center gap-3 text-body">
                  <span className="font-display font-bold text-accent">{i + 1}</span>
                  <span>{t.topic}</span>
                  <span className="h-3 bg-s-border" aria-hidden="true">
                    <span className="block h-full bg-danger" style={{ width: `${t.share}%` }} />
                  </span>
                  <span className="text-right tabular-nums">
                    {t.n} ({t.share}%)
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
