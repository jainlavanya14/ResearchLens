# ResearchLens — Multi-Database Parallel Search

A full-stack research aggregator that queries multiple academic databases simultaneously.

## Databases Included (all free, no API key required)

| Database | Coverage |
|----------|----------|
| **Semantic Scholar** | 200M+ papers, all fields |
| **arXiv** | CS, Physics, Math, Bio preprints |
| **CrossRef** | 130M+ DOI-registered publications |
| **OpenAlex** | Global open research catalog |
| **PubMed** | Biomedical & life sciences (NLM) |

## Project Structure

```
research-aggregator/
├── backend/
│   ├── server.js        # Express API — all DB adapters + parallel search
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── index.js
│   │   ├── index.css
│   │   ├── hooks/
│   │   │   └── useSearch.js
│   │   └── components/
│   │       ├── DatabasePanel.js   # DB checkboxes (left)
│   │       ├── SearchBar.js       # Query input + Search button
│   │       ├── StatusBar.js       # Per-DB loading chips
│   │       ├── ResultsPanel.js    # Tabbed results + Export
│   │       └── HistoryPanel.js    # Query history + AND/OR combine
│   └── package.json
└── package.json         # Root scripts
```

## Setup & Run

### 1. Install dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Start the backend (port 4000)

```bash
cd backend
npm run dev       # uses nodemon for auto-reload
# or
npm start
```

### 3. Start the frontend (port 3000)

```bash
cd frontend
npm start
```

Open **http://localhost:3000** in your browser.

---

## How to Use

1. **Select databases** — toggle any combination of the 5 databases on the left
2. **Type your query** — e.g., `transformer attention mechanism` or `CRISPR gene editing`
3. **Click Search / press Enter** — all selected DBs are queried in parallel
4. **View results** — tabbed by database, with author, year, citations, abstract
5. **Export** — download results as JSON, CSV, or TXT
6. **Combine queries** — in the Query History panel on the right:
   - Click 2+ previous queries to select them (checkmark appears)
   - Choose **AND** or **OR** logic
   - Preview the combined query
   - Click **⚡ Fire Combined Query** — launches to the union of all selected databases

## Adding More Databases

To add a new database, add an adapter function in `backend/server.js` and register it in the `DATABASES` object:

```js
async function searchMyDB(query, limit) {
  // fetch from your API
  return [{ id, title, authors, year, abstract, citations, url, source }];
}

const DATABASES = {
  // ...existing...
  my_db: {
    label: "My Database",
    fn: searchMyDB,
    color: "#ff9900",
    description: "My custom database",
  },
};
```

The frontend will automatically pick it up from `/api/databases`.

## Rate Limiting

The backend has a built-in rate limiter: 60 requests/minute per IP. Adjust in `server.js` if needed.
