import { DEG_TO_RAD } from "pixi.js";
import { Vec2 } from "../../libs/geometry";
import { Random } from "../../libs/random";
import { SCREEN_SIZE } from "./Constants";
import { FreeFall, StopAndGo } from "./FreeFall";

const GRAVITY = Vec2.of(0, 500);
const uniform = Random.uniform;
export namespace Level {
  export function title() {
    return FreeFall({
      initialPos: Vec2.of(uniform(0, SCREEN_SIZE.width), 0),
      v: Vec2.of(uniform(-125, 125), uniform(30, 100)),
      a: GRAVITY,
    });
  }
  export function popedStar(generation: number, pos: Vec2) {
    if (Math.floor(generation / 20) % 2 == 0) {
      return freefalls(generation, pos);
    } else {
      return grid(generation, pos);
    }
  }
  export function freefalls(generation: number, pos: Vec2) {
    const time = 100 / (80 + generation);
    const initialV = (250 * Math.sqrt(3)) / 2;
    const g = Vec2.of(0, (initialV * 2) / time);
    return [
      FreeFall({
        initialPos: pos,
        v: Vec2.fromPolar(
          initialV,
          DEG_TO_RAD * (-90 - 30),
        ),
        a: g,
      }),
      FreeFall({
        initialPos: pos,
        v: Vec2.fromPolar(
          initialV,
          DEG_TO_RAD * (-90 + 30),
        ),
        a: g,
      }),
    ];
  }
  export function grid(generation: number, pos: Vec2) {
    const distance = 100 + uniform(generation);
    const sweatTime = 60 / (40 + generation);
    const isOdd = generation % 2 === 1;
    const angle =
      DEG_TO_RAD *
      (uniform(generation / 3) + (isOdd ? 90 : 0));
    return [
      StopAndGo({
        initialPos: pos,
        direction: Vec2.rotate(Vec2.x, angle),
        distance,
        sweatTime,
      }),
      StopAndGo({
        initialPos: pos,
        direction: Vec2.rotate(Vec2.xMinus, angle),
        distance,
        sweatTime,
      }),
    ];
  }
}
