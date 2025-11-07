import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ConditionBadgeProps {
  condition: 'excellent' | 'good' | 'fair' | 'poor';
}

export const ConditionBadge = ({ condition }: ConditionBadgeProps) => {
  const variants = {
    excellent: { color: 'bg-green-500', label: 'Excellent' },
    good: { color: 'bg-blue-500', label: 'Bon' },
    fair: { color: 'bg-yellow-500', label: 'Acceptable' },
    poor: { color: 'bg-red-500', label: 'Mauvais' },
  };

  const variant = variants[condition];

  return (
    <Badge variant="outline" className="gap-2">
      <div className={cn("w-2 h-2 rounded-full", variant.color)} />
      {variant.label}
    </Badge>
  );
};
