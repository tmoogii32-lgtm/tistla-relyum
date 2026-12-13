import type { Metadata } from "next";
import { PublicDashboard } from "@/components/dun/PublicDashboard";
import { Actions, Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";

export const metadata: Metadata = {
  title: "Нэгдсэн дүн",
  description: "6–9-р ангийн сурагчдын бүлгийн сорилын нэгдсэн дүн: ангийн түвшин, бүлэг, анги, долоо хоногоор.",
};

export default function DunPage() {
  return (
    <Section tight className="pt-[calc(var(--section-y)*0.75)]">
      <Container className="flex flex-col gap-10">
        <SectionTitle
          as="h1"
          tagline="Нэгдсэн самбар · 6–9-р анги"
          title="Нэгдсэн дүн"
          lead="Бүх сурагчийн бүлгийн сорилын дүнг нэгтгэсэн самбар. Аль бүлэгт хоцрогдол их байгааг эндээс харж, багш нар хамтран төлөвлөнө."
        />
        <Actions>
          <Button href="/suragch">Сурагч нэвтрэх</Button>
          <Button href="/bagsh" variant="link">
            Багшийн хуудас →
          </Button>
        </Actions>
        <PublicDashboard />
      </Container>
    </Section>
  );
}
