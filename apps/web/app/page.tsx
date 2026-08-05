"use client";
import React from "react";
import { StarSvg } from "../components/StarSvg";
import Link from "next/link";
export default function Page() {
  return (
    <main style={{ marginLeft: 16 }}>
      <h1>nikeeshi のホームページ</h1>
      コンテンツをもっと増やしたい
      <br />
      工事中
      <h2>ゲーム補助</h2>
      <ul>
        <li>
          <Link href="/gamehelpers/shiren6">
            風来のシレン6 識別帳
          </Link>
        </li>
      </ul>
      <h2>ゲーム</h2>
      <ul>
        <li>
          <Link href="/game/poppingStars">
            Poppin’ Stars（没）
            <StarSvg size={40} />
          </Link>
        </li>
      </ul>
    </main>
  );
}
