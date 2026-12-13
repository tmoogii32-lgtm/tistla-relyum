"use client";

import { useMemo, useState, type SubmitEvent } from "react";
import { BracketCard } from "@/components/ui/BracketCard";
import { Actions, Button } from "@/components/ui/Button";
import { Field, FormError, inputClass } from "@/components/ui/Form";
import { TableWrap } from "@/components/ui/Lists";
import { cn } from "@/lib/cn";
import { parentUrl } from "@/lib/parent";
import { prettyCode } from "@/lib/studentSession";
import { addStudents, byClassName, fetchUnassigned, gradeFromClass, issueCode, type ClassStudent } from "./useClassData";

/* Сурагч бүртгэх, нэвтрэх код олгох, кодын хуудас хэвлэх.
   Өмнө нь /soril-оор кодгүй сорил өгсөн (багшгүй) сурагчдыг ангиар нь хайж өөрийн болгож болно — тэдний хуучин дүн хадгалагдана. */

const cell = "border-b border-s-border px-3 py-2 align-middle";
const head = "border-b border-s-border bg-s-raised px-3 py-2 text-left text-eyebrow uppercase";

export function StudentManager({
  students,
  uid,
  isAdmin,
  onChange,
}: {
  students: ClassStudent[];
  uid: string;
  isAdmin: boolean;
  onChange: () => void;
}) {
  const mine = useMemo(() => (isAdmin ? students.filter((s) => s.teacher_id === uid) : students), [students, uid, isAdmin]);
  const classes = useMemo(() => [...new Set(mine.map((s) => s.cls))].sort(byClassName), [mine]);
  const [printCls, setPrintCls] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-10">
      <AddForm onDone={onChange} />
      <AdoptForm onDone={onChange} />

      <section className="flex flex-col gap-4" aria-labelledby="codes-h">
        <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
          <h2 id="codes-h" className="font-display text-title font-bold uppercase">
            Миний сурагчид, нэвтрэх код
          </h2>
          <p className="text-body text-s-sub">Сурагч /suragch хуудсанд кодоо оруулж нэвтэрнэ.</p>
        </div>
        {!classes.length && <p className="text-body text-s-sub">Одоогоор бүртгэсэн сурагч алга.</p>}
        {classes.map((c) => {
          const list = mine.filter((s) => s.cls === c).sort((a, b) => a.name.localeCompare(b.name, "mn"));
          const printing = printCls === c;
          return (
            <div key={c} className={cn("flex flex-col gap-3", printCls && !printing && "print:hidden")}>
              <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                <h3 className="font-display text-heading font-bold">
                  {c} <span className="text-label text-s-sub">({list.length})</span>
                </h3>
                <Button
                  variant="link"
                  onClick={() => {
                    setPrintCls(c);
                    setTimeout(() => window.print(), 50);
                  }}
                >
                  🖨 Кодын хуудас хэвлэх
                </Button>
              </div>
              <div className="print:block hidden">
                <p className="mb-2 text-label">
                  {c} анги — сурагчийн код. Сайтын «Сурагч» хуудсанд кодоо оруулж нэвтэрнэ.
                </p>
                <ul className="grid grid-cols-2 gap-2">
                  {list.map((s) => (
                    <li key={s.id} className="border border-dashed border-s-border p-3 break-inside-avoid">
                      <p className="text-label">{s.name}</p>
                      <p className="font-mono text-title font-bold tracking-widest">{prettyCode(s.login_code)}</p>
                      <p className="text-label">Эцэг эх: «Эцэг эх» хуудсанд энэ кодоор хүүхдийнхээ явцыг харна.</p>
                    </li>
                  ))}
                </ul>
              </div>
              <TableWrap className="print:hidden">
                <table className="w-full border-collapse text-body">
                  <thead>
                    <tr>
                      <th className={head}>Сурагч</th>
                      <th className={head}>Түвшин</th>
                      <th className={head}>Нэвтрэх код</th>
                      <th className={head}>Нийтийн код</th>
                      <th className={head}>Эцэг эх</th>
                      <th className={head}>
                        <span className="sr-only">Үйлдэл</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((s) => (
                      <CodeRow key={s.id} s={s} onDone={onChange} />
                    ))}
                  </tbody>
                </table>
              </TableWrap>
            </div>
          );
        })}
      </section>
    </div>
  );
}

function CodeRow({ s, onDone }: { s: ClassStudent; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyParent = async () => {
    if (!s.parent_token) return;
    const url = parentUrl(s.parent_token);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      prompt("Эцэг эхэд илгээх холбоос:", url);
    }
  };
  const run = async () => {
    if (s.login_code && !confirm(`${s.name}-ийн кодыг шинэчлэх үү? Хуучин код ажиллахаа больно.`)) return;
    setBusy(true);
    try {
      await issueCode(s.id, s.grade ?? gradeFromClass(s.cls));
      onDone();
    } catch {
      alert("Код олгож чадсангүй. Дахин оролдоно уу.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <tr>
      <td className={cell}>{s.name}</td>
      <td className={cell}>{s.grade ? `${s.grade}-р анги` : "—"}</td>
      <td className={cn(cell, "font-mono font-bold tracking-wider whitespace-nowrap", !s.login_code && "text-s-faint")}>{prettyCode(s.login_code)}</td>
      <td className={cn(cell, "font-mono whitespace-nowrap", !s.public_code && "text-s-faint")}>{s.public_code ?? "—"}</td>
      <td className={cell}>
        {s.parent_token ? (
          <Button variant="link" onClick={() => void copyParent()}>
            {copied ? "Хуулсан ✓" : "Холбоос хуулах"}
          </Button>
        ) : (
          <span className="text-s-faint">—</span>
        )}
      </td>
      <td className={cn(cell, "text-right")}>
        <Button variant="link" onClick={() => void run()} disabled={busy}>
          {busy ? "…" : s.login_code ? "Шинэчлэх" : "Код олгох"}
        </Button>
      </td>
    </tr>
  );
}

function AddForm({ onDone }: { onDone: () => void }) {
  const [cls, setCls] = useState("");
  const [grade, setGrade] = useState("");
  const [names, setNames] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<ClassStudent[]>([]);

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const list = names
      .split(/\n|;/)
      .map((n) => n.trim())
      .filter(Boolean);
    if (!cls.trim()) return setError("Ангиа бичнэ үү (жишээ нь 7а).");
    if (!list.length) return setError("Сурагчдын нэрийг мөр бүрт нэгээр бичнэ үү.");
    if (list.length > 60) return setError("Нэг удаад 60 хүртэл сурагч нэмнэ.");
    setBusy(true);
    setError("");
    try {
      const g = grade ? Number(grade) : gradeFromClass(cls);
      const rows = await addStudents(cls.trim(), g, list);
      setCreated(rows);
      setNames("");
      onDone();
    } catch {
      setError("Сурагч нэмж чадсангүй. Нэр 60, анги 10 тэмдэгтээс хэтрэхгүй эсэхийг шалгана уу.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <BracketCard accent className="flex flex-col gap-6 bg-s-raised p-6 sm:p-8 print:hidden">
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-title font-bold uppercase">Сурагч бүртгэх</h2>
        <p className="text-body leading-display text-s-sub">
          Ангиа сонгоод сурагчдынхаа нэрийг мөр бүрт нэгээр бичнэ (Excel-ээс хуулж буулгаж болно). Сурагч бүрт нэвтрэх код автоматаар үүснэ.
        </p>
      </div>
      <form onSubmit={submit} className="grid gap-4 md:grid-cols-[1fr_1fr_2fr]" noValidate>
        <Field label="Анги">
          <input value={cls} onChange={(e) => setCls(e.target.value)} placeholder="7а" maxLength={10} className={inputClass} />
        </Field>
        <Field label="Түвшин">
          <select value={grade} onChange={(e) => setGrade(e.target.value)} className={inputClass}>
            <option value="">Ангийн нэрээс</option>
            {[6, 7, 8, 9].map((g) => (
              <option key={g} value={g}>
                {g}-р анги
              </option>
            ))}
          </select>
        </Field>
        <Field label="Сурагчдын нэр (мөр бүрт нэг)" className="md:row-span-2">
          <textarea value={names} onChange={(e) => setNames(e.target.value)} rows={6} placeholder={"Б. Тэмүүлэн\nД. Анужин"} className={inputClass} />
        </Field>
        <div className="flex flex-col gap-2 md:col-span-2">
          <FormError>{error}</FormError>
          <Actions>
            <Button type="submit" disabled={busy}>
              {busy ? "Нэмж байна…" : "Бүртгэж, код олгох"}
            </Button>
          </Actions>
        </div>
      </form>
      {created.length > 0 && (
        <div role="status" className="flex flex-col gap-2 border border-ok p-4">
          <p className="font-bold text-ok">{created.length} сурагч бүртгэгдлээ:</p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {created.map((s) => (
              <li key={s.id} className="flex justify-between gap-3 text-body">
                <span>{s.name}</span>
                <span className="font-mono font-bold tracking-wider">{prettyCode(s.login_code)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </BracketCard>
  );
}

/** /soril-оор кодгүй өгсөн, багшгүй сурагчдыг өөрийн ангид авах */
function AdoptForm({ onDone }: { onDone: () => void }) {
  const [cls, setCls] = useState("");
  const [found, setFound] = useState<ClassStudent[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const search = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!cls.trim()) return;
    setBusy(true);
    setError("");
    try {
      setFound(await fetchUnassigned(cls));
    } catch {
      setError("Хайж чадсангүй.");
    } finally {
      setBusy(false);
    }
  };

  const adopt = async (list: ClassStudent[]) => {
    setBusy(true);
    try {
      for (const s of list) await issueCode(s.id, s.grade ?? gradeFromClass(s.cls));
      setFound((f) => f?.filter((x) => !list.includes(x)) ?? null);
      onDone();
    } catch {
      setError("Зарим сурагчид код олгож чадсангүй.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <BracketCard className="flex flex-col gap-4 bg-s-raised p-6 print:hidden">
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-title font-bold uppercase">Өмнө сорил өгсөн сурагчдаа авах</h2>
        <p className="text-body leading-display text-s-sub">
          Оношлох сорилыг кодгүйгээр өгсөн сурагчид багшгүй хадгалагдсан байна. Ангиар нь хайгаад өөрийн сурагч болгоход код олгогдож, өмнөх дүн нь хэвээр үлдэнэ.
        </p>
      </div>
      <form onSubmit={search} className="flex flex-wrap items-end gap-3" noValidate>
        <Field label="Анги" className="w-40">
          <input value={cls} onChange={(e) => setCls(e.target.value)} placeholder="7а" className={inputClass} />
        </Field>
        <Button type="submit" disabled={busy}>
          Хайх
        </Button>
      </form>
      <FormError>{error}</FormError>
      {found && !found.length && <p className="text-body text-s-sub">Энэ ангид багшгүй сурагч олдсонгүй.</p>}
      {found && found.length > 0 && (
        <div className="flex flex-col gap-3">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {found.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 border border-s-border px-3 py-2">
                <span>{s.name}</span>
                <Button variant="link" disabled={busy} onClick={() => void adopt([s])}>
                  Авах
                </Button>
              </li>
            ))}
          </ul>
          <Actions>
            <Button onClick={() => void adopt(found)} disabled={busy}>
              Бүгдийг авах ({found.length})
            </Button>
          </Actions>
        </div>
      )}
    </BracketCard>
  );
}
