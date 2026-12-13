"use client";

import { useState } from "react";
import { AccountBar, LoginCard, NewPasswordCard } from "@/components/hotsrogdol/TeacherAuth";
import { useTracker } from "@/components/hotsrogdol/useTracker";
import { Actions, Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { Analysis } from "./Analysis";
import { ClassDashboard } from "./ClassDashboard";
import { StudentManager } from "./StudentManager";
import { useClassData } from "./useClassData";

const tab = (on: boolean) =>
  cn(
    "cursor-pointer border px-5 py-2.5 text-eyebrow font-semibold uppercase transition-colors",
    on ? "border-accent bg-accent text-foreground" : "border-s-border hover:border-accent",
  );

/** /bagsh — багшийн ажлын хэсэг: дашбоард (анги, сурагч бүрээр), сурагч бүртгэх, код олгох */
export function TeacherHome() {
  const { status, email, uid, isAdmin, recovery } = useTracker();
  const data = useClassData(status === "ready" ? uid : null, isAdmin);
  const [view, setView] = useState<"dash" | "analysis" | "students" | "password">("dash");

  if (recovery) return <NewPasswordCard email={email} />;
  if (status === "loading") return <p className="text-body text-s-sub">Ачаалж байна…</p>;
  if (status === "signedOut" || !uid) return <LoginCard />;

  return (
    <div className="flex flex-col gap-8">
      <div className="print:hidden">
        <AccountBar email={isAdmin ? `${email} (админ)` : email} />
      </div>
      <div role="tablist" aria-label="Багшийн хэсэг" className="flex flex-wrap gap-2 print:hidden">
        <button type="button" role="tab" aria-selected={view === "dash"} onClick={() => setView("dash")} className={tab(view === "dash")}>
          Дашбоард
        </button>
        <button type="button" role="tab" aria-selected={view === "analysis"} onClick={() => setView("analysis")} className={tab(view === "analysis")}>
          Анализ
        </button>
        <button type="button" role="tab" aria-selected={view === "students"} onClick={() => setView("students")} className={tab(view === "students")}>
          Сурагчид, код
        </button>
        <button type="button" role="tab" aria-selected={view === "password"} onClick={() => setView("password")} className={tab(view === "password")}>
          Нууц үг солих
        </button>
      </div>
      <Actions className="print:hidden">
        <Button variant="link" onClick={data.reload}>
          ↻ Дүнг шинэчлэх
        </Button>
        <Button href="/dun" variant="link">
          Нэгдсэн дүн →
        </Button>
        <Button href="/hotsrogdol#students" variant="link">
          Оношлох сорилын дүн →
        </Button>
        {isAdmin && (
          <Button href="/admin" variant="link">
            Админ хуудас →
          </Button>
        )}
      </Actions>

      {data.status === "error" && <p className="text-body text-danger">Өгөгдлийг ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>}
      {data.status === "loading" && view !== "password" && <p className="text-body text-s-sub">Ачаалж байна…</p>}
      {data.status === "ready" && view === "dash" && (
        <ClassDashboard students={data.students} results={data.results} tasks={data.tasks} teachers={data.teachers} isAdmin={isAdmin} />
      )}
      {data.status === "ready" && view === "analysis" && (
        <Analysis students={data.students} results={data.results} tasks={data.tasks} teachers={data.teachers} isAdmin={isAdmin} />
      )}
      {data.status === "ready" && view === "students" && (
        <StudentManager students={data.students} uid={uid} isAdmin={isAdmin} onChange={data.reload} />
      )}
      {view === "password" && <NewPasswordCard email={email} />}
    </div>
  );
}
