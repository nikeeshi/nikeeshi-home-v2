import { Vec2 } from "../../libs/geometry";
import { Entity } from "./Entity";

export class Star extends Entity {
  generation: number;
  posIt: Iterator<Vec2>;
  pos: Vec2 = Vec2.zero;
  canDestory: boolean = false;
  constructor({
    generation,
    posIt,
  }: {
    generation: number;
    posIt: Iterator<Vec2>;
  }) {
    super("star");
    this.generation = generation;
    this.posIt = posIt;
  }
  tick(): void {
    const { value, done } = this.posIt.next();
    if (done) this.canDestory = true;
    else this.pos = value;
  }
  override destory(): void {
    super.destory();
  }
}
