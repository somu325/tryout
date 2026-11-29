import { apiSuccess, withApiErrorHandling } from "@/lib/api/response";
import { listStoresByFilter } from "@/lib/services/food-catalog.service";

export const dynamic = "force-dynamic";

export const GET = withApiErrorHandling(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const branchId = searchParams.get("branchId") ?? undefined;
  const brandId = searchParams.get("brandId") ?? undefined;
  const q = searchParams.get("q") ?? undefined;

  const stores = await listStoresByFilter({ branchId, brandId, q });
  return apiSuccess(
    { stores },
    { meta: { count: stores.length, filters: { branchId, brandId, q } } }
  );
});
