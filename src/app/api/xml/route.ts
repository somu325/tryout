import { getCurrentSession } from "@/lib/redis";
import {
  buildLearningXmlTree,
  getStarterLearningItems,
} from "@/lib/services/learning.service";
import { xmlResponse } from "@/lib/xml/http";

export const dynamic = "force-dynamic";

/**
 * GET /api/xml
 * Builds an XML document on the Next.js server and streams it as `application/xml`.
 */
export async function GET(): Promise<Response> {
  const [{ items, source }, session] = await Promise.all([
    getStarterLearningItems(),
    getCurrentSession(),
  ]);

  const xmlTree = buildLearningXmlTree({
    items,
    source,
    sessionUser: session?.userLabel ?? null,
  });

  return xmlResponse(xmlTree);
}
