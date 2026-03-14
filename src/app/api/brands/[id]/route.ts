import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { registerBrand, getBrandStatus } from "@/services/twilioService";
import { z } from "zod";

const updateSchema = z.object({
  legalName: z.string().min(2).optional(),
  ein: z.string().min(9).optional(),
  country: z.string().min(2).optional(),
  street: z.string().min(5).optional(),
  city: z.string().min(2).optional(),
  state: z.string().min(2).optional(),
  postalCode: z.string().min(5).optional(),
  businessType: z.string().min(2).optional(),
  website: z.string().url().optional(),
  industry: z.string().min(2).optional(),
  contactName: z.string().min(2).optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().min(10).optional(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const brand = await prisma.brand.findUnique({
    where: { id },
    include: { campaigns: { include: { phoneNumbers: true } } },
  });

  if (!brand) {
    return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  }

  return NextResponse.json(brand);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const result = updateSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const brand = await prisma.brand.update({
    where: { id },
    data: result.data,
  });

  return NextResponse.json(brand);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { action } = await request.json();

  const brand = await prisma.brand.findUnique({ where: { id } });
  if (!brand) {
    return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  }

  if (action === "register") {
    try {
      const result = await registerBrand({
        legalName: brand.legalName,
        ein: brand.ein,
        country: brand.country,
        street: brand.street,
        city: brand.city,
        state: brand.state,
        postalCode: brand.postalCode,
        businessType: brand.businessType,
        website: brand.website,
        industry: brand.industry,
        contactName: brand.contactName,
        contactEmail: brand.contactEmail,
        contactPhone: brand.contactPhone,
      });

      const updated = await prisma.brand.update({
        where: { id },
        data: { twilioSid: result.sid, status: "PENDING" },
      });

      return NextResponse.json(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Twilio error";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  if (action === "refresh") {
    if (!brand.twilioSid) {
      return NextResponse.json(
        { error: "Brand not yet registered with Twilio" },
        { status: 400 }
      );
    }

    try {
      const result = await getBrandStatus(brand.twilioSid);
      const statusMap: Record<string, string> = {
        APPROVED: "APPROVED",
        FAILED: "REJECTED",
        IN_REVIEW: "UNDER_REVIEW",
        PENDING: "PENDING",
      };

      const updated = await prisma.brand.update({
        where: { id },
        data: {
          status:
            (statusMap[result.status] as
              | "DRAFT"
              | "PENDING"
              | "UNDER_REVIEW"
              | "APPROVED"
              | "REJECTED") ?? "PENDING",
        },
      });

      return NextResponse.json(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Twilio error";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
