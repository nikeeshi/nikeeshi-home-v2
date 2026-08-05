import styled from "@emotion/styled";
import { ReactNode } from "react";
import { nonNegativeIntegers } from "./ViewModePriceTable";

const Select = styled.select`
  font-size: 16px;
  height: 40px;
  border: solid 1px black;
  background-color: white;
  border-radius: 0;
`;
type Props = {
  volume: number;
  setVolume: (v: number) => void;
  max: number;
  children: ReactNode;
};
export const VolumeSelector = ({
  volume,
  setVolume,
  max,
  children,
}: Props) => {
  return (
    <Select
      value={volume}
      onChange={(e) => {
        setVolume(Number(e.target.value));
      }}
    >
      {nonNegativeIntegers(max + 1).map((v) => (
        <option value={v + ""} key={v}>
          {children}
          {v}
        </option>
      ))}
    </Select>
  );
};
