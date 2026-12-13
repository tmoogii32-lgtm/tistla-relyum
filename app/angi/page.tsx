import type { Metadata } from "next";
import Link from "next/link";
import { BracketCard } from "@/components/ui/BracketCard";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";
import { GRADES } from "@/data/grades";

export const metadata: Metadata = {
  title: "Анги, сорил",
  description: "Суурь боловсролын 6–9-р ангийн математикийн бүлэг бүрийн сорил: хөнгөнөөс хүнд рүү, бодох бүрт шинэ тоогоор.",
};

/** Суурь боловсрол: 6–9-р анги */
export default function AngiPage() {
  return (
    <Section tight className="pt-[calc(var(--section-y)*0.75)]">
      <Container className="flex flex-col gap-10">
        <SectionTitle
          as="h1"
          tagline="Суурь боловсрол · 6–9-р анги"
          title="Анги, сорил"
          lead="Ангиа сонгоод бүлэг бүрийн сорилыг бодож, аль сэдэвт хоцрогдол байгааг өөрөө тодорхойл. Сорил бүр 18 сонгох + 2 задгай бодлоготой, 100 оноо нь шууд хувь болно."
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GRADES.map((g) => (
            <li key={g.grade}>
              <Link href={`/angi/${g.grade}`} className="group block h-full">
                <BracketCard className="flex h-full flex-col gap-3 bg-s-raised p-6 transition-colors group-hover:bg-accent-muted">
                  <span className="font-display text-impact leading-cap font-bold text-accent">{g.grade}</span>
                  <span className="font-display text-title font-bold uppercase">{g.title}</span>
                  <span className="text-body leading-display">{g.lead}</span>
                  <span className="mt-auto pt-2 text-eyebrow font-semibold uppercase text-s-sub group-hover:text-s-fg">
                    {g.chapters.length} бүлэг · {g.chapters.length * 20} бодлого{g.grade === 9 ? " + улсын шалгалт" : ""} →
                  </span>
                </BracketCard>
              </Link>
            </li>
          ))}
        </ul>
        <p className="max-w-3xl text-body leading-display text-s-sub">
          Дүн энэ төхөөрөмж дээр хадгалагдана. Багшид бүртгүүлсэн бол{" "}
          <Link href="/soril" className="text-accent hover:underline">
            оношлох сорил
          </Link>{" "}
          өгч, дүнгээ багштайгаа хуваалцаарай.
        </p>
      </Container>
    </Section>
  );
}
