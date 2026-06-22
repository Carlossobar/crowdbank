import { useState, useEffect } from "react";
import type { BankStatus } from "../types";

export function useBankStatuses() {
  const [statuses, setStatuses] = useState<BankStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatuses = () => {
      fetch("/api/banks/status")
        .then((res) => res.json())
        .then((data) => {
          setStatuses(data.data || []);
        })
        .catch((err) => console.error("Error fetching bank statuses:", err))
        .finally(() => setLoading(false));
    };

    fetchStatuses();
    const interval = setInterval(fetchStatuses, 30000); // Polling every 30 seconds
    return () => clearInterval(interval);
  }, []);

  return { statuses, loading };
}
