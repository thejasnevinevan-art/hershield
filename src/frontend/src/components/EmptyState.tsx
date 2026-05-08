import { Button } from "@/components/ui/button";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  dataOcid?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  dataOcid = "empty_state",
}: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 py-16 px-6 text-center"
      data-ocid={dataOcid}
    >
      <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
        <Icon size={28} className="text-muted-foreground" strokeWidth={1.5} />
      </div>
      <div className="space-y-1">
        <h3 className="font-display font-semibold text-base text-foreground">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground max-w-xs">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button
          variant="default"
          onClick={onAction}
          data-ocid={`${dataOcid}.action_button`}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
