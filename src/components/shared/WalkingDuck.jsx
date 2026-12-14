import React from "react";

export function WalkingDuck() {
  return <div className="duck-walk-track" aria-hidden="true">
    <div className="duck-walk-position">
      <div className="duck-walk-facing">
        {['back-foot', 'front-foot', 'body'].map(part =>
          <img key={part} className={`duck-walk-part duck-walk-${part}`} src="./brand/duck/idle.png" alt="" draggable="false" />
        )}
      </div>
    </div>
  </div>;
}
