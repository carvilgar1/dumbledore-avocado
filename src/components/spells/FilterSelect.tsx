type FilterSelectProps = {
  label: string
  allLabel: string
  value: string
  options: Array<{ value: string; label: string }>
  onChange: (value: string) => void
}

export function FilterSelect({ label, allLabel, value, options, onChange }: FilterSelectProps) {
  const matched = options.find((option) => option.value.toLowerCase() === value.toLowerCase())
  const selected = matched?.value ?? value
  const extraOption = value && !matched ? [{ value, label: value }] : []

  return (
    <select
      className="select"
      aria-label={label}
      data-active={selected ? true : undefined}
      value={selected}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{allLabel}</option>
      {[...extraOption, ...options].map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
