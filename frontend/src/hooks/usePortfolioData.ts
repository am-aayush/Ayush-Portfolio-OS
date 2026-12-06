import { useCallback, useEffect, useState } from "react";
import { fetchPortfolio } from "../services/api";
import type { PortfolioPayload } from "../types/portfolio";

export interface PortfolioState {
  data: PortfolioPayload | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const CACHE_KEY = "ayush-os-portfolio-v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

function readPortfolioCache(): PortfolioPayload | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data: PortfolioPayload; expiresAt: number };
    if (Date.now() > parsed.expiresAt) {
      window.sessionStorage.removeItem(CACHE_KEY);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writePortfolioCache(data: PortfolioPayload): void {
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data, expiresAt: Date.now() + CACHE_TTL_MS }));
  } catch {
    // Ignore storage quota errors
  }
}

export function usePortfolioData(): PortfolioState {
  const [data, setData] = useState<PortfolioPayload | null>(() => readPortfolioCache());
  const [loading, setLoading] = useState<boolean>(() => !readPortfolioCache());
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    try {
      window.sessionStorage.removeItem(CACHE_KEY);
    } catch {
      // Ignore
    }
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (reloadKey === 0) {
      const cached = readPortfolioCache();
      if (cached) {
        setData(cached);
        setLoading(false);
        return;
      }
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchPortfolio(controller.signal)
      .then((payload) => {
        writePortfolioCache(payload);
        setData(payload);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Failed to load portfolio data.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  return { data, loading, error, refetch };
}
