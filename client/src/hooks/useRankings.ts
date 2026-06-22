import { useState, useEffect } from "react";

export interface RankingBank {
  id: string;
  name: string;
  logo_url: string;
  scores: {
    stability_incidents: number;
    fair_price: number;
    global_service: number;
    benefits: number;
    benefits_by_category: Record<string, number>;
  };
}

export interface RankingsData {
  stability: RankingBank[];
  price: RankingBank[];
  service: RankingBank[];
  benefits: RankingBank[];
}

export function useRankings() {
  const [rankings, setRankings] = useState<RankingsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/rankings")
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success") {
          setRankings(data.data);
        }
      })
      .catch((err) => console.error("Error fetching rankings:", err))
      .finally(() => setLoading(false));
  }, []);

  return { rankings, loading };
}
