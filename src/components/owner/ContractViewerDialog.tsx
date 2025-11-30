import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ContractViewer } from "./ContractViewer";
import { useRentalContracts } from "@/hooks/useRentalContracts";

interface ContractViewerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookingId: string | undefined;
}

export const ContractViewerDialog = ({ 
  open, 
  onOpenChange, 
  bookingId 
}: ContractViewerDialogProps) => {
  const { data: contracts, isLoading } = useRentalContracts(bookingId);
  const contract = contracts?.[0];

  const handleDownload = () => {
    if (contract?.contract_pdf_url) {
      window.open(contract.contract_pdf_url, '_blank');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Contrat de location</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="py-8 text-center text-muted-foreground">
            Chargement du contrat...
          </div>
        ) : contract ? (
          <ContractViewer contract={contract} onDownload={handleDownload} />
        ) : (
          <div className="py-8 text-center text-muted-foreground">
            Aucun contrat trouvé
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
