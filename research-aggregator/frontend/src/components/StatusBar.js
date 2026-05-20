import React from "react";

const styles = {
  bar: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
    padding: "8px 16px",
    borderBottom: "1px solid var(--border)",
    background: "var(--surface)",
    minHeight: 36,
    alignItems: "center",
  },
  chip: (status, color) => ({
    display: "flex",
    alignItems: "center",
    gap: 5,
    padding: "3px 8px",
    borderRadius: 4,
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: "0.04em",
    border: `1px solid ${status === "loading" ? "var(--border2)" : status === "done" ? `${color}50` : "rgba(255,100,100,0.3)"}`,
    background:
      status === "loading"
        ? "var(--surface3)"
        : status === "done"
        ? `${color}12`
        : "rgba(255,100,100,0.08)",
    color:
      status === "loading"
        ? "var(--text3)"
        : status === "done"
        ? color
        : "#ff6e6e",
    transition: "all 0.3s",
  }),
  spinner: {
    width: 8,
    height: 8,
    border: "1.5px solid var(--border2)",
    borderTopColor: "var(--accent)",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
  dot: (color) => ({
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: color,
  }),
  errDot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "#ff6e6e",
  },
  summary: {
    marginLeft: "auto",
    fontSize: 10,
    color: "var(--text3)",
  },
};

export default function StatusBar({ loadingDBs, databases, results }) {
  const dbIds = Object.keys(loadingDBs);
  if (!dbIds.length) return null;

  const total = results
    ? Object.values(results.dbResults || {}).reduce(
        (s, d) => s + (d.items?.length || 0),
        0
      )
    : 0;

  const doneCount = dbIds.filter((id) => loadingDBs[id] !== "loading").length;

  return (
    <div style={styles.bar}>
      {dbIds.map((dbId) => {
        const db = databases.find((d) => d.id === dbId);
        if (!db) return null;
        const status = loadingDBs[dbId];
        const count = results?.dbResults?.[dbId]?.items?.length;
        return (
          <div key={dbId} style={styles.chip(status, db.color)}>
            {status === "loading" ? (
              <div style={styles.spinner} />
            ) : status === "done" ? (
              <div style={styles.dot(db.color)} />
            ) : (
              <div style={styles.errDot} />
            )}
            {db.label}
            {status === "done" && count != null && (
              <span style={{ opacity: 0.6 }}>{count}</span>
            )}
            {status === "error" && <span>err</span>}
          </div>
        );
      })}
      {doneCount === dbIds.length && total > 0 && (
        <span style={styles.summary}>{total} total results</span>
      )}
    </div>
  );
}
