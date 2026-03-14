"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { WizardProgress } from "./WizardProgress";
import { ComplianceScoreMeter } from "@/components/ui/ComplianceScoreMeter";
import { ComplianceWarningsList } from "@/components/ui/ComplianceWarningsList";
import { type ComplianceResult } from "@/services/complianceService";

// --- Zod Schemas for each step ---
const businessInfoSchema = z.object({
  legalName: z.string().min(2, "Legal name must be at least 2 characters"),
  ein: z
    .string()
    .regex(/^\d{2}-?\d{7}$/, "EIN must be in XX-XXXXXXX format"),
  country: z.string().min(2, "Country is required"),
  street: z.string().min(5, "Street address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  postalCode: z.string().min(5, "Postal code is required"),
  businessType: z.string().min(1, "Business type is required"),
  website: z.string().url("Must be a valid URL (https://example.com)"),
  industry: z.string().min(2, "Industry is required"),
});

const contactInfoSchema = z.object({
  contactName: z.string().min(2, "Contact name is required"),
  contactEmail: z.string().email("Valid email is required"),
  contactPhone: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[+\d\s\-().]+$/, "Invalid phone number format"),
});

const campaignInfoSchema = z.object({
  description: z
    .string()
    .min(50, "Campaign description must be at least 50 characters"),
  messageSample1: z
    .string()
    .min(20, "Message sample must be at least 20 characters"),
  messageSample2: z
    .string()
    .min(20, "Message sample must be at least 20 characters"),
  messageSample3: z
    .string()
    .min(20, "Message sample must be at least 20 characters"),
  optInMethod: z
    .string()
    .min(30, "Opt-in method description must be at least 30 characters"),
  optOutFlow: z.string().min(10, "Opt-out flow description is required"),
  helpResponse: z.string().min(10, "Help response is required"),
  useCaseType: z.string().min(1, "Use case type is required"),
});

const trafficInfoSchema = z.object({
  estimatedVolume: z.number().int().min(1, "Estimated volume must be at least 1"),
  numberPool: z.boolean(),
  numberType: z.enum(["LOCAL", "TOLL_FREE"]),
});

type BusinessInfoData = z.infer<typeof businessInfoSchema>;
type ContactInfoData = z.infer<typeof contactInfoSchema>;
type CampaignInfoData = z.infer<typeof campaignInfoSchema>;
type TrafficInfoData = z.infer<typeof trafficInfoSchema>;

const WIZARD_STEPS = [
  { id: 1, title: "Business Info", description: "Company details" },
  { id: 2, title: "Contact Info", description: "Primary contact" },
  { id: 3, title: "Campaign", description: "Messaging details" },
  { id: 4, title: "Traffic", description: "Volume & numbers" },
];

const BUSINESS_TYPES = [
  "LLC",
  "Corporation",
  "Partnership",
  "Sole Proprietorship",
  "Non-Profit",
  "Government",
  "Other",
];

const INDUSTRIES = [
  "Retail",
  "Healthcare",
  "Finance",
  "Technology",
  "Education",
  "Real Estate",
  "Legal",
  "Hospitality",
  "Transportation",
  "Media & Entertainment",
  "Other",
];

const USE_CASE_TYPES = [
  { value: "MARKETING", label: "Marketing" },
  { value: "NOTIFICATIONS", label: "Notifications" },
  { value: "AUTHENTICATION", label: "Authentication / OTP" },
  { value: "CUSTOMER_CARE", label: "Customer Care" },
  { value: "DELIVERY", label: "Delivery Updates" },
  { value: "FRAUD_ALERT", label: "Fraud Alerts" },
  { value: "POLLING", label: "Polling & Voting" },
  { value: "PUBLIC_SERVICE", label: "Public Service Announcements" },
];

interface OnboardingWizardProps {
  organizationId: string;
  onComplete?: (brandId: string, campaignId: string) => void;
}

export function OnboardingWizard({
  organizationId,
  onComplete,
}: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [complianceResult, setComplianceResult] =
    useState<ComplianceResult | null>(null);
  const [savedBrandId, setSavedBrandId] = useState<string | null>(null);
  const [savedCampaignId, setSavedCampaignId] = useState<string | null>(null);

  // Form state stored across steps
  const [formData, setFormData] = useState<{
    business?: BusinessInfoData;
    contact?: ContactInfoData;
    campaign?: CampaignInfoData;
    traffic?: TrafficInfoData;
  }>({});

  const businessForm = useForm<BusinessInfoData>({
    resolver: zodResolver(businessInfoSchema),
    defaultValues: formData.business,
  });

  const contactForm = useForm<ContactInfoData>({
    resolver: zodResolver(contactInfoSchema),
    defaultValues: formData.contact,
  });

  const campaignForm = useForm<CampaignInfoData>({
    resolver: zodResolver(campaignInfoSchema),
    defaultValues: formData.campaign,
  });

  const trafficForm = useForm<TrafficInfoData>({
    resolver: zodResolver(trafficInfoSchema),
    defaultValues: {
      estimatedVolume: formData.traffic?.estimatedVolume ?? 1000,
      numberPool: formData.traffic?.numberPool ?? false,
      numberType: formData.traffic?.numberType ?? "LOCAL",
    },
  });

  const checkCompliance = useCallback(
    async (campaignData: CampaignInfoData) => {
      if (!formData.business) return;
      try {
        const res = await fetch("/api/compliance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...campaignData,
            website: formData.business.website,
            legalName: formData.business.legalName,
            ein: formData.business.ein,
          }),
        });
        if (res.ok) {
          const result: ComplianceResult = await res.json();
          setComplianceResult(result);
        }
      } catch {
        // Non-critical, don't block user
      }
    },
    [formData.business]
  );

  const handleStep1Submit = businessForm.handleSubmit((data) => {
    setFormData((prev) => ({ ...prev, business: data }));
    setCurrentStep(2);
  });

  const handleStep2Submit = contactForm.handleSubmit((data) => {
    setFormData((prev) => ({ ...prev, contact: data }));
    setCurrentStep(3);
  });

  const handleStep3Submit = campaignForm.handleSubmit(async (data) => {
    setFormData((prev) => ({ ...prev, campaign: data }));
    await checkCompliance(data);
    setCurrentStep(4);
  });

  const handleFinalSubmit = trafficForm.handleSubmit(async (trafficData) => {
    if (!formData.business || !formData.contact || !formData.campaign) return;

    setIsSubmitting(true);
    setError(null);

    try {
      // Step 1: Create or update brand
      const brandPayload = {
        organizationId,
        ...formData.business,
        ...formData.contact,
      };

      let brandId = savedBrandId;

      if (!brandId) {
        const brandRes = await fetch("/api/brands", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(brandPayload),
        });

        if (!brandRes.ok) {
          const err = await brandRes.json();
          throw new Error(err.error ?? "Failed to save brand");
        }

        const brand = await brandRes.json();
        brandId = brand.id;
        setSavedBrandId(brandId);
      }

      // Step 2: Create campaign
      const campaignPayload = {
        brandId,
        ...formData.campaign,
        ...trafficData,
      };

      let campaignId = savedCampaignId;

      if (!campaignId) {
        const campaignRes = await fetch("/api/campaigns", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(campaignPayload),
        });

        if (!campaignRes.ok) {
          const err = await campaignRes.json();
          throw new Error(err.error ?? "Failed to save campaign");
        }

        const campaign = await campaignRes.json();
        campaignId = campaign.id;
        setSavedCampaignId(campaignId);

        if (campaign.complianceResult) {
          setComplianceResult(campaign.complianceResult);
        }
      }

      if (onComplete && brandId && campaignId) {
        onComplete(brandId, campaignId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  });

  const InputField = ({
    label,
    error,
    children,
    hint,
  }: {
    label: string;
    error?: string;
    children: React.ReactNode;
    hint?: string;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );

  const inputClass =
    "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent";
  const textareaClass = `${inputClass} resize-none`;

  return (
    <div className="max-w-2xl mx-auto">
      <WizardProgress steps={WIZARD_STEPS} currentStep={currentStep} />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
        {/* Step 1: Business Information */}
        {currentStep === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Business Information
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Enter your company&apos;s legal details for A2P brand registration.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <InputField
                  label="Legal Business Name *"
                  error={businessForm.formState.errors.legalName?.message}
                >
                  <input
                    {...businessForm.register("legalName")}
                    className={inputClass}
                    placeholder="Acme Corporation, Inc."
                  />
                </InputField>
              </div>

              <InputField
                label="EIN (Tax ID) *"
                error={businessForm.formState.errors.ein?.message}
                hint="Format: XX-XXXXXXX"
              >
                <input
                  {...businessForm.register("ein")}
                  className={inputClass}
                  placeholder="12-3456789"
                />
              </InputField>

              <InputField
                label="Country *"
                error={businessForm.formState.errors.country?.message}
              >
                <select {...businessForm.register("country")} className={inputClass}>
                  <option value="">Select country</option>
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="GB">United Kingdom</option>
                  <option value="AU">Australia</option>
                </select>
              </InputField>

              <div className="sm:col-span-2">
                <InputField
                  label="Street Address *"
                  error={businessForm.formState.errors.street?.message}
                >
                  <input
                    {...businessForm.register("street")}
                    className={inputClass}
                    placeholder="123 Main Street, Suite 400"
                  />
                </InputField>
              </div>

              <InputField
                label="City *"
                error={businessForm.formState.errors.city?.message}
              >
                <input
                  {...businessForm.register("city")}
                  className={inputClass}
                  placeholder="New York"
                />
              </InputField>

              <InputField
                label="State *"
                error={businessForm.formState.errors.state?.message}
              >
                <input
                  {...businessForm.register("state")}
                  className={inputClass}
                  placeholder="NY"
                />
              </InputField>

              <InputField
                label="Postal Code *"
                error={businessForm.formState.errors.postalCode?.message}
              >
                <input
                  {...businessForm.register("postalCode")}
                  className={inputClass}
                  placeholder="10001"
                />
              </InputField>

              <InputField
                label="Business Type *"
                error={businessForm.formState.errors.businessType?.message}
              >
                <select
                  {...businessForm.register("businessType")}
                  className={inputClass}
                >
                  <option value="">Select type</option>
                  {BUSINESS_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </InputField>

              <InputField
                label="Industry *"
                error={businessForm.formState.errors.industry?.message}
              >
                <select
                  {...businessForm.register("industry")}
                  className={inputClass}
                >
                  <option value="">Select industry</option>
                  {INDUSTRIES.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </InputField>

              <div className="sm:col-span-2">
                <InputField
                  label="Business Website *"
                  error={businessForm.formState.errors.website?.message}
                  hint="Your website must have a privacy policy for A2P compliance"
                >
                  <input
                    {...businessForm.register("website")}
                    className={inputClass}
                    placeholder="https://www.yourcompany.com"
                    type="url"
                  />
                </InputField>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                Next: Contact Info →
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Contact Information */}
        {currentStep === 2 && (
          <form onSubmit={handleStep2Submit} className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Contact Information
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Primary contact for A2P registration inquiries.
              </p>
            </div>

            <InputField
              label="Contact Name *"
              error={contactForm.formState.errors.contactName?.message}
            >
              <input
                {...contactForm.register("contactName")}
                className={inputClass}
                placeholder="Jane Smith"
              />
            </InputField>

            <InputField
              label="Email Address *"
              error={contactForm.formState.errors.contactEmail?.message}
            >
              <input
                {...contactForm.register("contactEmail")}
                className={inputClass}
                type="email"
                placeholder="jane@company.com"
              />
            </InputField>

            <InputField
              label="Phone Number *"
              error={contactForm.formState.errors.contactPhone?.message}
              hint="Include country code, e.g. +1 (555) 000-0000"
            >
              <input
                {...contactForm.register("contactPhone")}
                className={inputClass}
                placeholder="+1 (555) 000-0000"
                type="tel"
              />
            </InputField>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-6 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                Next: Campaign Info →
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Campaign Information */}
        {currentStep === 3 && (
          <form onSubmit={handleStep3Submit} className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Messaging Campaign
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Describe your messaging campaign and provide sample messages.
              </p>
            </div>

            <InputField
              label="Use Case Type *"
              error={campaignForm.formState.errors.useCaseType?.message}
            >
              <select
                {...campaignForm.register("useCaseType")}
                className={inputClass}
              >
                <option value="">Select use case</option>
                {USE_CASE_TYPES.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </InputField>

            <InputField
              label="Campaign Description *"
              error={campaignForm.formState.errors.description?.message}
              hint="Describe your messaging program, who receives messages and why (min. 50 chars)"
            >
              <textarea
                {...campaignForm.register("description")}
                className={textareaClass}
                rows={3}
                placeholder="This campaign sends appointment reminders and promotional offers to customers who have opted in through our website..."
              />
            </InputField>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Message Samples * (provide 3 realistic examples)
              </label>
              {[1, 2, 3].map((num) => (
                <InputField
                  key={num}
                  label={`Sample ${num}`}
                  error={
                    campaignForm.formState.errors[
                      `messageSample${num}` as keyof CampaignInfoData
                    ]?.message
                  }
                >
                  <textarea
                    {...campaignForm.register(
                      `messageSample${num}` as keyof CampaignInfoData
                    )}
                    className={textareaClass}
                    rows={2}
                    placeholder={
                      num === 1
                        ? "Hi [Name], your appointment is confirmed for [Date]. Reply STOP to unsubscribe."
                        : num === 2
                          ? "Reminder: Your appointment is tomorrow at [Time]. Reply HELP for assistance."
                          : "Thanks for visiting! Here's 10% off your next purchase: CODE10. Reply STOP to opt out."
                    }
                  />
                </InputField>
              ))}
            </div>

            <InputField
              label="Opt-In Method *"
              error={campaignForm.formState.errors.optInMethod?.message}
              hint="Explain how customers consent to receive messages (e.g., checkbox on website, keyword subscription)"
            >
              <textarea
                {...campaignForm.register("optInMethod")}
                className={textareaClass}
                rows={2}
                placeholder="Customers opt in by checking a box on our website checkout page that reads 'I agree to receive SMS updates from Acme Corp. Message rates may apply.'"
              />
            </InputField>

            <InputField
              label="Opt-Out Flow *"
              error={campaignForm.formState.errors.optOutFlow?.message}
              hint="Describe how customers can unsubscribe (must include STOP)"
            >
              <textarea
                {...campaignForm.register("optOutFlow")}
                className={textareaClass}
                rows={2}
                placeholder="Customers can reply STOP at any time to unsubscribe. They will receive a confirmation: 'You have been unsubscribed. No more messages will be sent.'"
              />
            </InputField>

            <InputField
              label="Help Response *"
              error={campaignForm.formState.errors.helpResponse?.message}
              hint="What message do customers receive when they reply HELP?"
            >
              <textarea
                {...campaignForm.register("helpResponse")}
                className={textareaClass}
                rows={2}
                placeholder="Acme Corp Alerts: For help call 1-800-555-0100 or email support@acme.com. Reply STOP to unsubscribe. Msg&Data rates may apply."
              />
            </InputField>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-6 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                Next: Traffic Info →
              </button>
            </div>
          </form>
        )}

        {/* Step 4: Traffic Information + Compliance Review */}
        {currentStep === 4 && (
          <form onSubmit={handleFinalSubmit} className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Traffic & Numbers
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Specify your messaging volume and phone number configuration.
              </p>
            </div>

            <InputField
              label="Estimated Monthly Message Volume *"
              error={trafficForm.formState.errors.estimatedVolume?.message}
            >
              <input
                {...trafficForm.register("estimatedVolume", { valueAsNumber: true })}
                className={inputClass}
                type="number"
                min={1}
                placeholder="10000"
              />
            </InputField>

            <InputField
              label="Number Type *"
              error={trafficForm.formState.errors.numberType?.message}
            >
              <div className="grid grid-cols-2 gap-3 mt-1">
                {["LOCAL", "TOLL_FREE"].map((type) => (
                  <label
                    key={type}
                    className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50"
                  >
                    <input
                      {...trafficForm.register("numberType")}
                      type="radio"
                      value={type}
                      className="text-indigo-600"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {type === "LOCAL" ? "Local Numbers" : "Toll-Free"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {type === "LOCAL"
                          ? "Area code-based 10-digit numbers"
                          : "800/888/877 numbers"}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </InputField>

            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                {...trafficForm.register("numberPool")}
                type="checkbox"
                className="rounded text-indigo-600"
              />
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Enable Number Pool
                </p>
                <p className="text-xs text-gray-500">
                  Use multiple numbers to distribute message traffic (recommended
                  for high volume)
                </p>
              </div>
            </label>

            {/* Compliance Results */}
            {complianceResult && (
              <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-200 space-y-4">
                <h3 className="text-sm font-semibold text-gray-900">
                  Pre-Submission Compliance Check
                </h3>
                <ComplianceScoreMeter score={complianceResult.score} />
                <ComplianceWarningsList warnings={complianceResult.warnings} />
                {!complianceResult.passed && (
                  <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    ⚠️ Your campaign has compliance errors. You can still save
                    it as a draft, but please fix the issues before submitting to
                    Twilio.
                  </p>
                )}
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-6 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
                disabled={isSubmitting}
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Saving...
                  </span>
                ) : (
                  "Save Registration"
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
