import type { Metadata } from "next";
import { StudentPanel } from "@/components/suragch/StudentPanel";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";

export const metadata: Metadata = {
  title: "Сурагч",
  description: "Сурагч багшийн өгсөн кодоор нэвтэрч сорил өгөөд, дүнгээ харна.",
  robots: { index: false },
};

export default function SuragchPage() {
  return (
    <Section tight className="pt-[calc(var(--section-y)*0.75)]">
      <Container className="flex flex-col gap-10">
        <SectionTitle
          as="h1"
          tagline="Сурагч"
          title="Миний сорил, дүн"
          lead="Багшийнхаа өгсөн кодоор нэвтэр. Анги, сорил хэсгээс бүлгийн сорил өгөхөд дүн тань энд болон багшид чинь харагдана."
        />
        <StudentPanel />
      </Container>
    </Section>
  );
}
