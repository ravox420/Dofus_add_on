export interface SmokeElement {
  type: unknown;
  properties: Record<string, unknown>;
  key?: unknown;
}

export function jsx(
  type: unknown,
  properties: Record<string, unknown>,
  key?: unknown,
): SmokeElement {
  return { type, properties, key };
}

export const jsxs = jsx;
export const Fragment = Symbol("Fragment");

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elementName: string]: unknown;
    }
  }
}
