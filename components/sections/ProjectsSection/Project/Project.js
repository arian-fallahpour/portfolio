"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import classes from "./Project.module.scss";

import { stagger, useAnimate, useInView } from "motion/react";
import skillsData from "@/data/skills-data";
import { join } from "@/utils/helpers";
import { LinkIcon } from "@/components/elements/icons/LinkIcon";
import Magnetic from "@/components/elements/Magnetic/Magnetic";

const skillLabels = { CPlusPlus: "C++", NextJS: "Next.js", NodeJS: "Node.js" };

const animations = [
  {
    selector: `.${classes.Body} > *, .${classes.Inline}`,
    styles: { opacity: 1, translate: 0 },
    options: { duration: 0.5, delay: stagger(0.1) },
  },
];

const singleColumnQuery = "(max-width: 1000px)";

const Project = ({ project, index, isActive, isPlaying, onActivate, onDeactivate }) => {
  const [scope, animate] = useAnimate();
  const isInView = useInView(scope, { once: true, amount: 0.4 });

  const { name, tagline, skills, achievements, href, demos, posterSrc } = project;

  useEffect(() => {
    if (isInView) {
      animations.forEach((animation) => {
        animate(animation.selector, animation.styles, animation.options);
      });
    }
  }, [isInView, animate]);

  return (
    <li
      ref={scope}
      className={join(classes.Project, isActive ? classes.active : null, isPlaying ? classes.playing : null)}
      onMouseEnter={onActivate}
    >
      <div className={classes.Link} onFocus={onActivate} onBlur={onDeactivate}>
        <div className={classes.Body}>
          <div className={classes.Title}>
            <div className={classes.Heading}>
              <span className="subtitle">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="header header-card">{name}</h3>
            </div>
            {href && (
              <Magnetic className={classes.LinkMagnetic} maxShift={8}>
                <a
                  className={classes.LinkButton}
                  href={href.toString()}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${name}`}
                  data-cursor="morph"
                >
                  <LinkIcon />
                </a>
              </Magnetic>
            )}
          </div>

          <p className="paragraph">{tagline}</p>

          <ul className={join("ul", classes.Achievements)}>
            {achievements.map((achievement, i) => (
              <li key={i} className="li">
                {achievement}
              </li>
            ))}
          </ul>

          <ul className={classes.Skills}>
            {skills
              .map((s) => skillsData.find((skill) => skill.name === s))
              .filter(Boolean)
              .map((skill) => (
                <li key={skill.name} className={classes.Skill}>
                  {skill.Icon && <skill.Icon />}
                  <span>{skillLabels[skill.name] ?? skill.name}</span>
                </li>
              ))}
          </ul>
        </div>

        {/* Single-column layout: the demo sits under each project instead of in a side panel */}
        <InlineDemo className={classes.Inline} name={name} demos={demos} posterSrc={posterSrc} />
      </div>
    </li>
  );
};

const InlineDemo = ({ className, name, demos, posterSrc }) => {
  const videoRef = useRef(null);
  const isInView = useInView(videoRef, { amount: 0.6 });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isInView && window.matchMedia(singleColumnQuery).matches) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isInView]);

  return (
    <div className={className}>
      {demos.length > 0 ? (
        <video
          ref={videoRef}
          className={classes.InlineMedia}
          src={demos[0].src}
          poster={typeof posterSrc === "string" ? posterSrc : posterSrc.src}
          muted
          loop
          playsInline
          preload="none"
        />
      ) : (
        <Image className={classes.InlineMedia} src={posterSrc} alt={`${name} preview`} />
      )}
    </div>
  );
};

export default Project;
