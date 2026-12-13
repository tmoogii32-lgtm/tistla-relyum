import type { Metadata } from "next";
import { ChapterNav, GradeSwitcher, GradeTheory } from "@/components/onol/GradeTheory";
import { Actions, Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";
import { THEORY_9, THEORY_9_TOPIC_COUNT } from "@/data/onol9";

export const metadata: Metadata = {
  title: "9-р ангийн онол",
  description: "9-р ангийн математикийн онол: бүлэг бүрийн гол ойлголт, томьёо, бодолттой жишээ, бүлгийн сорилын холбоос.",
};

export default function Onol9Page() {
  return (
    <>
      <Section tight className="pt-[calc(var(--section-y)*0.75)]">
        <Container className="flex flex-col gap-8">
          <GradeSwitcher current={9} />
          <SectionTitle
            as="h1"
            tagline={`9-р анги · ${THEORY_9.length} бүлэг · ${THEORY_9_TOPIC_COUNT} сэдэв`}
            title="9-р ангийн онол"
            lead="Суурь боловсролын төгсгөлийн агуулга: квадрат тэгшитгэл, функц, тригонометр, тойрог, магадлал. Бүлэг бүрийг уншаад сорил, улсын шалгалтын жишгээр бэлдээрэй."
          />
          <Actions>
            <Button href="/angi/9">9-р ангийн сорил</Button>
            <Button href="/angi/9/ulsyn">Улсын шалгалтын жишиг</Button>
            <Button href="/tomyo">Томьёоны сан</Button>
          </Actions>
          <ChapterNav chapters={THEORY_9} prefix="bulag9" />
        </Container>
      </Section>

      <GradeTheory chapters={THEORY_9} prefix="bulag9" testGrade={9} />
    </>
  );
}
