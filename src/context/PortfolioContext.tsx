import { useEffect, useState, type ReactNode } from "react";
import type { DynamicPortfolioData } from "../types/portfolio";
import {
  FALLBACK_DATA,
  PORTFOLIO_JSON_URL,
  PortfolioContext,
} from "../utils/usePortfolioData";

const STORAGE_KEY = "portfolio_data_v1";
const FETCH_TIMEOUT_MS = 4000;

function isValidPortfolioData(value: unknown): value is DynamicPortfolioData {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<DynamicPortfolioData>;
  return (
    typeof data.heroRole === "string" &&
    !!data.about &&
    Array.isArray(data.about.paragraphs) &&
    Array.isArray(data.about.stats) &&
    Array.isArray(data.projects) &&
    Array.isArray(data.experience)
  );
}

function readCachedData(): DynamicPortfolioData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidPortfolioData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedData(data: DynamicPortfolioData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [initialCache] = useState<DynamicPortfolioData | null>(() => readCachedData());
  const [data, setData] = useState<DynamicPortfolioData>(() => initialCache ?? FALLBACK_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(() => initialCache === null);

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    fetch(PORTFOLIO_JSON_URL, {
      cache: "no-cache",
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch portfolio data: ${res.status}`);
        }
        return res.json();
      })
      .then((json: unknown) => {
        if (!isValidPortfolioData(json)) {
          throw new Error("Invalid portfolio JSON schema");
        }
        setData(json);
        writeCachedData(json);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          console.warn("Portfolio JSON fetch timed out; using fallback/cached data.");
        } else {
          console.warn("Portfolio JSON fetch failed; using fallback/cached data.", err);
        }
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
        setIsLoading(false);
      });

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  return (
    <PortfolioContext.Provider value={{ data, isLoading }}>
      {children}
    </PortfolioContext.Provider>
  );
}
