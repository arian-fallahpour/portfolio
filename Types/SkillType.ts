export enum Skill {
  Python = "Python",
  PyTorch = "PyTorch",
  TensorFlow = "TensorFlow",
  NumPy = "NumPy",
  Pandas = "pandas",
  Matplotlib = "Matplotlib",
  Jupyter = "Jupyter",
  JavaScript = "JavaScript",
  TypeScript = "TypeScript",
  Java = "Java",
  C = "C",
  CPlusPlus = "CPlusPlus",
  React = "React",
  NodeJS = "NodeJS",
  NextJS = "NextJS",
  SCSS = "SCSS",
  Express = "Express",
  MongoDB = "MongoDB",
  SQL = "SQL",
  AWS = "AWS",
  Azure = "Azure",
  Git = "Git",
  Jest = "Jest",
  Verilog = "Verilog",
  Linux = "Linux",
}

export enum SkillDomain {
  Languages = "Languages",
  WebDevelopment = "Web Development",
  MachineLearning = "Machine Learning",
  ToolsAndCloud = "Tools & Cloud",
}

export type SkillsType = {
  name: Skill;
  domain: SkillDomain;
  Icon: React.ComponentType<any> | null;
};
