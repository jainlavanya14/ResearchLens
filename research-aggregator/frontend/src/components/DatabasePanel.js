import React from "react";

const styles = {
  panel: {
    display: "flex",
    flexDirection: "column",
    borderRight: "1px solid var(--border)",
    background: "var(--surface)",
    minWidth: 0,
  },
  header: {
    padding: "16px 16px 12px",
    borderBottom: "1px solid var(--border)",
    fontFamily: "var(--font-ui)",
    fontWeight: 700,
    fontSize: 11,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "var(--text3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selCount: {
    fontSize: 10,
    color: "var(--accent)",
    background: "rgba(232,255,110,0.1)",
    padding: "2px 6px",
    borderRadius: 4,
  },
  list: {
    padding: "8px",
    overflowY: "auto",
    flex: 1,
  },
  item: (selected, color) => ({
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    padding: "10px 10px",
    borderRadius: "var(--radius)",
    cursor: "pointer",
    marginBottom: 2,
    border: "1px solid transparent",
    transition: "all 0.15s",
    background: selected ? `${color}0d` : "transparent",
    borderColor: selected ? `${color}40` : "transparent",
  }),
  dot: (selected, color) => ({
    width: 10,
    height: 10,
    borderRadius: "50%",
    border: `2px solid ${selected ? color : "var(--border2)"}`,
    background: selected ? color : "transparent",
    flexShrink: 0,
    marginTop: 2,
    transition: "all 0.15s",
    boxShadow: selected ? `0 0 6px ${color}80` : "none",
  }),
  info: {
    flex: 1,
    minWidth: 0,
  },
  name: (selected, color) => ({
    fontSize: 12,
    fontWeight: 600,
    color: selected ? color : "var(--text)",
    marginBottom: 2,
    transition: "color 0.15s",
  }),
  desc: {
    fontSize: 10,
    color: "var(--text3)",
    lineHeight: 1.4,
  },
  footer: {
    padding: "10px 16px",
    borderTop: "1px solid var(--border)",
    fontSize: 10,
    color: "var(--text3)",
  },
};

export default function DatabasePanel({ databases, selected, onToggle }) {
  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <span>Databases</span>
        {selected.length > 0 && (
          <span style={styles.selCount}>{selected.length} active</span>
        )}
      </div>
      <div style={styles.list}>
        {databases.map((db) => {
          const isSelected = selected.includes(db.id);
          return (
            <div
              key={db.id}
              style={styles.item(isSelected, db.color)}
              onClick={() => onToggle(db.id)}
              role="checkbox"
              aria-checked={isSelected}
              tabIndex={0}
              onKeyDown={(e) => e.key === " " && onToggle(db.id)}
            >
              <div style={styles.dot(isSelected, db.color)} />
              <div style={styles.info}>
                <div style={styles.name(isSelected, db.color)}>{db.label}</div>
                <div style={styles.desc}>{db.description}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={styles.footer}>
        Free & open APIs — no key required
      </div>
    </div>
  );
}
