"use client";

import { useState, type AnimationEvent, type ReactElement, type ReactNode } from "react";

import { CarMark, PlaneMark, ShipMark, WaveBand } from "@/components/import-route-marks";

import "./import-route-motion.css";
import "./import-route.css";

function Traveling({
  className,
  startsReversed,
  children,
}: {
  readonly className: string;
  readonly startsReversed: boolean;
  readonly children: ReactNode;
}): ReactElement {
  const [reversed, setReversed] = useState(startsReversed);
  const [hasLooped, setHasLooped] = useState(false);

  function onIteration(event: AnimationEvent<HTMLDivElement>): void {
    if (event.target !== event.currentTarget) return;
    setHasLooped(true);
    setReversed(Math.random() < 0.5);
  }

  const classes = ["import-traveler", className, reversed ? "import-reversed" : "", hasLooped ? "import-leg" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} onAnimationIteration={onIteration}>
      {children}
    </div>
  );
}

function Vehicle({
  floatClassName,
  children,
}: {
  readonly floatClassName: string;
  readonly children: ReactNode;
}): ReactElement {
  return (
    <div className={floatClassName}>
      <div className="import-face">{children}</div>
    </div>
  );
}

function SkyLane(): ReactElement {
  return (
    <div className="import-sky">
      <Traveling className="import-plane" startsReversed={false}>
        <Vehicle floatClassName="import-float import-float-plane">
          <PlaneMark className="import-plane-svg" />
        </Vehicle>
      </Traveling>
    </div>
  );
}

function ShoreLane(): ReactElement {
  return (
    <div className="import-shore">
      <Traveling className="import-car" startsReversed>
        <Vehicle floatClassName="import-float">
          <CarMark className="import-car-svg" />
        </Vehicle>
      </Traveling>
    </div>
  );
}

function SeaLane(): ReactElement {
  return (
    <div className="import-sea">
      <WaveBand className="import-waves import-waves-back" crestY={14} />
      <WaveBand className="import-waves import-waves-front" crestY={8} />
      <div className="import-ship-lane">
        <Traveling className="import-ship" startsReversed={false}>
          <Vehicle floatClassName="import-float import-float-ship">
            <ShipMark className="import-ship-svg" />
          </Vehicle>
        </Traveling>
      </div>
    </div>
  );
}

export function ImportRoute(): ReactElement {
  return (
    <div className="import-route" aria-hidden="true">
      <SkyLane />
      <ShoreLane />
      <SeaLane />
    </div>
  );
}
