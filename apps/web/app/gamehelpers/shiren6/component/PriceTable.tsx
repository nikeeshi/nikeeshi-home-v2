import { useState } from "react";
import { Category } from "../data";
import { UnlockModePriceTable } from "./UnlockModePriceTable";
import {
  Order,
  ViewModePriceTable,
} from "./ViewModePriceTable";
export type Props = {
  category: Category;
  order: Order;
  setOrder: (order: Order) => void;
  itemVisibility: boolean[];
  setItemVisibility: (itemVisibility: boolean[]) => void;
  unlockMode: boolean;
};
export const PriceTable = ({
  category,
  order,
  setOrder,
  itemVisibility,
  setItemVisibility,
  unlockMode,
}: Props) => {
  const [pageIndex, setPageIndex] = useState(0);
  return unlockMode ? (
    <UnlockModePriceTable
      category={category}
      itemVisibility={itemVisibility}
      setItemVisibility={setItemVisibility}
      pageIndex={pageIndex}
      setPageIndex={setPageIndex}
    />
  ) : (
    <ViewModePriceTable
      category={category}
      order={order}
      setOrder={setOrder}
      itemVisibility={itemVisibility}
      pageIndex={pageIndex}
      setPageIndex={setPageIndex}
    />
  );
};
