/** What the domain hands the data engine: a cache key and how to load the value. */
export type QueryDescriptor<T> = {
  key: readonly unknown[];
  load: () => Promise<T>;
};

export type QueryState<T> =
  | { status: "loading" }
  | { status: "error"; error: Error }
  | { status: "success"; data: T };
