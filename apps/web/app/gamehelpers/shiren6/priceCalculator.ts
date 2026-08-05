import {
  PriceType,
  Item,
  ItemWithSellingPrice,
} from "./data";

export const calcPrice = (
  priceList: readonly Item[],
  id: number,
  priceType: PriceType,
  {
    bressed = false,
    cursed = false,
    volume = 0,
  }: {
    bressed?: boolean;
    cursed?: boolean;
    volume?: number;
  } = {},
): number | null => {
  const item = priceList[id];
  if (item.price == null) {
    return null;
  }
  const price =
    priceType === "買値"
      ? item.price
      : Object.hasOwn(item, "sellingPrice")
        ? (item as ItemWithSellingPrice).sellingPrice
        : item.price * 0.4;
  return Math.floor(
    (price + volume * (priceType === "買値" ? 100 : 40)) *
      (bressed ? 2 : 1) *
      (cursed ? 0.87 : 1),
  );
};
