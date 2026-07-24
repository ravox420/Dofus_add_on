const COMBINING_MARKS = /[\u0300-\u036f]/g;
const REPEATED_WHITESPACE = /\s+/g;

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .toLocaleLowerCase("pt-BR")
    .trim()
    .replace(REPEATED_WHITESPACE, " ");
}

export function matchesName(name: string, query: string): boolean {
  return normalizeSearchText(name).includes(normalizeSearchText(query));
}

export function createSearchName(name: string): string {
  return normalizeSearchText(name);
}
