import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, RotateCcw } from "lucide-react";

interface ActiveFilter {
  key: string;
  label: string;
  value: string;
}

interface ActiveFiltersProps {
  filters: ActiveFilter[];
  onRemove: (key: string) => void;
  onClearAll: () => void;
  resultCount: number;
}

const ActiveFilters = ({ filters, onRemove, onClearAll, resultCount }: ActiveFiltersProps) => {
  if (filters.length === 0) {
    return (
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{resultCount}</span> camping-car{resultCount > 1 ? 's' : ''} trouvé{resultCount > 1 ? 's' : ''}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4 p-3 bg-muted/50 rounded-lg">
      <span className="text-sm text-muted-foreground mr-2">
        <span className="font-semibold text-foreground">{resultCount}</span> résultat{resultCount > 1 ? 's' : ''} :
      </span>
      
      {filters.map((filter) => (
        <Badge
          key={filter.key}
          variant="secondary"
          className="pl-3 pr-1 py-1.5 flex items-center gap-1 hover:bg-secondary/80 transition-colors"
        >
          <span className="text-xs font-medium">{filter.label}: {filter.value}</span>
          <button
            onClick={() => onRemove(filter.key)}
            className="ml-1 p-0.5 rounded-full hover:bg-muted-foreground/20 transition-colors"
            aria-label={`Supprimer le filtre ${filter.label}`}
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      
      <Button
        variant="ghost"
        size="sm"
        onClick={onClearAll}
        className="text-xs text-muted-foreground hover:text-foreground ml-2"
      >
        <RotateCcw className="h-3 w-3 mr-1" />
        Effacer tout
      </Button>
    </div>
  );
};

export default ActiveFilters;
