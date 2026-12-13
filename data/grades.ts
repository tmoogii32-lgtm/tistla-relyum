/* Суурь боловсрол (6–9-р анги): анги → бүлэг → бүлгийн сорил.
   Бүлэг бүрийн сорил 20 бодлоготой (18 сонгох + 2 задгай), хөнгөнөөс хүнд рүү, бодох бүрт шинэ тоогоор үүснэ.
   theory — холбогдох онолын хуудас, practice — Т1–Т4 даалгаврын сэдэв (lib/problems TOPICS id). */

import type { Generator } from "@/lib/problems/core";
import { ALGEBRA_GENERATORS } from "@/lib/problems/algebra";
import { GEOMETRY_GENERATORS } from "@/lib/problems/geometry";
import { NUMBER_GENERATORS } from "@/lib/problems/number";
import { STATISTICS_GENERATORS } from "@/lib/problems/statistics";
import * as B from "@/lib/problems/basic";

const [compareRound, simplifyCompare, fractionOps, decimalsPercent, ratio, percentProblems, units] = NUMBER_GENERATORS;
const [expressions, sequences, apFormula, linearFunction, lineEquation] = ALGEBRA_GENERATORS;
const [constructions, symmetry, rotation, midpoint] = GEOMETRY_GENERATORS;
const [grouping, charts, averages, probability] = STATISTICS_GENERATORS;

export type Chapter = {
  n: number;
  title: string;
  gens: Generator[];
  theory?: string;
  practice?: string;
};
export type Grade = {
  grade: number;
  title: string;
  lead: string;
  /** Сорилын түвшний шилжилт: 0 — 6-р ангид хөнгөн, 1 — 9-р ангид хүнд */
  shift: number;
  chapters: Chapter[];
};

export const GRADES: Grade[] = [
  {
    grade: 6,
    title: "6-р анги",
    lead: "7-р ангийн алгебрын суурь: хуваагдах шинж, бүхэл тоо, бутархай, процент.",
    shift: 0,
    chapters: [
      { n: 1, title: "Натурал тоо, хуваагдах шинж", gens: [B.divisibility, B.gcdLcm], theory: "/onol-6#bulag6-1" },
      { n: 2, title: "Бүхэл ба рациональ тоо", gens: [B.integerOps], theory: "/onol-6#bulag6-2" },
      { n: 3, title: "Энгийн бутархай", gens: [simplifyCompare, fractionOps], theory: "/onol-6#bulag6-3", practice: "number-3" },
      { n: 4, title: "Аравтын бутархай, процент", gens: [decimalsPercent, percentProblems], theory: "/onol-6#bulag6-3", practice: "number-4" },
      { n: 5, title: "Харьцаа, пропорц", gens: [ratio], theory: "/onol-6#bulag6-4", practice: "number-5" },
      { n: 6, title: "Илэрхийлэл, тэгшитгэл", gens: [expressions, B.linearEq], theory: "/onol-6#bulag6-5", practice: "algebra-1" },
      { n: 7, title: "Геометр, хэмжигдэхүүн", gens: [B.areaPerimeter, B.angles, B.volume], theory: "/onol-6#bulag6-6" },
      { n: 8, title: "Статистик, магадлал", gens: [averages, probability], theory: "/onol-6#bulag6-7", practice: "statistics-3" },
    ],
  },
  {
    grade: 7,
    title: "7-р анги",
    lead: "Сурах бичгийн 10 бүлэг: тоо, алгебр, геометр, статистикийн суурь чадвар.",
    shift: 0.25,
    chapters: [
      { n: 1, title: "Бүхэл тоон олонлог, зэрэг, язгуур", gens: [B.integerOps, B.powersRoots, B.gcdLcm], theory: "/onol#bulag-1" },
      { n: 2, title: "Аравтын ба энгийн бутархай, процент", gens: [compareRound, fractionOps, decimalsPercent, percentProblems], theory: "/onol#bulag-2", practice: "number-3" },
      { n: 3, title: "Харьцаа, пропорц", gens: [ratio, percentProblems], theory: "/onol#bulag-3", practice: "number-5" },
      { n: 4, title: "Магадлал", gens: [probability], theory: "/onol#bulag-4", practice: "statistics-4" },
      { n: 5, title: "Алгебрын илэрхийлэл, тэгшитгэл", gens: [expressions, B.linearEq], theory: "/onol#bulag-5", practice: "algebra-1" },
      { n: 6, title: "Дараалал, функц", gens: [sequences, apFormula, linearFunction], theory: "/onol#bulag-6", practice: "algebra-2" },
      { n: 7, title: "Өнцөг, дүрс, байгуулалт", gens: [B.angles, constructions], theory: "/onol#bulag-7", practice: "geometry-1" },
      { n: 8, title: "Байршил, хөдөлгөөн", gens: [symmetry, rotation, midpoint], theory: "/onol#bulag-8", practice: "geometry-2" },
      { n: 9, title: "Талбай, эзлэхүүн", gens: [B.areaPerimeter, B.volume, units], theory: "/onol#bulag-9", practice: "number-7" },
      { n: 10, title: "Өгөгдөлтэй ажиллах", gens: [grouping, charts, averages], theory: "/onol#bulag-10", practice: "statistics-1" },
    ],
  },
  {
    grade: 8,
    title: "8-р анги",
    lead: "Зэрэг, стандарт хэлбэр, тэнцэтгэл биш, систем тэгшитгэл, Пифагор, тойрог.",
    shift: 0.5,
    chapters: [
      { n: 1, title: "Тоон олонлог, зэрэг, язгуур", gens: [B.powersRoots, B.standardForm], theory: "/onol-8#bulag8-1" },
      { n: 2, title: "Процент, харьцаа, пропорц", gens: [B.compoundPercent, ratio], theory: "/onol-8#bulag8-2", practice: "number-6" },
      { n: 3, title: "Магадлал", gens: [probability, B.probability2], theory: "/onol-8#bulag8-3", practice: "statistics-4" },
      { n: 4, title: "Илэрхийлэл, тэгшитгэл, тэнцэтгэл биш", gens: [B.linearEq, B.inequality, B.system2], theory: "/onol-8#bulag8-4" },
      { n: 5, title: "Дараалал, функц", gens: [apFormula, linearFunction, lineEquation], theory: "/onol-8#bulag8-5", practice: "algebra-4" },
      { n: 6, title: "Өнцөг, дүрс, байгуулалт", gens: [B.polygonAngles, B.angles], theory: "/onol-8#bulag8-6" },
      { n: 7, title: "Байршил, хөдөлгөөн, хувиргалт", gens: [rotation, symmetry, midpoint], theory: "/onol-8#bulag8-7", practice: "geometry-3" },
      { n: 8, title: "Хэмжигдэхүүн", gens: [B.pythagoras, B.circle, B.volume], theory: "/onol-8#bulag8-8" },
      { n: 9, title: "Статистик", gens: [averages, charts, grouping], theory: "/onol-8#bulag8-9", practice: "statistics-3" },
    ],
  },
  {
    grade: 9,
    title: "9-р анги",
    lead: "Квадрат тэгшитгэл, функц, ижил төсөөт дүрс, тригонометр, улсын шалгалтын бэлтгэл.",
    shift: 0.75,
    chapters: [
      { n: 1, title: "Тоо, зэрэг, язгуур", gens: [B.powersRoots, B.standardForm], theory: "/onol-9#bulag9-1" },
      { n: 2, title: "Үржигдэхүүнд задлах, квадрат тэгшитгэл", gens: [B.factorExpand, B.quadraticEq], theory: "/onol-9#bulag9-2" },
      { n: 3, title: "Функц, график", gens: [B.quadraticFunction, lineEquation], theory: "/onol-9#bulag9-3" },
      { n: 4, title: "Систем тэгшитгэл, тэнцэтгэл биш", gens: [B.system2, B.inequality], theory: "/onol-9#bulag9-4" },
      { n: 5, title: "Пифагор, ижил төсөөт дүрс", gens: [B.pythagoras, B.similarity], theory: "/onol-9#bulag9-5" },
      { n: 6, title: "Тригонометр", gens: [B.trig], theory: "/onol-9#bulag9-6" },
      { n: 7, title: "Тойрог, хэмжигдэхүүн", gens: [B.circle, B.volume], theory: "/onol-9#bulag9-7" },
      { n: 8, title: "Статистик, магадлал", gens: [averages, B.probability2], theory: "/onol-9#bulag9-8" },
    ],
  },
];

export const gradeByNum = (g: number) => GRADES.find((x) => x.grade === g);

/** Улсын шалгалтын жишиг: 9-р ангийн бүх бүлэг + 8-р ангийн гол бүлгүүд */
export const EXAM_MINUTES = 80;
export const EXAM_SIZE = 40;
export const EXAM_GENS: Generator[] = [
  ...GRADES[3].chapters.flatMap((c) => c.gens),
  B.linearEq,
  B.compoundPercent,
  B.polygonAngles,
  probability,
  percentProblems,
  fractionOps,
];
