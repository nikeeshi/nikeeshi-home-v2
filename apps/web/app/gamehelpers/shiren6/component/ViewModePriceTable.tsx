import styled from "@emotion/styled";
import {
  Category,
  Item,
  PRICES,
  UNKNOWN_ITEM,
} from "../data";
import { calcPrice } from "../priceCalculator";
import { HorizontalScroll } from "./HorizontalScroll";
import { Fragment, useRef, useState } from "react";
import { Pagination } from "./Pagination";
import { AscIcon } from "./AscIcon";
import { DescIcon } from "./DescIcon";
import { OrderSelector } from "./OrderSelector";
import { Toggle } from "./Toggle";
import { VolumeSelector } from "./VolumeSelector";

export const Row = styled.div`
  display: flex;
  height: 24px;
`;
export const ItemCell = styled.div`
  flex: 1.7;
  white-space: nowrap;
`;
export const AmountCell = styled.div`
  flex: 1;
  text-align: end;
`;
export const HeaderRow = styled.div`
  display: flex;
  border-bottom: 1px solid;
`;
export const ItemHeaderCell = styled.div`
  font-weight: bold;
  flex: 1.7;
`;
export const AmountHeaderCell = styled.div`
  font-weight: bold;
  flex: 1;
  text-align: end;
`;
export const UnknownStyle = styled.span`
  color: silver;
`;
export const formatName = (
  name: string | null,
  {
    bressed = false,
    cursed = false,
    volume = null,
  }: {
    bressed?: boolean;
    cursed?: boolean;
    volume?: number | null;
  },
) => {
  if (name == null)
    return <UnknownStyle>？？？</UnknownStyle>;
  return (
    name +
    (volume != null ? `[${volume}]` : "") +
    (cursed ? "[呪]" : "") +
    (bressed ? "[祝]" : "")
  );
};
export const formatPrice = (amount: number | null) => {
  if (amount == null)
    return <UnknownStyle>？？？</UnknownStyle>;
  return amount.toLocaleString("en-US");
};
export type Order = "アイテム" | "値段昇順" | "値段降順";

export const nonNegativeIntegers = (
  length: number,
): number[] => {
  const ret = new Array(length);
  for (let i = 0; i < length; i++) {
    ret[i] = i;
  }
  return ret;
};
export const TableTitleHStack = styled.div<{
  gap?: number;
}>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  column-gap: ${(props) =>
    props.gap !== 0 ? props.gap : "0"}px;
`;

export const Left = styled.div`
  display: flex;
  justify-content: end;
`;
export const AdditionalOptions = styled.div`
  display: flex;
  justify-content: start;
  gap: 8px;
  margin-bottom: 8px;
`;
export const getPriceList = (
  category: Category,
  itemVisibility: boolean[],
): Item[] => {
  return PRICES[category].map((item, id) =>
    itemVisibility[id] ? item : UNKNOWN_ITEM,
  );
};
const getVolumnName = (category: "杖" | "お香" | "壺") => {
  return category === "杖" ? "回数" : "容量";
};
export type Props = {
  category: Category;
  order: Order;
  setOrder: (order: Order) => void;
  itemVisibility: boolean[];
  pageIndex: number;
  setPageIndex: (pageIndex: number) => void;
};
export const ViewModePriceTable = ({
  category,
  order,
  setOrder,
  itemVisibility,
  pageIndex,
  setPageIndex,
}: Props) => {
  const priceList = getPriceList(category, itemVisibility);
  const items =
    order === "アイテム"
      ? nonNegativeIntegers(priceList.length)
      : order === "値段昇順"
        ? nonNegativeIntegers(priceList.length).sort(
            (a, b) =>
              (priceList[a].price ?? Infinity) -
              (priceList[b].price ?? Infinity),
          )
        : nonNegativeIntegers(priceList.length).sort(
            (a, b) =>
              (priceList[b].price ?? -Infinity) -
              (priceList[a].price ?? -Infinity),
          );
  const numOfPages = Math.ceil(items.length / 13);
  const handleAmountHeaderClick = () => {
    setOrder(
      order === "値段昇順" ? "値段降順" : "値段昇順",
    );
  };
  const canBeBressed = ["草", "巻物"].includes(category);
  const canBeCursed = true;
  const canHaveVolume = ["杖", "お香", "壺"].includes(
    category,
  );
  const maxVolume = !canHaveVolume
    ? null
    : category === "杖"
      ? 7
      : 6;
  const [bressed, setBressed] = useState(false);
  const [cursed, setCursed] = useState(false);
  const [volume, setVolume] = useState<number | undefined>(
    canHaveVolume ? 0 : undefined,
  );

  return (
    <>
      <TableTitleHStack>
        <h3>道具手帳</h3>
        <OrderSelector order={order} setOrder={setOrder} />
      </TableTitleHStack>
      <AdditionalOptions>
        {canBeBressed && (
          <Toggle
            isOn={bressed}
            setIsOn={(v) => {
              setBressed(v);
              setCursed(false);
            }}
          >
            祝福
          </Toggle>
        )}
        {canBeCursed && (
          <Toggle
            isOn={cursed}
            setIsOn={(v) => {
              setBressed(false);
              setCursed(v);
            }}
          >
            呪われ
          </Toggle>
        )}
        {canHaveVolume && (
          <VolumeSelector
            volume={volume!}
            setVolume={setVolume}
            max={maxVolume!}
          >
            {getVolumnName(category as any)}
          </VolumeSelector>
        )}
      </AdditionalOptions>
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
            return (
              <Fragment key={pageIndex}>
                <HeaderRow>
                  <ItemHeaderCell
                    onClick={() => setOrder("アイテム")}
                  >
                    アイテム
                    {order === "アイテム" && <AscIcon />}
                  </ItemHeaderCell>
                  <AmountHeaderCell
                    onClick={handleAmountHeaderClick}
                  >
                    買値
                    {order === "値段昇順" && <AscIcon />}
                    {order === "値段降順" && <DescIcon />}
                  </AmountHeaderCell>
                  <AmountHeaderCell
                    onClick={handleAmountHeaderClick}
                  >
                    売値
                    {order === "値段昇順" && <AscIcon />}
                    {order === "値段降順" && <DescIcon />}
                  </AmountHeaderCell>
                </HeaderRow>
                {items.slice(start, end).map((id) => {
                  return (
                    <Row key={id}>
                      <ItemCell>
                        {formatName(priceList[id].name, {
                          bressed,
                          cursed,
                          volume,
                        })}
                      </ItemCell>
                      <AmountCell>
                        {formatPrice(
                          calcPrice(priceList, id, "買値", {
                            bressed,
                            cursed,
                            volume,
                          }),
                        )}
                      </AmountCell>
                      <AmountCell>
                        {formatPrice(
                          calcPrice(priceList, id, "売値", {
                            bressed,
                            cursed,
                            volume,
                          }),
                        )}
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
