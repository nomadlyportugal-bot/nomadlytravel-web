import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface OptionCardProps {
  name: string;
  icon: string;
  isPaid: boolean;
  price: number;
  onRemove: () => void;
}

export const OptionCard = ({ name, icon, isPaid, price, onRemove }: OptionCardProps) => {
  return (
    <Card className="p-4 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1">
          <span className="text-2xl">{icon}</span>
          <div className="flex-1">
            <h4 className="font-semibold">{name}</h4>
            {isPaid ? (
              <Badge variant="secondary" className="mt-1">
                💰 {price}€/jour
              </Badge>
            ) : (
              <Badge variant="outline" className="mt-1 bg-primary/10 text-primary border-primary/20">
                ✨ GRATUIT
              </Badge>
            )}
          </div>
        </div>
        <Button
          size="icon"
          variant="ghost"
          onClick={onRemove}
          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
};
