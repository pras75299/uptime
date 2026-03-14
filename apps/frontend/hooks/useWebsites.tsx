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
  const { getToken, isLoaded, userId } = useAuth();
  const [websites, setWebsites] = useState<Website[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refreshWebsites() {
    try {
      if (!isLoaded) {
        return;
      }

      setError(null);
      const token = await getToken();
      if (!token) {
        setWebsites([]);
        setError(userId ? "Unable to authenticate with the API." : null);
        setIsLoading(false);
        return;
      }

      const response = await axios.get<{ websites: Website[] }>(`${API_BACKEND_URL}/api/v1/websites`, {
        headers: {
          Authorization: `Bearer ${token}`,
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
    if (!isLoaded) {
      return;
    }

    refreshWebsites();

    const interval = setInterval(() => {
      refreshWebsites();
    }, 1000 * 60);

    return () => clearInterval(interval);
  }, [isLoaded, userId]);

  return { websites, refreshWebsites, isLoading, error };
}
