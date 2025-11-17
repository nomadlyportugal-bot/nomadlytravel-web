import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface UserStatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  className?: string;
}

export const UserStatsCard = ({ icon: Icon, label, value, className }: UserStatsCardProps) => {
  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
