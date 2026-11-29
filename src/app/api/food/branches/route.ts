import { apiSuccess, withApiErrorHandling } from "@/lib/api/response";
import { listBranchesWithStoreCounts } from "@/lib/services/food-catalog.service";

export const dynamic = "force-dynamic";

export const GET = withApiErrorHandling(async () => {
  const { branches, cacheHit } = await listBranchesWithStoreCounts();
  return apiSuccess(
    { branches },
    { meta: { count: branches.length, cacheHit } }
  );
});
