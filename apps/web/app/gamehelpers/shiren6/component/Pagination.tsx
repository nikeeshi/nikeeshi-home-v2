import styled from "@emotion/styled";

const Button = styled.button`
  width: 24px;
  height: 24px;
  border: solid 1px
    ${(props) => (props.disabled ? "lightgray" : "dimgray")};
  color: ${(props) => (props.disabled ? "gray" : "black")};
  background-color: white;
`;
const Label = styled.span`
  margin: 0 4px;
`;
type Props = {
  scrollBack: () => void;
  scrollForward: () => void;
  pageIndex: number;
  numOfPages: number;
};
export const Pagination = ({
  scrollBack,
  scrollForward,
  pageIndex,
  numOfPages,
}: Props) => (
  <div>
    <Button
      onClick={() => {
        scrollBack();
      }}
      disabled={pageIndex === 0}
    >
      {"<"}
    </Button>
    <Label>
      {pageIndex + 1}/{numOfPages}
    </Label>
    <Button
      onClick={() => {
        scrollForward();
      }}
      disabled={pageIndex === numOfPages - 1}
    >
      {">"}
    </Button>
  </div>
);
