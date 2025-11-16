import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, LogOut } from "lucide-react";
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
      <div className={isMobile ? "w-full px-4 py-2" : "flex items-center gap-2"}>
        <span className="text-xs text-muted-foreground">
          {user?.email}
        </span>
      </div>
      <Button 
        variant="ghost"
        className={isMobile ? "w-full" : ""}
        onClick={() => {
          console.log("UserMenu - Dashboard button clicked, user:", user, "isOwner:", isOwner);
          handleAction(() => {
            console.log("UserMenu - Navigating to /dashboard");
            navigate("/dashboard");
          });
        }}
      >
        <LayoutDashboard className="h-4 w-4 mr-2" />
        {isOwner ? "Mon Espace" : "Mon Compte"}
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
