"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OnboardingWizard } from "@/components/wizard/OnboardingWizard";
import Link from "next/link";

export default function OnboardingPage() {
  const router = useRouter();
  const [completed, setCompleted] = useState(false);
  const [completedIds, setCompletedIds] = useState<{
    brandId: string;
    campaignId: string;
  } | null>(null);

  function handleComplete(brandId: string, campaignId: string) {
    setCompletedIds({ brandId, campaignId });
    setCompleted(true);
  }

  if (completed && completedIds) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Registration Saved!
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            Your brand and campaign information has been saved. Go to your
            dashboard to submit it to Twilio for review.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/dashboard"
              className="w-full py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Go to Dashboard
            </Link>
            <button
              onClick={() => {
                setCompleted(false);
                setCompletedIds(null);
              }}
              className="w-full py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Register Another Brand
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <span className="text-base font-semibold text-gray-900">
                A2P Registration Wizard
              </span>
            </div>
            <Link
              href="/dashboard"
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              ← Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            A2P 10DLC Onboarding
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Complete all steps to register your brand and messaging campaign with
            Twilio. All information is saved as you go.
          </p>
        </div>

        <OnboardingWizard
          organizationId="default"
          onComplete={handleComplete}
        />
      </main>
    </div>
  );
}
