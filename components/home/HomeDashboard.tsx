"use client";

import { DiagChart, LevelChart, ToneLegend, TopicChart, WeekChart } from "@/components/dun/TaskCharts";
import { BracketCard } from "@/components/ui/BracketCard";
import { Actions, Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionTitle } from "@/components/ui/Typography";
import { usePublicDashboard } from "@/lib/publicDashboard";

/** Нүүр хуудасны самбар: сурагчдын Т1–Т4 даалгавар, оношлох сорил, бүлгийн сорилын нэгдсэн дүн графикаар. Нэр харагдахгүй. */
export function HomeDashboard() {
  const { d, error } = usePublicDashboard();
  if (error) return null;
  const t = d?.tasks;
  const board = d?.board ?? [];
  const diag = board.filter((b) => b.diag !== null).map((b) => b.diag as number);
  const diagAvg = diag.length ? Math.round(diag.reduce((a, b) => a + b, 0) / diag.length) : null;
  const kpis: [string, string | number][] = d
    ? [
        ["Оношлогдсон сурагч", diag.length],
        ["Оношлох сорилын дундаж", diagAvg === null ? "—" : `${diagAvg}%`],
        ["Илгээсэн Т1–Т4 даалгавар", t?.total ?? 0],
        ["Бүлгийн сорил", d.tests],
      ]
    : [];
  const hasTasks = !!t && t.total > 0;
  const card = "bg-s-raised p-6";

  return (
    <Section surface="muted" id="dashboard">
      <div className="mx-auto flex w-full max-w-site flex-col gap-10 normal-case">
        <SectionTitle
          tagline="Самбар"
          title="Сурагчдын явц"
          lead="Сурагчдын ажилласан даалгавар, сорилын нэгдсэн дүн. Сурагчийн нэр харагдахгүй, зөвхөн нийтийн кодоор."
        />
        {!d ? (
          <p className="text-body text-s-sub">Ачаалж байна…</p>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {kpis.map(([k, v]) => (
                <BracketCard key={k} className="flex flex-col gap-1 bg-s-raised p-5">
                  <dt className="text-eyebrow uppercase text-s-sub">{k}</dt>
                  <dd className="font-display text-impact leading-cap font-bold tabular-nums">{v}</dd>
                </BracketCard>
              ))}
            </dl>
            <div className="grid gap-6 lg:grid-cols-2">
              {hasTasks && (
                <BracketCard className={card}>
                  <LevelChart t={t} />
                </BracketCard>
              )}
              {hasTasks && t.by_week.length > 0 && (
                <BracketCard className={card}>
                  <WeekChart t={t} />
                </BracketCard>
              )}
              {board.length > 0 && (
                <BracketCard className={card}>
                  <DiagChart board={board} />
                </BracketCard>
              )}
              {hasTasks && t.by_topic.length > 0 && (
                <BracketCard className={card}>
                  <TopicChart t={t} />
                </BracketCard>
              )}
            </div>
            {!hasTasks && (
              <p className="text-body text-s-sub">
                Сурагчид багшийн өгсөн кодоор нэвтэрч «Даалгавар» хэсэгт Т1–Т4 даалгавар ажиллахад дүн нь энд графикаар нэмэгдэнэ.
              </p>
            )}
            <ToneLegend />
            <Actions>
              <Button href="/dun">Дэлгэрэнгүй самбар</Button>
              <Button href="/etseg-eh" variant="link">
                Эцэг эхийн хуудас
              </Button>
            </Actions>
          </>
        )}
      </div>
    </Section>
  );
}
