import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Check admin role
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  const brands = await prisma.brand.findMany({
    where: {
      ...(status ? { status: status as "DRAFT" | "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" } : {}),
      ...(search
        ? {
            OR: [
              { legalName: { contains: search, mode: "insensitive" } },
              { contactEmail: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      campaigns: {
        include: { phoneNumbers: true },
      },
      organization: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(brands);
}
