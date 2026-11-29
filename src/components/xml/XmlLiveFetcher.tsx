"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui";

interface ParsedItemSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
}

/**
 * Demonstrates fetching backend-generated XML (`/api/xml`), parsing it with
 * `DOMParser`, and inserting structured nodes safely into the browser DOM.
 */
export function XmlLiveFetcher() {
  const [rawXml, setRawXml] = useState<string | null>(null);
  const [parsedItems, setParsedItems] = useState<ParsedItemSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const domTargetRef = useRef<HTMLDivElement | null>(null);

  async function handleFetchAndInsert() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/xml", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const xmlText = await response.text();
      setRawXml(xmlText);

      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, "application/xml");
      const parserError = xmlDoc.querySelector("parsererror");
      if (parserError) {
        throw new Error("Received invalid XML from /api/xml");
      }

      const items = Array.from(xmlDoc.querySelectorAll("items > item")).map(
        (el) => ({
          id: el.getAttribute("id") ?? "",
          slug: el.getAttribute("slug") ?? "",
          title: el.querySelector("title")?.textContent ?? "",
          summary: el.querySelector("summary")?.textContent ?? "",
        })
      );
      setParsedItems(items);

      // Direct safe DOM insertion example using DocumentFragment + textContent
      if (domTargetRef.current) {
        const fragment = document.createDocumentFragment();
        const badge = document.createElement("p");
        badge.className = "text-xs font-medium text-emerald-700";
        badge.textContent = `Inserted ${items.length} XML <item> nodes into DOM at ${new Date().toLocaleTimeString()}`;
        fragment.appendChild(badge);
        domTargetRef.current.replaceChildren(fragment);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch XML");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={handleFetchAndInsert} disabled={loading}>
          {loading ? "Fetching /api/xml..." : "Fetch /api/xml & Insert into DOM"}
        </Button>
        <div ref={domTargetRef} className="text-xs text-slate-600" />
      </div>

      {error ? (
        <p className="text-xs text-rose-600">Error: {error}</p>
      ) : null}

      {parsedItems.length > 0 ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {parsedItems.map((item) => (
            <li
              key={`${item.id}-${item.slug}`}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="text-xs font-mono text-slate-500">
                #{item.id} · {item.slug}
              </div>
              <div className="mt-0.5 text-sm font-medium text-slate-900">
                {item.title}
              </div>
              <p className="mt-1 text-xs text-slate-600">{item.summary}</p>
            </li>
          ))}
        </ul>
      ) : null}

      {rawXml ? (
        <pre className="max-h-56 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-100">
          {rawXml}
        </pre>
      ) : null}
    </div>
  );
}
