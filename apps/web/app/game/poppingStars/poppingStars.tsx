import styled from "@emotion/styled";
import { Application } from "pixi.js";
import React, { useEffect, useRef } from "react";
import { SCREEN_SIZE } from "../../../components/poppingStars/Constants";
import { Game } from "../../../components/poppingStars/Game";

const Div = styled.div`
  position: fixed;
  top: 0px;
  left: 0px;
  z-index: -1;
`;

export default function PoppingStars() {
  const divRef = useRef<HTMLDivElement>(null);
  const isFirstTime = useRef<boolean>(true);
  useEffect(() => {
    const asyncfn = async () => {
      const app = new Application();
      await app.init({
        backgroundColor: "#000",
        ...SCREEN_SIZE,
        // resizeTo: window,
      });
      divRef.current?.appendChild(app.canvas);
      // app.renderer.background.color = "gray";
      const game = Game(app);
    };
    if (isFirstTime.current) {
      isFirstTime.current = false;
      asyncfn();
    }
  }, []);
  return (
    <Div ref={divRef}>
      <h1>Poppin’ Stars（没）</h1>
      <details>
        <summary>遊び方</summary>
        落ちてくる星をクリックするゲームです。クリックしたら弾けて星がいっぱい増えます。
        続けてクリックするとだんだん難しくなるぞ。
      </details>
    </Div>
  );
}
