import type { Metadata } from "next";
import { ChapterNav, GradeSwitcher, GradeTheory } from "@/components/onol/GradeTheory";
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
          <GradeSwitcher current={6} />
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
          <ChapterNav chapters={THEORY_6} prefix="bulag6" />
        </Container>
      </Section>

      <GradeTheory chapters={THEORY_6} prefix="bulag6" />
    </>
  );
}
