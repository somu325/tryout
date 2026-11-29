import { apiSuccess, withApiErrorHandling } from "@/lib/api/response";
import { getSystemHealthReport } from "@/lib/services/learning.service";

export const dynamic = "force-dynamic";

export const GET = withApiErrorHandling(async () => {
  const report = await getSystemHealthReport();
  const status = report.status === "healthy" ? 200 : 503;

  return apiSuccess(report, { status });
});
