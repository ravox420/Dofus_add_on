interface Root {
  render(children: unknown): void;
}

export function createRoot(container: Element | DocumentFragment): Root;
