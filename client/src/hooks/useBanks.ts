import { useState, useEffect } from "react";
import type { Bank } from "../types";

export function useBanks() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/banks")
      .then((res) => res.json())
      .then((data) => {
        setBanks(data.data || []);
      })
      .catch((err) => console.error("Error fetching banks:", err))
      .finally(() => setLoading(false));
  }, []);

  return { banks, loading };
}
