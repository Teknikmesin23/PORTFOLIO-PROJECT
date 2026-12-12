export function ensureWritableFetch(target: Record<string, unknown>, proto?: Record<string, unknown>): void {
  try {
    const ownDesc = Object.getOwnPropertyDescriptor(target, 'fetch');
    const protoDesc = proto ? Object.getOwnPropertyDescriptor(proto, 'fetch') : undefined;
    const activeDesc = ownDesc ?? protoDesc;

    if (activeDesc && activeDesc.get && !activeDesc.set && (!ownDesc || ownDesc.configurable)) {
      let currentFetch = target.fetch;
      Object.defineProperty(target, 'fetch', {
        configurable: true,
        enumerable: ownDesc ? !!ownDesc.enumerable : true,
        get: () => currentFetch,
        set: (next: unknown) => {
          currentFetch = next;
        },
      });
    }
  } catch {
    // Ignore non-configurable host environments.
  }
}
