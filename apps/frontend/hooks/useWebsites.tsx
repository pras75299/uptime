"use client";
import { API_BACKEND_URL } from "@/config";
import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import { useEffect, useState } from "react";

export interface WebsiteTick {
  id: string;
  createdAt: string;
  status: "Good" | "Bad";
  latency: number;
}

export interface Website {
  id: string;
  url: string;
  ticks: WebsiteTick[];
}

export function useWebsites() {
  const { getToken } = useAuth();
  const [websites, setWebsites] = useState<Website[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refreshWebsites() {
    try {
      setError(null);
      const token = await getToken();
      if (!token) {
        setWebsites([]);
        setIsLoading(false);
        return;
      }

      const response = await axios.get<{ websites: Website[] }>(`${API_BACKEND_URL}/api/v1/websites`, {
        headers: {
          Authorization: token,
        },
      });

      setWebsites(response.data.websites);
    } catch (refreshError) {
      setError(
        axios.isAxiosError(refreshError)
          ? refreshError.response?.data?.error || "Failed to load websites."
          : "Failed to load websites.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refreshWebsites();

    const interval = setInterval(() => {
      refreshWebsites();
    }, 1000 * 60);

    return () => clearInterval(interval);
  }, []);

  return { websites, refreshWebsites, isLoading, error };
}
