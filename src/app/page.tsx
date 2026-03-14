import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
      {/* Hero */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
          A2P Onboarding Manager
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Simplify Twilio A2P 10DLC compliance and onboarding. Register your
          brand, create compliant campaigns, and get approved faster.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/auth/signin"
            className="inline-flex items-center justify-center px-8 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors text-lg"
          >
            Get Started Free
          </Link>
          <a
            href="#features"
            className="inline-flex items-center justify-center px-8 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors text-lg"
          >
            Learn More
          </a>
        </div>
      </div>

      {/* Features */}
      <div id="features" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
          Everything you need for A2P compliance
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: "🧙",
              title: "Step-by-Step Wizard",
              description:
                "Guided onboarding wizard collects business info, contact details, campaign setup, and traffic configuration.",
            },
            {
              icon: "✅",
              title: "Compliance Checker",
              description:
                "Real-time compliance validation ensures your campaign meets carrier requirements before submission.",
            },
            {
              icon: "📊",
              title: "Compliance Score",
              description:
                "Pre-submission score (0–100) grades your opt-in clarity, message samples, and STOP/HELP compliance.",
            },
            {
              icon: "🔗",
              title: "Twilio Integration",
              description:
                "Automatically registers your brand and creates campaigns via the Twilio API with status tracking.",
            },
            {
              icon: "📱",
              title: "Dashboard",
              description:
                "Track brand approval status, campaign review status, and linked phone numbers in one place.",
            },
            {
              icon: "🔔",
              title: "Webhook Updates",
              description:
                "Automatic status updates via Twilio webhooks keep your registration status current.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="text-3xl mb-3">{feature.icon}</div>
              <h3 className="text-base font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-indigo-600 py-16 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">
          Ready to get compliant?
        </h2>
        <p className="text-indigo-200 mb-6 max-w-xl mx-auto">
          Start your A2P 10DLC registration today and avoid carrier filtering
          for your business messages.
        </p>
        <Link
          href="/auth/signin"
          className="inline-flex items-center px-8 py-3 bg-white text-indigo-600 font-medium rounded-xl hover:bg-indigo-50 transition-colors"
        >
          Start Free Registration
        </Link>
      </div>
    </div>
  );
}
