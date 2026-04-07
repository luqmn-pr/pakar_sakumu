import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusBadgeProps = {
  status: "Healthy" | "Warning" | "Critical" | "completed";
  label?: string;
  className?: string;
};

const STATUS_STYLE = {
  Healthy: "bg-success/10 text-success border-success/30 hover:bg-success/10",
  Warning: "bg-warning/10 text-warning border-warning/30 hover:bg-warning/10",
  Critical:
    "bg-critical/10 text-critical border-critical/30 hover:bg-critical/10",
  completed: "bg-success/10 text-success border-success/30 hover:bg-success/10",
} as const;

const STATUS_LABEL = {
  Healthy: "Sehat",
  Warning: "Peringatan",
  Critical: "Kritis",
  completed: "Selesai",
} as const;

export function StatusBadge({
  status,
  label,
  className,
}: Readonly<StatusBadgeProps>) {
  return (
    <Badge
      className={cn(
        "border text-[10px] font-semibold",
        STATUS_STYLE[status],
        className,
      )}
    >
      {label ?? STATUS_LABEL[status]}
    </Badge>
  );
}
