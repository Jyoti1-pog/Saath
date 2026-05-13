"use client";

interface Props {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}

export function Toggle({ checked, onChange, label, description }: Props) {
  return (
    <label className="flex items-center justify-between gap-s4 cursor-pointer">
      <div className="flex flex-col gap-s1 min-w-0 flex-1">
        <span className="text-body-md font-semibold text-text-primary">{label}</span>
        {description && <span className="text-body-sm text-text-secondary">{description}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative rounded-pill flex-shrink-0 transition-colors duration-300"
        style={{
          width: 56,
          height: 32,
          background: checked
            ? "linear-gradient(135deg, var(--action-primary), var(--action-primary-2))"
            : "var(--bg-elevated)",
          boxShadow: checked ? "0 8px 22px -8px rgba(230,68,122,0.55)" : "inset 0 1px 3px rgba(0,0,0,0.10)",
        }}
      >
        <span
          aria-hidden
          className="absolute top-1 rounded-pill bg-white shadow-md transition-all duration-300"
          style={{
            width: 24,
            height: 24,
            left: checked ? 28 : 4,
          }}
        />
      </button>
    </label>
  );
}
