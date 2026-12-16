import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus } from "lucide-react";
import { PREDEFINED_OPTIONS, CampervanOption } from "@/lib/campervan-options";
import { AddOptionDialog } from "./AddOptionDialog";
import { OptionCard } from "./OptionCard";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface SelectedOption {
  name: string;
  icon: string;
  isPaid: boolean;
  price: number;
  pricingType?: "per_day" | "per_rental";
}

interface OptionSelectorProps {
  selectedOptions: SelectedOption[];
  onOptionsChange: (options: SelectedOption[]) => void;
}

export const OptionSelector = ({ selectedOptions, onOptionsChange }: OptionSelectorProps) => {
  const [search, setSearch] = useState("");
  const [selectedOption, setSelectedOption] = useState<CampervanOption | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  const filteredOptions = PREDEFINED_OPTIONS.map(category => ({
    ...category,
    options: category.options.filter(opt =>
      opt.name.toLowerCase().includes(search.toLowerCase()) &&
      !selectedOptions.find(s => s.name === opt.name)
    )
  })).filter(cat => cat.options.length > 0);

  const handleOptionClick = (option: CampervanOption) => {
    setSelectedOption(option);
    setDialogOpen(true);
  };

  const handleAddOption = (option: SelectedOption) => {
    onOptionsChange([...selectedOptions, option]);
  };

  const handleRemoveOption = (index: number) => {
    onOptionsChange(selectedOptions.filter((_, i) => i !== index));
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const popularOptions = PREDEFINED_OPTIONS.flatMap(cat => cat.options)
    .filter(opt => !selectedOptions.find(s => s.name === opt.name))
    .slice(0, 6);

  return (
    <div className="space-y-12">
      {/* Search Header */}
      <div className="flex flex-col items-center text-center space-y-4 max-w-xl mx-auto mb-8">
        <h3 className="text-2xl font-bold tracking-tight text-slate-900">
          Personnalisez votre offre
        </h3>
        <p className="text-slate-500 text-sm">
          Ajoutez des équipements inclus ou des options payantes pour augmenter vos revenus.
        </p>

        <div className="relative w-full mt-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <Input
            placeholder="Rechercher par exemple: 'GPS', 'Vélo'..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12 h-14 rounded-2xl border-slate-200 bg-white/50 backdrop-blur-sm focus:ring-primary/20 shadow-sm"
          />
        </div>
      </div>

      {/* Popular options */}
      {!search && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-primary rounded-full" />
              <h4 className="font-bold text-lg text-slate-800">Options populaires</h4>
            </div>
            <Badge variant="outline" className="text-xs text-slate-500 bg-white shadow-sm border-slate-100">
              Suggérées pour vous
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {popularOptions.map(option => (
              <button
                key={option.name}
                type="button"
                className="group flex items-center p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 text-left"
                onClick={() => handleOptionClick(option)}
              >
                <div className="w-14 h-14 bg-slate-50 rounded-xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                  {option.icon}
                </div>
                <div className="flex-1 ml-4">
                  <p className="font-bold text-slate-900 leading-tight mb-0.5">{option.name}</p>
                  <p className="text-xs text-slate-500 font-medium">
                    Suggéré: <span className="text-primary">{option.suggestedPrice}€</span>/jour
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                  <Plus className="h-4 w-4" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* All options by category */}
      {(search || expandedCategories.length > 0) && (
        <div className="space-y-2">
          <h3 className="font-semibold">Toutes les options</h3>
          {filteredOptions.map(category => (
            <Collapsible
              key={category.category}
              open={expandedCategories.includes(category.category)}
              onOpenChange={() => toggleCategory(category.category)}
            >
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-between">
                  <span className="font-medium">{category.category}</span>
                  <Badge variant="secondary">{category.options.length}</Badge>
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-2 pt-2">
                {category.options.map(option => (
                  <Button
                    key={option.name}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start gap-2"
                    onClick={() => handleOptionClick(option)}
                  >
                    <span>{option.icon}</span>
                    <span className="flex-1 text-left">{option.name}</span>
                    <Plus className="h-3 w-3" />
                  </Button>
                ))}
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      )}

      {!search && expandedCategories.length === 0 && (
        <Button
          variant="ghost"
          onClick={() => setExpandedCategories(PREDEFINED_OPTIONS.map(c => c.category))}
          className="w-full"
        >
          + Voir toutes les options ({PREDEFINED_OPTIONS.reduce((acc, cat) => acc + cat.options.filter(opt => !selectedOptions.find(s => s.name === opt.name)).length, 0)})
        </Button>
      )}

      {/* Selected options */}
      {selectedOptions.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">📦 Vos options ajoutées</h3>
            <Badge>{selectedOptions.length}</Badge>
          </div>
          <div className="grid gap-3">
            {selectedOptions.map((option, index) => (
              <OptionCard
                key={index}
                {...option}
                onRemove={() => handleRemoveOption(index)}
              />
            ))}
          </div>
        </div>
      )}

      <AddOptionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        option={selectedOption}
        onAdd={handleAddOption}
      />
    </div>
  );
};
