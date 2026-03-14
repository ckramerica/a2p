import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Twilio webhook endpoint for status callbacks.
 * Handles: Campaign approval, Brand verification, Number linking
 */
export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";

  let body: Record<string, string> = {};

  if (contentType.includes("application/json")) {
    body = await request.json();
  } else {
    // Twilio sends form-encoded webhooks
    const text = await request.text();
    const params = new URLSearchParams(text);
    params.forEach((value, key) => {
      body[key] = value;
    });
  }

  const eventType = body["EventType"] ?? body["event_type"] ?? "";
  const resourceSid = body["ResourceSid"] ?? body["resource_sid"] ?? "";
  const status = body["Status"] ?? body["status"] ?? "";

  try {
    // Handle brand verification callbacks
    if (
      eventType === "brand_registration.status" ||
      resourceSid?.startsWith("BN")
    ) {
      const brand = await prisma.brand.findFirst({
        where: { twilioSid: resourceSid },
      });

      if (brand) {
        const statusMap: Record<
          string,
          "DRAFT" | "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED"
        > = {
          APPROVED: "APPROVED",
          FAILED: "REJECTED",
          IN_REVIEW: "UNDER_REVIEW",
          PENDING: "PENDING",
        };

        await prisma.brand.update({
          where: { id: brand.id },
          data: { status: statusMap[status] ?? "PENDING" },
        });
      }
    }

    // Handle campaign approval callbacks
    if (
      eventType === "campaign.status" ||
      resourceSid?.startsWith("MG") ||
      resourceSid?.startsWith("HN")
    ) {
      const campaign = await prisma.campaign.findFirst({
        where: { twilioSid: resourceSid },
      });

      if (campaign) {
        const statusMap: Record<
          string,
          "DRAFT" | "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED"
        > = {
          active: "APPROVED",
          closed: "REJECTED",
          reserving: "UNDER_REVIEW",
          APPROVED: "APPROVED",
          REJECTED: "REJECTED",
          PENDING: "PENDING",
        };

        await prisma.campaign.update({
          where: { id: campaign.id },
          data: { status: statusMap[status] ?? "PENDING" },
        });
      }
    }

    // Handle phone number linking callbacks
    if (eventType === "phone_number.status") {
      const phoneRecord = await prisma.phoneNumber.findFirst({
        where: { twilioSid: resourceSid },
      });

      if (phoneRecord) {
        await prisma.phoneNumber.update({
          where: { id: phoneRecord.id },
          data: {
            status:
              status === "active"
                ? "LINKED"
                : status === "failed"
                  ? "FAILED"
                  : "PENDING",
          },
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook processing error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
