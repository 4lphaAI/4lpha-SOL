import fs from "fs";
import path from "path";
import type { SourceRef, ToolActivity } from "@/lib/types";

export const DOCS_SEARCH_ACTIVITY: ToolActivity = {
  action: "search",
  domains: ["docs"],
  visibility: "primary",
  label: { running: "Searching docs", done: "Docs searched" },
};

type DocFile = { name: string; content: string; path: string };

let cachedDocs: DocFile[] | null = null;

function loadDocs(): DocFile[] {
  if (cachedDocs) return cachedDocs;

  const docsDir = path.join(process.cwd(), "web", "content", "docs");
  const files: DocFile[] = [];

  if (!fs.existsSync(docsDir)) {
    return [];
  }

  const mdFiles = fs.readdirSync(docsDir).filter((f) => f.endsWith(".md"));
  mdFiles.forEach((file) => {
    const filePath = path.join(docsDir, file);
    const content = fs.readFileSync(filePath, "utf-8");
    files.push({
      name: file.replace(/\.md$/, ""),
      content: content.toLowerCase(),
      path: `/docs/${file.replace(/\.md$/, "")}`,
    });
  });

  cachedDocs = files;
  return files;
}

function simpleScore(query: string, text: string): number {
  const q = query.toLowerCase();
  if (!text.includes(q)) return 0;

  let score = 0;
  const words = q.split(/\s+/).filter((w) => w.length > 0);

  words.forEach((word) => {
    const count = (text.match(new RegExp(word, "g")) || []).length;
    score += count * (word.length / 2);
  });

  return score;
}

export function docsSearch(query: string): {
  results: Array<{ path: string; label: string; score: number }>;
  sources: SourceRef[];
} {
  const docs = loadDocs();
  const q = query.trim();

  if (!q || q.length < 2) {
    return { results: [], sources: [] };
  }

  const scored = docs
    .map((doc) => ({
      path: doc.path,
      label: doc.name,
      score: simpleScore(q, doc.content),
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const sources: SourceRef[] = scored.map((r) => ({
    provider: "phoenix-docs",
    label: r.label,
    url: `https://4lpha.sol/docs${r.path}`,
  }));

  return { results: scored, sources };
}
