"use client";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
  format?: (n: number) => string;
  onTry?: () => void;
}

export function Slider({ label, value, min, max, step, onChange, format, onTry }: Props) {
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <div className="flex flex-col gap-s3">
      <div className="flex items-baseline justify-between gap-s4">
        <label className="text-body-md font-semibold text-text-primary">{label}</label>
        <span className="text-body-sm font-semibold text-text-secondary tabular-nums">
          {format ? format(value) : value.toFixed(2)}
        </span>
      </div>

      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full appearance-none bg-transparent cursor-pointer relative z-10"
          style={{ height: 48 }}
          aria-label={label}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-2 rounded-pill"
          style={{ background: "var(--bg-elevated)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 h-2 rounded-pill"
          style={{
            background: "linear-gradient(90deg, var(--action-primary), var(--saffron))",
            width: `${percent}%`,
          }}
        />
      </div>

      {onTry && (
        <button
          type="button"
          onClick={onTry}
          className="self-start text-body-sm font-semibold text-accent-deep hover:underline"
          style={{ minHeight: 44 }}
        >
          ▷ Try it
        </button>
      )}

      <style jsx>{`
        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 28px;
          height: 28px;
          border-radius: 9999px;
          background: linear-gradient(135deg, var(--action-primary), var(--action-primary-2));
          border: 3px solid var(--bg-surface);
          box-shadow: 0 4px 14px rgba(181, 70, 46, 0.4);
          cursor: pointer;
        }
        input[type="range"]::-moz-range-thumb {
          width: 28px;
          height: 28px;
          border-radius: 9999px;
          background: linear-gradient(135deg, var(--action-primary), var(--action-primary-2));
          border: 3px solid var(--bg-surface);
          box-shadow: 0 4px 14px rgba(181, 70, 46, 0.4);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
