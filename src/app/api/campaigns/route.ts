import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runComplianceChecks } from "@/services/complianceService";
import { z } from "zod";

const campaignSchema = z.object({
  brandId: z.string().min(1),
  description: z.string().min(10),
  messageSample1: z.string().min(10),
  messageSample2: z.string().min(10),
  messageSample3: z.string().min(10),
  optInMethod: z.string().min(10),
  optOutFlow: z.string().min(5),
  helpResponse: z.string().min(5),
  useCaseType: z.string().min(2),
  estimatedVolume: z.number().int().min(0),
  numberPool: z.boolean(),
  numberType: z.enum(["LOCAL", "TOLL_FREE"]),
});

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const brandId = searchParams.get("brandId");

  const campaigns = await prisma.campaign.findMany({
    where: brandId ? { brandId } : {},
    include: { brand: true, phoneNumbers: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(campaigns);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = campaignSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  // Get brand for compliance check
  const brand = await prisma.brand.findUnique({
    where: { id: result.data.brandId },
  });

  if (!brand) {
    return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  }

  // Run compliance checks
  const compliance = runComplianceChecks({
    description: result.data.description,
    messageSample1: result.data.messageSample1,
    messageSample2: result.data.messageSample2,
    messageSample3: result.data.messageSample3,
    optInMethod: result.data.optInMethod,
    optOutFlow: result.data.optOutFlow,
    helpResponse: result.data.helpResponse,
    useCaseType: result.data.useCaseType,
    website: brand.website,
    legalName: brand.legalName,
    ein: brand.ein,
  });

  const campaign = await prisma.campaign.create({
    data: {
      ...result.data,
      complianceScore: compliance.score,
      complianceWarnings: compliance.warnings.map((w) => w.message),
    },
  });

  return NextResponse.json(
    { ...campaign, complianceResult: compliance },
    { status: 201 }
  );
}
