import { NextRequest } from "next/server";
import { withPantheon, parseBody } from "@/lib/pantheon/middleware";
import { identService } from "@/lib/pantheon/services";
import type { IdentRetrieveRequest, IdentInsertRequest } from "@/lib/pantheon/types";

// GET /api/pantheon/idents?code=PRO001
// POST /api/pantheon/idents  { conditions: [...] }
export const GET = withPantheon(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const top = searchParams.get("top") ? parseInt(searchParams.get("top")!) : 100;
  const offset = searchParams.get("offset") ? parseInt(searchParams.get("offset")!) : 0;

  if (code) return identService.getByCode(code);
  return identService.retrieve({ top, offset });
});

export const POST = withPantheon(async (req: NextRequest) => {
  const body = await parseBody<IdentRetrieveRequest>(req);
  return identService.retrieve(body);
});

export const PUT = withPantheon(async (req: NextRequest) => {
  const body = await parseBody<Partial<IdentInsertRequest> & { acIdent: string }>(req);
  return identService.update(body);
});
