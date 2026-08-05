import styled from "@emotion/styled";
import { ReactNode } from "react";

const Button = styled.button<{
  isOn: boolean;
}>`
  font-size: 16px;
  height: 40px;
  color: ${(props) => (props.isOn ? "white" : "black")};
  background-color: ${(props) =>
    props.isOn ? "dimgray" : "white"};
  border: solid 1px black;
`;
type Props = {
  isOn: boolean;
  setIsOn: (v: boolean) => void;
  children: ReactNode;
};
export const Toggle = ({
  isOn,
  setIsOn,
  children,
}: Props) => {
  return (
    <Button isOn={isOn} onClick={() => setIsOn(!isOn)}>
      {children}
    </Button>
  );
};
