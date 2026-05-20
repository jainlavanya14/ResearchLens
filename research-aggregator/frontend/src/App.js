import React, { useState, useEffect, useRef } from "react";
import "./index.css";
import DatabasePanel from "./components/DatabasePanel";
import SearchBar from "./components/SearchBar";
import StatusBar from "./components/StatusBar";
import ResultsPanel from "./components/ResultsPanel";
import HistoryPanel from "./components/HistoryPanel";
import { useSearch } from "./hooks/useSearch";

const API = process.env.REACT_APP_API_URL || "";

const styles = {
  app: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    overflow: "hidden",
    background: "var(--bg)",
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    padding: "0 20px",
    height: 48,
    borderBottom: "1px solid var(--border)",
    background: "var(--surface)",
    flexShrink: 0,
    gap: 10,
  },
  logo: {
    fontFamily: "var(--font-ui)",
    fontWeight: 800,
    fontSize: 16,
    color: "var(--accent)",
    letterSpacing: "-0.03em",
  },
  logoSub: {
    fontSize: 10,
    color: "var(--text3)",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  divider: {
    width: 1,
    height: 16,
    background: "var(--border)",
    margin: "0 4px",
  },
  statusDot: (ok) => ({
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: ok ? "#6ef0a8" : "#ff6e6e",
    marginLeft: "auto",
    boxShadow: ok ? "0 0 6px #6ef0a880" : "0 0 6px #ff6e6e80",
  }),
  statusLabel: {
    fontSize: 10,
    color: "var(--text3)",
    marginLeft: 5,
  },
  layout: {
    display: "grid",
    gridTemplateColumns: "210px 1fr 260px",
    flex: 1,
    overflow: "hidden",
    minHeight: 0,
  },
  mainCol: {
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    minHeight: 0,
  },
};

export default function App() {
  const [databases, setDatabases] = useState([]);
  const [selectedDBs, setSelectedDBs] = useState([]);
  const [backendOk, setBackendOk] = useState(null);
  const [pendingQuery, setPendingQuery] = useState(null);

  const { search, results, loadingDBs, isSearching, history } = useSearch();
  const pendingDBsRef = useRef(null);

  // Fetch database list from backend
  useEffect(() => {
    fetch(`${API}/api/databases`)
      .then((r) => r.json())
      .then((dbs) => {
        setDatabases(dbs);
        setSelectedDBs(dbs.slice(0, 3).map((d) => d.id));
        setBackendOk(true);
      })
      .catch(() => setBackendOk(false));
  }, []);

  const toggleDB = (id) => {
    setSelectedDBs((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((d) => d !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleSearch = (query) => {
    search(query, selectedDBs);
  };

  const handleFireCombined = (combinedQuery, dbIds) => {
    // Update selectedDBs to the combined set, then search
    setSelectedDBs(dbIds);
    pendingDBsRef.current = dbIds;
    setPendingQuery(combinedQuery);
  };

  // Fire combined search after state settles
  useEffect(() => {
    if (pendingQuery && pendingDBsRef.current) {
      search(pendingQuery, pendingDBsRef.current);
      setPendingQuery(null);
      pendingDBsRef.current = null;
    }
  }, [pendingQuery, search]);

  return (
    <div style={styles.app}>
      {/* Top bar */}
      <div style={styles.topBar}>
        <span style={styles.logo}>ResearchLens</span>
        <span style={styles.divider} />
        <span style={styles.logoSub}>Multi-DB Parallel Search</span>
        <span style={{ ...styles.statusDot(backendOk), ...{ marginLeft: "auto" } }} />
        <span style={styles.statusLabel}>
          {backendOk === null ? "Connecting…" : backendOk ? "Backend connected" : "Backend offline"}
        </span>
      </div>

      {/* Main 3-column layout */}
      <div style={styles.layout}>
        {/* Left: DB list */}
        <DatabasePanel
          databases={databases}
          selected={selectedDBs}
          onToggle={toggleDB}
        />

        {/* Center: Search + Results */}
        <div style={styles.mainCol}>
          <SearchBar
            onSearch={handleSearch}
            isSearching={isSearching}
            selectedCount={selectedDBs.length}
            prefillQuery={pendingQuery}
          />
          <StatusBar
            loadingDBs={loadingDBs}
            databases={databases}
            results={results}
          />
          <ResultsPanel
            results={results}
            databases={databases}
            loadingDBs={loadingDBs}
          />
        </div>

        {/* Right: History */}
        <HistoryPanel
          history={history}
          databases={databases}
          onFireCombined={handleFireCombined}
        />
      </div>
    </div>
  );
}
