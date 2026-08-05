import { mapValues } from "lodash";

export function bindThis<
  T,
  Args extends any[],
  V,
  Fn extends (first: T, ...args: [...Args]) => V,
>(fn: Fn): (...args: Args) => V {
  return function (this: T, ...args: Args) {
    return fn(this, ...args);
  };
}
export function memberlize<
  T,
  Fns extends Record<
    string,
    (first: T, ...args: any[]) => any
  >,
>(
  obj: T,
  fns: Fns,
): T & {
  [K in keyof Fns]: Fns[K] extends (
    first: T,
    ...args: infer Args
  ) => infer V
    ? (...args: Args) => V
    : never;
} {
  return { ...obj, ...mapValues(fns, bindThis) } as any; // TODO :)
}
