import React, { useState } from "react";

const styles = {
  wrapper: {
    padding: "14px 16px",
    borderBottom: "1px solid var(--border)",
    display: "flex",
    gap: 8,
    alignItems: "center",
    background: "var(--surface)",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  input: {
    flex: 1,
    background: "var(--surface2)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    padding: "9px 14px",
    color: "var(--text)",
    fontFamily: "var(--font-body)",
    fontSize: 14,
    outline: "none",
    transition: "border-color 0.15s, box-shadow 0.15s",
  },
  btn: (disabled) => ({
    background: disabled ? "var(--surface3)" : "var(--accent)",
    color: disabled ? "var(--text3)" : "#09090b",
    border: "none",
    borderRadius: "var(--radius)",
    padding: "9px 18px",
    fontFamily: "var(--font-ui)",
    fontWeight: 700,
    fontSize: 12,
    cursor: disabled ? "not-allowed" : "pointer",
    whiteSpace: "nowrap",
    letterSpacing: "0.05em",
    transition: "all 0.15s",
    animation: !disabled ? "pulse-glow 2s ease infinite" : "none",
  }),
  selWarn: {
    fontSize: 10,
    color: "var(--or-col)",
    padding: "4px 8px",
    background: "rgba(255,140,110,0.08)",
    borderRadius: 4,
    whiteSpace: "nowrap",
  },
};

export default function SearchBar({ onSearch, isSearching, selectedCount, prefillQuery }) {
  const [query, setQuery] = useState("");

  // When a combined query is passed in from history panel, prefill it
  React.useEffect(() => {
    if (prefillQuery) setQuery(prefillQuery);
  }, [prefillQuery]);

  const handleSearch = () => {
    if (!query.trim() || isSearching || selectedCount === 0) return;
    onSearch(query.trim());
  };

  return (
    <div style={styles.wrapper}>
      <input
        style={styles.input}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        placeholder="Enter your research query…"
        onFocus={(e) => {
          e.target.style.borderColor = "var(--accent)";
          e.target.style.boxShadow = "0 0 0 2px rgba(232,255,110,0.12)";
        }}
        onBlur={(e) => {
          e.target.style.borderColor = "var(--border)";
          e.target.style.boxShadow = "none";
        }}
      />
      {selectedCount === 0 && (
        <span style={styles.selWarn}>Select a database ↑</span>
      )}
      <button
        style={styles.btn(isSearching || selectedCount === 0 || !query.trim())}
        onClick={handleSearch}
        disabled={isSearching || selectedCount === 0 || !query.trim()}
      >
        {isSearching ? "Searching…" : "Search"}
      </button>
    </div>
  );
}
