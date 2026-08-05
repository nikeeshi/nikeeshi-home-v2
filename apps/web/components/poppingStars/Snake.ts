import { Circle } from "pixi.js";
import { rep, sq } from "../../libs/stdlib";
import { Vec2 } from "../../libs/geometry";
import { Range } from "../../libs/geometry";
const sub = Vec2.sub;
const dot = Vec2.dot;
export class Snake {
  constructor(
    readonly centers: {
      x: number;
      y: number;
    }[],
    readonly radius: number,
  ) {}
  contains(x: number, y: number) {
    if (
      this.centers.some((c) =>
        new Circle(c.x, c.y, this.radius).contains(x, y),
      )
    )
      return true;
    else {
      return rep(this.centers.length - 1).some((i) => {
        const P = Vec2.of(x, y);
        const A = this.centers[i];
        const B = this.centers[i + 1];
        const AB = sub(B, A);
        const normal = AB.normal();
        const AP = sub(P, A);
        return (
          Range.of(0, 1).contains(
            dot(AP, AB) / sq(AB.magnitude()),
          ) &&
          Range.of(-this.radius, this.radius).contains(
            dot(AP, normal),
          )
        );
      });
    }
  }
}
