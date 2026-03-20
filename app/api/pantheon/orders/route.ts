import { NextRequest } from "next/server";
import { withPantheon, parseBody } from "@/lib/pantheon/middleware";
import { orderService } from "@/lib/pantheon/services";
import type { OrderCreateRequest, OrderRetrieveRequest } from "@/lib/pantheon/types";

// GET /api/pantheon/orders?key=ORD-001  ili  ?doctype=110
export const GET = withPantheon(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const acKey = searchParams.get("key") ?? undefined;
  const acDocType = searchParams.get("doctype") ?? undefined;

  return orderService.retrieve({ acKey, acDocType });
});

// POST /api/pantheon/orders  — dohvati narudžbine sa filterima
export const POST = withPantheon(async (req: NextRequest) => {
  const body = await parseBody<OrderRetrieveRequest>(req);
  return orderService.retrieve(body);
});

// PUT /api/pantheon/orders  — kreiraj ili ažuriraj narudžbu
export const PUT = withPantheon(async (req: NextRequest) => {
  const body = await parseBody<OrderCreateRequest>(req);
  return orderService.upsert(body);
});

// DELETE /api/pantheon/orders?key=ORD-001
export const DELETE = withPantheon(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const acKey = searchParams.get("key");
  if (!acKey) throw new Error("Parametar 'key' je obavezan");
  return orderService.deleteByKey(acKey);
});
