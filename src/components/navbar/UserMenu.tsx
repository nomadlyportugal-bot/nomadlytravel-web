import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, LogOut, Settings } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePendingOwnerBookingsCount } from "@/hooks/usePendingOwnerBookings";
import { NotificationBell } from "./NotificationBell";
import type { User as SupabaseUser } from "@supabase/supabase-js";

interface UserMenuProps {
  user: SupabaseUser | null;
  isOwner: boolean;
  isMobile?: boolean;
  onActionClick?: () => void;
}

export const UserMenu = ({ user, isOwner, isMobile = false, onActionClick }: UserMenuProps) => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { data: pendingCount = 0 } = usePendingOwnerBookingsCount(user?.id);

  const handleAction = (action: () => void) => {
    console.log("UserMenu - handleAction called");
    action();
    onActionClick?.();
  };

  if (!user) {
    return (
      <>
        <Button 
          variant="ghost" 
          className={isMobile ? "w-full" : ""}
          onClick={() => handleAction(() => navigate("/auth"))}
        >
          Connexion
        </Button>
        <Button 
          className={isMobile ? "w-full" : ""}
          onClick={() => handleAction(() => navigate("/auth"))}
        >
          Commencer
        </Button>
      </>
    );
  }

  return (
    <>
      {!isMobile && <NotificationBell />}
      <Button 
        variant="ghost"
        className={isMobile ? "w-full relative" : "relative"}
        onClick={() => {
          handleAction(() => {
            navigate("/dashboard");
          });
        }}
      >
        <LayoutDashboard className="h-4 w-4 mr-2" />
        {isOwner ? "Mon Espace" : "Mon Compte"}
        {isOwner && pendingCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
            {pendingCount > 9 ? "9+" : pendingCount}
          </span>
        )}
      </Button>
      <Button 
        variant="ghost"
        className={isMobile ? "w-full" : ""}
        onClick={() => handleAction(() => navigate("/settings"))}
      >
        <Settings className="h-4 w-4 mr-2" />
        Paramètres
      </Button>
      <Button 
        variant="ghost"
        className={isMobile ? "w-full" : ""}
        onClick={() => handleAction(signOut)}
      >
        <LogOut className="h-4 w-4 mr-2" />
        Déconnexion
      </Button>
    </>
  );
};
