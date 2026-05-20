const express = require("express");
const cors = require("cors");
const axios = require("axios");
const rateLimit = require("express-rate-limit");

const app = express();
app.use(cors());
app.use(express.json());

const limiter = rateLimit({ windowMs: 60_000, max: 60 });
app.use("/api/", limiter);

// ─── Database adapters ────────────────────────────────────────────────────────

async function searchSemanticScholar(query, limit = 10) {
  const url = "https://api.semanticscholar.org/graph/v1/paper/search";
  const { data } = await axios.get(url, {
    params: {
      query,
      limit,
      fields: "title,authors,year,abstract,externalIds,citationCount,url",
    },
    timeout: 10000,
  });
  return (data.data || []).map((p) => ({
    id: p.paperId,
    title: p.title || "Untitled",
    authors: (p.authors || []).map((a) => a.name).join(", "),
    year: p.year,
    abstract: p.abstract,
    citations: p.citationCount,
    url: p.url || `https://www.semanticscholar.org/paper/${p.paperId}`,
    source: "Semantic Scholar",
  }));
}

async function searchArxiv(query, limit = 10) {
  const url = "https://export.arxiv.org/api/query";
  const { data } = await axios.get(url, {
    params: {
      search_query: `all:${query}`,
      start: 0,
      max_results: limit,
    },
    timeout: 10000,
  });

  // Parse XML manually (lightweight)
  const entries = data.match(/<entry>([\s\S]*?)<\/entry>/g) || [];
  return entries.map((entry) => {
    const get = (tag) => {
      const m = entry.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\/${tag}>`));
      return m ? m[1].replace(/<[^>]+>/g, "").trim() : "";
    };
    const authors = [...entry.matchAll(/<name>([\s\S]*?)<\/name>/g)]
      .map((m) => m[1].trim())
      .join(", ");
    const id = get("id");
    return {
      id,
      title: get("title").replace(/\n/g, " "),
      authors,
      year: get("published").substring(0, 4),
      abstract: get("summary").replace(/\n/g, " "),
      citations: null,
      url: id,
      source: "arXiv",
    };
  });
}

async function searchCrossRef(query, limit = 10) {
  const url = "https://api.crossref.org/works";
  const { data } = await axios.get(url, {
    params: {
      query,
      rows: limit,
      select: "DOI,title,author,published,abstract,is-referenced-by-count,URL,type",
    },
    headers: { "User-Agent": "ResearchAggregator/1.0 (mailto:demo@example.com)" },
    timeout: 10000,
  });
  return (data.message?.items || []).map((item) => {
    const authors = (item.author || [])
      .map((a) => `${a.given || ""} ${a.family || ""}`.trim())
      .join(", ");
    const year =
      item.published?.["date-parts"]?.[0]?.[0] ||
      item["published-print"]?.["date-parts"]?.[0]?.[0];
    return {
      id: item.DOI,
      title: Array.isArray(item.title) ? item.title[0] : item.title || "Untitled",
      authors,
      year,
      abstract: item.abstract ? item.abstract.replace(/<[^>]+>/g, "") : null,
      citations: item["is-referenced-by-count"],
      url: item.URL || `https://doi.org/${item.DOI}`,
      source: "CrossRef",
    };
  });
}

async function searchOpenAlex(query, limit = 10) {
  const url = "https://api.openalex.org/works";
  const { data } = await axios.get(url, {
    params: {
      search: query,
      per_page: limit,
      select: "id,title,authorships,publication_year,abstract_inverted_index,cited_by_count,doi,open_access",
    },
    headers: { "User-Agent": "ResearchAggregator/1.0" },
    timeout: 10000,
  });

  return (data.results || []).map((w) => {
    const authors = (w.authorships || [])
      .slice(0, 5)
      .map((a) => a.author?.display_name || "")
      .filter(Boolean)
      .join(", ");

    // reconstruct abstract from inverted index
    let abstract = null;
    if (w.abstract_inverted_index) {
      const words = [];
      for (const [word, positions] of Object.entries(w.abstract_inverted_index)) {
        for (const pos of positions) words[pos] = word;
      }
      abstract = words.filter(Boolean).join(" ");
    }

    return {
      id: w.id,
      title: w.title || "Untitled",
      authors,
      year: w.publication_year,
      abstract,
      citations: w.cited_by_count,
      url: w.doi ? `https://doi.org/${w.doi.replace("https://doi.org/", "")}` : w.id,
      source: "OpenAlex",
      openAccess: w.open_access?.is_oa,
    };
  });
}

async function searchPubMed(query, limit = 10) {
  // Step 1: search for IDs
  const searchUrl = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi";
  const { data: searchData } = await axios.get(searchUrl, {
    params: { db: "pubmed", term: query, retmax: limit, retmode: "json" },
    timeout: 10000,
  });
  const ids = searchData.esearchresult?.idlist || [];
  if (!ids.length) return [];

  // Step 2: fetch summaries
  const summaryUrl = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi";
  const { data: sumData } = await axios.get(summaryUrl, {
    params: { db: "pubmed", id: ids.join(","), retmode: "json" },
    timeout: 10000,
  });

  return ids.map((id) => {
    const item = sumData.result?.[id];
    if (!item) return null;
    const authors = (item.authors || []).map((a) => a.name).join(", ");
    return {
      id,
      title: item.title || "Untitled",
      authors,
      year: item.pubdate?.substring(0, 4),
      abstract: null,
      citations: null,
      url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
      source: "PubMed",
    };
  }).filter(Boolean);
}

// ─── Database registry ────────────────────────────────────────────────────────

const DATABASES = {
  semantic_scholar: {
    label: "Semantic Scholar",
    fn: searchSemanticScholar,
    color: "#4ade80",
    description: "200M+ papers across all fields",
  },
  arxiv: {
    label: "arXiv",
    fn: searchArxiv,
    color: "#fb923c",
    description: "Preprints: CS, Physics, Math, Bio",
  },
  crossref: {
    label: "CrossRef",
    fn: searchCrossRef,
    color: "#60a5fa",
    description: "130M+ DOI-registered publications",
  },
  openalex: {
    label: "OpenAlex",
    fn: searchOpenAlex,
    color: "#c084fc",
    description: "Open catalog of global research",
  },
  pubmed: {
    label: "PubMed",
    fn: searchPubMed,
    color: "#f472b6",
    description: "Biomedical & life sciences (NLM)",
  },
};

// ─── Routes ───────────────────────────────────────────────────────────────────

app.get("/api/databases", (req, res) => {
  const list = Object.entries(DATABASES).map(([id, db]) => ({
    id,
    label: db.label,
    color: db.color,
    description: db.description,
  }));
  res.json(list);
});

app.post("/api/search", async (req, res) => {
  const { query, databases, limit = 10 } = req.body;

  if (!query || !databases?.length) {
    return res.status(400).json({ error: "query and databases are required" });
  }

  const invalid = databases.filter((id) => !DATABASES[id]);
  if (invalid.length) {
    return res.status(400).json({ error: `Unknown databases: ${invalid.join(", ")}` });
  }

  // Fire all in parallel
  const results = await Promise.allSettled(
    databases.map(async (dbId) => {
      const start = Date.now();
      try {
        const items = await DATABASES[dbId].fn(query, limit);
        return { dbId, items, duration: Date.now() - start, error: null };
      } catch (err) {
        return { dbId, items: [], duration: Date.now() - start, error: err.message };
      }
    })
  );

  const response = results.map((r) => r.value || r.reason);
  res.json({ query, results: response });
});

app.get("/api/health", (_, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✓ Research aggregator API on http://localhost:${PORT}`));
