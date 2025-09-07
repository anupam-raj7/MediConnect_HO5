import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuickAction {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  color?: string;
}

interface QuickActionsProps {
  actions: QuickAction[];
  title?: string;
}

export default function QuickActions({ actions, title = "Quick Actions" }: QuickActionsProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold" data-testid="text-quick-actions-title">{title}</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {actions.map((action, index) => {
          const Icon = action.icon;
          const colorClass = action.color || "text-primary";
          
          return (
            <Button
              key={index}
              variant="outline"
              className="flex flex-col items-center p-6 h-auto space-y-3 hover:shadow-md transition-shadow"
              onClick={action.onClick}
              data-testid={`button-quick-action-${action.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <Icon className={`w-6 h-6 ${colorClass}`} />
              <span className="text-sm font-medium text-center">{action.label}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
