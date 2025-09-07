import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export default function StatsCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  iconColor = "text-primary",
  trend 
}: StatsCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={`card-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground" data-testid={`text-${title.toLowerCase().replace(/\s+/g, "-")}-title`}>
              {title}
            </p>
            <p className="text-2xl font-bold" data-testid={`text-${title.toLowerCase().replace(/\s+/g, "-")}-value`}>
              {value}
            </p>
            {subtitle && (
              <p className="text-sm text-muted-foreground" data-testid={`text-${title.toLowerCase().replace(/\s+/g, "-")}-subtitle`}>
                {subtitle}
              </p>
            )}
            {trend && (
              <p className={`text-sm ${trend.isPositive ? "text-green-600" : "text-red-600"}`}>
                {trend.isPositive ? "+" : ""}{trend.value}
              </p>
            )}
          </div>
          <div className={`w-12 h-12 bg-opacity-10 rounded-lg flex items-center justify-center ${iconColor.replace("text-", "bg-")}`}>
            <Icon className={`w-6 h-6 ${iconColor}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
