import {
  Application,
  Circle,
  Container,
  Graphics,
} from "pixi.js";
import { Random } from "../../libs/random";
import { Star } from "./Star";
import { DELTA_TIME } from "./Constants";
import { Vec2 } from "../../libs/geometry";
import { Snake } from "./Snake";

export class StarView {
  container: Container;
  g: Graphics;
  rotate: number = Random.uniform(2 * Math.PI);
  rotateV: number =
    Random.pickOne(-1, 1) *
    Math.PI *
    Random.uniform(0.25, 3);
  prevPos: Vec2 = Vec2.zero;
  constructor(
    readonly star: Star,
    readonly app: Application,
    readonly onClick: () => void,
  ) {
    const size = 15;
    this.container = new Container();
    this.g = new Graphics()
      .star(0, 0, 5, 20, 8, 0)
      .stroke({ width: 2, color: 0xfeeb77 });
    this.g.scale = size / 20;
    this.container.hitArea = new Snake([Vec2.of(0, 0)], 20);
    this.container.interactive = true;
    this.container.onmousedown = () => onClick();

    this.container.addChild(this.g);
    app.stage.addChild(this.container);
  }
  destory() {
    this.g.destroy();
    this.container.destroy();
  }
  update() {
    this.container.hitArea = new Snake(
      [this.star.pos, this.prevPos],
      20,
    );
    this.g.position = this.star.pos;
    this.rotate += this.rotateV * DELTA_TIME;
    this.g.rotation = this.rotate;

    this.prevPos = this.star.pos;
  }
}
