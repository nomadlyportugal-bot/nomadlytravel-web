import { Button } from "@/components/ui/button";
import { LayoutGrid, Map } from "lucide-react";

interface ViewToggleProps {
  view: "list" | "map";
  onViewChange: (view: "list" | "map") => void;
}

const ViewToggle = ({ view, onViewChange }: ViewToggleProps) => {
  return (
    <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
      <Button
        variant={view === "list" ? "default" : "ghost"}
        size="sm"
        onClick={() => onViewChange("list")}
        className="gap-2"
      >
        <LayoutGrid className="h-4 w-4" />
        <span className="hidden sm:inline">Liste</span>
      </Button>
      <Button
        variant={view === "map" ? "default" : "ghost"}
        size="sm"
        onClick={() => onViewChange("map")}
        className="gap-2"
      >
        <Map className="h-4 w-4" />
        <span className="hidden sm:inline">Carte</span>
      </Button>
    </div>
  );
};

export default ViewToggle;
