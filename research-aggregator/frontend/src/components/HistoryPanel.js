import React, { useState } from "react";

const styles = {
  panel: {
    display: "flex",
    flexDirection: "column",
    borderLeft: "1px solid var(--border)",
    background: "var(--surface)",
    overflow: "hidden",
  },
  header: {
    padding: "16px 16px 12px",
    borderBottom: "1px solid var(--border)",
    fontWeight: 700,
    fontSize: 11,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "var(--text3)",
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  hint: {
    fontSize: 9,
    color: "var(--and-col)",
    background: "rgba(110,240,255,0.08)",
    padding: "2px 5px",
    borderRadius: 3,
    marginLeft: "auto",
  },
  list: {
    flex: 1,
    overflowY: "auto",
    padding: "6px",
  },
  item: (selected) => ({
    padding: "10px 10px",
    borderRadius: "var(--radius)",
    cursor: "pointer",
    marginBottom: 4,
    border: `1px solid ${selected ? "rgba(110,240,255,0.35)" : "transparent"}`,
    background: selected ? "rgba(110,240,255,0.05)" : "transparent",
    transition: "all 0.15s",
    position: "relative",
  }),
  checkmark: (selected) => ({
    position: "absolute",
    top: 8,
    right: 8,
    width: 14,
    height: 14,
    borderRadius: "50%",
    border: `1.5px solid ${selected ? "var(--and-col)" : "var(--border2)"}`,
    background: selected ? "var(--and-col)" : "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 8,
    color: "#09090b",
    transition: "all 0.15s",
    flexShrink: 0,
  }),
  queryText: {
    fontSize: 12,
    color: "var(--text)",
    fontFamily: "var(--font-body)",
    fontStyle: "italic",
    lineHeight: 1.4,
    marginBottom: 5,
    paddingRight: 18,
  },
  badgeRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 3,
    marginBottom: 3,
  },
  badge: (color) => ({
    fontSize: 9,
    padding: "1px 5px",
    borderRadius: 3,
    border: `1px solid ${color}50`,
    color: color,
    background: `${color}10`,
  }),
  meta: {
    fontSize: 9,
    color: "var(--text3)",
    display: "flex",
    justifyContent: "space-between",
  },
  emptyHistory: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: 120,
    color: "var(--text3)",
    fontSize: 11,
    gap: 6,
  },
  combineBox: {
    borderTop: "1px solid var(--border)",
    background: "var(--surface2)",
    padding: "12px",
    flexShrink: 0,
  },
  combineTitle: {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    color: "var(--text3)",
    marginBottom: 10,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selCount: {
    fontSize: 10,
    color: "var(--and-col)",
  },
  logicRow: {
    display: "flex",
    gap: 6,
    marginBottom: 10,
  },
  logicBtn: (active, type) => ({
    flex: 1,
    padding: "6px",
    borderRadius: "var(--radius)",
    border: `1px solid ${active ? (type === "AND" ? "var(--and-col)" : "var(--or-col)") : "var(--border)"}`,
    background: active
      ? type === "AND"
        ? "rgba(110,240,255,0.08)"
        : "rgba(255,140,110,0.08)"
      : "transparent",
    color: active
      ? type === "AND"
        ? "var(--and-col)"
        : "var(--or-col)"
      : "var(--text3)",
    fontFamily: "var(--font-ui)",
    fontWeight: 700,
    fontSize: 11,
    cursor: "pointer",
    transition: "all 0.15s",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    letterSpacing: "0.06em",
  }),
  logicDot: (type) => ({
    width: 7,
    height: 7,
    borderRadius: "50%",
    background: type === "AND" ? "var(--and-col)" : "var(--or-col)",
  }),
  previewBox: {
    background: "var(--surface3)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    padding: "7px 10px",
    fontSize: 10,
    color: "var(--text2)",
    fontFamily: "var(--font-body)",
    fontStyle: "italic",
    marginBottom: 10,
    lineHeight: 1.5,
    minHeight: 36,
  },
  fireBtn: (disabled) => ({
    width: "100%",
    padding: "9px",
    background: disabled ? "var(--surface3)" : "var(--accent)",
    color: disabled ? "var(--text3)" : "#09090b",
    border: "none",
    borderRadius: "var(--radius)",
    fontFamily: "var(--font-ui)",
    fontWeight: 700,
    fontSize: 11,
    cursor: disabled ? "not-allowed" : "pointer",
    letterSpacing: "0.05em",
    marginBottom: 6,
    transition: "all 0.15s",
  }),
  clearBtn: {
    width: "100%",
    padding: "6px",
    background: "transparent",
    color: "var(--text3)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    fontFamily: "var(--font-ui)",
    fontSize: 10,
    cursor: "pointer",
    transition: "all 0.15s",
  },
};

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function HistoryPanel({ history, databases, onFireCombined }) {
  const [selected, setSelected] = useState(new Set());
  const [logic, setLogic] = useState("AND");

  const dbMap = Object.fromEntries(databases.map((d) => [d.id, d]));

  const toggle = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedEntries = history.filter((h) => selected.has(h.id));
  const combinedQuery =
    selectedEntries.length >= 2
      ? selectedEntries.map((h) => `(${h.query})`).join(` ${logic} `)
      : "";

  const handleFire = () => {
    if (selectedEntries.length < 2) return;
    const allDbs = [...new Set(selectedEntries.flatMap((h) => h.databases))];
    onFireCombined(combinedQuery, allDbs);
    setSelected(new Set());
  };

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <span>Query History</span>
        {history.length > 0 && (
          <span style={styles.hint}>click to combine</span>
        )}
      </div>

      <div style={styles.list}>
        {history.length === 0 ? (
          <div style={styles.emptyHistory}>
            <div style={{ fontSize: 22, opacity: 0.2 }}>◷</div>
            <div>No history yet</div>
          </div>
        ) : (
          history.map((h) => {
            const isSel = selected.has(h.id);
            return (
              <div
                key={h.id}
                style={styles.item(isSel)}
                onClick={() => toggle(h.id)}
              >
                <div style={styles.checkmark(isSel)}>{isSel ? "✓" : ""}</div>
                <div style={styles.queryText}>{h.query}</div>
                <div style={styles.badgeRow}>
                  {h.databases.map((dbId) => {
                    const db = dbMap[dbId];
                    if (!db) return null;
                    return (
                      <span key={dbId} style={styles.badge(db.color)}>
                        {db.label}
                      </span>
                    );
                  })}
                </div>
                <div style={styles.meta}>
                  <span>{formatTime(h.timestamp)}</span>
                  {h.resultCount != null && (
                    <span>{h.resultCount} results</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Combine section */}
      <div style={styles.combineBox}>
        <div style={styles.combineTitle}>
          <span>Combine Queries</span>
          {selected.size > 0 && (
            <span style={styles.selCount}>{selected.size} selected</span>
          )}
        </div>

        <div style={styles.logicRow}>
          {["AND", "OR"].map((type) => (
            <button
              key={type}
              style={styles.logicBtn(logic === type, type)}
              onClick={() => setLogic(type)}
            >
              <span style={styles.logicDot(type)} />
              {type}
            </button>
          ))}
        </div>

        {combinedQuery && (
          <div style={styles.previewBox}>{combinedQuery}</div>
        )}

        <button
          style={styles.fireBtn(selectedEntries.length < 2)}
          disabled={selectedEntries.length < 2}
          onClick={handleFire}
        >
          ⚡ Fire Combined Query
        </button>
        <button
          style={styles.clearBtn}
          onClick={() => setSelected(new Set())}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--text3)")}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
        >
          Clear Selection
        </button>
      </div>
    </div>
  );
}
