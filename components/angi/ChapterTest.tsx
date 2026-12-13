"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { MathText } from "@/components/daalgavar/MathText";
import { PracticeButton } from "@/components/onol/PracticeButton";
import { BracketCard } from "@/components/ui/BracketCard";
import { Actions, Button } from "@/components/ui/Button";
import { EXAM_GENS, EXAM_MINUTES, EXAM_SIZE, gradeByNum } from "@/data/grades";
import { formatTime, useTimer } from "@/hooks/useTimer";
import { makeTest, type TestItem } from "@/lib/gradeTest";
import { judge } from "@/lib/judge";
import { MASTERED, PARTIAL } from "@/data/diagnostic";
import { cn } from "@/lib/cn";
import { submitStudentResult, useStudent } from "@/lib/studentSession";
import { useScores } from "./useScores";

const LEVEL = ["Т1 Суурь", "Т2 Дунд", "Т3 Ахисан", "Т4 Гүнзгий"];

type Props = { grade: number; chapter: number | "exam" };

/** Бүлгийн сорил (20 бодлого) эсвэл улсын шалгалтын жишиг (40 бодлого, 80 минут) */
export function ChapterTest({ grade, chapter }: Props) {
  const g = gradeByNum(grade)!;
  const exam = chapter === "exam";
  const ch = exam ? null : g.chapters.find((c) => c.n === chapter)!;
  const key = `${grade}-${chapter}`;
  const { scores, save } = useScores();
  const [seed, setSeed] = useState<string | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const timer = useTimer(EXAM_MINUTES * 60);
  const student = useStudent();
  /** Багшид илгээсэн төлөв — seed бүрт нэг л удаа илгээнэ */
  const [sent, setSent] = useState<{ seed: string; ok: boolean } | null>(null);
  const sentFor = useRef<string | null>(null);
  const startedAt = useRef(0);

  const items: TestItem[] = useMemo(() => {
    if (!seed) return [];
    return exam
      ? makeTest(EXAM_GENS, seed, { size: EXAM_SIZE, open: 4, shift: g.shift })
      : makeTest(ch!.gens, seed, { size: 20, open: 2, shift: g.shift });
  }, [seed, exam, ch, g.shift]);

  const verdicts = items.map((it, i) => {
    const a = answers[i] ?? "";
    if (it.mode === "input" && it.ans) return judge(it.ans, a) === "ok";
    return a !== "" && it.choices[Number(a)] === it.right;
  });
  const correct = verdicts.filter(Boolean).length;
  const pct = items.length ? Math.round((correct / items.length) * 100) : 0;

  /** Нэвтэрсэн сурагчийн дүнг багшид нь илгээнэ (Supabase test_results) */
  const report = (forSeed: string) => {
    if (!student || sentFor.current === forSeed) return;
    sentFor.current = forSeed;
    void submitStudentResult({
      grade,
      chapter: exam ? "ulsyn" : String(chapter),
      title: exam ? `${grade}-р анги · улсын шалгалтын жишиг` : `${grade}-р анги · ${ch!.n}. ${ch!.title}`,
      correct,
      total: items.length,
      seconds: Math.round((Date.now() - startedAt.current) / 1000),
    }).then((ok) => setSent({ seed: forSeed, ok }));
  };

  const start = () => {
    startedAt.current = Date.now();
    setSeed(`${key}|${Date.now()}`);
    setAnswers([]);
    setDone(false);
    if (exam) timer.restart();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = () => {
    setDone(true);
    if (exam && timer.running) timer.toggle();
    save(key, pct);
    if (seed) report(seed);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Хугацаа дуусвал автоматаар илгээнэ (дүнг хадгалах нь гадаад store-д бичих тул effect-д)
  const timeUp = exam && !!seed && timer.done;
  const finished = done || timeUp;
  useEffect(() => {
    if (!timeUp || done) return;
    save(key, pct);
    if (seed) report(seed);
    // report нь render бүрт шинэ — seed/timeUp өөрчлөгдөхөд л ажиллана
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeUp, done, save, key, pct, seed]);

  const best = scores[key];

  if (!seed) {
    return (
      <BracketCard accent className="flex max-w-3xl flex-col gap-4 bg-s-raised p-6 sm:p-8">
        <p className="text-body leading-display">
          {exam
            ? `${EXAM_SIZE} бодлого (${EXAM_SIZE - 4} сонгох + 4 задгай), ${EXAM_MINUTES} минут. Хугацаа дуусахад автоматаар илгээгдэнэ.`
            : "20 бодлого: 18 сонгох + 2 задгай. Бодлогууд хөнгөнөөс хүнд рүү эрэмбэлэгдсэн, бодох бүрт шинэ тоогоор үүснэ. Бодлого бүр 5 оноо — нийт 100 оноо нь шууд хувь болно."}
        </p>
        <p className="text-eyebrow uppercase text-s-sub">
          {student ? (
            <>
              Сурагч: <b className="text-s-fg">{student.name}</b> ({student.cls}) — дүн тань багшид автоматаар очно.
            </>
          ) : (
            <>
              <Link href="/suragch" className="font-semibold text-accent hover:underline">
                Сурагчийн кодоор нэвтрэх
              </Link>{" "}
              — дүн тань багшид очно.
            </>
          )}
        </p>
        {best && (
          <p className="text-eyebrow uppercase text-s-sub">
            Таны хамгийн сайн дүн: <b className="text-s-fg">{best.best}%</b> · сүүлд {best.last}% ({best.date})
          </p>
        )}
        <Actions>
          <Button onClick={start}>Сорил эхлэх</Button>
        </Actions>
      </BracketCard>
    );
  }

  const status = pct >= MASTERED ? "ok" : pct >= PARTIAL ? "mid" : "low";

  return (
    <div className="flex flex-col gap-8">
      {exam && !finished && (
        <div className="sticky top-(--nav-h) z-30 flex items-center justify-between border border-s-border bg-s-bg px-4 py-3">
          <span className="text-eyebrow uppercase text-s-sub">
            Хариулсан {answers.filter((a) => a !== undefined && a !== "").length}/{items.length}
          </span>
          <span className={cn("font-display text-title font-bold tabular-nums", timer.left < 300 && "text-danger")}>{formatTime(timer.left)}</span>
        </div>
      )}

      {finished && (
        <BracketCard
          accent
          className={cn("grid gap-4 p-6 sm:p-8 md:grid-cols-[auto_1fr] md:items-center", { ok: "bg-ok/10", mid: "bg-warn/10", low: "bg-danger/10" }[status])}
        >
          <p className={cn("font-display text-impact leading-cap font-bold", { ok: "text-ok", mid: "text-warn", low: "text-danger" }[status])}>{pct}%</p>
          <div className="flex flex-col gap-2">
            <p className="font-display text-heading font-bold uppercase">
              {status === "ok" ? "Эзэмшсэн" : status === "mid" ? "Хэсэгчлэн хоцрогдолтой" : "Хоцрогдолтой"}
            </p>
            <p className="text-body leading-display">
              {correct}/{items.length} зөв.{" "}
              {status === "ok"
                ? "Сайн байна! Дараагийн бүлэг рүү шилжих эсвэл Т3–Т4 түвшнээр ахиулаарай."
                : status === "mid"
                  ? "Алдсан бодлогуудын бодолтыг уншаад, Т2 түвшний даалгавраар бататгаарай."
                  : "Онолоо давтаж, Т1 (Суурь) түвшнээс эхэлж даалгавар бодоорой. Дараа нь сорилыг дахин өгөөрэй."}
            </p>
            <p className="text-eyebrow uppercase text-s-sub" role="status">
              {!student ? (
                <>
                  Дүн зөвхөн энэ төхөөрөмжид хадгалагдлаа.{" "}
                  <Link href="/suragch" className="font-semibold text-accent hover:underline">
                    Багшийн өгсөн кодоор нэвтэрвэл
                  </Link>{" "}
                  дүн тань багшид очно.
                </>
              ) : sent?.seed === seed ? (
                sent.ok ? (
                  `✓ Дүн ${student.name}-ийн нэр дээр багшид илгээгдлээ`
                ) : (
                  "Дүнг багшид илгээж чадсангүй — интернэтээ шалгана уу."
                )
              ) : (
                "Дүнг багшид илгээж байна…"
              )}
            </p>
            <Actions>
              <Button onClick={start}>Шинэ хувилбар бодох</Button>
              {ch?.theory && (
                <Button href={ch.theory} variant="link">
                  Онол давтах →
                </Button>
              )}
              {ch?.practice && <PracticeButton topicId={ch.practice} label="Т1–Т4 даалгавар" />}
            </Actions>
          </div>
        </BracketCard>
      )}

      <ol className="flex flex-col gap-4">
        {items.map((it, i) => {
          const a = answers[i] ?? "";
          const ok = verdicts[i];
          return (
            <li key={i}>
              <BracketCard className={cn("flex flex-col gap-3 bg-s-raised p-5", finished && (ok ? "bg-ok/10" : "bg-danger/10"))}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-lead leading-display font-medium">
                    <span className="mr-2 font-display font-bold text-accent">{i + 1}.</span>
                    <MathText text={it.p.text} />
                  </p>
                  <span className="shrink-0 text-eyebrow uppercase text-s-sub">{LEVEL[it.level]}</span>
                </div>
                {it.mode === "choice" ? (
                  <div role="radiogroup" aria-label={`${i + 1}-р бодлогын сонголт`} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {it.choices.map((c, ci) => {
                      const chosen = a === String(ci);
                      const isRight = c === it.right;
                      return (
                        <button
                          key={ci}
                          type="button"
                          role="radio"
                          aria-checked={chosen}
                          disabled={finished}
                          onClick={() => setAnswers((prev) => Object.assign([...prev], { [i]: String(ci) }))}
                          className={cn(
                            "flex cursor-pointer items-center gap-2 border px-3 py-2 text-left text-body transition-colors disabled:cursor-default",
                            chosen ? "border-accent bg-accent-muted" : "border-s-border hover:border-accent",
                            finished && isRight && "border-ok bg-ok/20",
                            finished && chosen && !isRight && "border-danger bg-danger/20",
                          )}
                        >
                          <span className="font-display font-bold">{"ABCD"[ci]}.</span>
                          <MathText text={c} />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <label className="flex flex-wrap items-center gap-3 text-body">
                    <span className="text-eyebrow uppercase text-s-sub">Хариу (задгай):</span>
                    <input
                      value={a}
                      disabled={finished}
                      inputMode="decimal"
                      onChange={(e) => setAnswers((prev) => Object.assign([...prev], { [i]: e.target.value }))}
                      placeholder="жишээ: −3,5 эсвэл 2/3"
                      className="w-48 border border-s-border bg-s-bg px-3 py-2"
                    />
                  </label>
                )}
                {finished && (
                  <details className="text-body">
                    <summary className="cursor-pointer text-eyebrow font-bold uppercase">
                      {ok ? <span className="text-ok">✓ Зөв</span> : <span className="text-danger">✗ Зөв хариу: </span>}
                      {!ok && <MathText text={it.right} />} · Бодолт
                    </summary>
                    <ol className="mt-2 flex list-decimal flex-col gap-1 pl-6">
                      {it.p.steps.map((s) => (
                        <li key={s}>
                          <MathText text={s} />
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
              </BracketCard>
            </li>
          );
        })}
      </ol>

      {!finished ? (
        <Actions>
          <Button onClick={submit}>Илгээж дүнгээ харах</Button>
        </Actions>
      ) : (
        <Actions>
          <Button onClick={start}>Шинэ хувилбар бодох</Button>
          <Button href={`/angi/${grade}`} variant="link">
            {g.title}-ийн бүлгүүд →
          </Button>
        </Actions>
      )}
      <p className="text-eyebrow text-s-sub">
        Хоцрогдол гэж юу болох, хэрхэн нөхөх талаар{" "}
        <Link href="/hotsrogdol-gej-yu" className="text-accent hover:underline">
          эндээс
        </Link>{" "}
        уншаарай.
      </p>
    </div>
  );
}
