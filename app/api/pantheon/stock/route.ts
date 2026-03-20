import { NextRequest } from "next/server";
import { withPantheon, parseBody } from "@/lib/pantheon/middleware";
import { stockService } from "@/lib/pantheon/services";
import type { StockRequest } from "@/lib/pantheon/types";

// GET /api/pantheon/stock?ident=PRO001&warehouse=SKL1
export const GET = withPantheon(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const acIdent = searchParams.get("ident") ?? undefined;
  const acWarehouse = searchParams.get("warehouse") ?? undefined;

  return stockService.get({ acIdent, acWarehouse });
});

// POST /api/pantheon/stock  { acIdent: "PRO001", conditions: [...] }
export const POST = withPantheon(async (req: NextRequest) => {
  const body = await parseBody<StockRequest>(req);
  return stockService.get(body);
});
