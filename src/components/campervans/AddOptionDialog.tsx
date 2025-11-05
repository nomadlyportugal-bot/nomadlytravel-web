import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CampervanOption } from "@/lib/campervan-options";

interface AddOptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  option: CampervanOption | null;
  onAdd: (option: { name: string; icon: string; isPaid: boolean; price: number }) => void;
}

export const AddOptionDialog = ({ open, onOpenChange, option, onAdd }: AddOptionDialogProps) => {
  const [isPaid, setIsPaid] = useState<"free" | "paid">("free");
  const [price, setPrice] = useState(option?.suggestedPrice.toString() || "");

  const handleSubmit = () => {
    if (!option) return;
    
    onAdd({
      name: option.name,
      icon: option.icon,
      isPaid: isPaid === "paid",
      price: isPaid === "paid" ? parseFloat(price) : 0,
    });

    setIsPaid("free");
    setPrice(option.suggestedPrice.toString());
    onOpenChange(false);
  };

  if (!option) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Ajouter une option</DialogTitle>
          <DialogDescription>
            Configurez l'option pour votre camping-car
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex items-center gap-3 p-3 bg-accent/10 rounded-lg">
            <span className="text-3xl">{option.icon}</span>
            <span className="font-semibold text-lg">{option.name}</span>
          </div>

          <div className="space-y-3">
            <Label>Cette option est-elle payante ?</Label>
            <RadioGroup value={isPaid} onValueChange={(v) => setIsPaid(v as "free" | "paid")}>
              <div className="flex items-center space-x-3 p-3 rounded-lg border-2 border-border hover:border-primary/50 transition-colors cursor-pointer">
                <RadioGroupItem value="free" id="free" />
                <Label htmlFor="free" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">✨</span>
                    <span className="font-medium">Gratuite (incluse)</span>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 rounded-lg border-2 border-border hover:border-primary/50 transition-colors cursor-pointer">
                <RadioGroupItem value="paid" id="paid" />
                <Label htmlFor="paid" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💰</span>
                    <span className="font-medium">Payante</span>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {isPaid === "paid" && (
            <div className="space-y-2 animate-fade-in">
              <Label>Prix par jour</Label>
              <div className="relative">
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="text-3xl font-bold text-center pr-12"
                  placeholder={option.suggestedPrice.toString()}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-3xl font-bold text-muted-foreground">
                  €
                </span>
              </div>
            </div>
          )}

          <div className="p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">
              💡 <strong>Astuce:</strong> Les options gratuites augmentent vos réservations !
            </p>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={isPaid === "paid" && (!price || parseFloat(price) <= 0)}>
            ✓ Ajouter
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
