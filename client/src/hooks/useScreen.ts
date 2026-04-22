import { useEffect, useState } from "react";
import { fetchScreen } from "../api/client";
import { useAuth } from "../auth/AuthProvider";

export function useScreen<T>(key: string) {
  const { token } = useAuth();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setData(null);
      setError("Session requise");
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetchScreen<T>(key, token)
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Impossible de charger les données. Vérifiez la session et l'API.");
          setData(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [key, token]);

  return { data, error, loading };
}
