import { useEffect, useRef } from "react";
import gsap from "gsap";

const CURVE_HEIGHT = 620;
const SAMPLES = 600;

function makePath(width, height) {
  let y = 0;
  let goingRight = true;
  let d = `M -60 ${y + 80}`;

  while (y < height) {
    const endX = goingRight ? width * 0.88 : width * 0.12;
    const middleY = y + CURVE_HEIGHT / 2;

    d += ` C ${width * 0.5} ${y + 20}, ${endX + (goingRight ? 160 : -160)} ${y + 120}, ${endX} ${middleY}`;
    d += ` S ${goingRight ? width * 0.3 : width * 0.7} ${y + CURVE_HEIGHT - 40}, ${goingRight ? width * 0.12 : width * 0.88} ${y + CURVE_HEIGHT}`;

    y += CURVE_HEIGHT;
    goingRight = !goingRight;
  }
  return d;
}

export default function SnakeRibbon() {
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const headRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    const path = pathRef.current;
    const head = headRef.current;

    const tip = { y: 0 };
    let pathLength = 0;
    let yValues = [];
    let pageHeight = 0;

    function findLength(y) {
      let low = 0;
      let high = SAMPLES;
      while (high - low > 1) {
        const mid = (low + high) >> 1;
        if (yValues[mid] < y) low = mid;
        else high = mid;
      }
      const span = yValues[high] - yValues[low];
      const fraction =
        span === 0 ? 0 : Math.min(Math.max((y - yValues[low]) / span, 0), 1);
      return ((low + fraction) / SAMPLES) * pathLength;
    }

    function drawSnake() {
      const drawn = Math.min(Math.max(findLength(tip.y), 0), pathLength);
      path.style.strokeDashoffset = pathLength - drawn;

      const point = path.getPointAtLength(drawn);
      head.setAttribute("cx", point.x);
      head.setAttribute("cy", point.y);
      head.style.opacity = drawn > 1 ? 1 : 0;
    }

    function getTargetY() {
      const screenHeight = window.innerHeight;
      const maxScroll = Math.max(pageHeight - screenHeight, 1);
      const scrollPercent = Math.min(window.scrollY / maxScroll, 1);
      const target =
        window.scrollY + screenHeight * (0.55 + 0.45 * scrollPercent);
      return Math.min(target, pageHeight);
    }

    function setup() {
      pageHeight = document.documentElement.scrollHeight;
      const width = window.innerWidth;

      svg.setAttribute("width", width);
      svg.setAttribute("height", pageHeight);
      path.setAttribute("d", makePath(width, pageHeight));

      pathLength = path.getTotalLength();
      path.style.strokeDasharray = pathLength;

      yValues = [];
      for (let i = 0; i <= SAMPLES; i++) {
        yValues.push(path.getPointAtLength((i / SAMPLES) * pathLength).y);
      }

      drawSnake();
    }

    function update(time, deltaTime) {
      const target = getTargetY();
      const diff = target - tip.y;

      if (Math.abs(diff) < 0.2) {
        if (tip.y !== target) {
          tip.y = target;
          drawSnake();
        }
        return;
      }

      tip.y += diff * (1 - Math.exp(-deltaTime / 130));
      drawSnake();
    }

    setup();
    gsap.ticker.add(update);

    let lastHeight = pageHeight;
    let timer;
    const rebuild = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setup();
        lastHeight = pageHeight;
      }, 200);
    };
    const observer = new ResizeObserver(() => {
      if (Math.abs(document.documentElement.scrollHeight - lastHeight) > 4) {
        rebuild();
      }
    });
    observer.observe(document.body);
    window.addEventListener("resize", rebuild);

    return () => {
      clearTimeout(timer);
      gsap.ticker.remove(update);
      observer.disconnect();
      window.removeEventListener("resize", rebuild);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className="pointer-events-none absolute left-0 top-0 z-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ribbonGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ff5d3b" />
          <stop offset="50%" stopColor="#ffb347" />
          <stop offset="100%" stopColor="#7c5cff" />
        </linearGradient>
      </defs>

      <path
        ref={pathRef}
        className="max-[860px]:stroke-[16px]"
        fill="none"
        stroke="url(#ribbonGrad)"
        strokeWidth="26"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />

      <circle
        ref={headRef}
        r="14"
        fill="white"
        stroke="#1d1a22"
        strokeWidth="4"
        opacity="0"
      />
    </svg>
  );
}