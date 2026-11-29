import "server-only";
import { checkPostgresHealth, query } from "@/lib/db";
import { checkRedisHealth } from "@/lib/redis";
import type {
  LearningItem,
  SystemHealthReport,
} from "@/lib/types/common";
import { xmlElement, type XmlElementNode } from "@/lib/xml";

interface LearningItemRow {
  id: number;
  slug: string;
  title: string;
  summary: string;
  xml_payload: string;
  created_at: Date | string;
}

const FALLBACK_ITEMS: LearningItem[] = [
  {
    id: 1,
    slug: "ssr-xml-template",
    title: "Next.js SSR + XML Pipeline",
    summary:
      "Generated on the Next.js server, ready to stream as XML or render into the SSR DOM.",
    xmlPayload:
      '<item id="1" source="template"><title>Next.js SSR + XML Pipeline</title></item>',
    createdAt: new Date(0).toISOString(),
  },
  {
    id: 2,
    slug: "postgres-pool-singleton",
    title: "Reusable PostgreSQL Pool",
    summary:
      "Global HMR-safe connection pool with query, queryOne, and transaction helpers.",
    xmlPayload:
      '<item id="2" source="template"><title>Reusable PostgreSQL Pool</title></item>',
    createdAt: new Date(0).toISOString(),
  },
  {
    id: 3,
    slug: "redis-session-cache",
    title: "Reusable Redis Client & Session Store",
    summary:
      "Lazy-connected ioredis client with JSON cache helpers and signed cookie sessions.",
    xmlPayload:
      '<item id="3" source="template"><title>Reusable Redis Client &amp; Session Store</title></item>',
    createdAt: new Date(0).toISOString(),
  },
];

/**
 * Fetches learning items from PostgreSQL if reachable, or returns starter template items.ttp://localhost:3000
 */
export async function getStarterLearningItems(): Promise<{
  items: LearningItem[];
  source: "postgres" | "fallback";
}> {
  try {
    const result = await query<LearningItemRow>(
      `SELECT id, slug, title, summary, xml_payload, created_at
       FROM learning_items
       ORDER BY created_at DESC
       LIMIT 10`
    );

    if (result.rows.length === 0) {
      return { items: FALLBACK_ITEMS, source: "postgres" };
    }

    return {
      source: "postgres",
      items: result.rows.map((row) => ({
        id: Number(row.id),
        slug: row.slug,
        title: row.title,
        summary: row.summary,
        xmlPayload: row.xml_payload,
        createdAt:
          row.created_at instanceof Date
            ? row.created_at.toISOString()
            : String(row.created_at),
      })),
    };
  } catch {
    return { items: FALLBACK_ITEMS, source: "fallback" };
  }
}

/**
 * Builds a structured XML document tree on the Next.js server from current items and health state.
 */
export function buildLearningXmlTree(params: {
  items: LearningItem[];
  source: "postgres" | "fallback";
  sessionUser?: string | null;
}): XmlElementNode {
  return xmlElement(
    "learningWorkspace",
    {
      generatedAt: new Date().toISOString(),
      source: params.source,
      count: params.items.length,
    },
    [
      xmlElement(
        "session",
        { authenticated: Boolean(params.sessionUser) },
        [
          xmlElement("user", undefined, [
            params.sessionUser ?? "guest",
          ]),
        ]
      ),
      xmlElement(
        "items",
        undefined,
        params.items.map((item) =>
          xmlElement(
            "item",
            { id: item.id, slug: item.slug },
            [
              xmlElement("title", undefined, [item.title]),
              xmlElement("summary", undefined, [item.summary]),
              xmlElement("createdAt", undefined, [item.createdAt]),
            ]
          )
        )
      ),
    ]
  );
}

/**
 * Collects live health status for PostgreSQL and Redis in parallel.
 */
export async function getSystemHealthReport(): Promise<SystemHealthReport> {
  const [postgres, redis] = await Promise.all([
    checkPostgresHealth(),
    checkRedisHealth(),
  ]);

  const allUp = postgres.status === "up" && redis.status === "up";

  return {
    status: allUp ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    services: {
      postgres,
      redis,
    },
  };
}
