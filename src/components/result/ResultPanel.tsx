import { useEffect, useState } from "react";
import { Calculator, ClipboardList, Download, List, Maximize2, Minimize2, UserRound } from "lucide-react";
import { useMembers, useSettings, useCurrentMemberName } from "../../store/useAppStore";
import { useUiStore } from "../../store/useUiStore";
import { memberSlots, memberTotal } from "../../lib/calc";
import { exportExcel } from "../../lib/excel";
import { toast } from "../../store/useToastStore";
import ChoicePointsPanel from "./ChoicePointsPanel";
import CategoryCard from "./CategoryCard";

interface Props {
  onOpenAllTasks: () => void;
}

export default function ResultPanel({ onOpenAllTasks }: Props) {
  const members = useMembers();
  const settings = useSettings();
  const current = useCurrentMemberName();
  const showFormulas = useUiStore((s) => s.showFormulas);
  const toggleFormulas = useUiStore((s) => s.toggleFormulas);
  const m = current ? members[current] : undefined;

  const total = m ? memberTotal(m, settings) : 0;
  const taskCount = m?.tasks.length ?? 0;
  const categories = m ? memberSlots(m, settings).filter((r) => r.n > 0) : [];

  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  useEffect(() => setCollapsed(new Set()), [current]);
  const someOpen = categories.some((r) => !collapsed.has(r.mbo.id));
  const toggleAll = () => setCollapsed(someOpen ? new Set(categories.map((r) => r.mbo.id)) : new Set());
  const toggleOne = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const onExcel = () => {
    if (!m) {
      toast("내보낼 업무가 없습니다");
      return;
    }
    exportExcel(m, settings, toast);
  };

  return (
    <section className="bg-canvas px-6 py-6">
      <div className="mb-[18px]">
        <h2 className="m-panel-title">평가 집계</h2>
        <p className="m-panel-desc">항목별 환산 점수와 종합 점수를 확인하세요</p>
      </div>

      {/* 총점 카드 */}
      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-primary px-5 py-[18px] text-white shadow-sm shadow-primary/30">
        <div className="flex items-baseline gap-2.5 overflow-hidden">
          <span className="shrink-0 text-sm font-semibold text-white/70">{current || "—"} · 종합 점수</span>
          <span className="text-[38px] font-bold leading-none tracking-tight tabular-nums">{total.toFixed(2)}</span>
          <span className="shrink-0 text-sm font-medium text-white/70">점</span>
        </div>
        <span className="shrink-0 rounded-full bg-white/[.18] px-3 py-1.5 text-xs font-semibold">{taskCount} 업무</span>
      </div>

      {/* 툴바 */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-y-2">
        <strong className="text-sm font-bold text-ink-2">등록된 업무 리스트</strong>
        <div className="flex gap-2">
          {categories.length > 0 && (
            <button className="m-btn m-btn-sm px-2 whitespace-nowrap" onClick={toggleAll}>
              {someOpen ? <Minimize2 className="h-3.5 w-3.5" strokeWidth={2.25} /> : <Maximize2 className="h-3.5 w-3.5" strokeWidth={2.25} />}
              {someOpen ? "모두 접기" : "모두 펼치기"}
            </button>
          )}
          <button
            className={"m-btn m-btn-sm px-2 whitespace-nowrap " + (showFormulas ? "border-primary bg-primary-soft text-primary" : "")}
            title={showFormulas ? "계산 수식 숨기기" : "계산 수식 보기"}
            onClick={toggleFormulas}
          >
            <Calculator className="h-3.5 w-3.5" strokeWidth={2.25} />
            계산 수식
          </button>
          <button className="m-btn m-btn-sm px-2 whitespace-nowrap" onClick={onOpenAllTasks}>
            <List className="h-3.5 w-3.5" strokeWidth={2.25} />
            모든 업무
          </button>
          <button className="m-btn m-btn-sm px-2 whitespace-nowrap" onClick={onExcel}>
            <Download className="h-3.5 w-3.5" strokeWidth={2.25} />
            엑셀로 저장
          </button>
        </div>
      </div>

      <div>
        {!m ? (
          <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center text-muted">
            <UserRound className="mx-auto mb-2.5 h-8 w-8 opacity-40" strokeWidth={1.5} />
            <div className="mb-1.5 text-sm font-semibold text-ink-2">팀원을 선택하거나 추가하세요</div>
            <div className="text-xs leading-relaxed">
              좌측 상단에서 <b className="text-primary">팀원 추가</b>로 시작할 수 있습니다.
            </div>
          </div>
        ) : (
          <>
            <ChoicePointsPanel member={m} />
            {taskCount === 0 ? (
              <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center text-muted">
                <ClipboardList className="mx-auto mb-2.5 h-8 w-8 opacity-40" strokeWidth={1.5} />
                <div className="mb-1.5 text-sm font-semibold text-ink-2">등록된 업무가 없습니다</div>
                <div className="text-xs leading-relaxed">
                  좌측에서 업무를 정의하고
                  <br />
                  <b className="text-primary">업무 등록</b>을 눌러주세요.
                </div>
              </div>
            ) : (
              categories.map((r) => (
                <CategoryCard
                  key={r.mbo.id}
                  result={r}
                  memberName={m.name}
                  open={!collapsed.has(r.mbo.id)}
                  onToggle={() => toggleOne(r.mbo.id)}
                />
              ))
            )}
          </>
        )}
      </div>
    </section>
  );
}
