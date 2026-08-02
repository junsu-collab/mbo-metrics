import { ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}

/** 10단위 증감 · 클램프되는 점수 입력 스테퍼. */
export default function ScoreStepper({ value, min, max, step, onChange }: Props) {
  const clamp = (v: number) => Math.max(min, Math.min(max, Math.round(v / step) * step));

  return (
    <div className="m-stepper">
      <input
        type="text"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(clamp(parseInt(e.target.value, 10) || 0))}
        className="m-stepper-input"
      />
      <div className="m-stepper-spin">
        <button type="button" onClick={() => onChange(clamp(value + step))} aria-label={`${step} 증가`}>
          <ChevronUp className="h-3 w-3" strokeWidth={2.75} />
        </button>
        <button type="button" onClick={() => onChange(clamp(value - step))} aria-label={`${step} 감소`}>
          <ChevronDown className="h-3 w-3" strokeWidth={2.75} />
        </button>
      </div>
    </div>
  );
}
