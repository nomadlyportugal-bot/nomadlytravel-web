import { Check, Clock, FileText, FileSignature, LogIn, LogOut, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface TimelineStep {
  label: string;
  completed: boolean;
  date?: string;
  icon: React.ReactNode;
}

interface BookingTimelineProps {
  status: string;
  createdAt: string;
  contractGenerated?: boolean;
  contractSignedOwner?: string | null;
  contractSignedRenter?: string | null;
  checkInDate?: string | null;
  checkOutDate?: string | null;
}

export const BookingTimeline = ({
  status,
  createdAt,
  contractGenerated,
  contractSignedOwner,
  contractSignedRenter,
  checkInDate,
  checkOutDate,
}: BookingTimelineProps) => {
  const steps: TimelineStep[] = [
    {
      label: "Demande reçue",
      completed: true,
      date: createdAt,
      icon: <Clock className="h-4 w-4" />,
    },
    {
      label: "Confirmée",
      completed: status !== "pending",
      icon: <Check className="h-4 w-4" />,
    },
    {
      label: "Contrat généré",
      completed: !!contractGenerated,
      icon: <FileText className="h-4 w-4" />,
    },
    {
      label: "Signé (propriétaire)",
      completed: !!contractSignedOwner,
      date: contractSignedOwner || undefined,
      icon: <FileSignature className="h-4 w-4" />,
    },
    {
      label: "Signé (locataire)",
      completed: !!contractSignedRenter,
      date: contractSignedRenter || undefined,
      icon: <FileSignature className="h-4 w-4" />,
    },
    {
      label: "Check-in effectué",
      completed: !!checkInDate,
      date: checkInDate || undefined,
      icon: <LogIn className="h-4 w-4" />,
    },
    {
      label: "Check-out effectué",
      completed: !!checkOutDate,
      date: checkOutDate || undefined,
      icon: <LogOut className="h-4 w-4" />,
    },
    {
      label: "Terminée",
      completed: status === "completed",
      icon: <DollarSign className="h-4 w-4" />,
    },
  ];

  return (
    <div className="space-y-4">
      {steps.map((step, index) => (
        <div key={index} className="flex items-start gap-4">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              step.completed
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {step.icon}
          </div>
          <div className="flex-1">
            <p
              className={`font-medium ${
                step.completed ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              {step.label}
            </p>
            {step.date && (
              <p className="text-sm text-muted-foreground">
                {format(new Date(step.date), "d MMMM yyyy 'à' HH:mm", {
                  locale: fr,
                })}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
