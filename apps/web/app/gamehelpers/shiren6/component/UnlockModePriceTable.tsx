import {
  Category,
  DEFAULT_KNOWN_ITEMS,
  PRICES,
} from "../data";
import { calcPrice } from "../priceCalculator";
import { HorizontalScroll } from "./HorizontalScroll";
import { Fragment, useEffect, useRef } from "react";
import { Pagination } from "./Pagination";
import { AscIcon } from "./AscIcon";
import { LockedOrderSelector } from "./OrderSelector";
import {
  AdditionalOptions,
  AmountCell,
  AmountHeaderCell,
  HeaderRow,
  ItemCell,
  ItemHeaderCell,
  Left,
  Row,
  TableTitleHStack,
  formatPrice,
  nonNegativeIntegers,
} from "./ViewModePriceTable";
type VisibilityControllerProps = {
  visible?: boolean;
  indeterminate?: boolean;
  onClick?: () => void;
};
const VisibilityController = ({
  visible = false,
  indeterminate = false,
  onClick = () => {},
}: VisibilityControllerProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (inputRef.current)
      inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      type="checkbox"
      checked={visible}
      ref={inputRef}
      onChange={onClick}
    />
  );
};
export type Props = {
  category: Category;
  itemVisibility: boolean[];
  setItemVisibility: (itemVisibility: boolean[]) => void;
  pageIndex: number;
  setPageIndex: (pageIndex: number) => void;
};
export const UnlockModePriceTable = ({
  category,
  itemVisibility,
  setItemVisibility,
  pageIndex,
  setPageIndex,
}: Props) => {
  const items = nonNegativeIntegers(
    PRICES[category].length,
  );
  const priceList = PRICES[category];
  const numOfPages = Math.ceil(items.length / 13);
  const setVisibility = (
    id: number,
    isVisible: boolean,
  ) => {
    const newItemVisibility = itemVisibility.slice();
    newItemVisibility[id] = isVisible;
    setItemVisibility(newItemVisibility);
  };
  const setButchVisibility = (
    start: number,
    end: number,
    isVisible: boolean,
  ) => {
    const newItemVisibility = itemVisibility.slice();
    newItemVisibility.fill(isVisible, start, end);
    setItemVisibility(newItemVisibility);
  };
  return (
    <>
      <TableTitleHStack>
        <h3>道具手帳</h3>
        <LockedOrderSelector />
      </TableTitleHStack>
      <AdditionalOptions></AdditionalOptions>
      <HorizontalScroll
        onPageChanged={(index) => {
          setPageIndex(index);
        }}
        pageIndex={pageIndex}
      >
        {nonNegativeIntegers(numOfPages).map(
          (pageIndex) => {
            const start = pageIndex * 13;
            const end = Math.min(
              (pageIndex + 1) * 13,
              items.length,
            );
            const isAllVisible = items
              .slice(start, end)
              .every((id) => itemVisibility[id]);
            const isAllInvisible = items
              .slice(start, end)
              .every((id) => !itemVisibility[id]);
            const indeterminate =
              !isAllVisible && !isAllInvisible;
            return (
              <Fragment key={pageIndex}>
                <HeaderRow>
                  <VisibilityController
                    visible={isAllVisible}
                    indeterminate={indeterminate}
                    onClick={() =>
                      setButchVisibility(
                        start,
                        end,
                        indeterminate
                          ? false
                          : isAllVisible
                            ? false
                            : true,
                      )
                    }
                  />
                  <ItemHeaderCell>
                    アイテム
                    <AscIcon />
                  </ItemHeaderCell>
                  <AmountHeaderCell>買値</AmountHeaderCell>
                  <AmountHeaderCell>売値</AmountHeaderCell>
                </HeaderRow>
                {items.slice(start, end).map((id) => {
                  const isVisible = itemVisibility[id];
                  return (
                    <Row
                      key={id}
                      onClick={() =>
                        setVisibility(id, !isVisible)
                      }
                    >
                      <VisibilityController
                        visible={isVisible}
                      />
                      <ItemCell>
                        {isVisible
                          ? priceList[id].name
                          : "？？？"}
                      </ItemCell>
                      <AmountCell>
                        {isVisible
                          ? formatPrice(
                              calcPrice(
                                priceList,
                                id,
                                "買値",
                              ),
                            )
                          : "？？？"}
                      </AmountCell>
                      <AmountCell>
                        {isVisible
                          ? formatPrice(
                              calcPrice(
                                priceList,
                                id,
                                "売値",
                              ),
                            )
                          : "？？？"}
                      </AmountCell>
                    </Row>
                  );
                })}
              </Fragment>
            );
          },
        )}
      </HorizontalScroll>
      <Left style={{ marginTop: 8 }}>
        <Pagination
          scrollBack={() => {
            setPageIndex(pageIndex - 1);
          }}
          scrollForward={() => {
            setPageIndex(pageIndex + 1);
          }}
          pageIndex={pageIndex}
          numOfPages={numOfPages}
        />
      </Left>
    </>
  );
};
