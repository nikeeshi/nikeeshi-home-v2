import { Rectangle } from "pixi.js";

export const SCREEN_SIZE = { width: 600, height: 600 };
export const DELTA_TIME = 1 / 60;
export const SCREEN_RECT = new Rectangle(
  0,
  0,
  SCREEN_SIZE.width,
  SCREEN_SIZE.height,
);
