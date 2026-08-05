import { MouseEventHandler, useMemo } from "react";

function* rep(x: number) {
  for (let i = 0; i < x; i++) yield i;
}
function rt(r: number, t: number) {
  const x = r * Math.cos(t);
  const y = r * Math.sin(t);
  return [x, y];
}
const PHI = (Math.sqrt(5) + 1) / 2;
type Color = string;
const noop = () => {};
export function StarSvg({
  stroke = "black",
  fill = "white",
  size = 40,
  rotateSpan = "5s",
  onClick = noop,
}: {
  stroke?: Color;
  fill?: Color;
  size?: number;
  rotateSpan?: string;
  onClick?: MouseEventHandler<SVGElement>;
}) {
  const r = 50;
  const points = useMemo(() => {
    const arr = Array.from(rep(10))
      .map((i) =>
        i % 2 == 0
          ? rt(r, (i / 5) * Math.PI)
          : rt(r * (2 - PHI), (i / 5) * Math.PI),
      )
      .map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2));
    return arr.join(" ");
  }, [r]);
  return (
    <svg
      width={size}
      height={size}
      viewBox="-60 -60 120 120"
      xmlns="http://www.w3.org/2000/svg"
      stroke={stroke}
      fill={fill}
      strokeWidth="8"
    >
      <polygon points={points}>
        <animateTransform
          attributeName="transform"
          attributeType="XML"
          type="rotate"
          from="0 0 0"
          to="360 0 0"
          dur={rotateSpan}
          repeatCount="indefinite"
        />
      </polygon>
      <circle
        cx="0"
        cy="0"
        r={r * 0.9}
        stroke="none"
        fill="#0000"
        onClick={onClick}
      />
    </svg>
  );
}
