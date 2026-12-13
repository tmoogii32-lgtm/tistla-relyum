import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChapterList } from "@/components/angi/ChapterList";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";
import { GRADES, gradeByNum } from "@/data/grades";

export function generateStaticParams() {
  return GRADES.map((g) => ({ grade: String(g.grade) }));
}

export async function generateMetadata({ params }: { params: Promise<{ grade: string }> }): Promise<Metadata> {
  const g = gradeByNum(Number((await params).grade));
  return g ? { title: `${g.title} · Сорил` } : {};
}

export default async function GradePage({ params }: { params: Promise<{ grade: string }> }) {
  const g = gradeByNum(Number((await params).grade));
  if (!g) notFound();
  return (
    <Section tight className="pt-[calc(var(--section-y)*0.75)]">
      <Container className="flex flex-col gap-10">
        <nav aria-label="Замнал" className="text-eyebrow uppercase text-s-sub">
          <Link href="/angi" className="hover:text-accent">
            Анги, сорил
          </Link>{" "}
          / {g.title}
        </nav>
        <SectionTitle as="h1" tagline={`${g.chapters.length} бүлэг`} title={g.title} lead={g.lead} />
        <ChapterList grade={g.grade} />
      </Container>
    </Section>
  );
}
