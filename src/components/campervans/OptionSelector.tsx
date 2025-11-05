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
    <div className="space-y-6">
      <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <p className="text-sm text-muted-foreground">
          🎁 Proposez des options à vos locataires (gratuites ou avec supplément)
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="🔍 Rechercher une option..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Popular options */}
      {!search && (
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Badge variant="secondary">Populaires</Badge>
            Options les plus demandées
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {popularOptions.map(option => (
              <Button
                key={option.name}
                variant="outline"
                className="h-auto p-4 justify-start gap-3 hover:border-primary hover:bg-primary/5"
                onClick={() => handleOptionClick(option)}
              >
                <span className="text-2xl">{option.icon}</span>
                <div className="flex-1 text-left">
                  <p className="font-medium">{option.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Suggéré: {option.suggestedPrice}€/jour
                  </p>
                </div>
                <Plus className="h-4 w-4 shrink-0" />
              </Button>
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
