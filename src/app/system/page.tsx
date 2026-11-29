import { headers } from "next/headers";
import { AppShell } from "@/components/layout/AppShell";
import { SessionTester } from "@/components/session/SessionTester";
import {
  Badge,
  type BadgeTone,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { XmlDomTree } from "@/components/xml/XmlDomTree";
import { XmlLiveFetcher } from "@/components/xml/XmlLiveFetcher";
import { getEnv, getEnvConfigStatus } from "@/lib/env";
import { getCurrentSession } from "@/lib/redis";
import {
  buildLearningXmlTree,
  getStarterLearningItems,
  getSystemHealthReport,
} from "@/lib/services/learning.service";
import type {
  ApiSuccessResponse,
  LearningItem,
  ServiceState,
  SessionData,
  SystemHealthReport,
} from "@/lib/types/common";
import { buildXmlDocument, type XmlElementNode } from "@/lib/xml";

export const dynamic = "force-dynamic";

interface WorkspacePayload {
  health: SystemHealthReport;
  session: SessionData | null;
  itemsResult: {
    items: LearningItem[];
    source: "postgres" | "fallback";
  };
  envStatus: {
    postgresConfigured: boolean;
    redisConfigured: boolean;
    sessionSecretStrong: boolean;
  };
  xmlTree: XmlElementNode;
}

function stateToTone(state: ServiceState): BadgeTone {
  if (state === "up") return "success";
  if (state === "unconfigured") return "warning";
  return "error";
}

async function loadWorkspaceData(): Promise<WorkspacePayload> {
  const env = getEnv();
  const backendBaseUrl = env.BACKEND_API_URL?.replace(/\/+$/, "");

  if (backendBaseUrl) {
    const incomingHeaders = await headers();
    const cookieHeader = incomingHeaders.get("cookie");

    try {
      const response = await fetch(`${backendBaseUrl}/api/workspace`, {
        cache: "no-store",
        headers: cookieHeader ? { cookie: cookieHeader } : undefined,
      });

      if (response.ok) {
        const json =
          (await response.json()) as ApiSuccessResponse<WorkspacePayload>;
        if (json.ok) {
          return json.data;
        }
      }
    } catch {
      // Fall back to degraded local status if backend container is unreachable.
    }
  }

  const [health, session, itemsResult] = await Promise.all([
    getSystemHealthReport(),
    getCurrentSession(),
    getStarterLearningItems(),
  ]);

  const xmlTree = buildLearningXmlTree({
    items: itemsResult.items,
    source: itemsResult.source,
    sessionUser: session?.userLabel ?? null,
  });

  return {
    health,
    session,
    itemsResult,
    envStatus: getEnvConfigStatus(),
    xmlTree,
  };
}

export default async function SystemDiagnosticsPage() {
  const env = getEnv();
  const { health, session, itemsResult, envStatus, xmlTree } =
    await loadWorkspaceData();
  const xmlString = buildXmlDocument(xmlTree);

  return (
    <AppShell appName={env.APP_NAME}>
      <div className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              System &amp; Infrastructure Diagnostics
            </h1>
            <p className="text-sm text-slate-600">
              Server-side rendered workspace ({env.APP_ROLE} mode) with reusable
              PostgreSQL pool, Redis client, session store, and XML DOM
              utilities.
            </p>
          </div>
          <Badge tone={health.status === "healthy" ? "success" : "warning"}>
            System: {health.status}
          </Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>PostgreSQL Pool</CardTitle>
                <Badge tone={stateToTone(health.services.postgres.status)}>
                  {health.services.postgres.status}
                </Badge>
              </div>
              <CardDescription>
                Singleton pool in <code>src/lib/db/pool.ts</code>
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-slate-600 space-y-1">
              <div>
                Configured:{" "}
                <strong>
                  {envStatus.postgresConfigured ? "Yes" : "Using defaults"}
                </strong>
              </div>
              <div>
                Latency:{" "}
                <strong>
                  {health.services.postgres.latencyMs !== null
                    ? `${health.services.postgres.latencyMs} ms`
                    : "N/A"}
                </strong>
              </div>
              {health.services.postgres.message ? (
                <p className="text-rose-600 break-words">
                  {health.services.postgres.message}
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Redis Client</CardTitle>
                <Badge tone={stateToTone(health.services.redis.status)}>
                  {health.services.redis.status}
                </Badge>
              </div>
              <CardDescription>
                Singleton ioredis in <code>src/lib/redis/client.ts</code>
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-slate-600 space-y-1">
              <div>
                Configured:{" "}
                <strong>
                  {envStatus.redisConfigured ? "Yes" : "Using defaults"}
                </strong>
              </div>
              <div>
                Latency:{" "}
                <strong>
                  {health.services.redis.latencyMs !== null
                    ? `${health.services.redis.latencyMs} ms`
                    : "N/A"}
                </strong>
              </div>
              {health.services.redis.message ? (
                <p className="text-rose-600 break-words">
                  {health.services.redis.message}
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Environment</CardTitle>
                <Badge
                  tone={envStatus.sessionSecretStrong ? "success" : "warning"}
                >
                  {envStatus.sessionSecretStrong ? "prod-ready" : "dev-defaults"}
                </Badge>
              </div>
              <CardDescription>
                Zod schema in <code>src/lib/env.ts</code>
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-slate-600 space-y-1">
              <div>
                Data source: <strong>{itemsResult.source}</strong>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Redis Session (SSR + API)</CardTitle>
              <Badge tone={session ? "success" : "neutral"}>
                {session
                  ? `Active: ${session.userLabel}`
                  : "No active session"}
              </Badge>
            </div>
            <CardDescription>
              Signed HTTP-only cookie + Redis store via{" "}
              <code>src/lib/redis/session.ts</code> and <code>/api/session</code>
              .
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SessionTester initialSession={session} />
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>SSR XML Rendered into DOM</CardTitle>
              <CardDescription>
                Built on the Next.js server and projected directly into the SSR
                DOM via <code>XmlDomTree</code>.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <XmlDomTree node={xmlTree} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Raw Backend XML Output</CardTitle>
              <CardDescription>
                Generated by <code>buildXmlDocument()</code> in{" "}
                <code>src/lib/xml/builder.ts</code>.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="max-h-72 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-100">
                {xmlString}
              </pre>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Client XML Fetch &amp; DOM Insertion</CardTitle>
            <CardDescription>
              Fetches live XML from <code>GET /api/xml</code>, parses with{" "}
              <code>DOMParser</code>, and inserts elements into the DOM.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <XmlLiveFetcher />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
