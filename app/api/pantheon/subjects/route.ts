import { NextRequest } from "next/server";
import { withPantheon, parseBody } from "@/lib/pantheon/middleware";
import { subjectService } from "@/lib/pantheon/services";
import type { SubjectInsertRequest, SubjectRetrieveRequest } from "@/lib/pantheon/types";

// GET /api/pantheon/subjects?email=kupac@gmail.com  ili  ?code=KUP001
export const GET = withPantheon(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  const vatId = searchParams.get("vatid");

  if (email) return subjectService.findByEmail(email);
  if (vatId) return subjectService.findByVATID(vatId);
  return subjectService.retrieve();
});

// POST /api/pantheon/subjects  — dohvati subjekte sa filterima
export const POST = withPantheon(async (req: NextRequest) => {
  const body = await parseBody<SubjectRetrieveRequest>(req);
  return subjectService.retrieve(body);
});

// PUT /api/pantheon/subjects  — kreiraj novog kupca
export const PUT = withPantheon(async (req: NextRequest) => {
  const body = await parseBody<SubjectInsertRequest>(req);
  return subjectService.insert(body);
});

// PATCH /api/pantheon/subjects  — ažuriraj kupca
export const PATCH = withPantheon(async (req: NextRequest) => {
  const body = await parseBody<Partial<SubjectInsertRequest> & { acSubject: string }>(req);
  return subjectService.update(body);
});
