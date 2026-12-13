import type { Metadata } from "next";
import { TeacherHome } from "@/components/bagsh/TeacherHome";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";

export const metadata: Metadata = {
  title: "Багшийн хуудас",
  description: "Сурагчаа бүртгэж код олгох, анги болон сурагч бүрийн сорилын дүнг хянах.",
  robots: { index: false },
};

export default function BagshPage() {
  return (
    <Section tight className="pt-[calc(var(--section-y)*0.75)]">
      <Container className="flex flex-col gap-10">
        <div className="print:hidden">
          <SectionTitle
            as="h1"
            tagline="Багш"
            title="Миний анги, сурагчид"
            lead="Сурагчдаа бүртгэж нэвтрэх код өг. Сурагч кодоороо нэвтэрч сорил өгөхөд дүн нь энд анги, сурагч, бүлэг бүрээр гарна. Админ бүх багшийн ангийг харна."
          />
        </div>
        <TeacherHome />
      </Container>
    </Section>
  );
}
