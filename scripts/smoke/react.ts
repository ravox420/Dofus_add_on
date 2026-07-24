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

export function useState<State>(
  initialState?: State | (() => State),
): [State | undefined, Dispatch<SetStateAction<State | undefined>>] {
  const value =
    typeof initialState === "function"
      ? (initialState as () => State)()
      : initialState;
  return [value, () => undefined];
}

export function useEffect(
  _effect: () => void | (() => void),
  _dependencies?: readonly unknown[],
): void {}

export function useMemo<Value>(
  factory: () => Value,
  _dependencies: readonly unknown[],
): Value {
  return factory();
}

export const StrictMode = ({ children }: { children?: unknown }) => children;
