"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ComplianceScoreMeter } from "@/components/ui/ComplianceScoreMeter";
import Link from "next/link";

interface PhoneNumber {
  id: string;
  phoneNumber: string;
  status: string;
}

interface Campaign {
  id: string;
  description: string;
  useCaseType: string;
  status: string;
  complianceScore: number | null;
  complianceWarnings: string[];
  phoneNumbers: PhoneNumber[];
  estimatedVolume: number;
  twilioSid: string | null;
}

interface Brand {
  id: string;
  legalName: string;
  website: string;
  industry: string;
  status: string;
  complianceScore: number | null;
  campaigns: Campaign[];
  createdAt: string;
  twilioSid: string | null;
}

export function Dashboard() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchBrands();
  }, []);

  async function fetchBrands() {
    try {
      const res = await fetch("/api/brands");
      if (!res.ok) throw new Error("Failed to load brands");
      const data = await res.json();
      setBrands(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  async function registerBrand(brandId: string) {
    setActionLoading(`brand-${brandId}`);
    try {
      const res = await fetch(`/api/brands/${brandId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register" }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      await fetchBrands();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to register brand");
    } finally {
      setActionLoading(null);
    }
  }

  async function refreshBrandStatus(brandId: string) {
    setActionLoading(`refresh-brand-${brandId}`);
    try {
      const res = await fetch(`/api/brands/${brandId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "refresh" }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      await fetchBrands();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to refresh status");
    } finally {
      setActionLoading(null);
    }
  }

  async function submitCampaign(campaignId: string) {
    setActionLoading(`submit-${campaignId}`);
    try {
      // First create in Twilio
      const createRes = await fetch(`/api/campaigns/${campaignId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create" }),
      });
      if (!createRes.ok) {
        const err = await createRes.json();
        throw new Error(err.error);
      }

      // Then submit for review
      const submitRes = await fetch(`/api/campaigns/${campaignId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit" }),
      });
      if (!submitRes.ok) {
        const err = await submitRes.json();
        throw new Error(err.error);
      }

      await fetchBrands();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to submit campaign");
    } finally {
      setActionLoading(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto" />
          <p className="mt-3 text-sm text-gray-500">Loading your registrations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-700">{error}</p>
      </div>
    );
  }

  if (brands.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No registrations yet
        </h3>
        <p className="text-sm text-gray-500 mb-6">
          Get started by completing the A2P onboarding wizard.
        </p>
        <Link
          href="/onboarding"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Start Registration
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {brands.map((brand) => (
        <div
          key={brand.id}
          className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"
        >
          {/* Brand Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  {brand.legalName}
                </h3>
                <StatusBadge status={brand.status} />
              </div>
              <p className="text-sm text-gray-500 mt-0.5">
                {brand.industry} •{" "}
                <a
                  href={brand.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:underline"
                >
                  {brand.website}
                </a>
              </p>
              {brand.twilioSid && (
                <p className="text-xs text-gray-400 mt-1">
                  Twilio SID: {brand.twilioSid}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {brand.status === "DRAFT" && (
                <button
                  onClick={() => registerBrand(brand.id)}
                  disabled={actionLoading === `brand-${brand.id}`}
                  className="px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {actionLoading === `brand-${brand.id}`
                    ? "Registering..."
                    : "Register Brand"}
                </button>
              )}
              {brand.twilioSid && (
                <button
                  onClick={() => refreshBrandStatus(brand.id)}
                  disabled={actionLoading === `refresh-brand-${brand.id}`}
                  className="px-3 py-1.5 text-xs font-medium border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                  {actionLoading === `refresh-brand-${brand.id}`
                    ? "Refreshing..."
                    : "Refresh Status"}
                </button>
              )}
            </div>
          </div>

          {/* Compliance Score */}
          {brand.complianceScore !== null && (
            <div className="px-6 py-3 bg-gray-50 border-b border-gray-100">
              <ComplianceScoreMeter score={brand.complianceScore} />
            </div>
          )}

          {/* Campaigns */}
          <div className="px-6 py-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">
              Campaigns ({brand.campaigns.length})
            </h4>

            {brand.campaigns.length === 0 ? (
              <p className="text-sm text-gray-400">No campaigns yet.</p>
            ) : (
              <div className="space-y-3">
                {brand.campaigns.map((campaign) => (
                  <div
                    key={campaign.id}
                    className="p-4 border border-gray-100 rounded-lg bg-gray-50"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">
                            {campaign.useCaseType}
                          </span>
                          <StatusBadge status={campaign.status} />
                          {campaign.complianceScore !== null && (
                            <span className="text-xs text-gray-500">
                              Score: {campaign.complianceScore}/100
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {campaign.description}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Est. volume: {campaign.estimatedVolume.toLocaleString()} msgs/mo
                        </p>
                      </div>

                      <div className="flex gap-2 ml-4">
                        {campaign.status === "DRAFT" && (
                          <button
                            onClick={() => submitCampaign(campaign.id)}
                            disabled={
                              actionLoading === `submit-${campaign.id}`
                            }
                            className="px-3 py-1.5 text-xs font-medium bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                          >
                            {actionLoading === `submit-${campaign.id}`
                              ? "Submitting..."
                              : "Submit to Twilio"}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Compliance warnings */}
                    {campaign.complianceWarnings.length > 0 && (
                      <div className="mt-3 p-3 bg-amber-50 border border-amber-100 rounded-lg">
                        <p className="text-xs font-medium text-amber-800 mb-1">
                          Compliance Issues ({campaign.complianceWarnings.length})
                        </p>
                        <ul className="space-y-1">
                          {campaign.complianceWarnings
                            .slice(0, 3)
                            .map((warning, i) => (
                              <li
                                key={i}
                                className="text-xs text-amber-700 flex gap-1"
                              >
                                <span>•</span>
                                <span>{warning}</span>
                              </li>
                            ))}
                          {campaign.complianceWarnings.length > 3 && (
                            <li className="text-xs text-amber-600">
                              +{campaign.complianceWarnings.length - 3} more issues
                            </li>
                          )}
                        </ul>
                      </div>
                    )}

                    {/* Phone Numbers */}
                    {campaign.phoneNumbers.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs font-medium text-gray-600 mb-1">
                          Linked Numbers
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {campaign.phoneNumbers.map((phone) => (
                            <span
                              key={phone.id}
                              className={`inline-flex items-center px-2 py-0.5 text-xs rounded-full font-mono ${
                                phone.status === "LINKED"
                                  ? "bg-green-100 text-green-800"
                                  : phone.status === "FAILED"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {phone.phoneNumber}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
