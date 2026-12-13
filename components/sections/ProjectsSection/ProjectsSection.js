"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import classes from "./ProjectsSection.module.scss";

import Section from "@/components/elements/Section/Section";
import Project from "./Project/Project";
import DemoPanel from "./DemoPanel/DemoPanel";

import projectsData from "@/data/projects-data";

import {
  motion,
  useAnimate,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "motion/react";

const animations = [
  {
    selector: `.${classes.Header} > *`,
    styles: { opacity: 1, translate: 0 },
    options: { duration: 0.5 },
  },
];

// Below this width the layout is a single column and each project shows its own demo
const panelBreakpoint = 1000;

// How long the pointer can be between the list and the panel before playback pauses
const leaveDelayMS = 150;

const ProjectsSection = () => {
  const [scope, animate] = useAnimate();
  const isInView = useInView(scope, { once: true, margin: "0px 0px -200px 0px" });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const leaveTimeout = useRef(null);

  useEffect(() => {
    if (isInView) {
      animations.forEach((animation) => {
        animate(animation.selector, animation.styles, animation.options);
      });
    }
  }, [isInView, animate]);

  // Hovering a project (or the panel itself) plays its demo; leaving both pauses it
  const startPlaying = useCallback((index) => {
    clearTimeout(leaveTimeout.current);
    if (index !== undefined) setActiveIndex(index);
    setIsPlaying(true);
  }, []);

  const stopPlaying = useCallback(() => {
    clearTimeout(leaveTimeout.current);
    leaveTimeout.current = setTimeout(() => setIsPlaying(false), leaveDelayMS);
  }, []);

  useEffect(() => () => clearTimeout(leaveTimeout.current), []);

  // The panel follows the scroll with a spring, staying centred in the viewport
  // while kept inside its column (same feel as the code panel in Skills)
  const mediaColumnRef = useRef(null);
  const panelRef = useRef(null);
  const { scrollY } = useScroll();
  const followY = useMotionValue(0);

  const updateFollow = useCallback(() => {
    const column = mediaColumnRef.current;
    const panel = panelRef.current;
    if (!column || !panel || window.innerWidth <= panelBreakpoint) return followY.set(0);

    const padding = parseFloat(getComputedStyle(column).paddingTop);
    const maxOffset = column.clientHeight - 2 * padding - panel.offsetHeight;
    const centred = window.innerHeight / 2 - panel.offsetHeight / 2;
    const offset = centred - column.getBoundingClientRect().top - padding;
    followY.set(Math.min(Math.max(offset, 0), Math.max(maxOffset, 0)));
  }, [followY]);

  // Recompute on scroll, and whenever the panel or its column changes size, so a
  // taller demo near the bottom is pushed up instead of overflowing the section
  useMotionValueEvent(scrollY, "change", updateFollow);
  useEffect(() => {
    updateFollow();
    const observer = new ResizeObserver(updateFollow);
    observer.observe(mediaColumnRef.current);
    observer.observe(panelRef.current);
    window.addEventListener("resize", updateFollow);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateFollow);
    };
  }, [updateFollow]);
  const springY = useSpring(followY, { stiffness: 120, damping: 22, mass: 0.8 });

  return (
    <Section ref={scope} className={classes.ProjectsSection}>
      <div className={classes.Header}>
        <h2 className="header header-section">Projects</h2>
      </div>

      <div className={classes.Main}>
        <ul className={classes.List} onMouseLeave={stopPlaying}>
          {projectsData.map((project, i) => (
            <Project
              key={project.key}
              project={project}
              index={i}
              isActive={i === activeIndex}
              isPlaying={i === activeIndex && isPlaying}
              onActivate={() => startPlaying(i)}
              onDeactivate={stopPlaying}
            />
          ))}
        </ul>

        <div ref={mediaColumnRef} className={classes.Media}>
          <motion.div
            ref={panelRef}
            className={classes.PanelFollow}
            style={{ y: springY }}
            onMouseEnter={() => startPlaying()}
            onMouseLeave={stopPlaying}
          >
            <DemoPanel
              projects={projectsData}
              activeIndex={activeIndex}
              isPlaying={isPlaying}
              isVisible={isInView}
            />
          </motion.div>
        </div>
      </div>
    </Section>
  );
};

export default ProjectsSection;
