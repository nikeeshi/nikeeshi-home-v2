import Image from "next/image";
import TriangleIcon from "./TriangleIcon.svg";
export const AscIcon = () => (
  <Image
    src={TriangleIcon}
    alt="Asc Order"
    style={{
      position: "relative",
      marginLeft: 4,
    }}
  />
);
