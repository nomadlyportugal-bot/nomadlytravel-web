import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { UserCircle, LogOut, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePendingOwnerBookingsCount } from "@/hooks/usePendingOwnerBookings";
import { NotificationBell } from "./NotificationBell";
import { useProfile } from "@/hooks/useProfile";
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
  const { profile } = useProfile(user?.id);

  const isProfileComplete = profile?.first_name && profile?.phone;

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
      {!isMobile && <NotificationBell />}
      <Button
        variant="ghost"
        size={isMobile ? "default" : "icon"}
        className={isMobile ? "w-full relative justify-start" : "relative rounded-full"}
        title={isOwner ? "Mon Espace" : "Mon Compte"}
        onClick={() => {
          handleAction(() => {
            navigate("/dashboard");
          });
        }}
      >
        <UserCircle className={`h-6 w-6 ${isMobile ? "mr-2" : ""}`} />
        {isMobile && (isOwner ? "Mon Espace" : "Mon Compte")}
        {isOwner && pendingCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
            {pendingCount > 9 ? "9+" : pendingCount}
          </span>
        )}
        {user && !isProfileComplete && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 border-2 border-white rounded-full h-3 w-3 animate-pulse" title="Profil incomplet" />
        )}
      </Button>
    </>
  );
};
