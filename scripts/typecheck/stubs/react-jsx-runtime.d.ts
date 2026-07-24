export function jsx(type: unknown, properties: unknown, key?: unknown): unknown;
export function jsxs(type: unknown, properties: unknown, key?: unknown): unknown;
export const Fragment: unknown;

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elementName: string]: unknown;
    }
  }
}
