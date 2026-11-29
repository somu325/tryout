import { apiSuccess, withApiErrorHandling } from "@/lib/api/response";
import { getEnvConfigStatus } from "@/lib/env";
import { getCurrentSession } from "@/lib/redis";
import {
  buildLearningXmlTree,
  getStarterLearningItems,
  getSystemHealthReport,
} from "@/lib/services/learning.service";

export const dynamic = "force-dynamic";

/**
 * GET /api/workspace
 * Aggregates health, session, starter items, environment config status, and XML tree
 * so an isolated frontend SSR container can consume backend state over HTTP.
 */
export const GET = withApiErrorHandling(async () => {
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

  return apiSuccess({
    health,
    session,
    itemsResult,
    envStatus: getEnvConfigStatus(),
    xmlTree,
  });
});
