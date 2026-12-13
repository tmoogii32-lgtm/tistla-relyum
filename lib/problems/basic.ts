/* Суурь боловсролын (6–9-р анги) бүлгийн сорилд зориулсан нэмэлт бодлого үүсгэгчид.
   Түвшин 0 → 3: хөнгөнөөс хүнд. Хариу бүр тоогоор шалгагдана, буруу хувилбар нь түгээмэл алдаанаас. */

import { fmt, fr, frac, gcd, lcm, num, pick, rawFrac, round, wn, type Generator } from "./core";

const sq = (x: number) => x * x;
const paren = (x: number) => (x < 0 ? `(${fmt(x)})` : fmt(x));

/* ---------- 6-р анги ---------- */

/** Хуваагдах шинж */
export const divisibility: Generator = (level, r) => {
  const d = [2, 5, 3, 9][level];
  const rule: Record<number, string> = {
    2: "Сүүлийн цифр тэгш бол 2-т хуваагдана.",
    5: "Сүүлийн цифр 0 эсвэл 5 бол 5-д хуваагдана.",
    3: "Цифрүүдийн нийлбэр 3-т хуваагдвал 3-т хуваагдана.",
    9: "Цифрүүдийн нийлбэр 9-д хуваагдвал 9-д хуваагдана.",
  };
  const make = (ok: boolean) => {
    for (;;) {
      const n = r.int(1000, 99999);
      if ((n % d === 0) === ok) return n;
    }
  };
  const right = make(true);
  const wrong = [make(false), make(false), make(false)];
  return {
    text: `Аль тоо ${d}-д үлдэгдэлгүй хуваагдах вэ?`,
    ans: pick(fmt(right)),
    wrong: wrong.map(fmt),
    steps: [rule[d], `${fmt(right)} : ${d} = ${fmt(right / d)}`],
  };
};

/** ХИЕХ, ХБЕХ */
export const gcdLcm: Generator = (level, r) => {
  const g = r.pick(level < 2 ? [2, 3, 4, 5, 6] : [4, 6, 8, 9, 12, 15]);
  let a = 0;
  let b = 0;
  do {
    a = g * r.int(2, 9);
    b = g * r.int(2, 9);
  } while (a === b || gcd(a, b) !== g);
  if (level % 2 === 0) {
    return {
      text: `ХИЕХ(${a}, ${b}) = ?`,
      ans: num(g),
      wrong: wn([lcm(a, b), g * 2, Math.min(a, b)]),
      steps: [`${a}, ${b}-ийг анхны үржигдэхүүнд задалж нийтлэг хэсгийг авна.`, `ХИЕХ = ${g}`],
    };
  }
  const l = lcm(a, b);
  return {
    text: level === 3 ? `Хоёр автобус ${a} ба ${b} минут тутамд буудлаас гардаг. Хамт гарснаас хойш хэдэн минутын дараа дахин хамт гарах вэ?` : `ХБЕХ(${a}, ${b}) = ?`,
    ans: num(l, level === 3 ? "мин" : undefined),
    wrong: wn([a * b, g, l * 2], level === 3 ? "мин" : undefined),
    steps: [`ХИЕХ(${a}, ${b}) = ${g}`, `ХБЕХ = ${a} · ${b} : ${g} = ${l}`],
  };
};

/** Бүхэл тооны үйлдэл, үйлдлийн дараалал */
export const integerOps: Generator = (level, r) => {
  const a = r.int(-30, 30) || 7;
  const b = r.int(-20, 20) || -4;
  if (level === 0) {
    return {
      text: `${fmt(a)} + ${paren(b)} = ?`,
      ans: num(a + b),
      wrong: wn([a - b, -(a + b), Math.abs(a) + Math.abs(b)]),
      steps: ["Эсрэг тэмдэгтэй бол модулийн ялгаврыг аваад их модультайн тэмдгийг тавина.", `${fmt(a + b)}`],
    };
  }
  if (level === 1) {
    const c = r.int(2, 9) * r.sign();
    return {
      text: `${fmt(a)} · ${paren(c)} = ?`,
      ans: num(a * c),
      wrong: wn([-a * c, a + c, a * c + c]),
      steps: ["Ижил тэмдэг → эерэг, ялгаатай тэмдэг → сөрөг.", `${fmt(a * c)}`],
    };
  }
  if (level === 2) {
    const c = r.int(2, 6);
    const d = r.int(2, 9) * r.sign();
    const v = a - c * d;
    return {
      text: `${fmt(a)} − ${c} · ${paren(d)} = ?`,
      ans: num(v),
      wrong: wn([(a - c) * d, a + c * d, -v]),
      steps: [`Эхлээд үржинэ: ${c} · ${paren(d)} = ${fmt(c * d)}`, `${fmt(a)} − ${paren(c * d)} = ${fmt(v)}`],
    };
  }
  const k = r.int(2, 6);
  const m = r.int(-9, 9) || 3;
  const s = r.int(2, 5) * r.sign();
  const v = sq(s) - k * (m - 4);
  return {
    text: `${paren(s)}² − ${k} · (${fmt(m)} − 4) = ?`,
    ans: num(v),
    wrong: wn([-sq(s) - k * (m - 4), sq(s) - k * m - 4, sq(s) + k * (m - 4)]),
    steps: [`Хаалт: ${fmt(m)} − 4 = ${fmt(m - 4)}`, `Зэрэг: ${paren(s)}² = ${sq(s)}`, `${sq(s)} − ${k} · ${paren(m - 4)} = ${fmt(v)}`],
  };
};

/** Шугаман тэгшитгэл */
export const linearEq: Generator = (level, r) => {
  const x = r.int(-9, 12) || 5;
  if (level === 0) {
    const b = r.int(2, 20);
    return {
      text: `x + ${b} = ${fmt(x + b)}. x = ?`,
      ans: num(x),
      wrong: wn([x + 2 * b, b, -x]),
      steps: [`x = ${fmt(x + b)} − ${b}`, `x = ${fmt(x)}`],
    };
  }
  if (level === 1) {
    const a = r.int(2, 9);
    const b = r.int(-15, 15) || 4;
    const c = a * x + b;
    return {
      text: `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${fmt(c)}. x = ?`,
      ans: num(x),
      wrong: wn([round((c + b) / a, 2), c - b, round(c / a - b, 2)]),
      steps: [`${a}x = ${fmt(c)} ${b < 0 ? "+" : "−"} ${Math.abs(b)} = ${fmt(c - b)}`, `x = ${fmt(c - b)} : ${a} = ${fmt(x)}`],
    };
  }
  if (level === 2) {
    const a = r.int(2, 6);
    const b = r.int(1, 9);
    const c = a * (x - b);
    return {
      text: `${a}(x − ${b}) = ${fmt(c)}. x = ?`,
      ans: num(x),
      wrong: wn([x - 2 * b, round((c + b) / a, 2), c / a]),
      steps: [`Хоёр талыг ${a}-т хуваана: x − ${b} = ${fmt(c / a)}`, `x = ${fmt(c / a + b)}`],
    };
  }
  const a = r.int(4, 9);
  const c = r.int(1, a - 1);
  const b = r.int(-10, 10);
  const d = (a - c) * x + b;
  return {
    text: `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${c}x ${d < 0 ? "−" : "+"} ${Math.abs(d)}. x = ?`,
    ans: num(x),
    wrong: wn([round((d + b) / (a - c), 2), round((d - b) / (a + c), 2), -x]),
    steps: [`Үл мэдэгдэгчийг нэг тал руу: ${a}x − ${c}x = ${fmt(d)} − ${paren(b)}`, `${a - c}x = ${fmt(d - b)}`, `x = ${fmt(x)}`],
  };
};

/** Периметр, талбай */
export const areaPerimeter: Generator = (level, r) => {
  const a = r.int(3, 15);
  const b = r.int(2, 12);
  if (level === 0) {
    return {
      text: `Урт нь ${a} см, өргөн нь ${b} см тэгш өнцөгтийн периметр?`,
      ans: num(2 * (a + b), "см"),
      wrong: wn([a * b === 2 * (a + b) ? a * b + 2 : a * b, a + b, 4 * a === 2 * (a + b) ? 3 * a : 4 * a], "см"),
      steps: ["P = 2(a + b)", `2(${a} + ${b}) = ${2 * (a + b)} см`],
    };
  }
  if (level === 1) {
    const h = r.int(2, 12) * 2;
    return {
      text: `Суурь нь ${a} см, өндөр нь ${h} см гурвалжны талбай?`,
      ans: num((a * h) / 2, "см²"),
      wrong: wn([a * h, a + h, (a * h) / 4], "см²"),
      steps: ["S = a · h / 2", `${a} · ${h} / 2 = ${(a * h) / 2} см²`],
    };
  }
  if (level === 2) {
    const S = a * b;
    return {
      text: `Тэгш өнцөгтийн талбай ${S} см², урт нь ${a} см. Периметрийг ол.`,
      ans: num(2 * (a + b), "см"),
      wrong: wn([b, a + b, S - a], "см"),
      steps: [`Өргөн = ${S} : ${a} = ${b} см`, `P = 2(${a} + ${b}) = ${2 * (a + b)} см`],
    };
  }
  const c = r.int(4, 14);
  const h = r.int(2, 10);
  return {
    text: `Суурь нь ${a} см ба ${c} см, өндөр нь ${h} см трапецийн талбай?`,
    ans: num(((a + c) * h) / 2, "см²"),
    wrong: wn([(a + c) * h, a * c * h, ((a + c) * h) / 4], "см²"),
    steps: ["S = (a + b) · h / 2", `(${a} + ${c}) · ${h} / 2 = ${fmt(((a + c) * h) / 2)} см²`],
  };
};

/** Өнцөг */
export const angles: Generator = (level, r) => {
  const a = r.int(20, 80);
  if (level === 0) {
    return {
      text: `Зэргэлдээ хоёр өнцгийн нэг нь ${a}°. Нөгөө нь хэдэн градус вэ?`,
      ans: num(180 - a, "°"),
      wrong: wn([90 - a, a, 360 - a], "°"),
      steps: ["Зэргэлдээ өнцгүүдийн нийлбэр 180°", `180° − ${a}° = ${180 - a}°`],
    };
  }
  if (level === 1) {
    const b = r.int(30, 100 - Math.floor(a / 2));
    return {
      text: `Гурвалжны хоёр өнцөг ${a}° ба ${b}°. Гурав дахь өнцгийг ол.`,
      ans: num(180 - a - b, "°"),
      wrong: wn([360 - a - b, 90 - a, a + b], "°"),
      steps: ["Гурвалжны өнцгүүдийн нийлбэр 180°", `180° − ${a}° − ${b}° = ${180 - a - b}°`],
    };
  }
  if (level === 2) {
    return {
      text: `Адил хажуут гурвалжны оройн өнцөг ${2 * a}°. Суурийн өнцгийг ол.`,
      ans: num(90 - a, "°"),
      wrong: wn([180 - 2 * a, a, 2 * a], "°"),
      steps: ["Суурийн өнцгүүд тэнцүү.", `(180° − ${2 * a}°) : 2 = ${90 - a}°`],
    };
  }
  const k = r.int(2, 4);
  // x ба kx зэргэлдээ
  const x = 180 / (k + 1);
  if (!Number.isInteger(x)) return angles(1, r);
  return {
    text: `Зэргэлдээ хоёр өнцгийн нэг нь нөгөөгөөсөө ${k} дахин их. Их өнцгийг ол.`,
    ans: num(k * x, "°"),
    wrong: wn([x, 90 * k, 180 - x / 2], "°"),
    steps: [`x + ${k}x = 180°`, `x = ${fmt(x)}°, их өнцөг = ${fmt(k * x)}°`],
  };
};

/** Эзлэхүүн */
export const volume: Generator = (level, r) => {
  const a = r.int(2, 12);
  const b = r.int(2, 10);
  const c = r.int(2, 9);
  if (level <= 1) {
    if (level === 0)
      return {
        text: `Ирмэг нь ${c} см кубын эзлэхүүн?`,
        ans: num(c ** 3, "см³"),
        wrong: wn([3 * c, c * c, 6 * c * c], "см³"),
        steps: ["V = a³", `${c}³ = ${c ** 3} см³`],
      };
    return {
      text: `${a} см × ${b} см × ${c} см хэмжээтэй хайрцгийн эзлэхүүн?`,
      ans: num(a * b * c, "см³"),
      wrong: wn([a + b + c, 2 * (a * b + b * c + a * c), a * b], "см³"),
      steps: ["V = a · b · c", `${a} · ${b} · ${c} = ${a * b * c} см³`],
    };
  }
  if (level === 2) {
    const V = a * b * c;
    return {
      text: `Эзлэхүүн нь ${V} см³, суурь нь ${a} см × ${b} см тэгш өнцөгт параллелепипедийн өндөр?`,
      ans: num(c, "см"),
      wrong: wn([V / a, a * b, V - a * b], "см"),
      steps: [`Суурийн талбай = ${a * b} см²`, `h = ${V} : ${a * b} = ${c} см`],
    };
  }
  const L = a * b * c;
  return {
    text: `${a} дм × ${b} дм × ${c} дм сав дүүрэн устай. Хэдэн литр ус багтах вэ?`,
    ans: num(L, "л"),
    wrong: wn([L * 1000, L / 10, a + b + c], "л"),
    steps: ["1 дм³ = 1 л", `${a} · ${b} · ${c} = ${L} дм³ = ${L} л`],
  };
};

/* ---------- 7–8-р анги ---------- */

/** Зэрэг, язгуур */
export const powersRoots: Generator = (level, r) => {
  if (level === 0) {
    const a = r.int(2, 15);
    return {
      text: `√${a * a} = ?`,
      ans: num(a),
      wrong: wn([a * a / 2, a + 1, 2 * a]),
      steps: [`${a}² = ${a * a}`, `√${a * a} = ${a}`],
    };
  }
  if (level === 1) {
    const a = r.int(2, 6) * r.sign();
    return {
      text: `${paren(a)}³ = ?`,
      ans: num(a ** 3),
      wrong: wn([3 * a, -(a ** 3), a * a]),
      steps: [`${paren(a)} · ${paren(a)} · ${paren(a)} = ${fmt(a ** 3)}`],
    };
  }
  if (level === 2) {
    const b = r.int(2, 5);
    const m = r.int(2, 6);
    const n = r.int(2, 6);
    return {
      text: `${b}^${m} · ${b}^${n} илэрхийллийг ${b}-ийн зэргээр бич. Илтгэгч нь хэд вэ?`,
      ans: num(m + n),
      wrong: wn([m * n, Math.abs(m - n) || m + n + 1, m + n + 1]),
      steps: ["aᵐ · aⁿ = aᵐ⁺ⁿ", `${m} + ${n} = ${m + n}`],
    };
  }
  const a = r.int(2, 5) * r.sign();
  const c = r.int(2, 9);
  const v = sq(a) + Math.cbrt(c ** 3) * (a < 0 ? 1 : -1);
  return {
    text: `${paren(a)}² ${a < 0 ? "+" : "−"} ∛${c ** 3} = ?`,
    ans: num(v),
    wrong: wn([-sq(a) + (a < 0 ? c : -c), sq(a) + (a < 0 ? -c : c), 2 * a + (a < 0 ? c : -c)]),
    steps: [`${paren(a)}² = ${sq(a)}`, `∛${c ** 3} = ${c}`, `${fmt(v)}`],
  };
};

/** Стандарт хэлбэр, зэргийн чанар */
export const standardForm: Generator = (level, r) => {
  const m = r.int(11, 99) / 10;
  const e = r.int(3, 7) * (level >= 2 ? r.sign() : 1);
  const value = round(m * 10 ** e, 10);
  if (level <= 1) {
    return {
      text: `${fmt(value)} тоог a · 10ⁿ стандарт хэлбэрт бичихэд n хэд вэ?`,
      ans: num(e),
      wrong: wn([e + 1, e - 1, String(Math.round(value)).length]),
      steps: ["1 ≤ a < 10 байхаар таслалыг шилжүүлнэ.", `${fmt(value)} = ${fmt(m)} · 10^${e}`],
    };
  }
  if (level === 2) {
    return {
      text: `${fmt(m)} · 10^${e} тооны аравтын бичлэгийг сонго.`,
      ans: pick(fmt(value)),
      wrong: [fmt(round(m * 10 ** (e + 1), 10)), fmt(round(m * 10 ** (e - 1), 10)), fmt(round(m * 10 ** -e, 10))],
      steps: [e > 0 ? `Таслалыг баруун тийш ${e} орон` : `Таслалыг зүүн тийш ${-e} орон`, fmt(value)],
    };
  }
  const b = r.int(2, 4);
  const p = r.int(2, 5);
  const q = r.int(2, 5);
  return {
    text: `(10^${p})^${b} · 10^${q} = 10ⁿ. n = ?`,
    ans: num(p * b + q),
    wrong: wn([p + b + q, p * b * q, (p + b) * q]),
    steps: ["(aᵐ)ⁿ = aᵐⁿ, aᵐ · aⁿ = aᵐ⁺ⁿ", `${p} · ${b} + ${q} = ${p * b + q}`],
  };
};

/** Процентын өсөлт, бууралт, нийлмэл хүү */
export const compoundPercent: Generator = (level, r) => {
  const base = r.int(2, 40) * 1000;
  const p = r.pick([5, 10, 20, 25, 30]);
  if (level === 0) {
    return {
      text: `${fmt(base)}₮-ийн бараа ${p}%-иар хямдарвал хэд болох вэ?`,
      ans: num(base * (1 - p / 100), "₮"),
      wrong: wn([base * (1 + p / 100), base - p, (base * p) / 100], "₮"),
      steps: [`Хямдрал = ${fmt(base)} · ${p}% = ${fmt((base * p) / 100)}₮`, `${fmt(base * (1 - p / 100))}₮`],
    };
  }
  if (level === 1) {
    const nw = base * (1 + p / 100);
    return {
      text: `Үнэ ${fmt(base)}₮-өөс ${fmt(nw)}₮ болсон. Хэдэн хувиар өссөн бэ?`,
      ans: num(p, "%"),
      wrong: wn([round(((nw - base) / nw) * 100, 1), 100 + p, p / 10], "%"),
      steps: ["Өсөлт % = (шинэ − хуучин) / хуучин · 100%", `${fmt(nw - base)} / ${fmt(base)} · 100% = ${p}%`],
    };
  }
  if (level === 2) {
    const v = round(base * (1 + p / 100) * (1 - p / 100), 2);
    return {
      text: `${fmt(base)}₮-ийн үнэ эхлээд ${p}%-иар өсөөд, дараа нь ${p}%-иар буурав. Эцсийн үнэ?`,
      ans: num(v, "₮"),
      wrong: wn([base, base * (1 - p / 100), base * (1 + p / 100)], "₮"),
      steps: [`${fmt(base)} · ${fmt(1 + p / 100)} · ${fmt(1 - p / 100)}`, `${fmt(v)}₮`],
    };
  }
  const q = r.pick([5, 10]);
  const n = 2;
  const v = round(base * (1 + q / 100) ** n, 2);
  return {
    text: `Банкинд ${fmt(base)}₮-ийг жилийн ${q}%-ийн нийлмэл хүүтэй ${n} жил хадгалбал хэд болох вэ?`,
    ans: num(v, "₮"),
    wrong: wn([base * (1 + (q * n) / 100), base * (1 + q / 100), v + base * 0.01], "₮"),
    steps: [`A = P(1 + r)ⁿ`, `${fmt(base)} · ${fmt(1 + q / 100)}² = ${fmt(v)}₮`],
  };
};

/** Шугаман тэнцэтгэл биш */
export const inequality: Generator = (level, r) => {
  const x = r.int(1, 9) * r.sign();
  const a = r.int(2, 6);
  const b = r.int(1, 10) * r.sign();
  if (level <= 1) {
    const c = a * x + b;
    return {
      text: `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} > ${fmt(c)} тэнцэтгэл бишийн шийд?`,
      ans: pick(`x > ${fmt(x)}`),
      wrong: [`x < ${fmt(x)}`, `x > ${fmt(round((c + b) / a, 2))}`, `x > ${fmt(c - b)}`],
      steps: [`${a}x > ${fmt(c)} − ${paren(b)} = ${fmt(c - b)}`, `x > ${fmt(x)}`],
    };
  }
  if (level === 2) {
    const c = -a * x + b;
    return {
      text: `−${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} ≥ ${fmt(c)} тэнцэтгэл бишийн шийд?`,
      ans: pick(`x ≤ ${fmt(x)}`),
      wrong: [`x ≥ ${fmt(x)}`, `x ≤ ${fmt(-x)}`, `x ≥ ${fmt(-x)}`],
      steps: [`−${a}x ≥ ${fmt(c - b)}`, "Сөрөг тоонд хуваахад тэмдэг эсрэгээр эргэнэ.", `x ≤ ${fmt(x)}`],
    };
  }
  const lo = r.int(-5, 2);
  const hi = lo + r.int(3, 7);
  const count = hi - lo - 1;
  return {
    text: `${fmt(lo)} < x < ${fmt(hi)} нөхцөлийг хангах бүхэл тоо хэд байх вэ?`,
    ans: num(count),
    wrong: wn([count + 2, count + 1, hi - lo]),
    steps: [`${fmt(lo + 1)}-ээс ${fmt(hi - 1)} хүртэлх бүхэл тоонууд`, `${count} ширхэг`],
  };
};

/** Хоёр үл мэдэгдэгчтэй шугаман тэгшитгэлийн систем */
export const system2: Generator = (level, r) => {
  const x = r.int(-5, 8);
  const y = r.int(-5, 8);
  if (level <= 1) {
    const s = x + y;
    const d = x - y;
    return {
      text: `x + y = ${fmt(s)}, x − y = ${fmt(d)} бол x = ?`,
      ans: num(x),
      wrong: wn([y, s + d, s - d]),
      steps: ["Хоёр тэгшитгэлийг нэмнэ: 2x = " + fmt(s + d), `x = ${fmt(x)}`],
    };
  }
  const a = r.int(2, 5);
  const b = r.int(1, 4);
  const c = r.int(1, 4);
  const d = r.int(2, 5);
  if (a * d - b * c === 0) return system2(level, r);
  const e = a * x + b * y;
  const f = c * x - d * y;
  return {
    text: `${a}x + ${b === 1 ? "" : b}y = ${fmt(e)}, ${c === 1 ? "" : c}x − ${d}y = ${fmt(f)} бол ${level === 3 ? "x + y" : "y"} = ?`,
    ans: num(level === 3 ? x + y : y),
    wrong: wn(level === 3 ? [x - y, x * y, x + y + 1] : [x, -y, y + 1]),
    steps: [`Орлуулах эсвэл нэмэх аргаар бодно.`, `x = ${fmt(x)}, y = ${fmt(y)}`],
  };
};

/** Олон өнцөгтийн өнцөг */
export const polygonAngles: Generator = (level, r) => {
  const n = r.int(5, 12);
  if (level <= 1) {
    return {
      text: `${n} өнцөгтийн дотоод өнцгүүдийн нийлбэр?`,
      ans: num((n - 2) * 180, "°"),
      wrong: wn([n * 180, (n - 1) * 180, 360], "°"),
      steps: ["S = (n − 2) · 180°", `(${n} − 2) · 180° = ${(n - 2) * 180}°`],
    };
  }
  const good = [5, 6, 8, 9, 10, 12].includes(n) ? n : 6;
  if (level === 2) {
    return {
      text: `Зөв ${good} өнцөгтийн нэг дотоод өнцөг хэдэн градус вэ?`,
      ans: num(((good - 2) * 180) / good, "°"),
      wrong: wn([360 / good, (good - 2) * 180, 180 - 360 / good + 10], "°"),
      steps: [`(${good} − 2) · 180° : ${good}`, `${fmt(((good - 2) * 180) / good)}°`],
    };
  }
  const ext = r.pick([20, 24, 30, 36, 40, 45, 60, 72]);
  return {
    text: `Зөв олон өнцөгтийн гадаад өнцөг ${ext}° бол хэдэн талтай вэ?`,
    ans: num(360 / ext),
    wrong: wn([180 / ext, 360 / ext + 2, ext / 2]),
    steps: ["Гадаад өнцгүүдийн нийлбэр 360°", `360° : ${ext}° = ${360 / ext}`],
  };
};

/** Пифагорын теорем */
export const pythagoras: Generator = (level, r) => {
  const [p, q, h] = r.pick([
    [3, 4, 5],
    [5, 12, 13],
    [6, 8, 10],
    [8, 15, 17],
    [9, 12, 15],
    [7, 24, 25],
  ] as const);
  const k = level >= 2 ? r.int(1, 3) : 1;
  const [a, b, c] = [p * k, q * k, h * k];
  if (level <= 1) {
    return {
      text: `Тэгш өнцөгт гурвалжны катетууд ${a} ба ${b}. Гипотенузыг ол.`,
      ans: num(c),
      wrong: wn([a + b, sq(a) + sq(b), Math.abs(b - a)]),
      steps: ["c² = a² + b²", `c = √(${sq(a)} + ${sq(b)}) = √${sq(c)} = ${c}`],
    };
  }
  if (level === 2) {
    return {
      text: `Тэгш өнцөгт гурвалжны гипотенуз ${c}, нэг катет ${a}. Нөгөө катетыг ол.`,
      ans: num(b),
      wrong: wn([c - a, c + a, Math.round(Math.sqrt(sq(c) + sq(a)))]),
      steps: ["b² = c² − a²", `b = √(${sq(c)} − ${sq(a)}) = √${sq(b)} = ${b}`],
    };
  }
  return {
    text: `${c} м урттай шат хананд налжээ. Шатны хөл хананаас ${a} м зайтай бол шат хананы хэдэн метрийн өндөрт тулсан бэ?`,
    ans: num(b, "м"),
    wrong: wn([c - a, c, a], "м"),
    steps: ["Хана, газар, шат тэгш өнцөгт гурвалжин үүсгэнэ.", `√(${sq(c)} − ${sq(a)}) = ${b} м`],
  };
};

/** Тойрог, дугуй (π ≈ 3,14) */
export const circle: Generator = (level, r) => {
  const R = r.int(2, 10);
  const pi = 3.14;
  if (level === 0) {
    return {
      text: `Радиус нь ${R} см тойргийн диаметр?`,
      ans: num(2 * R, "см"),
      wrong: wn([R / 2, round(pi * R, 2), R * R], "см"),
      steps: ["d = 2r", `${2 * R} см`],
    };
  }
  if (level === 1) {
    return {
      text: `Радиус нь ${R} см тойргийн урт (π ≈ 3,14)?`,
      ans: num(round(2 * pi * R, 2), "см"),
      wrong: wn([round(pi * R, 2), round(pi * R * R, 2), round(2 * pi * R * R, 2)], "см"),
      steps: ["C = 2πr", `2 · 3,14 · ${R} = ${fmt(round(2 * pi * R, 2))} см`],
    };
  }
  if (level === 2) {
    return {
      text: `Радиус нь ${R} см дугуйн талбай (π ≈ 3,14)?`,
      ans: num(round(pi * R * R, 2), "см²"),
      wrong: wn([round(2 * pi * R, 2), round(pi * 2 * R, 2) * 2, round(pi * R, 2)], "см²"),
      steps: ["S = πr²", `3,14 · ${R * R} = ${fmt(round(pi * R * R, 2))} см²`],
    };
  }
  const ang = r.pick([60, 90, 120, 180]);
  const v = round((pi * R * R * ang) / 360, 2);
  return {
    text: `Радиус ${R} см, төв өнцөг ${ang}° секторын талбай (π ≈ 3,14)?`,
    ans: num(v, "см²"),
    wrong: wn([round(pi * R * R, 2), round((2 * pi * R * ang) / 360, 2), round(v * 2, 2)], "см²"),
    steps: ["S = πr² · α / 360°", `3,14 · ${R * R} · ${ang} / 360 = ${fmt(v)} см²`],
  };
};

/* ---------- 9-р анги ---------- */

/** Хаалт задлах, үржигдэхүүнд задлах */
export const factorExpand: Generator = (level, r) => {
  const a = r.int(1, 9) * r.sign();
  const b = r.int(1, 9) * r.sign();
  if (level === 0) {
    const k = r.int(2, 9);
    return {
      text: `${k}(x ${a < 0 ? "−" : "+"} ${Math.abs(a)}) хаалтыг задлахад сул гишүүн хэд вэ?`,
      ans: num(k * a),
      wrong: wn([a, k + a, -k * a]),
      steps: [`${k} · x ${a < 0 ? "−" : "+"} ${k} · ${Math.abs(a)}`, `Сул гишүүн ${fmt(k * a)}`],
    };
  }
  if (level === 1) {
    return {
      text: `(x ${a < 0 ? "−" : "+"} ${Math.abs(a)})(x ${b < 0 ? "−" : "+"} ${Math.abs(b)}) = x² + px + q. p = ?`,
      ans: num(a + b),
      wrong: wn([a * b, a - b, -(a + b)]),
      steps: [`x² + (${fmt(a)} + ${paren(b)})x + ${paren(a)} · ${paren(b)}`, `p = ${fmt(a + b)}, q = ${fmt(a * b)}`],
    };
  }
  if (level === 2) {
    const m = Math.abs(a);
    return {
      text: `(x + ${m})² = x² + px + ${m * m}. p = ?`,
      ans: num(2 * m),
      wrong: wn([m, m * m, 0]),
      steps: ["(a + b)² = a² + 2ab + b²", `p = 2 · ${m} = ${2 * m}`],
    };
  }
  const m = r.int(2, 12);
  return {
    text: `x² − ${m * m} илэрхийллийг (x − a)(x + a) хэлбэрт задлахад a = ? (a > 0)`,
    ans: num(m),
    wrong: wn([m * m, m * 2, m / 2]),
    steps: ["a² − b² = (a − b)(a + b)", `${m * m} = ${m}² → a = ${m}`],
  };
};

/** Квадрат тэгшитгэл */
export const quadraticEq: Generator = (level, r) => {
  if (level === 0) {
    const m = r.int(2, 12);
    return {
      text: `x² = ${m * m} тэгшитгэлийн эерэг шийд?`,
      ans: num(m),
      wrong: wn([m * m / 2, -m, m + 1]),
      steps: [`x = ±√${m * m} = ±${m}`, `Эерэг шийд ${m}`],
    };
  }
  let x1 = r.int(-8, 8);
  let x2 = r.int(-8, 8);
  if (x1 === x2) x2 = x1 + r.int(1, 4);
  if (level === 1 && x2 === 0) x2 = r.int(1, 8) * r.sign();
  if (level === 1) {
    x1 = 0;
    const p = -x2;
    return {
      text: `x² ${p < 0 ? "−" : "+"} ${Math.abs(p)}x = 0 тэгшитгэлийн тэгээс ялгаатай шийд?`,
      ans: num(x2),
      wrong: wn([p, 0, -x2 === x2 ? x2 + 1 : -x2]),
      steps: [`x(x ${p < 0 ? "−" : "+"} ${Math.abs(p)}) = 0`, `x = 0 эсвэл x = ${fmt(x2)}`],
    };
  }
  const p = -(x1 + x2);
  const q = x1 * x2;
  const text = `x² ${p === 0 ? "" : `${p < 0 ? "−" : "+"} ${Math.abs(p) === 1 ? "" : Math.abs(p)}x `}${q === 0 ? "" : `${q < 0 ? "−" : "+"} ${Math.abs(q)} `}= 0`;
  if (level === 2) {
    return {
      text: `${text} тэгшитгэлийн шийдүүдийн нийлбэр?`,
      ans: num(x1 + x2),
      wrong: wn([p, q, x1 * x2 + 1]),
      steps: ["Виетийн теорем: x₁ + x₂ = −p", `x₁ = ${fmt(x1)}, x₂ = ${fmt(x2)}; нийлбэр ${fmt(x1 + x2)}`],
    };
  }
  const big = Math.max(x1, x2);
  return {
    text: `${text} тэгшитгэлийн их шийд?`,
    ans: num(big),
    wrong: wn([Math.min(x1, x2), -big, p]),
    steps: [`D = p² − 4q = ${fmt(p * p - 4 * q)}`, `x = (${fmt(-p)} ± ${fmt(Math.abs(x1 - x2))}) / 2`, `x₁ = ${fmt(x1)}, x₂ = ${fmt(x2)}`],
  };
};

/** Квадрат функц */
export const quadraticFunction: Generator = (level, r) => {
  const a = r.pick([1, -1, 2, -2]);
  const h = r.int(-4, 4);
  const k = r.int(-6, 6);
  const b = -2 * a * h;
  const c = a * h * h + k;
  const f = `y = ${a === 1 ? "" : a === -1 ? "−" : fmt(a)}x² ${b === 0 ? "" : `${b < 0 ? "−" : "+"} ${Math.abs(b)}x `}${c === 0 ? "" : `${c < 0 ? "−" : "+"} ${Math.abs(c)}`}`.trim();
  if (level === 0) {
    const x = r.int(1, 3) * r.sign();
    return {
      text: `${f} функцийн x = ${fmt(x)} үеийн утга?`,
      ans: num(a * x * x + b * x + c),
      wrong: wn([a * x * x - b * x + c, a * 2 * x + b * x + c, -(a * x * x + b * x + c)]),
      steps: [`x = ${fmt(x)}-ийг орлуулна.`, `y = ${fmt(a * x * x + b * x + c)}`],
    };
  }
  if (level === 1) {
    return {
      text: `${f} функцийн график y тэнхлэгийг огтлох цэгийн ординат?`,
      ans: num(c),
      wrong: wn([b, a, k]),
      steps: ["x = 0 үед y = c", `y = ${fmt(c)}`],
    };
  }
  if (level === 2) {
    return {
      text: `${f} параболын оройн абсцисс (x₀)?`,
      ans: num(h),
      wrong: wn([-h || 1, b, k]),
      steps: ["x₀ = −b / (2a)", `x₀ = ${fmt(-b)} / ${fmt(2 * a)} = ${fmt(h)}`],
    };
  }
  return {
    text: `${f} функцийн ${a > 0 ? "хамгийн бага" : "хамгийн их"} утга?`,
    ans: num(k),
    wrong: wn([c, h, -k || 1]),
    steps: [`x₀ = ${fmt(h)}`, `y₀ = ${fmt(k)} — ${a > 0 ? "салаа дээшээ тул хамгийн бага" : "салаа доошоо тул хамгийн их"}`],
  };
};

/** Ижил төсөөт гурвалжин, масштаб */
export const similarity: Generator = (level, r) => {
  const k = r.int(2, 4);
  const a = r.int(2, 9);
  if (level === 0) {
    const m = r.pick([100, 1000, 10000, 50000]);
    const cm = r.int(2, 9);
    const real = (cm * m) / 100;
    return {
      text: `1 : ${fmt(m)} масштабтай зураг дээр ${cm} см бол бодит урт хэдэн метр вэ?`,
      ans: num(real, "м"),
      wrong: wn([cm * m, real / 10, real * 10], "м"),
      steps: [`${cm} · ${fmt(m)} = ${fmt(cm * m)} см`, `${fmt(real)} м`],
    };
  }
  if (level === 1) {
    return {
      text: `Ижил төсөөт хоёр гурвалжны харгалзах талууд ${a} см ба ${a * k} см. Бага гурвалжны нөгөө тал ${a + 1} см бол түүнд харгалзах их гурвалжны тал?`,
      ans: num((a + 1) * k, "см"),
      wrong: wn([a + 1 + a * k - a, (a + 1) * k + 1, a * k], "см"),
      steps: [`Төсөөний коэффициент k = ${a * k} : ${a} = ${k}`, `${a + 1} · ${k} = ${(a + 1) * k} см`],
    };
  }
  if (level === 2) {
    const S = a * a;
    return {
      text: `Ижил төсөөт хоёр дүрсийн төсөөний коэффициент ${k}. Бага дүрсийн талбай ${S} см² бол их дүрсийнх?`,
      ans: num(S * k * k, "см²"),
      wrong: wn([S * k, S * k * k * k, S + k], "см²"),
      steps: ["Талбайн харьцаа = k²", `${S} · ${k * k} = ${S * k * k} см²`],
    };
  }
  const h = r.int(1, 2) + 0.5;
  const s = r.int(2, 4);
  const T = r.int(5, 12);
  const H = round((h * T) / s, 2);
  return {
    text: `${fmt(h)} м өндөр хүний сүүдэр ${s} м, тэр үед модны сүүдэр ${T} м. Модны өндөр?`,
    ans: num(H, "м"),
    wrong: wn([round((s * T) / h, 2), T + h, round(T / s, 2)], "м"),
    steps: [`h / ${s} = H / ${T}`, `H = ${fmt(h)} · ${T} / ${s} = ${fmt(H)} м`],
  };
};

/** Тригонометр (тэгш өнцөгт гурвалжин) */
export const trig: Generator = (level, r) => {
  const [p, q, h] = r.pick([
    [3, 4, 5],
    [5, 12, 13],
    [8, 15, 17],
    [7, 24, 25],
  ] as const);
  if (level === 0) {
    return {
      text: `Тэгш өнцөгт гурвалжинд α өнцгийн эсрэг катет ${p}, гипотенуз ${h}. sin α = ?`,
      ans: fr(p, h),
      wrong: [rawFrac(q, h), rawFrac(p, q), rawFrac(h, p)],
      steps: ["sin α = эсрэг катет / гипотенуз", `sin α = ${rawFrac(p, h)}`],
    };
  }
  if (level === 1) {
    return {
      text: `Тэгш өнцөгт гурвалжинд α өнцгийн эсрэг катет ${p}, налсан катет ${q}. tg α = ?`,
      ans: fr(p, q),
      wrong: [rawFrac(q, p), rawFrac(p, h), rawFrac(q, h)],
      steps: ["tg α = эсрэг катет / налсан катет", `tg α = ${rawFrac(p, q)}`],
    };
  }
  if (level === 2) {
    const v = r.pick([
      ["sin 30°", fr(1, 2), ["1", "[[√3/2]]", "[[√2/2]]"]],
      ["cos 60°", fr(1, 2), ["[[√3/2]]", "0", "1"]],
      ["tg 45°", num(1), ["0", "[[1/2]]", "√3"]],
      ["cos 0°", num(1), ["0", "[[1/2]]", "−1"]],
    ] as const);
    return {
      text: `${v[0]} = ?`,
      ans: v[1],
      wrong: [...v[2]],
      steps: ["Онцгой өнцгийн тригонометрийн утгын хүснэгт."],
    };
  }
  const c = r.int(4, 20) * 2;
  return {
    text: `Тэгш өнцөгт гурвалжны гипотенуз ${c} см, нэг хурц өнцөг 30°. Энэ өнцгийн эсрэг катет?`,
    ans: num(c / 2, "см"),
    wrong: wn([c, c * 2, round((c * Math.sqrt(3)) / 2, 2)], "см"),
    steps: ["sin 30° = [[1/2]]", `a = ${c} · [[1/2]] = ${c / 2} см`],
  };
};

/** Хоёр үзэгдлийн магадлал, тоолох зарчим */
export const probability2: Generator = (level, r) => {
  if (level === 0) {
    const m = r.int(2, 6);
    const n = r.int(2, 6);
    return {
      text: `${m} цамц, ${n} өмдийг хослуулах хэдэн арга бий вэ?`,
      ans: num(m * n),
      wrong: wn([m + n, m * n + 1, Math.max(m, n)]),
      steps: ["Үржих зарчим", `${m} · ${n} = ${m * n}`],
    };
  }
  if (level === 1) {
    return {
      text: "Хоёр зоос зэрэг хаяхад хоёулаа сүлд буух магадлал?",
      ans: fr(1, 4),
      wrong: [frac(1, 2), frac(1, 3), frac(3, 4)],
      steps: ["Бүх боломж: СС, СТ, ТС, ТТ — 4", "P = [[1/4]]"],
    };
  }
  if (level === 2) {
    const s = r.int(3, 11);
    const fav = 6 - Math.abs(7 - s);
    return {
      text: `Хоёр шоо зэрэг хаяхад буусан тоонуудын нийлбэр ${s} байх магадлал?`,
      ans: fr(fav, 36),
      wrong: [frac(1, 6), frac(fav, 12), frac(1, 36)].filter((w) => w !== frac(fav, 36)),
      steps: ["Бүх боломж 6 · 6 = 36", `Нийлбэр ${s} гарах ${fav} хос`, `P = ${frac(fav, 36)}`],
    };
  }
  const red = r.int(2, 6);
  const blue = r.int(2, 6);
  const t = red + blue;
  return {
    text: `Уутанд ${red} улаан, ${blue} цэнхэр бөмбөг бий. Буцааж хийлгүйгээр 2 бөмбөг авахад хоёулаа улаан байх магадлал?`,
    ans: fr(red * (red - 1), t * (t - 1)),
    wrong: [frac(red * red, t * t), frac(red, t), frac(red - 1, t - 1)].filter((w) => w !== frac(red * (red - 1), t * (t - 1))),
    steps: [`P = ${rawFrac(red, t)} · ${rawFrac(red - 1, t - 1)}`, `= ${frac(red * (red - 1), t * (t - 1))}`],
  };
};
