interface SearchInputProps {
  moduleName: string;
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export function SearchInput({
  moduleName,
  value,
  onChange,
  onClear,
}: SearchInputProps) {
  return (
    <div className="search-row">
      <label className="search-field">
        <span aria-hidden="true">⌕</span>
        <span className="sr-only">Pesquisar em {moduleName}</span>
        <input
          value={value}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            onChange(event.target.value)
          }
          placeholder={`Pesquisar em ${moduleName.toLocaleLowerCase("pt-BR")}...`}
          type="search"
        />
      </label>
      <button onClick={onClear} type="button">
        Limpar
      </button>
    </div>
  );
}
import type { ChangeEvent } from "react";
