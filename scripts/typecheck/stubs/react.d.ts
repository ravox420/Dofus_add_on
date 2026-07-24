export type SetStateAction<State> = State | ((previous: State) => State);
export type Dispatch<Value> = (value: Value) => void;

export interface ChangeEvent<Target extends Element = Element> {
  target: Target;
  currentTarget: Target;
}

export function useState<State>(
  initialState: State | (() => State),
): [State, Dispatch<SetStateAction<State>>];

export function useState<State = undefined>(): [
  State | undefined,
  Dispatch<SetStateAction<State | undefined>>,
];

export function useEffect(
  effect: () => void | (() => void),
  dependencies?: readonly unknown[],
): void;

export function useMemo<Value>(
  factory: () => Value,
  dependencies: readonly unknown[],
): Value;

export const StrictMode: (properties: { children?: unknown }) => unknown;
