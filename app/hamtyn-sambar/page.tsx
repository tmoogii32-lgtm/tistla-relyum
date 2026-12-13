import type { Metadata } from "next";
import { Board } from "@/components/hamtyn/Board";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";

export const metadata: Metadata = { title: "Багш нарын хамтын самбар", robots: { index: false, follow: false } };

export default function HamtynSambarPage() {
  return (
    <Section tight className="pt-[calc(var(--section-y)*0.75)]">
      <Container className="flex flex-col gap-10">
        <SectionTitle
          as="h1"
          tagline="Багш нарт · Нэгдсэн үр дүн"
          title="Хамтын самбар"
          lead="Бүх багшийн сурагчдын оношлох сорилын сүүлийн дүнг ангиар нэгтгэж, нийтлэг сул сэдэв, дэмжлэгийн шатыг харуулна. Сурагчийн нэр харагдахгүй."
        />
        <Board />
      </Container>
    </Section>
  );
}
