import React, { useState, useEffect } from "react";

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    overflow: "hidden",
  },
  tabs: {
    display: "flex",
    overflowX: "auto",
    borderBottom: "1px solid var(--border)",
    background: "var(--surface)",
    flexShrink: 0,
  },
  tab: (active, color) => ({
    padding: "10px 14px",
    fontSize: 11,
    fontWeight: active ? 700 : 500,
    color: active ? (color || "var(--accent)") : "var(--text3)",
    borderBottom: `2px solid ${active ? (color || "var(--accent)") : "transparent"}`,
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.15s",
    display: "flex",
    alignItems: "center",
    gap: 5,
    userSelect: "none",
  }),
  badge: (active, color) => ({
    fontSize: 9,
    padding: "1px 5px",
    borderRadius: 3,
    background: active ? `${color || "var(--accent)"}22` : "var(--surface3)",
    color: active ? (color || "var(--accent)") : "var(--text3)",
  }),
  resultsArea: {
    flex: 1,
    overflowY: "auto",
    padding: "12px 16px",
  },
  card: {
    background: "var(--surface2)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    padding: "14px 16px",
    marginBottom: 10,
    animation: "fadeUp 0.25s ease both",
    transition: "border-color 0.15s",
  },
  cardTitle: {
    fontFamily: "var(--font-body)",
    fontSize: 15,
    fontWeight: 400,
    fontStyle: "italic",
    color: "var(--text)",
    marginBottom: 6,
    lineHeight: 1.4,
  },
  cardMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 6,
    alignItems: "center",
  },
  metaChip: {
    fontSize: 10,
    color: "var(--text3)",
  },
  srcBadge: (color) => ({
    fontSize: 9,
    padding: "2px 6px",
    borderRadius: 3,
    border: `1px solid ${color}50`,
    color: color,
    background: `${color}10`,
    fontWeight: 600,
    letterSpacing: "0.05em",
  }),
  abstract: {
    fontSize: 11,
    color: "var(--text2)",
    lineHeight: 1.6,
    marginTop: 6,
    display: "-webkit-box",
    WebkitLineClamp: 3,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  link: {
    display: "inline-block",
    marginTop: 8,
    fontSize: 10,
    color: "var(--accent2)",
    textDecoration: "none",
    opacity: 0.8,
  },
  citeBadge: {
    fontSize: 10,
    color: "var(--text3)",
    display: "flex",
    alignItems: "center",
    gap: 3,
  },
  oaBadge: {
    fontSize: 9,
    padding: "1px 5px",
    borderRadius: 3,
    background: "rgba(110,240,168,0.12)",
    color: "#6ef0a8",
    border: "1px solid rgba(110,240,168,0.25)",
  },
  empty: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    gap: 10,
    color: "var(--text3)",
    fontSize: 12,
    paddingBottom: 40,
  },
  emptyIcon: {
    fontSize: 36,
    opacity: 0.2,
  },
  exportRow: {
    padding: "10px 16px",
    borderTop: "1px solid var(--border)",
    display: "flex",
    gap: 6,
    background: "var(--surface)",
    flexShrink: 0,
  },
  exportBtn: {
    background: "var(--surface3)",
    border: "1px solid var(--border2)",
    borderRadius: "var(--radius)",
    padding: "6px 12px",
    color: "var(--text2)",
    fontFamily: "var(--font-ui)",
    fontSize: 11,
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s",
    letterSpacing: "0.04em",
  },
};

export default function ResultsPanel({ results, databases, loadingDBs }) {
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    setActiveTab("all");
  }, [results?.query]);

  if (!results && !Object.keys(loadingDBs).length) {
    return (
      <div style={styles.container}>
        <div style={styles.resultsArea}>
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>⌕</div>
            <div>Select databases and enter a query to begin</div>
            <div style={{ fontSize: 10, opacity: 0.5 }}>
              Searches arXiv, Semantic Scholar, CrossRef, OpenAlex, PubMed simultaneously
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Build list of DB tabs
  const activeDbs = Object.keys(loadingDBs);
  const dbMap = Object.fromEntries(databases.map((d) => [d.id, d]));

  // All results merged
  const allItems = activeDbs.flatMap((dbId) =>
    (results?.dbResults?.[dbId]?.items || []).map((item) => ({ ...item, dbId }))
  );

  const tabItems =
    activeTab === "all"
      ? allItems
      : (results?.dbResults?.[activeTab]?.items || []).map((item) => ({
          ...item,
          dbId: activeTab,
        }));

  const handleExport = (format) => {
    const data = allItems;
    let content, mime, ext;

    if (format === "json") {
      content = JSON.stringify(data, null, 2);
      mime = "application/json";
      ext = "json";
    } else if (format === "csv") {
      const header = "Title,Authors,Year,Source,Citations,URL";
      const rows = data.map((r) =>
        [r.title, r.authors, r.year, r.source, r.citations, r.url]
          .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
          .join(",")
      );
      content = [header, ...rows].join("\n");
      mime = "text/csv";
      ext = "csv";
    } else {
      content = data
        .map(
          (r) =>
            `[${r.source}] ${r.title}\n${r.authors} · ${r.year}${
              r.citations != null ? ` · ${r.citations} citations` : ""
            }\n${r.url}\n${r.abstract || ""}`
        )
        .join("\n\n---\n\n");
      mime = "text/plain";
      ext = "txt";
    }

    const blob = new Blob([content], { type: mime });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `research-results.${ext}`;
    a.click();
  };

  return (
    <div style={styles.container}>
      {/* Tabs */}
      <div style={styles.tabs}>
        <div
          style={styles.tab(activeTab === "all", null)}
          onClick={() => setActiveTab("all")}
        >
          All
          <span style={styles.badge(activeTab === "all", null)}>
            {allItems.length}
          </span>
        </div>
        {activeDbs.map((dbId) => {
          const db = dbMap[dbId];
          if (!db) return null;
          const count = results?.dbResults?.[dbId]?.items?.length ?? "…";
          const isActive = activeTab === dbId;
          return (
            <div
              key={dbId}
              style={styles.tab(isActive, db.color)}
              onClick={() => setActiveTab(dbId)}
            >
              {db.label}
              <span style={styles.badge(isActive, db.color)}>{count}</span>
            </div>
          );
        })}
      </div>

      {/* Results */}
      <div style={styles.resultsArea}>
        {tabItems.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>∅</div>
            <div>
              {loadingDBs[activeTab] === "loading" || (activeTab === "all" && Object.values(loadingDBs).some(v => v === "loading"))
                ? "Searching…"
                : "No results"}
            </div>
          </div>
        ) : (
          tabItems.map((item, i) => {
            const db = dbMap[item.dbId];
            return (
              <div
                key={`${item.id}-${i}`}
                style={{ ...styles.card, animationDelay: `${i * 30}ms` }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.borderColor = db?.color + "50" || "var(--border2)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.borderColor = "var(--border)")
                }
              >
                <div style={styles.cardTitle}>{item.title}</div>
                <div style={styles.cardMeta}>
                  {db && (
                    <span style={styles.srcBadge(db.color)}>{db.label}</span>
                  )}
                  {item.openAccess && (
                    <span style={styles.oaBadge}>Open Access</span>
                  )}
                  {item.authors && (
                    <span style={styles.metaChip}>
                      {item.authors.length > 60
                        ? item.authors.substring(0, 60) + "…"
                        : item.authors}
                    </span>
                  )}
                  {item.year && (
                    <span style={{ ...styles.metaChip, marginLeft: "auto" }}>
                      {item.year}
                    </span>
                  )}
                  {item.citations != null && (
                    <span style={styles.citeBadge}>
                      ↗ {item.citations.toLocaleString()} citations
                    </span>
                  )}
                </div>
                {item.abstract && (
                  <div style={styles.abstract}>{item.abstract}</div>
                )}
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    style={styles.link}
                  >
                    View paper ↗
                  </a>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Export */}
      {allItems.length > 0 && (
        <div style={styles.exportRow}>
          <span style={{ fontSize: 10, color: "var(--text3)", alignSelf: "center", marginRight: 4 }}>
            Export:
          </span>
          {["json", "csv", "txt"].map((fmt) => (
            <button
              key={fmt}
              style={styles.exportBtn}
              onClick={() => handleExport(fmt)}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--accent)";
                e.currentTarget.style.color = "var(--accent)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border2)";
                e.currentTarget.style.color = "var(--text2)";
              }}
            >
              {fmt.toUpperCase()}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
