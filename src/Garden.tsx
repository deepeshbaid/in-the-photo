// A deterministic illustration. All positions live in the same coordinate system as the route graph.
function scatter(seed: number, n: number) {
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: n }, () => [rand(), rand(), rand(), rand()]);
}
const foliage = ["#6f9c71", "#8fb47a", "#508e75", "#93b578", "#628e61"];
function Tree({ x, y, s, i }: { x: number; y: number; s: number; i: number }) {
  const color = foliage[i % 5];
  return (
    <g
      transform={
        "translate(" + x + " " + y + ") scale(" + s + ") rotate(" + i * 71 + ")"
      }
    >
      <circle r="31" fill={color} />
      {scatter(i, 12).map(([u, v], j) => (
        <circle
          key={j}
          cx={Math.cos(j * 0.524) * 24}
          cy={Math.sin(j * 0.524) * 24}
          r={9 + u * 7}
          fill={color}
        />
      ))}
      <path
        d="M-28 0 Q-23 -23 1 -28 Q-10 -17 -9 -9 T-28 0"
        fill="#d4e69e"
        opacity=".32"
      />
      <path
        d="M-19 12 L0 2 13 -20 M0 2 L23 7 M-5 5 L-14 -9 M9 4 L14 16"
        fill="none"
        stroke="#244f40"
        strokeWidth="2"
        opacity=".32"
        strokeLinecap="round"
      />
      {scatter(i * 72, 32).map(([u, v, w, z], j) => (
        <ellipse
          key={j}
          cx={Math.cos(u * 6.28) * v * 34}
          cy={Math.sin(u * 6.28) * v * 34}
          rx={2 + w * 4}
          ry={1 + w * 2}
          fill={z > 0.42 ? "#d6ee9c" : "#164e43"}
          opacity={0.13 + w * 0.18}
        />
      ))}
    </g>
  );
}
function flowers(x: number, y: number, w: number, h: number, n: number) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      {scatter(x + y, n).map(([u, v, s, t], i) => (
        <g key={i} transform={"translate(" + u * w + " " + v * h + ")"}>
          <ellipse
            rx={s * 5 + 4}
            ry={s * 5 + 4}
            fill={s > 0.5 ? "#497f5d" : "#71a85f"}
          />
          <circle
            r={2 + t * 3.5}
            fill={
              ["#ffc85d", "#fff3ca", "#f18f69", "#fbb79a", "#d36055"][i % 5]
            }
          />
          <circle r="1.2" fill="#fff2be" />
        </g>
      ))}
    </g>
  );
}
const trees = [
  [3, 5, 1.3],
  [93, -10, 1.2],
  [145, 21, 0.7],
  [179, -5, 0.82],
  [278, -9, 0.94],
  [324, 23, 1.2],
  [365, 42, 0.72],
  [401, -6, 1.2],
  [494, -4, 1],
  [565, 7, 1.3],
  [602, -7, 0.72],
  [765, 7, 1.05],
  [812, 38, 1.2],
  [849, 105, 1],
  [800, 153, 0.7],
  [842, 188, 0.9],
  [764, 224, 0.85],
  [799, 248, 1],
  [845, 318, 1.32],
  [805, 354, 0.66],
  [819, 415, 1.22],
  [840, 475, 1],
  [785, 532, 0.75],
  [739, 568, 1.12],
  [670, 586, 0.9],
  [820, 563, 1.3],
  [620, 577, 0.66],
  [536, 551, 1.05],
  [486, 580, 1.2],
  [413, 583, 0.71],
  [310, 574, 0.83],
  [248, 560, 1.28],
  [197, 512, 0.75],
  [139, 576, 0.94],
  [11, 562, 1.55],
  [50, 517, 0.68],
  [3, 462, 0.7],
  [20, 412, 1.2],
  [1, 347, 1.1],
  [53, 301, 0.8],
  [8, 263, 0.99],
  [14, 189, 0.78],
  [17, 140, 1.22],
  [89, 153, 0.77],
  [109, 188, 0.53],
  [115, 242, 0.88],
  [155, 266, 0.51],
  [281, 393, 1.08],
  [307, 430, 0.64],
  [330, 368, 0.68],
  [333, 218, 0.82],
  [378, 232, 0.53],
  [497, 391, 0.7],
  [541, 410, 0.54],
  [563, 145, 0.8],
  [562, 194, 0.52],
];
export function Ground() {
  return (
    <>
      <defs>
        <pattern
          id="grass"
          patternUnits="userSpaceOnUse"
          width="83"
          height="68"
        >
          <rect width="83" height="68" fill="#dce9c4" />
          <path
            d="M14 38l1 3 2-4m40-22l1 4 2-3M41 52l1 3 2-4"
            fill="none"
            stroke="#99b881"
            strokeWidth="1.3"
            opacity=".5"
          />
          <circle cx="28" cy="16" r="2" fill="#f6f2cc" />
        </pattern>
        <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.4" fill="#b9caba" />
        </pattern>
        <pattern id="wood" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#efbe88" />
          <path d="M0 1H10" stroke="#c58e5f" />
        </pattern>
        <linearGradient id="water" x2="1" y2="1">
          <stop stopColor="#7dbeb4" />
          <stop offset="1" stopColor="#a4d9c9" />
        </linearGradient>
      </defs>
      <rect width="840" height="590" fill="url(#grass)" />
      <path
        d="M-10 342 Q146 297 178 370 T395 435 T560 484 T897 330 L840 590 H-10Z"
        fill="#afce91"
        opacity=".42"
      />
      <path
        d="M0 0H840V200Q680 295 533 196T305 188T0 221Z"
        fill="#bace94"
        opacity=".4"
      />
      <path
        d="M402 67C510 2 560 78 530 131S549 231 475 235C383 242 416 197 383 164Q332 110 402 67Z"
        fill="url(#water)"
        stroke="#ecedd1"
        strokeWidth="10"
      />
      <path
        d="M382 139Q361 103 414 76M488 221Q528 202 510 172M433 125h29m-12 9h28m-54 42h17m28-79h12"
        stroke="#eafeec"
        strokeWidth="3"
        fill="none"
        opacity=".65"
        strokeLinecap="round"
      />
      {[
        [399, 117],
        [408, 105],
        [474, 191],
        [489, 183],
        [495, 198],
        [485, 96],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={6 + (i % 3)} fill="#619e77" />
          {i % 2 === 0 && <circle cx={x} cy={y - 3} r="4" fill="#ffe2d7" />}
        </g>
      ))}
      {trees.map(([x, y, s], i) => (
        <circle
          key={i}
          cx={x + 5}
          cy={y + 9}
          r={s * 38}
          fill="#375d46"
          opacity=".19"
        />
      ))}
      {trees.map(([x, y, s], i) => (
        <Tree key={i} {...{ x, y, s, i }} />
      ))}
      {flowers(45, 217, 21, 42, 23)}
      {flowers(259, 456, 14, 63, 22)}
      {flowers(457, 379, 10, 45, 17)}
      {flowers(566, 216, 10, 32, 18)}
      {flowers(751, 283, 37, 12, 17)}
      <path d="M-10 539L110 458" stroke="#fcf2d9" strokeWidth="38" />
    </>
  );
}
function garland(x: number, y: number, w: number) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <path
        d={"M0 0 q" + w / 2 + " 39 " + w + " 0"}
        stroke="#887457"
        strokeWidth="1.3"
        fill="none"
      />
      {Array.from({ length: 11 }, (_, i) => (
        <circle
          key={i}
          cx={(w * i) / 10}
          cy={78 * (i / 10) * (1 - i / 10) + 2}
          r={3.5}
          fill="#fff8c9"
          stroke="#e3b25c"
        />
      ))}
    </g>
  );
}
export function Decor({ moved }: { moved: boolean }) {
  return (
    <>
      <g transform="translate(229 129)">
        <rect
          x="-78"
          y="-60"
          width="160"
          height="115"
          fill="#9c6743"
          rx="6"
          opacity=".28"
        />
        <rect
          x="-81"
          y="-65"
          width="162"
          height="111"
          fill="#ffede4"
          stroke="#c99465"
          strokeWidth="3"
          rx="4"
        />
        {["#dc7655", "#f9b380", "#e48461", "#ffcea2"].map((fill, i) => (
          <path
            key={i}
            fill={fill}
            d={
              [
                "M-79 -64H79L0 -12Z",
                "M79 -64V43L0 -12Z",
                "M79 43H-79L0 -12Z",
                "M-79 43V-64L0 -12Z",
              ][i]
            }
          />
        ))}
        <path
          d="M-78 -64L78 43M78 -64L-78 43M0 -64V43M-79 -12H79"
          stroke="#ffdec0"
          strokeWidth="3"
        />
        <circle
          cy="-12"
          r="14"
          fill="#ffd47f"
          stroke="#b67345"
          strokeWidth="2"
        />
        <circle cy="-12" r="7" fill="#fff1d0" />
        {flowers(-83, -71, 162, 9, 55)}
        {[-1, 1].map((s) => (
          <g key={s}>
            {flowers(s * 80, -56, 6, 102, 31)}
            {Array.from({ length: 12 }, (_, i) => (
              <rect
                key={i}
                x={s * (28 + (i % 4) * 15) - 6}
                y={86 + Math.floor(i / 4) * 16}
                width="12"
                height="11"
                rx="3"
                fill="#fff9ed"
                stroke="#cea881"
                strokeWidth="1.5"
              />
            ))}
          </g>
        ))}
      </g>
      <g transform="translate(664 128)">
        <rect
          x="-71"
          y="-57"
          width="151"
          height="120"
          rx="9"
          fill="#876647"
          opacity=".38"
        />
        <rect
          x="-76"
          y="-65"
          width="152"
          height="121"
          rx="7"
          fill="url(#wood)"
          stroke="#b78252"
          strokeWidth="3"
        />
        <rect
          x="-59"
          y="-47"
          width="118"
          height="85"
          rx="6"
          fill="#fff0d5"
          stroke="#e29a74"
          strokeWidth="4"
        />
        <path
          d="M-43 12V-13A43 34 0 0 1 43 -13V12"
          fill="#f5b4a1"
          stroke="#d67761"
          strokeWidth="4"
        />
        <path d="M-24 8V-13A24 21 0 0 1 24 -13V8" fill="#ffe5ba" />
        {flowers(-77, -70, 154, 15, 65)}
        {flowers(-73, -52, 8, 90, 26)}
        {flowers(67, -52, 8, 90, 27)}
      </g>
      <g transform="translate(675 428)">
        <rect
          x="-103"
          y="-67"
          width="206"
          height="165"
          rx="65"
          fill="#eee7c4"
          opacity=".64"
        />
        {[-62, 0, 62].flatMap((x) =>
          [-32, 51].map((y) => (
            <g key={x + "," + y} transform={"translate(" + x + " " + y + ")"}>
              {Array.from({ length: 8 }, (_, i) => (
                <rect
                  key={i}
                  x="-6"
                  y="-29"
                  height="13"
                  width="12"
                  fill="#fdf6e6"
                  stroke="#bc9062"
                  rx="4"
                  transform={"rotate(" + i * 45 + ")"}
                />
              ))}
              <circle r="22" fill="#fffaf0" stroke="#d6b689" strokeWidth="2" />
              <circle r="8" fill="#8baf72" />
              <circle r="5" fill="#ef8b66" />
              <circle r="2" fill="#ffedaa" />
            </g>
          )),
        )}
      </g>
      {garland(556, 343, 113)}
      {garland(669, 343, 125)}
      {garland(56, 88, 91)}
      {garland(298, 68, 82)}
      <g transform="translate(377 474)">
        <rect
          x="-58"
          y="-25"
          width="119"
          height="71"
          rx="5"
          fill="#446860"
          opacity=".4"
        />
        <rect
          x="-62"
          y="-32"
          width="124"
          height="69"
          rx="4"
          fill="#578574"
          stroke="#416759"
          strokeWidth="3"
        />
        <path d="M-61 -30H61L43 -4H-40Z" fill="#83ac91" />
        <path d="M-61 37L-40 -4H43L61 37" fill="#639684" />
      </g>
      <g transform="translate(98 448) rotate(-33)">
        <path
          d="M-37 33V-7A37 33 0 0 1 37 -7V33"
          fill="none"
          stroke="#936342"
          strokeWidth="9"
        />
        {flowers(-45, -34, 17, 47, 24)}
        {flowers(26, -36, 16, 49, 24)}
        {flowers(-30, -47, 61, 11, 25)}
      </g>
      {moved && (
        <>
          {flowers(361, 263, 126, 9, 44)}
          {flowers(357, 269, 5, 56, 24)}
          {flowers(482, 269, 5, 56, 24)}
        </>
      )}
    </>
  );
}
