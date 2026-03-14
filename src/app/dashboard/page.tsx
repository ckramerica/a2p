import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Dashboard } from "@/components/dashboard/Dashboard";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <span className="text-lg font-semibold text-gray-900">
                A2P Onboarding Manager
              </span>
            </div>
            <nav className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="text-sm font-medium text-indigo-600"
              >
                Dashboard
              </Link>
              <Link
                href="/onboarding"
                className="text-sm font-medium text-gray-500 hover:text-gray-700"
              >
                New Registration
              </Link>
              {session.user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="text-sm font-medium text-gray-500 hover:text-gray-700"
                >
                  Admin
                </Link>
              )}
              <span className="text-sm text-gray-500">
                {session.user?.name ?? session.user?.email}
              </span>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Your A2P Registrations
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage your brand registrations and messaging campaigns
            </p>
          </div>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Registration
          </Link>
        </div>

        <Dashboard />
      </main>
    </div>
  );
}
