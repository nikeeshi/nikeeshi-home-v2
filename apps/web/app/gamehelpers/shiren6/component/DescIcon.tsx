import Image from "next/image";
import TriangleIcon from "./TriangleIcon.svg";
export const DescIcon = () => (
  <Image
    src={TriangleIcon}
    alt="desc order"
    style={{
      position: "relative",
      top: -1,
      marginLeft: 4,
      rotate: "0.5turn",
    }}
  />
);
