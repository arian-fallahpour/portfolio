import rbcLogoSrc from "@/public/images/logo-rbc.svg";
import bellLogoSrc from "@/public/images/logo-bell-white.svg";

const experiences = [
  // {
  //   name: "Exotify",
  //   key: "exotify",
  //   role: "founder",
  //   duration: "April 2023 - September 2024",
  //   list: [
  //     "Cut average client site turnaround from 3 weeks to 5 days by building a reusable Next.js component and page-template library shared across 10+ business websites",
  //     "Boosted average Lighthouse performance scores from 65 to 95+ by adopting Next.js static site generation, automatic image optimization, and route-based code-splitting",
  //     "Increased organic search traffic by +30% for client sites by implementing server-side rendering and dynamic SEO meta tags across every Next.js page",
  //     "Reduced client-reported downtime incidents by 90% by building a Puppeteer-powered monitoring dashboard that automatically flagged broken pages and outages in real time",
  //   ],
  //   tags: ["Next.js", "React", "SSR/SSG", "Puppeteer.js"],
  // },
  {
    name: "Royal Bank of Canada",
    key: "rbc",
    logoSrc: rbcLogoSrc,
    logoColor: "#005daa",
    role: "Software Engineer Intern",
    duration: "Summer 2025",
    list: [
      "Improved efficiency of audit teams by +25% by contributing +50 commits to a workflow automation tool that exports form data to formatted PDFs using Typescript, Nuxt, Vue.js and DOCXTemplater",
      "Reduced testing time by +33% by developing a dashboard to quickstart 12 audit scenarios with MS SQL Server",
      "Accelerated web load times from 15s to 4s by compressing large JSON files during network transfer with PizZip",
      "Decreased deploy time to QA environment by 2 minutes by removing unnecessary packages and optimizing build scripts through GitHub Actions for CI/CD pipeline",
    ],
    tags: [
      "TypeScript",
      "Nuxt",
      "Vue.js",
      "DOCXTemplater",
      "MS SQL Server",
      "PizZip",
      "GitHub Actions",
    ],
  },
  {
    name: "Bell",
    key: "bell",
    logoSrc: bellLogoSrc,
    logoColor: "#0067a4",
    role: "Software Developer Intern",
    duration: "Summer 2026",
    list: [
      "Developed 3 dynamic TD EasyLine IVR call flows using Java and Cisco CVP, automating 10% of inbound call routing over SIP/HTTP-based telecom infrastructure",
      "Built a REST API to generate +3M spoken numbers, currency and dates as .wav files using Java's HTTPServer",
      "Caught 4 regressions before deployment by achieving 100% test coverage through a suite of JUnit unit tests",
      "Implemented a web-based dashboard to modify +100 .wav files on-demand from S3 storage using AWS SDK",
    ],
    tags: ["Java", "Cisco CVP", "AWS SDK", "S3", "JUnit"],
  },
  {
    name: "Royal Bank of Canada",
    key: "rbc-2026",
    logoSrc: rbcLogoSrc,
    logoColor: "#005daa",
    role: "Software Developer Intern",
    duration: "Fall 2026",
    list: [
      "Developed automated payment status tracking for +5,000 transactions per month for operations team, detecting anomalies with agent swarms through an MCP server with 14 tools paired with LangChain and OpenAI SDK",
      "Enabled the operations team to track payment statuses across +5,000 monthly transactions, reducing time from manual status checks by 76%, by building a React and TypeScript dashboard with 6 views",
      "Optimized 3 Spring API endpoints from ~3s to ~0.5s by adding per-request incremental Redis caching to obtain live data from expensive SQL aggregations without querying the entire collection",
      "Cut verification time by 60% and caught 30+ vulnerabilities before QAT by building DEV and QAT CI/CD pipelines that deploy services and run Snyk, SonarQube and smoke tests on every QAT deploy",
    ],
    tags: [
      "MCP",
      "LangChain",
      "OpenAI SDK",
      "React",
      "TypeScript",
      "Spring",
      "Redis",
      "CI/CD",
    ],
  },
];

export default experiences;
