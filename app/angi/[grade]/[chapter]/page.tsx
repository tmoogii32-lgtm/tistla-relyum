import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChapterTest } from "@/components/angi/ChapterTest";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";
import { EXAM_MINUTES, EXAM_SIZE, GRADES, gradeByNum } from "@/data/grades";

export function generateStaticParams() {
  return [
    ...GRADES.flatMap((g) => g.chapters.map((c) => ({ grade: String(g.grade), chapter: String(c.n) }))),
    { grade: "9", chapter: "ulsyn" },
  ];
}

function resolve(grade: string, chapter: string) {
  const g = gradeByNum(Number(grade));
  if (!g) return null;
  if (chapter === "ulsyn" && g.grade === 9)
    return { g, n: "exam" as const, title: "Улсын шалгалтын жишиг", tagline: `${EXAM_SIZE} бодлого · ${EXAM_MINUTES} минут` };
  const c = g.chapters.find((x) => String(x.n) === chapter);
  return c ? { g, n: c.n, title: c.title, tagline: `${c.n}-р бүлэг · 20 бодлого` } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ grade: string; chapter: string }> }): Promise<Metadata> {
  const p = await params;
  const r = resolve(p.grade, p.chapter);
  return r ? { title: `${r.g.title} · ${r.title}` } : {};
}

export default async function ChapterPage({ params }: { params: Promise<{ grade: string; chapter: string }> }) {
  const p = await params;
  const r = resolve(p.grade, p.chapter);
  if (!r) notFound();
  return (
    <Section tight className="pt-[calc(var(--section-y)*0.75)]">
      <Container className="flex max-w-5xl flex-col gap-8">
        <nav aria-label="Замнал" className="text-eyebrow uppercase text-s-sub">
          <Link href="/angi" className="hover:text-accent">
            Анги, сорил
          </Link>{" "}
          /{" "}
          <Link href={`/angi/${r.g.grade}`} className="hover:text-accent">
            {r.g.title}
          </Link>
        </nav>
        <SectionTitle as="h1" tagline={`${r.g.title} · ${r.tagline}`} title={r.title} />
        <ChapterTest grade={r.g.grade} chapter={r.n} />
      </Container>
    </Section>
  );
}
