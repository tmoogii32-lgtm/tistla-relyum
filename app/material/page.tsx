import type { Metadata } from "next";
import { BracketCard } from "@/components/ui/BracketCard";
import { Container, Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";

export const metadata: Metadata = {
  title: "Багшийн материалын сан",
  description: "7-р ангийн оношлогооны шалгалт (А, Б хувилбар), Нэгж 7.1-ийн төлөвлөгөө, Т1–Т4 даалгаврын сан, рубрик, жилийн хөтөлбөр.",
};

type Item = { title: string; text: string; file: string; type: "Word" | "Excel" | "PDF" };
type Group = { title: string; lead: string; items: Item[] };

const DIR = "/materialuud/";

const GROUPS: Group[] = [
  {
    title: "Оношлогоо",
    lead: "Хичээлийн жилийн эхэнд 6-р ангийн суурь мэдлэгийг шалгаж, хоцрогдлыг тогтооно.",
    items: [
      {
        title: "Оношлогооны шалгалт · А ба Б хувилбар",
        text: "16 сонгох + 4 задгай даалгавар: ХИЕХ, ХБЕХ, рациональ тоо, процент, хуваагдах шинж, тэгшитгэл, магадлал, статистик.",
        file: "7-onoshlogoo-A-B.docx",
        type: "Word",
      },
      {
        title: "Оношлогооны иж бүрэн материал",
        text: "Зорилго, эрсдэлийн шинжилгээ, блюпринт (6.1а–6.8в), I ба II хувилбарын даалгавар, 30 онооны оноожуулалт.",
        file: "7-onoshlogoo-ij-buren.docx",
        type: "Word",
      },
    ],
  },
  {
    title: "Нэгж 7.1 · Тоон олонлог, зэрэг, язгуур",
    lead: "7 цагийн нэгж хичээлийн бэлэн багц: төлөвлөгөө, түвшинчилсэн даалгавар, үнэлгээ.",
    items: [
      {
        title: "Нэгж хичээлийн төлөвлөгөө",
        text: "Зорилт 7.1а–7.1в, 5–6–8-р ангийн залгамж холбоо, цаг бүрийн үйл ажиллагаа.",
        file: "negj-7.1-toon-olonlog.docx",
        type: "Word",
      },
      {
        title: "Даалгаврын сан · I–IV түвшин",
        text: "Сэргээн санахаас бүтээлч хэрэглээ хүртэл 4 түвшний даалгавар.",
        file: "negj-7.1-daalgavryn-san.pdf",
        type: "PDF",
      },
      {
        title: "Нэгдсэн үнэлгээний рубрик",
        text: "Блумын түвшинд суурилсан 4 түвшний (1–4 оноо) шалгуур.",
        file: "negj-7.1-rubrik.docx",
        type: "Word",
      },
    ],
  },
  {
    title: "Төлөвлөлт ба ялгаатай даалгавар",
    lead: "Жилийн төлөвлөлт, Excel-ээр автоматаар үүсгэдэг ялгаатай ажлын хуудас.",
    items: [
      {
        title: "Жилийн төлөвлөлт 2026–2027",
        text: "132 цаг, нэгж бүрийн зорилт, хэрэглэгдэхүүн, I–IV түвшний шалгуур.",
        file: "7-jiliin-tolovlolt-2026-2027.xlsx",
        type: "Excel",
      },
      {
        title: "Жилийн хөтөлбөр · 7-р анги",
        text: "Сар, долоо хоногоор задалсан ээлжит хичээлийн хуваарь.",
        file: "7-jiliin-hotolbor.xlsx",
        type: "Excel",
      },
      {
        title: "Ялгаатай даалгавар (Excel)",
        text: "Бүхэл тоо, ХИЕХ/ХБЕХ, функц, квадрат тэгшитгэл зэрэг сэдвээр сурагч бүрт өөр хувилбар үүсгэх ажлын хуудас.",
        file: "yalgaatai-daalgavar.xlsx",
        type: "Excel",
      },
      {
        title: "Багш нарыг чиглүүлэх ажлын төлөвлөгөө",
        text: "Polya, CPA арга, судалгаат хичээл, менторшип, сар бүрийн чанарын анализ.",
        file: "bagsh-chigluuleh-tolovlogoo.docx",
        type: "Word",
      },
    ],
  },
];

/** Багш нарын хамтран ашиглах материалын сан — татаж аваад засварлан хэрэглэнэ */
export default function MaterialPage() {
  return (
    <Section tight className="pt-[calc(var(--section-y)*0.75)]">
      <Container className="flex flex-col gap-14">
        <SectionTitle
          as="h1"
          tagline="Багшид · Аймаг-7"
          title="Материалын сан"
          lead="Өмнөговь аймгийн 7-р ангийн математикийн багш нарын бэлтгэсэн материал. Татаж аваад өөрийн ангид тохируулан засварлаж хэрэглээрэй."
        />
        {GROUPS.map((g) => (
          <section key={g.title} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <h2 className="font-display text-heading leading-headline font-bold uppercase">{g.title}</h2>
              <p className="max-w-3xl text-body leading-display text-s-sub">{g.lead}</p>
            </div>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {g.items.map((it) => (
                <li key={it.file}>
                  <a href={DIR + it.file} download className="group block h-full">
                    <BracketCard className="flex h-full flex-col gap-3 bg-s-raised p-5 transition-colors group-hover:bg-accent-muted">
                      <span className="w-fit bg-accent-muted px-2 py-0.5 text-eyebrow font-bold uppercase">{it.type}</span>
                      <span className="font-display text-title font-bold">{it.title}</span>
                      <span className="text-body leading-display">{it.text}</span>
                      <span className="mt-auto pt-2 text-eyebrow font-semibold uppercase text-accent">Татах ↓</span>
                    </BracketCard>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Container>
    </Section>
  );
}
