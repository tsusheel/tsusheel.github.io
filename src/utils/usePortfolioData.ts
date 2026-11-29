import { createContext, useContext } from "react";
import { CDN_URL, portfolioData } from "../data/portfolio";
import type { DynamicPortfolioData } from "../types/portfolio";

export const PORTFOLIO_JSON_URL = import.meta.env.DEV
  ? "/cdn-proxy/data/portfolio.json"
  : `${CDN_URL}/data/portfolio.json`;

export const FALLBACK_DATA: DynamicPortfolioData = {
  heroRole: portfolioData.hero.role,
  about: {
    paragraphs: [
      portfolioData.hero.intro,
      "With enterprise experience building realtime systems, APIs, and complex integrations, I have developed a deep understanding of what it takes to build applications that scale. My background blends strong engineering principles with an eye for modern design.",
    ],
    stats: portfolioData.stats,
  },
  projects: portfolioData.projects,
  experience: portfolioData.experience,
};

export interface PortfolioContextValue {
  data: DynamicPortfolioData;
  isLoading: boolean;
}

export const PortfolioContext = createContext<PortfolioContextValue>({
  data: FALLBACK_DATA,
  isLoading: false,
});

export function usePortfolioData(): PortfolioContextValue {
  return useContext(PortfolioContext);
}
