export interface StatItem {
  label: string;
  value: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  location?: string;
  duration: string;
  description: string | string[];
  technologies: string[];
}

export interface ProjectItem {
  title: string;
  description: string;
  technologies: string[];
  image: string;
  github?: string;
  live?: string;
  npm?: string;
  docs?: string;
}

export interface DynamicPortfolioData {
  heroRole: string;
  about: {
    paragraphs: string[];
    stats: StatItem[];
  };
  projects: ProjectItem[];
  experience: ExperienceItem[];
}
