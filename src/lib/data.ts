export type Profile = {
  name: string;
  headline: string;
  about: string;
  skills: string;
  projects: string;
  experience: string;
};

export const sampleProfile: Profile = {
  name: "Sample Student",
  headline: "Computer Engineering graduate (sample profile)",
  about: "This is a sample profile used for demonstration. Replace it with your own details.",
  skills: "Python, HTML, CSS, JavaScript, APIs",
  projects: "Weather dashboard using a public API; Python script automating spreadsheet reports",
  experience: "Teaching assistant for an introductory programming course (sample)",
};

export type Opportunity = {
  id: string;
  title: string;
  company: string;
  description: string;
  skills: string[];
  responsibilities: string[];
};

export const opportunities: Opportunity[] = [
  {
    id: "ai-automation-intern",
    title: "AI Automation Intern",
    company: "TechFlow",
    description:
      "Support development of AI-powered workflows and automation solutions for business processes.",
    skills: ["Python", "AI", "Automation", "APIs"],
    responsibilities: [
      "Help design and test automated workflows",
      "Integrate AI services through APIs",
      "Document processes and results",
    ],
  },
  {
    id: "junior-frontend-developer",
    title: "Junior Frontend Developer",
    company: "PixelWorks",
    description: "Help build responsive web interfaces and interactive user experiences.",
    skills: ["HTML", "CSS", "JavaScript", "React"],
    responsibilities: [
      "Build responsive UI components",
      "Collaborate with designers on interactions",
      "Fix bugs and improve accessibility",
    ],
  },
  {
    id: "iot-solutions-engineer",
    title: "IoT Solutions Engineer",
    company: "Connected Systems Lab",
    description:
      "Support development of connected systems using sensors, microcontrollers, and software.",
    skills: ["IoT", "Python", "ESP32", "APIs"],
    responsibilities: [
      "Prototype sensor-based devices with ESP32",
      "Write software that collects and sends device data",
      "Test and troubleshoot connected systems",
    ],
  },
];

export const getOpportunity = (id: string) => opportunities.find((o) => o.id === id);
