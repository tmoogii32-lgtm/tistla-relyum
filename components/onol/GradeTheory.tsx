import Link from "next/link";
import { MathText } from "@/components/daalgavar/MathText";
import { BracketCard } from "@/components/ui/BracketCard";
import { Container, Section } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import type { TheoryChapter } from "@/data/onol";

/* 6, 8, 9-р ангийн онолын хуудасны нийтлэг хэсэг: бүлэг бүрт сэдвийн карт (гол ойлголт, томьёо, бодолттой жишээ). */

export type GradeChapter = TheoryChapter & { goal?: string; link7?: string };

const GRADE_LINKS = [
  { grade: 6, href: "/onol-6" },
  { grade: 7, href: "/onol" },
  { grade: 8, href: "/onol-8" },
  { grade: 9, href: "/onol-9" },
];

/** 6–9-р ангийн онол хооронд шилжих */
export function GradeSwitcher({ current }: { current: number }) {
  return (
    <nav aria-label="Анги сонгох" className="flex flex-wrap gap-2">
      {GRADE_LINKS.map((g) => (
        <Link
          key={g.grade}
          href={g.href}
          aria-current={g.grade === current ? "page" : undefined}
          className={cn(
            "border px-4 py-2 font-display text-title font-bold transition-colors",
            g.grade === current ? "border-accent bg-accent text-foreground" : "border-s-border hover:border-accent hover:text-accent",
          )}
        >
          {g.grade}-р анги
        </Link>
      ))}
    </nav>
  );
}

/** Бүлэг рүү үсрэх холбоосууд */
export function ChapterNav({ chapters, prefix }: { chapters: GradeChapter[]; prefix: string }) {
  return (
    <nav aria-label="Бүлгүүд" className="flex flex-wrap gap-2">
      {chapters.map((c) => (
        <a
          key={c.n}
          href={`#${prefix}-${c.n}`}
          className="border border-s-border px-3 py-2 text-eyebrow font-semibold uppercase transition-colors hover:border-accent hover:text-accent"
        >
          {c.roman}. {c.title}
        </a>
      ))}
    </nav>
  );
}

/** Бүлэг, сэдвийн картууд. `testGrade` — бүлэг бүрт /angi/<анги>/<бүлэг> сорилын холбоос */
export function GradeTheory({ chapters, prefix, testGrade }: { chapters: GradeChapter[]; prefix: string; testGrade?: number }) {
  return (
      <Section tight>
        <Container className="flex flex-col gap-16">
          {chapters.map((c) => (
            <section key={c.n} id={`${prefix}-${c.n}`} aria-labelledby={`${prefix}-${c.n}-h`} className="flex scroll-mt-24 flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 id={`${prefix}-${c.n}-h`} className="flex flex-wrap items-baseline gap-x-3 font-display text-heading leading-headline font-bold uppercase">
                  <span className="text-accent">{c.roman} бүлэг</span>
                  <span>{c.title}</span>
                </h2>
                <span className="flex flex-wrap gap-x-3 text-eyebrow uppercase text-s-sub">
                  {c.goal && <span>Зорилт {c.goal}</span>}
                  {testGrade && (
                    <Link href={`/angi/${testGrade}/${c.n}`} className="font-semibold text-accent hover:underline">
                      Бүлгийн сорил →
                    </Link>
                  )}
                  {c.link7 && (
                    <>
                      <Link href={`/onol/${c.link7}`} className="font-semibold text-accent hover:underline">
                        7-р ангид үргэлжилнэ →
                      </Link>
                    </>
                  )}
                </span>
              </div>
              <ul className="grid gap-4 md:grid-cols-2">
                {c.topics.map((t) => (
                  <li key={t.id}>
                    <BracketCard as="article" className="flex h-full flex-col gap-4 bg-s-raised p-5 sm:p-6">
                      <h3 className="flex items-baseline gap-3 font-display text-title font-bold">
                        <span className="text-accent">{t.id.slice(2)}</span>
                        <span>{t.title}</span>
                      </h3>
                      <ul className="flex flex-col gap-2">
                        {t.points.map((p) => (
                          <li key={p} className="flex gap-3 text-body leading-display">
                            <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 bg-accent" />
                            <MathText text={p} />
                          </li>
                        ))}
                      </ul>
                      {t.formulas && (
                        <div className="flex flex-col gap-1 border-l-4 border-accent bg-s-bg px-4 py-3">
                          {t.formulas.map((f) => (
                            <p key={f} className="text-lead font-medium">
                              <MathText text={f} />
                            </p>
                          ))}
                        </div>
                      )}
                      {t.example && (
                        <details className="group mt-auto border-t border-s-border pt-3">
                          <summary className="cursor-pointer text-eyebrow font-bold uppercase text-accent">Бодолттой жишээ</summary>
                          <div className="mt-3 flex flex-col gap-2">
                            <p className="font-medium">
                              <MathText text={t.example.q} />
                            </p>
                            <ol className="flex flex-col gap-1">
                              {t.example.steps.map((s, si) => (
                                <li key={s} className="flex gap-3 text-body leading-display">
                                  <span className="grid size-6 shrink-0 place-items-center bg-accent-muted text-eyebrow font-bold">{si + 1}</span>
                                  <MathText text={s} />
                                </li>
                              ))}
                            </ol>
                            <p>
                              <span className="text-eyebrow font-bold uppercase text-ok">Хариу: </span>
                              <MathText text={t.example.a} />
                            </p>
                          </div>
                        </details>
                      )}
                    </BracketCard>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Container>
      </Section>
  );
}
