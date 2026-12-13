import type { Metadata } from "next";
import Link from "next/link";
import { BracketCard } from "@/components/ui/BracketCard";
import { Actions, Button } from "@/components/ui/Button";
import { CheckList, GoalList, TableWrap, td, th } from "@/components/ui/Lists";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";
import {
  EVIDENCE,
  GAP_CAUSES,
  GAP_DEFINITION,
  GAP_SIGNS,
  GAP_STEPS,
  KNOWLEDGE_TYPES,
  RTI_TIERS,
  TEACHER_TIPS,
} from "@/data/hotsrogdolInfo";

export const metadata: Metadata = {
  title: "Хичээлийн хоцрогдол гэж юу вэ",
  description:
    "Хичээлийн хоцрогдлын тодорхойлолт, шалтгаан, мэдлэгийн 4 төрлөөр оношлох, 3 шатны дэмжлэг, оношлох–тооцох–төлөвлөх–нөхөх–сэргийлэх 5 алхам.",
};

/** Хичээлийн хоцрогдол гэж юу вэ, хэрхэн шийдвэрлэх вэ — багш, эцэг эхэд зориулсан мэдээлэл */
export default function HotsrogdolInfoPage() {
  const maxD = Math.max(...EVIDENCE.map((e) => e.d));
  return (
    <>
      {/* 1. Тодорхойлолт */}
      <Section tight className="pt-[calc(var(--section-y)*0.75)]">
        <Container className="flex flex-col gap-8">
          <SectionTitle
            as="h1"
            tagline="Багш, эцэг эхэд · 6–7-р анги"
            title="Хичээлийн хоцрогдол гэж юу вэ?"
            lead={GAP_DEFINITION[0]}
          />
          <div className="grid max-w-3xl gap-4 text-body leading-display">
            {GAP_DEFINITION.slice(1).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <Actions>
            <Button href="/soril">Оношлох сорил өгөх</Button>
            <Button href="#alkham" variant="link">
              Хэрхэн шийдвэрлэх вэ →
            </Button>
          </Actions>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GAP_SIGNS.map((s) => (
              <li key={s.title}>
                <BracketCard className="flex h-full flex-col gap-2 bg-s-raised p-5">
                  <span className="font-display text-title font-bold text-accent">{s.title}</span>
                  <span className="text-body leading-display">{s.text}</span>
                </BracketCard>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* 2. Шалтгаан */}
      <Section tight surface="muted">
        <Container className="grid gap-10 md:grid-cols-2">
          <SectionTitle tagline="01" title="Яагаад үүсдэг вэ?" lead="Математикт хоцрогдол ихэвчлэн дараах шалтгаанаар үүсэж, хуримтлагддаг." />
          <GoalList items={GAP_CAUSES} className="self-center" />
        </Container>
      </Section>

      {/* 3. Мэдлэгийн 4 төрөл */}
      <Section tight>
        <Container className="flex flex-col gap-8">
          <SectionTitle
            tagline="02"
            title="Мэдлэгийн 4 төрлөөр оношлох"
            lead="Хоцрогдол мэдлэгийн аль төрөлд үүссэнээс хамаарч илрэх шинж, залруулах арга нь өөр. Оношлох сорил энэ 4 төрөл × Блумын түвшний матрицаар бүтэцлэгдсэн."
          />
          <TableWrap>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={th}>Мэдлэгийн төрөл</th>
                  <th className={th}>Хоцрогдлын илрэх шинж</th>
                  <th className={th}>Залруулах арга</th>
                </tr>
              </thead>
              <tbody>
                {KNOWLEDGE_TYPES.map((k) => (
                  <tr key={k.name}>
                    <td className={td}>
                      <span className="font-semibold">{k.name}</span>
                      <span className="block text-eyebrow uppercase text-s-sub">{k.en}</span>
                    </td>
                    <td className={td}>{k.sign}</td>
                    <td className={td}>{k.fix}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </Container>
      </Section>

      {/* 4. Шийдвэрлэх 5 алхам */}
      <Section tight surface="muted" id="alkham" className="scroll-mt-20">
        <Container className="flex flex-col gap-8">
          <SectionTitle
            tagline="03"
            title="Хэрхэн шийдвэрлэх вэ: 5 алхам"
            lead="Оношлох → тооцох → төлөвлөх → нөхөх → сэргийлэх. Алхам бүрийг энэ сайтын хэрэгслээр хийнэ."
          />
          <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {GAP_STEPS.map((s) => (
              <li key={s.n}>
                <BracketCard className="flex h-full flex-col gap-3 bg-s-raised p-5">
                  <span className="font-display text-heading font-bold text-accent">{s.n}</span>
                  <span className="font-display text-title font-bold uppercase">{s.title}</span>
                  <span className="text-body leading-display">{s.text}</span>
                  {s.href && (
                    <Link href={s.href} className="mt-auto pt-2 text-eyebrow font-semibold uppercase text-accent hover:underline">
                      {s.cta} →
                    </Link>
                  )}
                </BracketCard>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* 5. RTI */}
      <Section tight>
        <Container className="flex flex-col gap-8">
          <SectionTitle
            tagline="04"
            title="Шатлалтай дэмжлэгийн 3 шат (RTI)"
            lead="Оношлогооны дүнгээр сурагч бүрийг дэмжлэгийн шатанд хуваарилж, явцаар нь шат хооронд шилжүүлнэ."
          />
          <ul className="grid gap-4 md:grid-cols-3">
            {RTI_TIERS.map((t, i) => (
              <li key={t.name}>
                <BracketCard accent={i === 2} className="flex h-full flex-col gap-2 bg-s-raised p-5">
                  <span className="font-display text-title font-bold">{t.name}</span>
                  <span className="text-eyebrow font-semibold uppercase text-accent">{t.who}</span>
                  <span className="text-body leading-display">{t.how}</span>
                </BracketCard>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* 6. Нотолгоо */}
      <Section tight surface="muted">
        <Container className="grid gap-10 md:grid-cols-2">
          <SectionTitle
            tagline="05"
            title="Юу хамгийн үр дүнтэй вэ?"
            lead="Олон улсын мета-шинжилгээгээр (EEF, Hattie) үр нөлөө d ≥ 0,40 бол өндөр үр дүнтэй. Анги улируулах нь хоцрогдлыг нөхдөггүй."
          />
          <ul className="flex flex-col gap-3 self-center" aria-label="Арга бүрийн үр нөлөөний хэмжээ">
            {EVIDENCE.map((e) => (
              <li key={e.name} className="grid grid-cols-[10rem_1fr_3rem] items-center gap-3 text-body">
                <span>{e.name}</span>
                <span className="h-3 bg-s-border" aria-hidden="true">
                  <span
                    className={e.d >= 0.4 ? "block h-full bg-accent" : "block h-full bg-s-sub"}
                    style={{ width: `${(e.d / maxD) * 100}%` }}
                  />
                </span>
                <span className="text-right font-semibold tabular-nums">{e.d.toFixed(2).replace(".", ",")}</span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* 7. Багшид зөвлөмж */}
      <Section tight>
        <Container className="flex flex-col gap-8">
          <SectionTitle tagline="06" title="Багш нарт зөвлөмж" />
          <CheckList items={TEACHER_TIPS} className="max-w-3xl" />
          <Actions>
            <Button href="/hotsrogdol">Хоцрогдлыг тооцох самбар</Button>
            <Button href="/onol" variant="link">
              Онолын мэдлэг →
            </Button>
          </Actions>
        </Container>
      </Section>
    </>
  );
}
