import { X } from "lucide-react";
import { useAppStore, useSettings } from "../../store/useAppStore";
import { useUiStore } from "../../store/useUiStore";
import type { Task } from "../../types";
import { UNCLASSIFIED_MBO } from "../../lib/defaults";
import { toast } from "../../store/useToastStore";
import { taskValues } from "../../lib/calc";
import ImportanceSlider from "./ImportanceSlider";

interface Props {
  task: Task;
  memberName: string;
  mboId: string;
  globalIndex: number;
  multiTask: boolean;
  rawValue: number;
  displayPct: number;
}

export default function TaskRow({ task, memberName, mboId, globalIndex, multiTask, rawValue, displayPct }: Props) {
  const settings = useSettings();
  const moveTask = useAppStore((s) => s.moveTask);
  const destinations = [...settings.mbo, UNCLASSIFIED_MBO].filter((item) => item.id !== mboId);
  const updateTaskCoef = useAppStore((s) => s.updateTaskCoef);
  const setTaskPRatio = useAppStore((s) => s.setTaskPRatio);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const showFormulas = useUiStore((s) => s.showFormulas);

  const { dif, rep } = taskValues(task, settings);
  const k = dif.coef * rep.coef;

  return (
    <div className="grid grid-cols-[1fr_40px] items-start border-t border-line sm:grid-cols-[1fr_132px_132px_40px]">
      <div className="col-span-2 min-w-0 px-4 py-3 sm:col-span-1 sm:self-center">
        <b className="break-words font-semibold text-ink">{task.taskName || "(무제 업무)"}</b>
        {showFormulas && (
          <div className="mt-0.5 font-mono text-xs text-muted">
            난이도 {dif.coef.toFixed(2)} × 기여도 {rep.coef.toFixed(2)} = W {k.toFixed(2)}
          </div>
        )}
        <select
          aria-label={`${task.taskName || "업무"} MBO 항목 변경`}
          className="m-select mt-1.5 block w-full max-w-48 truncate text-xs"
          value=""
          onChange={(e) => {
            const target = destinations.find((item) => item.id === e.target.value);
            if (!target) return;
            moveTask(memberName, task.uid, target.id);
            toast(`“${task.taskName}” → ${target.label}`);
          }}
        >
          <option value="" disabled>항목 변경</option>
          {destinations.map((item) => (
            <option key={item.id} value={item.id} className={item.id === UNCLASSIFIED_MBO.id ? "text-muted" : undefined}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5 pb-3 pl-4 pr-1 sm:col-span-2 sm:px-2 sm:pt-3">
        <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:gap-1.5">
          <select
            className="m-select w-full text-xs max-sm:min-w-0 max-sm:truncate"
            value={task.difficultyId}
            onChange={(e) => updateTaskCoef(memberName, task.uid, { difficultyId: e.target.value })}
          >
            {settings.difficulty.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label} ×{d.coef.toFixed(2)}
              </option>
            ))}
          </select>
          <select
            className="m-select w-full text-xs max-sm:min-w-0 max-sm:truncate"
            value={task.reportId}
            onChange={(e) => updateTaskCoef(memberName, task.uid, { reportId: e.target.value })}
          >
            {settings.report.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label} ×{r.coef.toFixed(2)}
              </option>
            ))}
          </select>
        </div>
        {multiTask && (
          <ImportanceSlider
            value={rawValue}
            displayPct={displayPct}
            onChange={(v) => setTaskPRatio(memberName, mboId, task.uid, v)}
          />
        )}
      </div>
      <div className="pb-3 pl-1 pr-2 pt-0 sm:pt-3">
        <button className="m-icon-btn" title="삭제" onClick={() => deleteTask(memberName, globalIndex)}>
          <X className="h-3.5 w-3.5" strokeWidth={2.25} />
        </button>
      </div>
    </div>
  );
}
