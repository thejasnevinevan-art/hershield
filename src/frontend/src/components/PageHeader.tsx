import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  action?: React.ReactNode;
}

export default function PageHeader({
  title,
  subtitle,
  onBack,
  action,
}: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b border-border px-4 py-3">
      <div className="flex items-center gap-3">
        {onBack && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="shrink-0 -ml-1"
            data-ocid="page_header.back_button"
          >
            <ArrowLeft size={20} />
            <span className="sr-only">Go back</span>
          </Button>
        )}
        <div className="flex-1 min-w-0">
          <h1 className="font-display font-bold text-lg text-foreground truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </header>
  );
}
