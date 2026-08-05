import { Application } from "pixi.js";
import { Random } from "../../libs/random";
import { rep } from "../../libs/stdlib";
import { Star } from "./Star";
import { Vec2 } from "../../libs/geometry";
import { StarView } from "./StarView";
import { Level } from "./Level";

type SceneType = "title" | "playing" | "game over";

type StarId = number;
export const Game = (app: Application) => {
  let scene: SceneType = "title";
  const stars: Map<StarId, Star> = new Map();
  const starViews: Map<StarId, StarView> = new Map();

  function registerStar(star: Star) {
    stars.set(star.entityId, star);
    const starView = new StarView(star, app, () =>
      onClickStar(star.entityId),
    );
    starViews.set(star.entityId, starView);
  }
  function destoryStar(star: Star) {
    const starView = starViews.get(star.entityId)!;
    starView.destory();
    starViews.delete(star.entityId);
    star.destory();
    stars.delete(star.entityId);
  }
  function registerPopedStars(pos: Vec2, gen: number) {
    Level.popedStar(gen, pos)
      .map(
        (posIt) =>
          new Star({
            generation: gen + 1,
            posIt,
          }),
      )
      .forEach((star) => {
        registerStar(star);
      });
  }
  function onClickStar(starId: number) {
    const star = stars.get(starId)!;
    const { pos, generation } = star;
    destoryStar(star);
    registerPopedStars(pos, generation);
  }

  const tick = () => {
    if (scene == "title") {
      // spawner
      if (stars.size < 10) {
        const numOfStars = Random.occurXTimesPerSec(1);
        rep(numOfStars).forEach((i) =>
          registerStar(
            new Star({
              generation: 0,
              posIt: Level.title(),
            }),
          ),
        );
      }
    }
    // tick
    stars.forEach((star) => star.tick());
    stars.forEach((star) => {
      if (star.canDestory) {
        destoryStar(star);
      }
    });
    starViews.forEach((starView) => starView.update());
  };
  app.ticker.add(tick);
};
