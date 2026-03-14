import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const brandSchema = z.object({
  organizationId: z.string().min(1),
  legalName: z.string().min(2),
  ein: z.string().min(9),
  country: z.string().min(2),
  street: z.string().min(5),
  city: z.string().min(2),
  state: z.string().min(2),
  postalCode: z.string().min(5),
  businessType: z.string().min(2),
  website: z.string().url(),
  industry: z.string().min(2),
  contactName: z.string().min(2),
  contactEmail: z.string().email(),
  contactPhone: z.string().min(10),
});

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const organizationId = searchParams.get("organizationId");

  const brands = await prisma.brand.findMany({
    where: organizationId ? { organizationId } : {},
    include: { campaigns: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(brands);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = brandSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const brand = await prisma.brand.create({
    data: result.data,
  });

  return NextResponse.json(brand, { status: 201 });
}
