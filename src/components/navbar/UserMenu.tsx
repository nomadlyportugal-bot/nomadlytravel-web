import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Building2, User, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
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

  const handleAction = (action: () => void) => {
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
      {isOwner && (
        <Button 
          variant="outline"
          className={isMobile ? "w-full" : ""}
          onClick={() => handleAction(() => navigate("/owner-dashboard"))}
        >
          <Building2 className="h-4 w-4 mr-2" />
          Dashboard Pro
        </Button>
      )}
      <Button 
        variant="ghost"
        className={isMobile ? "w-full" : ""}
        onClick={() => handleAction(() => navigate("/dashboard"))}
      >
        <User className="h-4 w-4 mr-2" />
        Mon Compte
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
