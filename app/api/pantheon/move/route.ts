import { NextRequest } from "next/server";
import { withPantheon, parseBody } from "@/lib/pantheon/middleware";
import { moveService } from "@/lib/pantheon/services";
import type { MoveInsertRequest, MoveRetrieveRequest } from "@/lib/pantheon/types";

// GET /api/pantheon/move?key=MOV-001  ili  ?doctype=220
export const GET = withPantheon(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const acKey = searchParams.get("key") ?? undefined;
  const acDocType = searchParams.get("doctype") ?? undefined;

  return moveService.retrieve({ acKey, acDocType });
});

// POST /api/pantheon/move  — dohvati dokumente sa filterima
export const POST = withPantheon(async (req: NextRequest) => {
  const body = await parseBody<MoveRetrieveRequest>(req);
  return moveService.retrieve(body);
});

// PUT /api/pantheon/move  — kreiraj novi robni dokument
export const PUT = withPantheon(async (req: NextRequest) => {
  const body = await parseBody<MoveInsertRequest>(req);
  return moveService.insert(body);
});

// DELETE /api/pantheon/move?key=MOV-001
export const DELETE = withPantheon(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const acKey = searchParams.get("key");
  if (!acKey) throw new Error("Parametar 'key' je obavezan");
  return moveService.delete(acKey);
});
