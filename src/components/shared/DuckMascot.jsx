import React, { useEffect, useRef, useState } from "react";

const DUCK_STATES = {
  idle: "./brand/duck/idle.png",
  studying: "./brand/duck/studying.png",
  thinking: "./brand/duck/thinking.png",
  confused: "./brand/duck/confused.png",
  happy: "./brand/duck/happy.png",
  searching: "./brand/duck/searching.png",
  sleeping: "./brand/duck/sleeping.png",
  error: "./brand/duck/error.png",
};

export function DuckMascot({ state = "idle", size = 64, decorative = true, className = "", easterEgg = false }) {
  const [quacking, setQuacking] = useState(false);
  const clicks = useRef(0);
  const clickTimer = useRef(null);
  const quackTimer = useRef(null);
  const imageState = quacking || state === "success" ? "happy" : (DUCK_STATES[state] ? state : "idle");

  useEffect(() => () => {
    clearTimeout(clickTimer.current);
    clearTimeout(quackTimer.current);
  }, []);

  const handleClick = () => {
    clicks.current += 1;
    clearTimeout(clickTimer.current);
    if (clicks.current >= 5) {
      clicks.current = 0;
      setQuacking(true);
      clearTimeout(quackTimer.current);
      quackTimer.current = setTimeout(() => setQuacking(false), 1800);
    } else {
      clickTimer.current = setTimeout(() => { clicks.current = 0; }, 1400);
    }
  };

  const image = <img
    src={DUCK_STATES[imageState]}
    width={size}
    height={size}
    alt={decorative ? "" : "Mascote pato pixelado"}
    aria-hidden={decorative ? "true" : undefined}
    draggable="false"
    className={`duck-mascot-image duck-state-${state} ${quacking ? "duck-dance" : ""} ${className}`.trim()}
  />;

  if (!easterEgg) return image;
  return <button
    type="button"
    className={`duck-mascot-button ${quacking ? "duck-party" : ""}`}
    style={{ width: size, height: size }}
    aria-label="Mascote pato; clique cinco vezes para fazê-lo dançar"
    onClick={handleClick}
  >
    {image}
    {quacking && <span className="duck-quack" role="status">QUACK!</span>}
  </button>;
}

export { DUCK_STATES };
