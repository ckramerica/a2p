export interface ComplianceCheckInput {
  description: string;
  messageSample1: string;
  messageSample2: string;
  messageSample3: string;
  optInMethod: string;
  optOutFlow: string;
  helpResponse: string;
  useCaseType: string;
  website: string;
  legalName: string;
  ein: string;
}

export interface ComplianceWarning {
  field: string;
  message: string;
  severity: "error" | "warning" | "info";
}

export interface ComplianceResult {
  score: number;
  warnings: ComplianceWarning[];
  passed: boolean;
}

// Required opt-in keywords
const OPT_IN_KEYWORDS = [
  "opt-in",
  "opt in",
  "subscribe",
  "sign up",
  "agree",
  "consent",
  "terms",
  "checkbox",
  "form",
  "website",
  "sms",
  "text",
];

// Required opt-out keywords
const OPT_OUT_KEYWORDS = ["stop", "unsubscribe", "cancel", "opt-out", "opt out"];

// Required HELP keywords
const HELP_KEYWORDS = ["help", "support", "info", "information", "assist"];

// Privacy policy indicators
const PRIVACY_KEYWORDS = [
  "privacy policy",
  "privacy",
  "data protection",
  "data policy",
];

/**
 * Run compliance checks against campaign data and return a score + warnings.
 */
export function runComplianceChecks(
  input: ComplianceCheckInput
): ComplianceResult {
  const warnings: ComplianceWarning[] = [];
  let score = 100;

  // --- Opt-in clarity check ---
  const optInLower = input.optInMethod.toLowerCase();
  const hasOptInKeyword = OPT_IN_KEYWORDS.some((kw) => optInLower.includes(kw));
  if (!hasOptInKeyword) {
    warnings.push({
      field: "optInMethod",
      message:
        "Opt-in method description should clearly explain how users consent to receive messages (e.g., checkbox on website, keyword opt-in).",
      severity: "error",
    });
    score -= 20;
  } else if (input.optInMethod.length < 30) {
    warnings.push({
      field: "optInMethod",
      message: "Opt-in method description should be more detailed (at least 30 characters).",
      severity: "warning",
    });
    score -= 10;
  }

  // --- STOP/opt-out compliance ---
  const optOutLower = input.optOutFlow.toLowerCase();
  const hasStopKeyword = OPT_OUT_KEYWORDS.some((kw) => optOutLower.includes(kw));
  if (!hasStopKeyword) {
    warnings.push({
      field: "optOutFlow",
      message:
        'Opt-out flow must include STOP instructions. Users must be able to reply "STOP" to unsubscribe.',
      severity: "error",
    });
    score -= 20;
  }

  // Check message samples for STOP mention
  const allSamples = [
    input.messageSample1,
    input.messageSample2,
    input.messageSample3,
  ]
    .join(" ")
    .toLowerCase();

  if (!allSamples.includes("stop")) {
    warnings.push({
      field: "messageSample1",
      message:
        'At least one message sample should include "Reply STOP to unsubscribe" or similar opt-out language.',
      severity: "warning",
    });
    score -= 10;
  }

  // --- HELP response check ---
  const helpLower = input.helpResponse.toLowerCase();
  const hasHelpKeyword = HELP_KEYWORDS.some((kw) => helpLower.includes(kw));
  if (!hasHelpKeyword) {
    warnings.push({
      field: "helpResponse",
      message:
        "Help response must include relevant support information. Users who reply HELP should receive useful contact info.",
      severity: "error",
    });
    score -= 15;
  }

  // --- Message sample length and quality ---
  const samples = [
    input.messageSample1,
    input.messageSample2,
    input.messageSample3,
  ];
  samples.forEach((sample, index) => {
    if (!sample || sample.trim().length < 20) {
      warnings.push({
        field: `messageSample${index + 1}`,
        message: `Message sample ${index + 1} is too short. Provide realistic, complete message examples (at least 20 characters).`,
        severity: "warning",
      });
      score -= 5;
    }
  });

  // Check for duplicate message samples
  const uniqueSamples = new Set(samples.map((s) => s.trim().toLowerCase()));
  if (uniqueSamples.size < samples.length) {
    warnings.push({
      field: "messageSample1",
      message: "Message samples should be unique and varied to demonstrate different message types.",
      severity: "warning",
    });
    score -= 5;
  }

  // --- Website presence ---
  if (!input.website || input.website.trim().length === 0) {
    warnings.push({
      field: "website",
      message:
        "A business website is required for A2P registration. Campaigns without a website URL have lower approval rates.",
      severity: "error",
    });
    score -= 15;
  } else {
    const websiteLower = input.website.toLowerCase();
    if (!websiteLower.startsWith("http://") && !websiteLower.startsWith("https://")) {
      warnings.push({
        field: "website",
        message: 'Website URL should include the protocol (https://). Example: "https://yourbusiness.com".',
        severity: "warning",
      });
      score -= 5;
    }
  }

  // --- Privacy policy check ---
  const websiteAndDesc = (input.website + " " + input.description).toLowerCase();
  const hasPrivacyPolicy = PRIVACY_KEYWORDS.some((kw) =>
    websiteAndDesc.includes(kw)
  );
  if (!hasPrivacyPolicy) {
    warnings.push({
      field: "description",
      message:
        "Your campaign description or website should reference a privacy policy. A privacy policy is required by carriers.",
      severity: "warning",
    });
    score -= 10;
  }

  // --- Campaign description quality ---
  if (!input.description || input.description.trim().length < 50) {
    warnings.push({
      field: "description",
      message:
        "Campaign description should be detailed (at least 50 characters). Explain what messages will be sent and to whom.",
      severity: "warning",
    });
    score -= 10;
  }

  // --- EIN format check ---
  const einClean = input.ein.replace(/[^0-9]/g, "");
  if (einClean.length !== 9) {
    warnings.push({
      field: "ein",
      message: "EIN should be 9 digits (XX-XXXXXXX format).",
      severity: "error",
    });
    score -= 10;
  }

  // --- Use case / message mismatch check ---
  const useCaseLower = input.useCaseType.toLowerCase();
  if (
    useCaseLower.includes("auth") &&
    !allSamples.includes("code") &&
    !allSamples.includes("verify") &&
    !allSamples.includes("pin") &&
    !allSamples.includes("otp")
  ) {
    warnings.push({
      field: "useCaseType",
      message:
        "Authentication use case should include verification code or OTP examples in message samples.",
      severity: "warning",
    });
    score -= 5;
  }

  if (
    useCaseLower.includes("market") &&
    !allSamples.includes("offer") &&
    !allSamples.includes("deal") &&
    !allSamples.includes("promo") &&
    !allSamples.includes("discount") &&
    !allSamples.includes("sale")
  ) {
    warnings.push({
      field: "useCaseType",
      message:
        "Marketing use case should have message samples that reflect promotional content.",
      severity: "info",
    });
  }

  // Clamp score between 0 and 100
  score = Math.max(0, Math.min(100, score));

  return {
    score,
    warnings,
    passed: warnings.filter((w) => w.severity === "error").length === 0,
  };
}

/**
 * Get a human-readable label for a compliance score.
 */
export function getScoreLabel(score: number): {
  label: string;
  color: string;
} {
  if (score >= 90) return { label: "Excellent", color: "green" };
  if (score >= 75) return { label: "Good", color: "blue" };
  if (score >= 60) return { label: "Fair", color: "yellow" };
  if (score >= 40) return { label: "Poor", color: "orange" };
  return { label: "Critical", color: "red" };
}
