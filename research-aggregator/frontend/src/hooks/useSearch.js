import { useState, useCallback } from "react";

const API = process.env.REACT_APP_API_URL || "";

export function useSearch() {
  const [history, setHistory] = useState([]);
  const [results, setResults] = useState(null); // { query, dbResults: {dbId: {items,error,duration}} }
  const [loadingDBs, setLoadingDBs] = useState({}); // dbId -> 'loading'|'done'|'error'
  const [isSearching, setIsSearching] = useState(false);

  const search = useCallback(async (query, selectedDBs) => {
    if (!query.trim() || !selectedDBs.length) return;

    // Reset
    const loading = {};
    selectedDBs.forEach((id) => (loading[id] = "loading"));
    setLoadingDBs(loading);
    setIsSearching(true);
    setResults({ query, dbResults: {} });

    // Add to history immediately
    const historyEntry = {
      id: Date.now(),
      query,
      databases: selectedDBs,
      timestamp: new Date(),
      resultCount: null,
    };
    setHistory((prev) => [historyEntry, ...prev]);

    try {
      const res = await fetch(`${API}/api/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, databases: selectedDBs, limit: 10 }),
      });

      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();

      const dbResults = {};
      const newLoading = {};
      let totalCount = 0;

      data.results.forEach(({ dbId, items, error, duration }) => {
        dbResults[dbId] = { items: items || [], error, duration };
        newLoading[dbId] = error ? "error" : "done";
        totalCount += items?.length || 0;
      });

      setResults({ query, dbResults });
      setLoadingDBs(newLoading);

      // Update history entry with count
      setHistory((prev) =>
        prev.map((h) =>
          h.id === historyEntry.id ? { ...h, resultCount: totalCount } : h
        )
      );
    } catch (err) {
      const newLoading = {};
      selectedDBs.forEach((id) => (newLoading[id] = "error"));
      setLoadingDBs(newLoading);
    } finally {
      setIsSearching(false);
    }
  }, []);

  return { search, results, loadingDBs, isSearching, history };
}
