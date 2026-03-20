import { NextRequest, NextResponse } from "next/server";

/**
 * Provjeri da li je request autoriziran (interno)
 * Koristi se da zaštiti API rute od direktnog pozivanja izvana.
 * Postavi INTERNAL_API_SECRET u .env
 */
function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return true; // ako secret nije postavljen, dozvoli sve (dev mode)

  const authHeader = req.headers.get("authorization");
  return authHeader === `Bearer ${secret}`;
}

type RouteHandler = (req: NextRequest, params?: unknown) => Promise<unknown>;

/**
 * Wraps Next.js API route handlere sa:
 * - Error handlingom
 * - Opcionalna interna autorizacija
 * - Standardni JSON response format
 */
export function withPantheon(handler: RouteHandler, requireAuth = false) {
  return async (req: NextRequest, context?: unknown) => {
    if (requireAuth && !isAuthorized(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      const result = await handler(req, context);
      return NextResponse.json({ data: result, success: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Nepoznata greška";
      console.error("[Pantheon API Error]", message);
      return NextResponse.json(
        { error: message, success: false },
        { status: 500 }
      );
    }
  };
}

/**
 * Parsuj JSON body iz requesta
 */
export async function parseBody<T>(req: NextRequest): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new Error("Invalid JSON body");
  }
}
