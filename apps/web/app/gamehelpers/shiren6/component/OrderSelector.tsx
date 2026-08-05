import styled from "@emotion/styled";
import { Order } from "./ViewModePriceTable";

const HStack = styled.div<{ gap?: number }>`
  display: flex;
  column-gap: ${(props) =>
    props.gap !== 0 ? props.gap : "0"}px;
`;
const Option = styled.button<{
  selected?: boolean;
  disabled?: boolean;
}>`
  flex: 1;
  font-size: 16px;
  height: 40px;
  color: ${(props) =>
    props.selected
      ? "white"
      : props.disabled
        ? "darkgray"
        : "black"};
  border: ${(props) =>
    props.selected
      ? "solid 1px dimgray"
      : props.disabled
        ? "solid 1px lightgray"
        : "solid 1px dimgray"};
  background-color: ${(props) =>
    props.selected ? "dimgray" : "white"};
`;
type Props = {
  order: Order;
  setOrder: (order: Order) => void;
};
export const OrderSelector = ({
  order,
  setOrder,
}: Props) => (
  <HStack>
    <Option
      onClick={() => setOrder("アイテム")}
      selected={order === "アイテム"}
    >
      図鑑順
    </Option>
    <Option
      onClick={() =>
        setOrder(
          order !== "値段昇順" ? "値段昇順" : "値段降順",
        )
      }
      selected={order !== "アイテム"}
    >
      値段順
    </Option>
  </HStack>
);
export const LockedOrderSelector = () => (
  <HStack>
    <Option selected>図鑑順</Option>
    <Option disabled>値段順</Option>
  </HStack>
);
