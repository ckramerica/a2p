"use client";

import { useState, useEffect } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface Campaign {
  id: string;
  description: string;
  useCaseType: string;
  status: string;
  complianceScore: number | null;
  complianceWarnings: string[];
}

interface Organization {
  id: string;
  name: string;
}

interface Brand {
  id: string;
  legalName: string;
  website: string;
  industry: string;
  status: string;
  contactEmail: string;
  complianceScore: number | null;
  campaigns: Campaign[];
  organization: Organization;
  createdAt: string;
  twilioSid: string | null;
}

export function AdminView() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchRegistrations();
  }, [statusFilter, search]);

  async function fetchRegistrations() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (search) params.set("search", search);
      const res = await fetch(`/api/admin/registrations?${params}`);
      if (!res.ok) throw new Error("Failed to load registrations");
      const data = await res.json();
      setBrands(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  async function resubmitCampaign(campaignId: string) {
    try {
      const res = await fetch(`/api/campaigns/${campaignId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit" }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      await fetchRegistrations();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to resubmit");
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PENDING">Pending</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Brands", value: brands.length, color: "gray" },
          {
            label: "Approved",
            value: brands.filter((b) => b.status === "APPROVED").length,
            color: "green",
          },
          {
            label: "Under Review",
            value: brands.filter((b) => b.status === "UNDER_REVIEW").length,
            color: "blue",
          },
          {
            label: "Rejected",
            value: brands.filter((b) => b.status === "REJECTED").length,
            color: "red",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-gray-200 rounded-xl p-4 text-center"
          >
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      ) : (
        <div className="overflow-hidden border border-gray-200 rounded-xl">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Brand
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Organization
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Score
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Campaigns
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {brands.map((brand) => (
                <tr key={brand.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {brand.legalName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {brand.contactEmail}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-gray-700">
                      {brand.organization?.name ?? "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={brand.status} />
                  </td>
                  <td className="px-4 py-3">
                    {brand.complianceScore !== null ? (
                      <span
                        className={`text-sm font-semibold ${
                          brand.complianceScore >= 75
                            ? "text-green-700"
                            : brand.complianceScore >= 50
                              ? "text-yellow-700"
                              : "text-red-700"
                        }`}
                      >
                        {brand.complianceScore}/100
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      {brand.campaigns.map((campaign) => (
                        <div key={campaign.id} className="flex items-center gap-1">
                          <span className="text-xs text-gray-600">
                            {campaign.useCaseType}
                          </span>
                          <StatusBadge status={campaign.status} />
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      {brand.campaigns
                        .filter((c) => c.status === "REJECTED")
                        .map((campaign) => (
                          <button
                            key={campaign.id}
                            onClick={() => resubmitCampaign(campaign.id)}
                            className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200 transition-colors"
                          >
                            Resubmit Campaign
                          </button>
                        ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {brands.length === 0 && (
            <div className="text-center py-8 text-sm text-gray-500">
              No registrations found
            </div>
          )}
        </div>
      )}
    </div>
  );
}
