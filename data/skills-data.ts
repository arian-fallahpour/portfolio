import { Skill, SkillDomain, SkillsType } from "@/Types/SkillType";

import PythonIcon from "@/components/elements/icons/skills/PythonIcon.js";
import PyTorchIcon from "@/components/elements/icons/skills/PyTorchIcon.js";
import TensorFlowIcon from "@/components/elements/icons/skills/TensorFlowIcon.js";
import NumPyIcon from "@/components/elements/icons/skills/NumPyIcon.js";
import PandasIcon from "@/components/elements/icons/skills/PandasIcon.js";
import MatplotlibIcon from "@/components/elements/icons/skills/MatplotlibIcon.js";
import JupyterIcon from "@/components/elements/icons/skills/JupyterIcon.js";
import JavaScriptIcon from "@/components/elements/icons/skills/JavaScriptIcon.js";
import TypeScriptIcon from "@/components/elements/icons/skills/TypeScriptIcon.js";
import JavaIcon from "@/components/elements/icons/skills/JavaIcon.js";
import CIcon from "@/components/elements/icons/skills/CIcon.js";
import CPlusPlusIcon from "@/components/elements/icons/skills/CPlusPlusIcon.js";
import ReactIcon from "@/components/elements/icons/skills/ReactIcon.js";
import NodeJSIcon from "@/components/elements/icons/skills/NodeJsIcon.js";
import NextJSIcon from "@/components/elements/icons/skills/NextJsIcon.js";
import ExpressIcon from "@/components/elements/icons/skills/ExpressIcon.js";
import MongoDBIcon from "@/components/elements/icons/skills/MongoDBIcon.js";
import SQLIcon from "@/components/elements/icons/skills/SQLIcon.js";
import AWSIcon from "@/components/elements/icons/skills/AWSIcon.js";
import AzureIcon from "@/components/elements/icons/skills/AzureIcon.js";
import GitIcon from "@/components/elements/icons/skills/GitIcon.js";
import JestIcon from "@/components/elements/icons/skills/JestIcon.js";
import VerilogIcon from "@/components/elements/icons/skills/VerilogIcon.js";
import LinuxIcon from "@/components/elements/icons/skills/LinuxIcon.js";

const skillsData: SkillsType[] = [
  { name: Skill.Python, domain: SkillDomain.Languages, Icon: PythonIcon },
  { name: Skill.JavaScript, domain: SkillDomain.Languages, Icon: JavaScriptIcon },
  { name: Skill.TypeScript, domain: SkillDomain.Languages, Icon: TypeScriptIcon },
  { name: Skill.Java, domain: SkillDomain.Languages, Icon: JavaIcon },
  { name: Skill.C, domain: SkillDomain.Languages, Icon: CIcon },
  { name: Skill.CPlusPlus, domain: SkillDomain.Languages, Icon: CPlusPlusIcon },
  { name: Skill.Verilog, domain: SkillDomain.Languages, Icon: VerilogIcon },
  { name: Skill.React, domain: SkillDomain.WebDevelopment, Icon: ReactIcon },
  { name: Skill.NodeJS, domain: SkillDomain.WebDevelopment, Icon: NodeJSIcon },
  { name: Skill.NextJS, domain: SkillDomain.WebDevelopment, Icon: NextJSIcon },
  { name: Skill.Express, domain: SkillDomain.WebDevelopment, Icon: ExpressIcon },
  { name: Skill.MongoDB, domain: SkillDomain.WebDevelopment, Icon: MongoDBIcon },
  { name: Skill.SQL, domain: SkillDomain.WebDevelopment, Icon: SQLIcon },
  { name: Skill.PyTorch, domain: SkillDomain.MachineLearning, Icon: PyTorchIcon },
  { name: Skill.TensorFlow, domain: SkillDomain.MachineLearning, Icon: TensorFlowIcon },
  { name: Skill.NumPy, domain: SkillDomain.MachineLearning, Icon: NumPyIcon },
  { name: Skill.Pandas, domain: SkillDomain.MachineLearning, Icon: PandasIcon },
  { name: Skill.Matplotlib, domain: SkillDomain.MachineLearning, Icon: MatplotlibIcon },
  { name: Skill.Jupyter, domain: SkillDomain.MachineLearning, Icon: JupyterIcon },
  { name: Skill.AWS, domain: SkillDomain.ToolsAndCloud, Icon: AWSIcon },
  { name: Skill.Azure, domain: SkillDomain.ToolsAndCloud, Icon: AzureIcon },
  { name: Skill.Git, domain: SkillDomain.ToolsAndCloud, Icon: GitIcon },
  { name: Skill.Jest, domain: SkillDomain.ToolsAndCloud, Icon: JestIcon },
  { name: Skill.Linux, domain: SkillDomain.ToolsAndCloud, Icon: LinuxIcon },
];

export const skillDomains = Object.values(SkillDomain).map((domain) => ({
  domain,
  skills: skillsData.filter((skill) => skill.domain === domain),
}));

export default skillsData;
