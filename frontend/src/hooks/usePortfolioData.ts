import { useEffect, useState } from "react";
import { defaultSiteSettings, products as fallbackProducts, projects as fallbackProjects } from "../data/portfolio";
import { fetchPortfolio } from "../services/api";
import type { PortfolioPayload } from "../types/portfolio";

export function usePortfolioData(): PortfolioPayload {
  const [data, setData] = useState<PortfolioPayload>({
    projects: fallbackProjects,
    products: fallbackProducts,
    settings: defaultSiteSettings,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchPortfolio(controller.signal)
      .then((payload) => {
        setData(payload);
      })
      .catch(() => {
        // Keep static fallback data if API is unreachable or request aborted
      });

    return () => controller.abort();
  }, []);

  return data;
}
