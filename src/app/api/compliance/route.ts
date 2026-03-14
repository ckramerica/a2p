import { NextRequest, NextResponse } from "next/server";
import { runComplianceChecks } from "@/services/complianceService";
import { z } from "zod";

const complianceSchema = z.object({
  description: z.string().default(""),
  messageSample1: z.string().default(""),
  messageSample2: z.string().default(""),
  messageSample3: z.string().default(""),
  optInMethod: z.string().default(""),
  optOutFlow: z.string().default(""),
  helpResponse: z.string().default(""),
  useCaseType: z.string().default(""),
  website: z.string().default(""),
  legalName: z.string().default(""),
  ein: z.string().default(""),
});

export async function POST(request: NextRequest) {
  const body = await request.json();
  const result = complianceSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const compliance = runComplianceChecks(result.data);
  return NextResponse.json(compliance);
}
