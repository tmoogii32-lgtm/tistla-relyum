import type { Metadata } from "next";
import { ChapterNav, GradeSwitcher, GradeTheory } from "@/components/onol/GradeTheory";
import { Actions, Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";
import { THEORY_8, THEORY_8_TOPIC_COUNT } from "@/data/onol8";

export const metadata: Metadata = {
  title: "8-р ангийн онол",
  description: "8-р ангийн математикийн онол: бүлэг бүрийн гол ойлголт, томьёо, бодолттой жишээ, бүлгийн сорилын холбоос.",
};

export default function Onol8Page() {
  return (
    <>
      <Section tight className="pt-[calc(var(--section-y)*0.75)]">
        <Container className="flex flex-col gap-8">
          <GradeSwitcher current={8} />
          <SectionTitle
            as="h1"
            tagline={`8-р анги · ${THEORY_8.length} бүлэг · ${THEORY_8_TOPIC_COUNT} сэдэв`}
            title="8-р ангийн онол"
            lead="Бүлэг бүрийн гол ойлголт, томьёо, алхам алхмаар бодсон жишээ. Уншаад бүлгийн сорилоор мэдлэгээ шалгаж, хоцрогдолтой сэдвээ олоорой."
          />
          <Actions>
            <Button href="/angi/8">8-р ангийн сорил</Button>
            <Button href="/tomyo">Томьёоны сан</Button>
          </Actions>
          <ChapterNav chapters={THEORY_8} prefix="bulag8" />
        </Container>
      </Section>

      <GradeTheory chapters={THEORY_8} prefix="bulag8" testGrade={8} />
    </>
  );
}
