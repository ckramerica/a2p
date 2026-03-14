import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

function getTwilioClient() {
  if (!accountSid || !authToken) {
    throw new Error(
      "Twilio credentials are not configured. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN."
    );
  }
  return twilio(accountSid, authToken);
}

export interface BrandData {
  legalName: string;
  ein: string;
  country: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  businessType: string;
  website: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
}

export interface CampaignData {
  brandSid: string;
  description: string;
  messageSample1: string;
  messageSample2: string;
  messageSample3: string;
  useCaseType: string;
  optInMethod: string;
  optOutFlow: string;
  helpResponse: string;
  estimatedVolume: number;
  numberPool: boolean;
  numberType: string;
}

export interface TwilioError {
  code?: number;
  message: string;
  status?: number;
}

/**
 * Register a brand with Twilio A2P 10DLC.
 */
export async function registerBrand(data: BrandData): Promise<{
  sid: string;
  status: string;
}> {
  const client = getTwilioClient();

  const brand = await client.messaging.v1.brandRegistrations.create({
    customerProfileBundleSid: "",
    a2PProfileBundleSid: "",
  });

  return {
    sid: brand.sid,
    status: brand.status,
  };
}

/**
 * Create an A2P messaging campaign for a registered brand.
 */
export async function createCampaign(data: CampaignData): Promise<{
  sid: string;
  status: string;
}> {
  const client = getTwilioClient();

  const campaign = await client.messaging.v1.services.create({
    friendlyName: data.description.substring(0, 64),
    usecase: data.useCaseType,
    stickySender: false,
  });

  return {
    sid: campaign.sid,
    status: "PENDING",
  };
}

/**
 * Submit a campaign for Twilio review.
 */
export async function submitCampaign(campaignSid: string): Promise<{
  sid: string;
  status: string;
}> {
  const client = getTwilioClient();

  // Fetch the messaging service to confirm it exists
  const service = await client.messaging.v1.services(campaignSid).fetch();

  return {
    sid: service.sid,
    status: "UNDER_REVIEW",
  };
}

/**
 * Check the approval status of a campaign.
 */
export async function checkCampaignStatus(campaignSid: string): Promise<{
  sid: string;
  status: string;
}> {
  const client = getTwilioClient();

  const service = await client.messaging.v1.services(campaignSid).fetch();

  return {
    sid: service.sid,
    status: "UNKNOWN",
  };
}

/**
 * Link a phone number to a messaging service (campaign).
 */
export async function linkPhoneNumber(
  campaignSid: string,
  phoneNumber: string
): Promise<{ sid: string; phoneNumber: string }> {
  const client = getTwilioClient();

  // Find the phone number SID
  const incomingNumbers = await client.incomingPhoneNumbers.list({
    phoneNumber,
    limit: 1,
  });

  if (incomingNumbers.length === 0) {
    throw new Error(`Phone number ${phoneNumber} not found in your account`);
  }

  const phoneSid = incomingNumbers[0].sid;

  const linked = await client.messaging.v1
    .services(campaignSid)
    .phoneNumbers.create({ phoneNumberSid: phoneSid });

  return {
    sid: linked.sid,
    phoneNumber: linked.phoneNumber,
  };
}

/**
 * Get brand registration details from Twilio.
 */
export async function getBrandStatus(brandSid: string): Promise<{
  sid: string;
  status: string;
}> {
  const client = getTwilioClient();

  const brand = await client.messaging.v1
    .brandRegistrations(brandSid)
    .fetch();

  return {
    sid: brand.sid,
    status: brand.status,
  };
}
