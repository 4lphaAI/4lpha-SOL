import React from "react";
import { Icon } from "../icons/Icon.jsx";

/** Three-step progress for the hire flow. Steps are labelled, never numbered only. */
export function StepIndicator({ steps = [], current = 0, compact, ...rest }) {
  return (
    <div className="fl-steps" {...rest}>
      {steps.map((s, i) => {
        const done = i < current, active = i === current;
        return (
          <React.Fragment key={s}>
            {i > 0 && <span className="fl-steps__bar" />}
            <span className="fl-steps__item">
              <span className={`fl-steps__dot${active ? " fl-steps__dot--active" : ""}${done ? " fl-steps__dot--done" : ""}`}>
                {done ? <Icon name="success" size={12} /> : i + 1}
              </span>
              {(!compact || active) && <span className={`fl-steps__label${active ? " fl-steps__label--active" : ""}`}>{s}</span>}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
}
