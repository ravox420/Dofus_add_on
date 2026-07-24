interface LevelFilterProps {
  min: string;
  max: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
}

export function LevelFilter({
  min,
  max,
  onMinChange,
  onMaxChange,
}: LevelFilterProps) {
  return (
    <fieldset className="level-filter">
      <legend>Faixa de nível</legend>
      <label>
        <span className="sr-only">Nível mínimo</span>
        <input
          min="0"
          inputMode="numeric"
          placeholder="Mín."
          type="number"
          value={min}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            onMinChange(event.target.value)
          }
        />
      </label>
      <span aria-hidden="true">–</span>
      <label>
        <span className="sr-only">Nível máximo</span>
        <input
          min="0"
          inputMode="numeric"
          placeholder="Máx."
          type="number"
          value={max}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            onMaxChange(event.target.value)
          }
        />
      </label>
    </fieldset>
  );
}
import type { ChangeEvent } from "react";
