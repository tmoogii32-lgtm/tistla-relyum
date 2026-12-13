"use client";

import Link from "next/link";
import { useEffect, useState, type SubmitEvent } from "react";
import { BracketCard } from "@/components/ui/BracketCard";
import { Actions, Button } from "@/components/ui/Button";
import { Field, FormError, inputClass } from "@/components/ui/Form";
import { TableWrap, td, th } from "@/components/ui/Lists";
import { MASTERED, PARTIAL } from "@/data/diagnostic";
import { cn } from "@/lib/cn";
import { fetchStudentResults, prettyCode, studentSignIn, studentSignOut, useStudent, type StudentResult } from "@/lib/studentSession";

export const pctTone = (p: number) => (p >= MASTERED ? "text-ok" : p >= PARTIAL ? "text-warn" : "text-danger");

/** Сурагч кодоор нэвтрэх */
export function StudentLogin() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const err = await studentSignIn(code);
      if (err) setError(err);
    } catch {
      setError("Холбогдож чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <BracketCard accent className="flex max-w-xl flex-col gap-6 bg-s-raised">
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-title leading-headline font-bold uppercase">Сурагч нэвтрэх</h2>
        <p className="text-body leading-display text-s-sub">
          Багшаасаа авсан 8 тэмдэгттэй кодоо оруулна. Нэвтэрсний дараа өгсөн сорил бүрийн дүн тань багшид автоматаар очно.
        </p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Сурагчийн код">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="K7MP-Q2XA"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className={cn(inputClass, "font-display text-title tracking-widest uppercase")}
          />
        </Field>
        <FormError>{error}</FormError>
        <Button type="submit" disabled={busy}>
          {busy ? "Шалгаж байна…" : "Нэвтрэх"}
        </Button>
      </form>
    </BracketCard>
  );
}

/** Сурагчийн хуудас: нэвтрэх эсвэл өөрийн дүнгүүд */
export function StudentPanel() {
  const student = useStudent();
  const [results, setResults] = useState<StudentResult[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!student) return;
    let live = true;
    fetchStudentResults().then((r) => {
      if (!live) return;
      setResults(r);
      setFailed(r === null);
    });
    return () => {
      live = false;
    };
  }, [student]);

  if (!student) return <StudentLogin />;

  const list = results ?? [];
  const avg = list.length ? Math.round(list.reduce((a, r) => a + r.pct, 0) / list.length) : null;
  const gradeLink = student.grade ? `/angi/${student.grade}` : "/angi";

  return (
    <div className="flex flex-col gap-8">
      <BracketCard accent className="flex flex-col gap-5 bg-s-raised p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-eyebrow font-medium tracking-eyebrow uppercase text-accent">Сурагч</p>
            <h2 className="font-display text-heading leading-headline font-bold uppercase">{student.name}</h2>
            <p className="text-body text-s-sub">
              {student.cls} анги · код {prettyCode(student.code)}
            </p>
          </div>
          <dl className="flex gap-8">
            <div>
              <dt className="text-eyebrow uppercase text-s-sub">Сорил</dt>
              <dd className="font-display text-heading font-bold">{list.length}</dd>
            </div>
            <div>
              <dt className="text-eyebrow uppercase text-s-sub">Дундаж</dt>
              <dd className={cn("font-display text-heading font-bold", avg !== null && pctTone(avg))}>{avg === null ? "—" : `${avg}%`}</dd>
            </div>
          </dl>
        </div>
        <Actions>
          <Button href={gradeLink}>Сорил өгөх</Button>
          <Button href="/dun" variant="link">
            Нэгдсэн дүн →
          </Button>
          <Button variant="link" onClick={studentSignOut}>
            Гарах
          </Button>
        </Actions>
      </BracketCard>

      <section className="flex flex-col gap-4" aria-labelledby="my-results">
        <h2 id="my-results" className="font-display text-title font-bold uppercase">
          Миний дүнгүүд
        </h2>
        {failed && <p className="text-body text-danger">Дүнг ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>}
        {results === null && !failed && <p className="text-body text-s-sub">Ачаалж байна…</p>}
        {results && !list.length && (
          <p className="text-body text-s-sub">
            Одоогоор сорил өгөөгүй байна. <Link href={gradeLink} className="text-accent underline">Ангийнхаа сорилоос</Link> эхлээрэй.
          </p>
        )}
        {list.length > 0 && (
          <TableWrap>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className={th}>Огноо</th>
                  <th className={th}>Сорил</th>
                  <th className={th}>Зөв</th>
                  <th className={th}>Хувь</th>
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.created_at}>
                    <td className={cn(td, "whitespace-nowrap")}>{new Date(r.created_at).toLocaleDateString("mn-MN")}</td>
                    <td className={td}>
                      <Link href={`/angi/${r.grade}/${r.chapter}`} className="hover:text-accent hover:underline">
                        {r.title}
                      </Link>
                    </td>
                    <td className={td}>
                      {r.correct}/{r.total}
                    </td>
                    <td className={cn(td, "font-bold", pctTone(r.pct))}>{r.pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        )}
      </section>
    </div>
  );
}
