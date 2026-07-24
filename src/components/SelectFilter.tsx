interface SelectFilterProps {
  label: string;
  value: string;
  options: readonly string[];
  formatOption?: (option: string) => string;
  onChange: (value: string) => void;
}

export function SelectFilter({
  label,
  value,
  options,
  formatOption = (option) => option,
  onChange,
}: SelectFilterProps) {
  return (
    <label className="filter-control">
      <span>{label}</span>
      <select
        value={value}
        onChange={(event: ChangeEvent<HTMLSelectElement>) =>
          onChange(event.target.value)
        }
      >
        <option value="">Todos</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {formatOption(option)}
          </option>
        ))}
      </select>
    </label>
  );
}
import type { ChangeEvent } from "react";
