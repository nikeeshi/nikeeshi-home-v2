import assert from "assert";

export namespace Random {
  export function occurXTimesPerSec(x: number): number {
    return Random.poisson(x / 60);
  }
  export function pickOne<T>(...arr: T[]) {
    assert(arr.length > 0, "arr should be longer than 0.");
    return arr[Random.uniformInt(arr.length)];
  }
  // [a,b)
  export function uniform(a: number, b: number = 0) {
    return a + (b - a) * Math.random();
  }
  export function uniformInt(a: number, b: number = 0) {
    return Math.floor(Random.uniform(a, b));
  }
  // [0,inf)
  // f(x)=le^(-lx)
  export function exp(l: number) {
    return -Math.log(1 - Math.random()) / l;
  }
  export function poisson(l: number) {
    let sum = 0;
    for (let i = 0; ; i++) {
      sum += Random.exp(l);
      if (sum > 1) return i;
    }
  }
}
