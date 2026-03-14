import { cn } from "@/lib/utils";

type BadgeVariant = "pending" | "under_review" | "approved" | "rejected" | "draft";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const variantMap: Record<string, BadgeVariant> = {
  DRAFT: "draft",
  PENDING: "pending",
  UNDER_REVIEW: "under_review",
  APPROVED: "approved",
  REJECTED: "rejected",
};

const styleMap: Record<BadgeVariant, string> = {
  draft: "bg-gray-100 text-gray-700 border-gray-200",
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  under_review: "bg-blue-100 text-blue-800 border-blue-200",
  approved: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
};

const labelMap: Record<BadgeVariant, string> = {
  draft: "Draft",
  pending: "Pending",
  under_review: "Under Review",
  approved: "Approved",
  rejected: "Rejected",
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = variantMap[status] ?? "draft";
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        styleMap[variant],
        className
      )}
    >
      {labelMap[variant]}
    </span>
  );
}
