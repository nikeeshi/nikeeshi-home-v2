import assert from "assert";
import { memberlize } from "./memberlize";

export type Range<T> = { min: T; max: T };
export namespace Range {
  export function of<T>(min: T, max: T) {
    assert(
      min <= max,
      `max(${max}) should be larger than or equal min(${min}).`,
    );
    return memberlize(
      { min, max },
      {
        contains,
      },
    );
  }
  export function contains<T>(range: Range<T>, v: T) {
    return range.min <= v && v <= range.max;
  }
  export function limit(range: Range<number>, a: number) {
    return Math.min(Math.max(a, range.min), range.max);
  }
}
export type Vec2 = { x: number; y: number };
export namespace Vec2 {
  export function of(x: number, y: number) {
    return memberlize(
      { x, y },
      {
        add,
        sub,
        mul,
        div,
        dot,
        rotate,
        normal,
        magnitude,
        normalize,
        limitMagnitude,
      },
    );
  }
  export function fromPolar(r: number, t: number) {
    return mul(of(Math.cos(t), Math.sin(t)), r);
  }
  export function add(a: Vec2, b: Vec2) {
    return of(a.x + b.x, a.y + b.y);
  }
  export function sub(a: Vec2, b: Vec2) {
    return of(a.x - b.x, a.y - b.y);
  }
  export function mul({ x, y }: Vec2, a: number) {
    return of(x * a, y * a);
  }
  export function div({ x, y }: Vec2, a: number) {
    return of(x / a, y / a);
  }
  export function dot(a: Vec2, b: Vec2) {
    return a.x * b.x + a.y * b.y;
  }
  export function rotate({ x, y }: Vec2, theta: number) {
    return of(
      x * Math.cos(theta) - y * Math.sin(theta),
      x * Math.sin(theta) + y * Math.cos(theta),
    );
  }
  export function normal({ x, y }: Vec2) {
    return normalize(of(-y, x));
  }
  export const zero = of(0, 0);
  export const x = of(1, 0);
  export const y = of(0, 1);
  export const xMinus = of(-1, 0);
  export const yMinus = of(0, -1);
  export function magnitude({ x, y }: Vec2) {
    return Math.sqrt(x * x + y * y);
  }
  export function normalize(v: Vec2) {
    const mag = magnitude(v);
    assert(
      mag !== 0,
      `v(${v.x},${v.y}) cannot be normalized.`,
    );
    return mul(v, 1 / mag);
  }
  export function limitMagnitude(
    v: Vec2,
    magRange: Range<number>,
  ) {
    const mag = magnitude(v);
    const targetMag = Range.limit(magRange, mag);
    assert(
      mag == 0 || targetMag != 0,
      `Zero vector cannot scale to magnitude=${targetMag}`,
    );
    const scale =
      mag == 0 && targetMag == 0 ? 0 : targetMag / mag;
    return mul(v, scale);
  }
}
