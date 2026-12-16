import { useState, useEffect } from "react";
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
  onAdd: (option: { name: string; icon: string; isPaid: boolean; price: number; pricingType: "per_day" | "per_rental" }) => void;
}

export const AddOptionDialog = ({ open, onOpenChange, option, onAdd }: AddOptionDialogProps) => {
  const [isPaid, setIsPaid] = useState<"free" | "paid">("free");
  const [price, setPrice] = useState("");
  const [pricingType, setPricingType] = useState<"per_day" | "per_rental">("per_day");

  // Reset state when option changes
  useEffect(() => {
    if (option) {
      setPrice(option.suggestedPrice.toString());
      setIsPaid("free");
      setPricingType("per_day");
    }
  }, [option]);

  const handleSubmit = () => {
    if (!option) return;
    
    onAdd({
      name: option.name,
      icon: option.icon,
      isPaid: isPaid === "paid",
      price: isPaid === "paid" ? parseFloat(price) : 0,
      pricingType: isPaid === "paid" ? pricingType : "per_day",
    });

    setIsPaid("free");
    setPrice(option.suggestedPrice.toString());
    setPricingType("per_day");
    onOpenChange(false);
  };

  if (!option) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Ajouter une option</DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            Configurez l'option pour votre camping-car
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-3xl">{option.icon}</span>
            <span className="font-bold text-lg text-slate-900">{option.name}</span>
          </div>

          <div className="space-y-3">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Type de facturation</Label>
            <RadioGroup value={isPaid} onValueChange={(v) => setIsPaid(v as "free" | "paid")}>
              <div className="flex items-center space-x-3 p-4 rounded-2xl border-2 border-slate-100 hover:border-slate-300 transition-colors cursor-pointer">
                <RadioGroupItem value="free" id="free" />
                <Label htmlFor="free" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">✨</span>
                    <div>
                      <span className="font-bold text-slate-900">Gratuite</span>
                      <p className="text-[11px] text-slate-400">Incluse dans le prix de base</p>
                    </div>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-4 rounded-2xl border-2 border-slate-100 hover:border-slate-300 transition-colors cursor-pointer">
                <RadioGroupItem value="paid" id="paid" />
                <Label htmlFor="paid" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">💰</span>
                    <div>
                      <span className="font-bold text-slate-900">Payante</span>
                      <p className="text-[11px] text-slate-400">Supplément facturé au locataire</p>
                    </div>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {isPaid === "paid" && (
            <div className="space-y-4 animate-in fade-in duration-300">
              {/* Pricing Type Toggle */}
              <div className="space-y-3">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Mode de tarification</Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPricingType("per_day")}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      pricingType === "per_day"
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <p className="font-bold text-sm">Par jour</p>
                    <p className={`text-[10px] mt-0.5 ${pricingType === "per_day" ? "text-slate-300" : "text-slate-400"}`}>
                      Facturé chaque jour
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingType("per_rental")}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      pricingType === "per_rental"
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <p className="font-bold text-sm">Par location</p>
                    <p className={`text-[10px] mt-0.5 ${pricingType === "per_rental" ? "text-slate-300" : "text-slate-400"}`}>
                      Prix fixe unique
                    </p>
                  </button>
                </div>
              </div>

              {/* Price Input */}
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {pricingType === "per_day" ? "Prix par jour" : "Prix par location"}
                </Label>
                <div className="relative">
                  <Input
                    type="number"
                    min="1"
                    step="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="text-2xl font-bold text-center h-14 pr-12 rounded-xl border-slate-200 focus:border-slate-900"
                    placeholder={option.suggestedPrice.toString()}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-300">
                    €
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-xs text-slate-500">
              💡 <strong>Astuce :</strong> Les options gratuites augmentent vos réservations !
            </p>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
            Annuler
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={isPaid === "paid" && (!price || parseFloat(price) <= 0)} className="rounded-xl bg-slate-900 hover:bg-slate-800 font-bold">
            ✓ Ajouter
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
