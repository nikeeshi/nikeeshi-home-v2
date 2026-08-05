"use client";
import styled from "@emotion/styled";
import React, { useEffect, useState } from "react";
import {
  CATEGORIES,
  Category,
  DEFAULT_KNOWN_ITEMS,
  getNumOfItems,
} from "./data";
import {
  Order,
  nonNegativeIntegers,
} from "./component/ViewModePriceTable";
import { PriceTable } from "./component/PriceTable";
import { PatchNote } from "./PatchNote";
import { Analytics } from "@vercel/analytics/react";
import { tuple } from "../../../libs/tuple";

const HStack = styled.div<{ gap?: number }>`
  display: flex;
  column-gap: ${(props) =>
    props.gap !== 0 ? props.gap : "0"}px;
`;

const Option = styled.button<{
  selected: boolean;
  height?: "md" | "lg";
}>`
  flex: 1;
  font-size: 18px;
  height: ${(props) => (props.height === "lg" ? 60 : 48)}px;
  color: ${(props) => (props.selected ? "white" : "black")};
  background-color: ${(props) =>
    props.selected ? "dimgray" : "white"};
  border: solid 1px black;
`;
const FinishButton = styled.button`
  width: 100%;
  height: 60px;
  font-size: 18px;
  background-color: #f5d871;
  border: solid 2px #6b5f31;
  color: black;
`;
const UnlockButton = styled.button`
  margin-top: 12px;
  padding-left: 12px;
  padding-right: 12px;
  height: 48px;
  font-size: 16px;
  background-color: #f5d871;
  border: solid 2px #6b5f31;
  color: black;
`;
const loadItemVisibility = () => {
  const json = localStorage.getItem("knownItems");
  let knownItems;
  try {
    if (!json) {
      knownItems = DEFAULT_KNOWN_ITEMS;
    } else knownItems = JSON.parse(json);
  } catch (e) {
    localStorage.removeItem("knownItems");
    throw (
      "登録された発見済みアイテムのデータのロードに失敗しました。" +
      "誠に申し訳ございませんが、発見済みアイテムを初期化させていただきます。"
    );
  }

  return knownItems;
};
function convertNumberArrToBoolArr(
  knowns: number[],
  category: Category,
) {
  return nonNegativeIntegers(getNumOfItems(category)).map(
    (id) => knowns.includes(id),
  );
}
function convertToItemVisibility(
  knownItems: Record<Category, number[]>,
) {
  return Object.fromEntries(
    CATEGORIES.map((category) => [
      category,
      convertNumberArrToBoolArr(
        knownItems[category],
        category,
      ),
    ]),
  ) as Record<Category, boolean[]>;
}
function convertBoolArrToNumberArr(
  partialItemVisibility: boolean[],
) {
  return partialItemVisibility.flatMap((isVisible, id) =>
    isVisible ? [id] : [],
  );
}
function convertToKnownItems(
  itemVisibility: Record<Category, boolean[]>,
) {
  return Object.fromEntries(
    CATEGORIES.map((category) =>
      tuple(
        category,
        convertBoolArrToNumberArr(itemVisibility[category]),
      ),
    ),
  ) as Record<Category, number[]>;
}
function useSaveItemVisibilityToLocalStorage(
  itemVisibility: Record<Category, boolean[]>,
) {
  useEffect(() => {
    localStorage.setItem(
      "knownItems",
      JSON.stringify(convertToKnownItems(itemVisibility)),
    );
  }, [itemVisibility]);
}
export default function Page() {
  const [isReady, setIsReady] = useState(false);
  useEffect(() => {
    let delta = 0;
    function check() {
      if (localStorage != null) setIsReady(true);
      else {
        setTimeout(check, delta++);
      }
    }
    check();
  }, []);
  return isReady ? (
    <>
      <PageAfterLocalStorageReady />
      <Analytics />
    </>
  ) : (
    <div>loading...</div>
  );
}
function PageAfterLocalStorageReady() {
  const [selectedCategory, setSelectedCategory] =
    useState<Category>("腕輪");
  const [order, setOrder] = useState<Order>("アイテム");
  const [unlockMode, setUnlockMode] = useState(false);
  const [itemVisibility, setItemVisibility] = useState(
    convertToItemVisibility(loadItemVisibility()),
  );
  useSaveItemVisibilityToLocalStorage(itemVisibility);
  return (
    <>
      <h1>風来のシレン6 識別帳</h1>
      <PatchNote />
      <details style={{ fontSize: 16 }}>
        <summary>使い方</summary>
        アイテムの値段を見ることができます。
        <br />
        見たいアイテムの<b>種類</b>
        を選び、下の表から探して見てください。
        <br />
        アイテムはゲーム内の図鑑を同じ順番に並んでいます。
        もしアイテムの並び順を 値段順に変更したければ、
        <b>値段順</b>
        のボタンもしくは表の一番上の<b>買値</b>、<b>売値</b>
        と 書かれている部分をタップしてください。
        <br />
        <p>
          ネタバレ防止用にいくつかのアイテムを非表示にしてあります。
          表示させたい場合は
          <b>発見済みのアイテムを登録する</b>
          より表示設定を変更してください。
        </p>
      </details>
      {!unlockMode && (
        <UnlockButton
          onClick={() => setUnlockMode(!unlockMode)}
        >
          発見済みのアイテムを登録する
        </UnlockButton>
      )}
      {unlockMode && (
        <div>
          <p>
            図鑑の中で表示させたいアイテムをタップしてください。並び順はゲーム内の図鑑と同じです。
            ページ内のアイテムの表示設定をまとめて変更したい場合は表の一番上のチェックボックスをタップしてください。
          </p>
          <FinishButton
            onClick={() => setUnlockMode(false)}
          >
            登録完了
          </FinishButton>
        </div>
      )}
      <h3>種類</h3>
      <HStack>
        {CATEGORIES.map((category) => (
          <Option
            key={category}
            onClick={() => setSelectedCategory(category)}
            selected={category === selectedCategory}
            height="lg"
          >
            {category}
          </Option>
        ))}
      </HStack>
      <PriceTable
        key={selectedCategory}
        category={selectedCategory}
        itemVisibility={itemVisibility[selectedCategory]}
        setItemVisibility={(partialItemVisibility) => {
          setItemVisibility({
            ...itemVisibility,
            [selectedCategory]: partialItemVisibility,
          });
        }}
        order={order}
        setOrder={setOrder}
        unlockMode={unlockMode}
      />
    </>
  );
}
