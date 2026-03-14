import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createCampaign,
  submitCampaign,
  checkCampaignStatus,
  linkPhoneNumber,
} from "@/services/twilioService";
import { runComplianceChecks } from "@/services/complianceService";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: { brand: true, phoneNumbers: true, useCases: true },
  });

  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  return NextResponse.json(campaign);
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

  const campaign = await prisma.campaign.update({
    where: { id },
    data: body,
    include: { brand: true },
  });

  // Re-run compliance checks on update
  const compliance = runComplianceChecks({
    description: campaign.description,
    messageSample1: campaign.messageSample1,
    messageSample2: campaign.messageSample2,
    messageSample3: campaign.messageSample3,
    optInMethod: campaign.optInMethod,
    optOutFlow: campaign.optOutFlow,
    helpResponse: campaign.helpResponse,
    useCaseType: campaign.useCaseType,
    website: campaign.brand.website,
    legalName: campaign.brand.legalName,
    ein: campaign.brand.ein,
  });

  const updated = await prisma.campaign.update({
    where: { id },
    data: {
      complianceScore: compliance.score,
      complianceWarnings: compliance.warnings.map((w) => w.message),
    },
  });

  return NextResponse.json({ ...updated, complianceResult: compliance });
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
  const { action, phoneNumber } = await request.json();

  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: { brand: true },
  });

  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  if (action === "create") {
    if (!campaign.brand.twilioSid) {
      return NextResponse.json(
        { error: "Brand must be registered with Twilio first" },
        { status: 400 }
      );
    }

    try {
      const result = await createCampaign({
        brandSid: campaign.brand.twilioSid,
        description: campaign.description,
        messageSample1: campaign.messageSample1,
        messageSample2: campaign.messageSample2,
        messageSample3: campaign.messageSample3,
        useCaseType: campaign.useCaseType,
        optInMethod: campaign.optInMethod,
        optOutFlow: campaign.optOutFlow,
        helpResponse: campaign.helpResponse,
        estimatedVolume: campaign.estimatedVolume,
        numberPool: campaign.numberPool,
        numberType: campaign.numberType,
      });

      const updated = await prisma.campaign.update({
        where: { id },
        data: { twilioSid: result.sid, status: "PENDING" },
      });

      return NextResponse.json(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Twilio error";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  if (action === "submit") {
    if (!campaign.twilioSid) {
      return NextResponse.json(
        { error: "Campaign must be created in Twilio first" },
        { status: 400 }
      );
    }

    try {
      const result = await submitCampaign(campaign.twilioSid);
      const updated = await prisma.campaign.update({
        where: { id },
        data: { status: "UNDER_REVIEW" },
      });

      return NextResponse.json({ ...updated, twilioStatus: result.status });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Twilio error";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  if (action === "refresh") {
    if (!campaign.twilioSid) {
      return NextResponse.json(
        { error: "Campaign not yet created in Twilio" },
        { status: 400 }
      );
    }

    try {
      const result = await checkCampaignStatus(campaign.twilioSid);
      const statusMap: Record<string, string> = {
        active: "APPROVED",
        closed: "REJECTED",
        reserving: "UNDER_REVIEW",
      };

      const updated = await prisma.campaign.update({
        where: { id },
        data: {
          status:
            (statusMap[result.status.toLowerCase()] as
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

  if (action === "linkPhone") {
    if (!campaign.twilioSid) {
      return NextResponse.json(
        { error: "Campaign must be created in Twilio first" },
        { status: 400 }
      );
    }

    if (!phoneNumber) {
      return NextResponse.json(
        { error: "phoneNumber is required" },
        { status: 400 }
      );
    }

    try {
      const result = await linkPhoneNumber(campaign.twilioSid, phoneNumber);

      const phone = await prisma.phoneNumber.create({
        data: {
          campaignId: id,
          phoneNumber: result.phoneNumber,
          twilioSid: result.sid,
          status: "LINKED",
        },
      });

      return NextResponse.json(phone);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Twilio error";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
