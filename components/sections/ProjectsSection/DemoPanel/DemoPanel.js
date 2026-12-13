"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import classes from "./DemoPanel.module.scss";

import { motion, useAnimate, useSpring } from "motion/react";
import { join } from "@/utils/helpers";

// Share of the viewport height the screen may take up
const maxScreenHeight = 0.6;

// Perspective distance in rem; short distances exaggerate the foreshortening
const perspectiveRem = 150;

// Resting angle: turned so the right side comes towards the viewer, tipped back slightly
const restAngle = { rotateX: 5, rotateY: -24 };

// How far the panel leans towards the cursor at the edge of the panel
const lean = { x: 10, y: 8, rotateX: 6, rotateY: 8 };

// Magnetic pull towards the cursor, applied to both the panel and its hit area
const magnetShift = 12;

const leanSpring = { stiffness: 120, damping: 18, mass: 0.6 };

// Bounding box of the panel's visible (projected) outline, and where its centre
// lands relative to the layout centre, for transform: perspective(d) rotateX(a) rotateY(b).
// Turning the panel makes the near side grow, which pushes the outline off-centre.
const projectOutline = (width, height, d, rotateXDeg, rotateYDeg) => {
  const a = (rotateXDeg * Math.PI) / 180;
  const b = (rotateYDeg * Math.PI) / 180;
  const xs = [];
  const ys = [];
  for (const [x0, y0] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const x1 = (x0 * width) / 2;
    const y1 = (y0 * height) / 2;
    // rotateY, then rotateX (right-most transform applies first)
    const x = x1 * Math.cos(b);
    const z1 = -x1 * Math.sin(b);
    const y = y1 * Math.cos(a) - z1 * Math.sin(a);
    const z = y1 * Math.sin(a) + z1 * Math.cos(a);
    const scale = d / (d - z);
    xs.push(x * scale);
    ys.push(y * scale);
  }
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    y: (Math.min(...ys) + Math.max(...ys)) / 2,
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
};

const DemoPanel = ({ projects, activeIndex, isPlaying, isVisible }) => {
  const [scope, animate] = useAnimate();
  const videoRefs = useRef([]);

  const [demoIndex, setDemoIndex] = useState(0);
  const [screenSize, setScreenSize] = useState({ width: 0, height: 0 });
  const [perspective, setPerspective] = useState(500);

  const project = projects[activeIndex];
  const aspectRatio =
    project.demos[demoIndex]?.aspectRatio ?? project.posterAspectRatio;

  // Entrance, same as the code panel
  useEffect(() => {
    if (isVisible) {
      animate(
        `.${classes.Lift}`,
        { opacity: 1, translate: 0 },
        { duration: 0.5, delay: 0.25 },
      );
    }
  }, [isVisible, animate]);

  // Size the screen to the active demo's aspect ratio, within the column and viewport
  useLayoutEffect(() => {
    const container = scope.current;
    if (!container) return;

    const measure = () => {
      const maxWidth = container.clientWidth;
      const maxHeight = window.innerHeight * maxScreenHeight;
      const width = Math.min(maxWidth, maxHeight * aspectRatio);
      setScreenSize({ width, height: width / aspectRatio });
      setPerspective(
        perspectiveRem *
          parseFloat(getComputedStyle(document.documentElement).fontSize),
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [scope, aspectRatio]);

  // Switching projects starts the new one from its first demo
  useEffect(() => {
    setDemoIndex(0);
    videoRefs.current.forEach((video, i) => {
      if (!video || i === activeIndex) return;
      video.pause();
    });
    const video = videoRefs.current[activeIndex];
    if (video) video.currentTime = 0;
  }, [activeIndex]);

  // Play while a project or the panel is hovered, otherwise hold the current frame
  useEffect(() => {
    const video = videoRefs.current[activeIndex];
    if (!video) return;
    if (isPlaying) video.play().catch(() => {});
    else video.pause();
  }, [isPlaying, activeIndex, demoIndex]);

  // Projects with several demos play them back to back
  const endedHandler = (i) => {
    if (i !== activeIndex) return;
    const count = projects[i].demos.length;
    if (count > 1) {
      setDemoIndex((prev) => (prev + 1) % count);
    } else {
      const video = videoRefs.current[i];
      video.currentTime = 0;
      video.play().catch(() => {});
    }
  };

  // Lean slightly towards the cursor wherever it is on screen
  const leanX = useSpring(0, leanSpring);
  const leanY = useSpring(0, leanSpring);
  const rotateX = useSpring(restAngle.rotateX, leanSpring);
  const rotateY = useSpring(restAngle.rotateY, leanSpring);

  const magnetX = useSpring(0);
  const magnetY = useSpring(0);

  // Only while the panel is hovered: tilt towards the cursor's side of the panel
  const leaveHandler = () => {
    leanX.set(0);
    leanY.set(0);
    magnetX.set(0);
    magnetY.set(0);
    rotateX.set(restAngle.rotateX);
    rotateY.set(restAngle.rotateY);
  };

  const moveHandler = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clamp = (value) => Math.max(-1, Math.min(1, value));
    const dx = clamp(
      (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2),
    );
    const dy = clamp(
      (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2),
    );

    leanX.set(dx * lean.x);
    leanY.set(dy * lean.y);
    magnetX.set(dx * magnetShift);
    magnetY.set(dy * magnetShift);
    rotateY.set(restAngle.rotateY + dx * lean.rotateY);
    rotateX.set(restAngle.rotateX - dy * lean.rotateX);
  };

  // Shift the panel so its visible outline, not its layout box, is centred
  const outline = projectOutline(
    screenSize.width,
    screenSize.height,
    perspective,
    restAngle.rotateX,
    restAngle.rotateY,
  );

  return (
    <div ref={scope} className={classes.DemoPanel}>
      {/* The tilted panel moves as soon as it's hovered, which would slide it out from under
          the pointer at its edges. A flat box over its resting outline takes the pointer
          instead, so hover, lean and the cursor morph stay steady across the whole panel. */}
      <motion.div
        className={classes.HitArea}
        style={{
          width: outline.width,
          height: outline.height,
          x: magnetX,
          y: magnetY,
        }}
        onMouseMove={moveHandler}
        onMouseLeave={leaveHandler}
        data-cursor="morph"
        data-cursor-pointer="none"
      />
      <motion.div
        className={classes.Centre}
        initial={false}
        animate={{ x: -outline.x, y: -outline.y }}
        transition={{ type: "spring", stiffness: 200, damping: 30 }}
      >
        <motion.div
          className={classes.Magnet}
          style={{ x: magnetX, y: magnetY }}
        >
          <motion.div
            className={classes.Lean}
            style={{
              transformPerspective: perspective,
              x: leanX,
              y: leanY,
              rotateX,
              rotateY,
            }}
          >
            <div className={classes.Lift}>
              <div className={classes.Window}>
                <motion.div
                  className={classes.Screen}
                  initial={false}
                  animate={screenSize}
                  transition={{ type: "spring", stiffness: 200, damping: 30 }}
                >
                  {projects.map((p, i) => (
                    <div
                      key={p.key}
                      className={join(
                        classes.Layer,
                        i === activeIndex ? classes.active : null,
                      )}
                      aria-hidden={i !== activeIndex}
                    >
                      {p.demos.length > 0 ? (
                        <video
                          ref={(el) => (videoRefs.current[i] = el)}
                          className={classes.Media}
                          src={p.demos[i === activeIndex ? demoIndex : 0].src}
                          poster={
                            typeof p.posterSrc === "string"
                              ? p.posterSrc
                              : p.posterSrc.src
                          }
                          muted
                          playsInline
                          loop={p.demos.length === 1}
                          preload={i === activeIndex ? "auto" : "none"}
                          onEnded={() => endedHandler(i)}
                        />
                      ) : (
                        <Image
                          className={classes.Media}
                          src={p.posterSrc}
                          alt={`${p.name} preview`}
                          fill
                          sizes="50vw"
                        />
                      )}
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default DemoPanel;
