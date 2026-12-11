import React, { useRef } from "react";
import classes from "./ExperienceSection.module.scss";
import {
  useScroll,
  motion,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
} from "motion/react";

const Timeline = () => {
  const ref = useRef();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 75%"],
  });

  // Only ever grow: keep the furthest progress reached so scrolling back up
  // doesn't retract the line
  const maxProgress = useMotionValue(0);
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest > maxProgress.get()) maxProgress.set(latest);
  });

  const progressSpring = useSpring(maxProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  // A percentage of the timeline, so it always reaches the end even when the
  // timeline's size changes after mount
  const height = useTransform(progressSpring, (v) => `${Math.min(v, 1) * 100}%`);

  return (
    <div ref={ref} className={classes.Timeline}>
      <motion.span className={classes.TimelineProgress} style={{ height }} />
    </div>
  );
};

export default Timeline;
