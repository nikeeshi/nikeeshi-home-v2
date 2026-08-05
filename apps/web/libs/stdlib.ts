function* repGn(x: number, y: number = 0) {
  if (x > y) for (let i = y; i < x; i++) yield i;
  else for (let i = x; i < y; i++) yield i;
}
export function rep(x: number, y?: number) {
  return Array.from(repGn(x, y));
}
export const ceil = Math.ceil;
export const floor = Math.floor;
export const sq = (x: number) => x * x;
