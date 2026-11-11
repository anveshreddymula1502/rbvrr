// A stand-in for a Supabase query in unit tests. Every builder method (select, eq, order ...)
// is recorded and returns the same query; awaiting it gives `result`.
//
//   const notices = mockQuery({ data: [...], error: null });
//   (supabase.from as jest.Mock).mockReturnValue(notices.query);
//   ...
//   expect(notices.calls).toContainEqual(['eq', ['class_id', 'c1']]);
export function mockQuery(result: { data: unknown; error: unknown }) {
  const calls: [string, unknown[]][] = [];
  const query: unknown = new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === 'then') {
          return (resolve: (v: unknown) => void, reject: (e: unknown) => void) =>
            Promise.resolve(result).then(resolve, reject);
        }
        return (...args: unknown[]) => {
          calls.push([String(prop), args]);
          return query;
        };
      },
    },
  );
  return { query, calls };
}
