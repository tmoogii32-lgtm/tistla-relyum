import type { Metadata } from "next";
import Link from "next/link";
import { MathText } from "@/components/daalgavar/MathText";
import { BracketCard } from "@/components/ui/BracketCard";
import { Actions, Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";
import { THEORY_6, THEORY_6_TOPIC_COUNT } from "@/data/onol6";

export const metadata: Metadata = {
  title: "6-р ангийн онол",
  description: "6-р ангийн математикийн онол, томьёо, бодолттой жишээ — 7-р ангийн суурь мэдлэгийн хоцрогдлыг нөхөхөд.",
};

/** 6-р ангийн онол — бүлэг бүрт сэдэв, гол ойлголт, томьёо, бодолттой жишээ нэг хуудсанд */
export default function Onol6Page() {
  return (
    <>
      <Section tight className="pt-[calc(var(--section-y)*0.75)]">
        <Container className="flex flex-col gap-8">
          <SectionTitle
            as="h1"
            tagline={`6-р анги · ${THEORY_6.length} бүлэг · ${THEORY_6_TOPIC_COUNT} сэдэв`}
            title="6-р ангийн онол"
            lead="7-р ангийн агуулгыг ойлгоход шаардлагатай 6-р ангийн суурь мэдлэг. Оношлох сорилоор хоцрогдол гарсан сэдвээ эндээс давтаад, 7-р ангийн холбогдох сэдэв рүү шилжээрэй."
          />
          <Actions>
            <Button href="/onol">7-р ангийн онол</Button>
            <Button href="/soril" variant="link">
              Оношлох сорил →
            </Button>
          </Actions>
          <nav aria-label="Бүлгүүд" className="flex flex-wrap gap-2">
            {THEORY_6.map((c) => (
              <a
                key={c.n}
                href={`#bulag6-${c.n}`}
                className="border border-s-border px-3 py-2 text-eyebrow font-semibold uppercase transition-colors hover:border-accent hover:text-accent"
              >
                {c.roman}. {c.title}
              </a>
            ))}
          </nav>
        </Container>
      </Section>

      <Section tight>
        <Container className="flex flex-col gap-16">
          {THEORY_6.map((c) => (
            <section key={c.n} id={`bulag6-${c.n}`} aria-labelledby={`bulag6-${c.n}-h`} className="flex scroll-mt-24 flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 id={`bulag6-${c.n}-h`} className="flex flex-wrap items-baseline gap-x-3 font-display text-heading leading-headline font-bold uppercase">
                  <span className="text-accent">{c.roman} бүлэг</span>
                  <span>{c.title}</span>
                </h2>
                <span className="text-eyebrow uppercase text-s-sub">
                  Зорилт {c.goal}
                  {c.link7 && (
                    <>
                      {" · "}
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
    </>
  );
}
