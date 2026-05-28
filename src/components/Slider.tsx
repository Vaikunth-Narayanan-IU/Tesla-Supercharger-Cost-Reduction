interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (nextValue: number) => void
  prefix?: string
  suffix?: string
}

export const Slider = ({ label, value, min, max, step = 1, onChange, prefix = '', suffix = '' }: SliderProps) => {
  return (
    <label className="block rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-100">{label}</span>
        <span className="font-mono text-sm text-slate-300">
          {prefix}
          {value.toLocaleString()}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#E82127]"
      />
      <div className="mt-2 flex justify-between text-[11px] uppercase tracking-[0.2em] text-slate-500">
        <span>
          {prefix}
          {min}
          {suffix}
        </span>
        <span>
          {prefix}
          {max}
          {suffix}
        </span>
      </div>
    </label>
  )
}
