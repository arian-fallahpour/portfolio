import React, { useEffect } from "react";
import classes from "./ExperienceSection.module.scss";
import { stagger, useAnimate, useInView } from "motion/react";
import Image from "next/image";
import { join } from "@/utils/helpers";

const animations = [
  {
    selector: `.${classes.ExperienceNumber} `,
    styles: { width: "100%" },
    options: { duration: 1.5, ease: "easeOut" },
  },
  {
    selector: `.${classes.ExperienceNumber} `,
    styles: { opacity: 1 },
    options: { duration: 0.5, ease: "easeOut" },
  },
  {
    selector: `.${classes.ExperienceLogo}, .${classes.ExperienceBody} > * `,
    styles: { opacity: 1, translate: 0 },
    options: { duration: 0.5, delay: stagger(0.15, { startDelay: 0.5 }) },
  },
];

const Experience = ({
  index,
  duration,
  name,
  logoSrc,
  logoColor,
  role,
  list,
  tags,
}) => {
  const [scope, animate] = useAnimate();
  const isInView = useInView(scope, { once: true, amount: 1 });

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
      className={join(
        classes.Experience,
        index % 2 === 0 ? classes.even : classes.odd,
      )}
    >
      <div className={classes.ExperienceContainer}>
        <div className={classes.ExperienceNumber}>
          <div className={classes.ExperienceNumberOuter}>
            <div className={classes.ExperienceNumberInner}>{index + 1}</div>
          </div>
          <span className={classes.ExperienceNumberLine} />
        </div>

        <div className={classes.ExperienceContent}>
          {logoSrc && (
            <div
              className={classes.ExperienceLogo}
              style={{ "--logo-color": logoColor }}
            >
              <Image src={logoSrc} alt={`${name} logo`} />
            </div>
          )}
          <div className={classes.ExperienceBody}>
            <div className={classes.ExperienceTitle}>
              <div className="subtitle">{duration}</div>
              <h3 className="header header-card">{name}</h3>
              <p className="paragraph">{role}</p>
            </div>
            <ul className="ul">
              {list.map((item, i) => (
                <li key={i} className="li margin-bottom-auto">
                  {item}
                </li>
              ))}
            </ul>
            {tags?.length > 0 && (
              <ul className={classes.ExperienceTags}>
                {tags.map((tag, i) => (
                  <li key={i} className={classes.ExperienceTag}>
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </li>
  );
};

export default Experience;
