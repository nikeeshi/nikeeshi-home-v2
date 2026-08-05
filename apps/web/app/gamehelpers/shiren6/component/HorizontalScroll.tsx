import styled from "@emotion/styled";
import {
  Children,
  ReactNode,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

const Holster = styled.div`
  display: flex;
  margin: 0 -8px;
`;
const Container = styled.div`
  scroll-snap-type: x mandatory;
  display: flex;
  width: 100%;
  overflow-y: hidden;
  flex: none;
`;
const Child = styled.div`
  scroll-snap-align: center;
  flex: none;
  width: calc(100% - 16px);
  margin: 0 8px;
`;
type Props = {
  children: ReactNode;
  onPageChanged?: (pageIndex: number) => void;
  pageIndex: number;
};
export const HorizontalScroll = ({
  children,
  onPageChanged = () => {},
  pageIndex,
}: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pageSize = Children.count(children);
  const lastPageIndex = useRef<number>(undefined);

  useEffect(() => {
    const element = containerRef.current!;
    const listener = () => {
      setTimeout(() => {
        const scrollLeft = element.scrollLeft;
        const scrollWidth = element.scrollWidth;
        const newPageIndex = Math.round(
          (scrollLeft * pageSize) / scrollWidth,
        );
        if (lastPageIndex.current !== newPageIndex) {
          onPageChanged(newPageIndex);
          lastPageIndex.current = newPageIndex;
        }
      }, 100);
    };
    element.addEventListener("scroll", listener);

    return () =>
      element.removeEventListener("scroll", listener);
  }, [onPageChanged, pageSize]);

  useEffect(() => {
    const element = containerRef.current!;
    const scrollLeft = element.scrollLeft;
    const scrollWidth = element.scrollWidth;
    const actualPageIndex = Math.round(
      (scrollLeft * pageSize) / scrollWidth,
    );
    if (actualPageIndex !== pageIndex)
      element.scrollTo({
        left: (element.scrollWidth * pageIndex) / pageSize,
        behavior: "smooth",
      });
  }, [pageIndex]);
  return (
    <Holster>
      <Container ref={containerRef}>
        {Children.map(children, (child, index) => (
          <Child key={index}>{child}</Child>
        ))}
      </Container>
    </Holster>
  );
};
