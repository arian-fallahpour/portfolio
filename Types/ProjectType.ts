import type { StaticImageData } from "next/image";
import { Skill } from "./SkillType";

export type ProjectDemoType = {
  // Path under /public
  src: string;
  // Width / height, so the panel can size itself before the video loads
  aspectRatio: number;
};

export type ProjectType = {
  key: string;
  name: string;
  tagline: string;
  skills: Skill[];
  achievements: string[];
  href: URL | null;
  // Played back to back, looping, while the project is hovered
  demos: ProjectDemoType[];
  // Shown before a demo has loaded, or on its own for projects without one
  posterSrc: StaticImageData | string;
  posterAspectRatio: number;
};
