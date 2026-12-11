"use client";

import React, { useEffect, useRef } from "react";
import classes from "./SkillsSection.module.scss";

import Section from "@/components/elements/Section/Section";
import Skill from "./Skill";
import { skillDomains } from "@/data/skills-data";
import Code from "./Code/Code";
import {
  motion,
  stagger,
  useAnimate,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import ClipIn from "@/components/elements/ClipIn/ClipIn";
import { join } from "@/utils/helpers";

const animations = [
  {
    selector: `.${classes.SkillsHeader}`,
    styles: { opacity: 1, translate: 0 },
    options: { duration: 0.5, delay: 0.5 },
  },
  {
    selector: `.${classes.SkillsGroup}`,
    styles: { opacity: 1, translate: 0 },
    options: { duration: 0.5, delay: stagger(0.15, { startDelay: 0.75 }) },
  },
];

// Below this width the layout is a single column and the panel doesn't follow
const followBreakpoint = 1000;

const SkillsSection = () => {
  const [scope, animate] = useAnimate();
  const isInView = useInView(scope, { once: true, amount: 0.25 });

  // Code panel follows the scroll with a spring, so it lags slightly behind
  // and eases into place instead of being rigidly pinned
  const codeColumnRef = useRef(null);
  const codePanelRef = useRef(null);
  const { scrollY } = useScroll();
  const followY = useTransform(scrollY, () => {
    const column = codeColumnRef.current;
    const panel = codePanelRef.current;
    if (!column || !panel || window.innerWidth <= followBreakpoint) return 0;

    // Offset that would put the panel's top at the column's top padding
    // distance from the top of the viewport, kept inside the column
    const padding = parseFloat(getComputedStyle(column).paddingTop);
    const maxOffset = column.clientHeight - 2 * padding - panel.offsetHeight;
    const offset = -column.getBoundingClientRect().top;
    return Math.min(Math.max(offset, 0), Math.max(maxOffset, 0));
  });
  const springY = useSpring(followY, { stiffness: 120, damping: 22, mass: 0.8 });

  useEffect(() => {
    if (isInView) {
      animations.forEach((animation) => {
        animate(animation.selector, animation.styles, animation.options);
      });
    }
  }, [isInView, animate]);

  return (
    <Section ref={scope} className={classes.SkillsSection}>
      <ClipIn isVisible={isInView} direction="right" duration={1} className={classes.Container}>
        <div className={classes.Content}>
          <div className={classes.Skills}>
            <ClipIn
              isVisible={isInView}
              direction="vertical"
              transition={{ duration: 1 }}
              className={classes.SkillsLight}
            />
            <h2 className={join("header", "header-section", "light", classes.SkillsHeader)}>
              Skills
            </h2>
            <div className={classes.SkillsGroups}>
              {skillDomains.map(({ domain, skills }) => (
                <div key={domain} className={classes.SkillsGroup}>
                  <h3 className={classes.SkillsGroupHeader}>{domain}</h3>
                  <ul className={classes.SkillsList}>
                    {skills.map((skill) => (
                      <li key={skill.name}>
                        <Skill name={skill.name} Icon={skill.Icon} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <ClipIn
            isVisible={isInView}
            direction="down"
            transition={{ delay: 0.5 }}
            className={classes.Code}
            ref={codeColumnRef}
          >
            <motion.div ref={codePanelRef} style={{ y: springY }}>
              <Code isVisible={isInView} delay={1.25} duration={0.5} />
            </motion.div>
          </ClipIn>
        </div>
      </ClipIn>
    </Section>
  );
};

export default SkillsSection;
