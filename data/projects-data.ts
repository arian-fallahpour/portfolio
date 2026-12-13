import { ProjectType } from "@/Types/ProjectType";
import { Skill } from "@/Types/SkillType";

import courseTrackerImageSrc from "@/public/images/projects/course-tracker.png";

const projectsData: ProjectType[] = [
  {
    key: "jobjammer",
    name: "JobJammer",
    tagline: "Job alerts the moment a matching role opens at a top company.",
    skills: [Skill.TypeScript, Skill.NextJS, Skill.Express, Skill.MongoDB, Skill.AWS, Skill.Azure],
    achievements: [
      "Scrapers for 60+ company career pages, each deployed as its own AWS Lambda and run on a schedule",
      "OpenAI pipeline that normalizes raw postings into searchable role, level, location and category fields",
      "Instant alerts and daily or weekly email digests, filtered by category, company, country and experience",
      "Stripe subscriptions, JWT auth and an MCP server that lets AI assistants query postings",
    ],
    href: new URL("https://jobjammer.ca/"),
    demos: [{ src: "/videos/projects/jobjammer.mp4", aspectRatio: 16 / 9 }],
    posterSrc: "/images/projects/posters/jobjammer.jpg",
    posterAspectRatio: 16 / 9,
  },
  {
    key: "gpt-from-scratch",
    name: "GPT from Scratch",
    tagline: "GPT-2 built from the ground up in PyTorch, then fine-tuned to follow instructions.",
    skills: [Skill.Python, Skill.PyTorch, Skill.TensorFlow, Skill.Matplotlib],
    achievements: [
      "Implemented the full GPT-2 architecture (causal multi-head attention, layer norm, GELU blocks) and loaded OpenAI's pretrained weights into it",
      "Fine-tuned the 355M model on 1,100 instruction examples, plus a separate fine-tune that writes lyrics in an artist's style",
      "Wrote the sampling loop with temperature, top-k and repetition penalty, behind an interactive prompt CLI",
    ],
    href: new URL("https://github.com/arian-fallahpour/ml-projects/tree/master/gpt_from_scratch"),
    demos: [{ src: "/videos/projects/gpt-from-scratch.mp4", aspectRatio: 16 / 9 }],
    posterSrc: "/images/projects/posters/gpt-from-scratch.jpg",
    posterAspectRatio: 16 / 9,
  },
  {
    key: "distracted-driver-detection",
    name: "Distracted Driver Detection",
    tagline: "Spots ten kinds of driver distraction from in-car camera images.",
    skills: [Skill.Python, Skill.PyTorch, Skill.NumPy, Skill.Pandas, Skill.Matplotlib, Skill.Jupyter],
    achievements: [
      "Built a ResNet-50-style CNN from scratch with bottleneck residual blocks, projection shortcuts and stochastic depth",
      "Trained on 22,000+ State Farm images across 10 classes, split by driver so test drivers are never seen in training",
      "Used random crops, rotations and color jitter to curb overfitting on near-duplicate video frames",
    ],
    href: new URL(
      "https://github.com/arian-fallahpour/ml-projects/tree/master/distracted_driver_detection"
    ),
    demos: [{ src: "/videos/projects/distracted-driver-detection.mp4", aspectRatio: 16 / 9 }],
    posterSrc: "/images/projects/posters/distracted-driver-detection.jpg",
    posterAspectRatio: 16 / 9,
  },
  {
    key: "bat-os",
    name: "BatOS",
    tagline: "A 32-bit x86 operating system written from scratch in C++.",
    skills: [Skill.CPlusPlus, Skill.Linux, Skill.Git],
    achievements: [
      "Boots through Multiboot and sets up its own GDT, interrupt descriptor table and PIC to handle hardware interrupts",
      "Wrote PS/2 keyboard and mouse drivers, PCI device enumeration and a heap memory allocator",
      "Switches into 320×200 VGA graphics for a desktop with draggable windows",
    ],
    href: new URL("https://github.com/arian-fallahpour/bat-os"),
    demos: [
      { src: "/videos/projects/batos-terminal.mp4", aspectRatio: 16 / 9 },
      { src: "/videos/projects/batos-visual.mp4", aspectRatio: 16 / 9 },
    ],
    posterSrc: "/images/projects/posters/batos-terminal.jpg",
    posterAspectRatio: 16 / 9,
  },
  {
    key: "course-tracker",
    name: "Course Tracker",
    tagline: "Alerts students the moment a seat opens in a full university course.",
    skills: [Skill.Express, Skill.React, Skill.NextJS, Skill.AWS, Skill.Azure, Skill.MongoDB],
    achievements: [
      "Polls university course sections on a schedule using scrapers running on AWS Lambda",
      "Sends seat-open alerts by email through Azure Communication Services",
      "Paid alerts through Stripe checkout and webhooks",
    ],
    href: new URL("https://github.com/arian-fallahpour/seat-tracker"),
    demos: [],
    posterSrc: courseTrackerImageSrc,
    posterAspectRatio: courseTrackerImageSrc.width / courseTrackerImageSrc.height,
  },
  {
    key: "turbotut",
    name: "TurboTut",
    tagline: "Online learning platform for Grade 12 Physics and Calculus.",
    skills: [Skill.React, Skill.Python, Skill.NextJS, Skill.AWS, Skill.MongoDB],
    achievements: [
      "Lessons stored as JSON in AWS S3 and managed through a custom React CMS",
      "Stripe subscriptions with role-based access to premium lessons and OAuth sign-in",
      "Animated lesson videos generated with Python; the YouTube channel passed 3,000,000 views",
    ],
    href: new URL("https://turbotut.vercel.app/"),
    demos: [{ src: "/videos/turbotut-showcase.mp4", aspectRatio: 1152 / 720 }],
    posterSrc: "/images/projects/posters/turbotut.jpg",
    posterAspectRatio: 1152 / 720,
  },
];

export default projectsData;
