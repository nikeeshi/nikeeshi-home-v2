import { Vec2, Range } from "../../libs/geometry";
import {
  DELTA_TIME,
  SCREEN_RECT,
  SCREEN_SIZE,
} from "./Constants";

export type FreeFallArg = {
  initialPos: Vec2;
  v: Vec2;
  a?: Vec2;
};
export const FreeFall = function* ({
  initialPos,
  v,
  a = Vec2.zero,
}: FreeFallArg) {
  let pos = initialPos;
  yield pos;
  while (true) {
    v = Vec2.add(v, Vec2.mul(a, DELTA_TIME));
    pos = Vec2.add(pos, Vec2.mul(v, DELTA_TIME));
    if (pos.y > SCREEN_SIZE.height) return;
    yield pos;
  }
};

export type StopAndGoArg = {
  initialPos: Vec2;
  direction: Vec2;
  distance: number;
  sweatTime: number;
  exponent?: number;
};
export const StopAndGo = function* ({
  initialPos,
  direction,
  distance,
  sweatTime,
  exponent = 1.7,
}: StopAndGoArg) {
  let pos = initialPos;
  let t = 0;
  yield pos;
  while (true) {
    t += DELTA_TIME;
    const scale =
      Math.pow(
        Math.abs(t - sweatTime) / sweatTime,
        exponent,
      ) *
        Math.sign(t - sweatTime) +
      1;
    const normalizedDirection = Vec2.normalize(direction);
    pos = Vec2.add(
      initialPos,
      Vec2.mul(normalizedDirection, distance * scale),
    );
    if (!SCREEN_RECT.contains(pos.x, pos.y)) return;
    yield pos;
  }
};
