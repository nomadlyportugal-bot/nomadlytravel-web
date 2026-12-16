import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { UserCircle, LogOut, AlertCircle, Settings } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePendingOwnerBookingsCount } from "@/hooks/usePendingOwnerBookings";
import { NotificationBell } from "./NotificationBell";
import { useProfile } from "@/hooks/useProfile";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

  if (isMobile) {
    return (
      <div className="flex flex-col gap-3 w-full">
        <Button
          variant="outline"
          className="w-full justify-start h-12 text-sm font-semibold rounded-xl"
          onClick={() => handleAction(() => navigate("/family"))}
        >
          <UserCircle className="h-5 w-5 mr-3 text-slate-500" />
          Mon Profil & Famille
        </Button>
        
        <Button
          variant="outline"
          className="w-full justify-start h-12 text-sm font-semibold rounded-xl"
          onClick={() => handleAction(() => navigate("/settings"))}
        >
          <UserCircle className="h-5 w-5 mr-3 text-primary" />
          Paramètres du profil & RGPD
        </Button>
        
        <Button
          variant="ghost"
          className="w-full justify-start h-12 text-sm font-semibold text-destructive hover:text-destructive hover:bg-destructive/5 rounded-xl mt-2"
          onClick={() => handleAction(async () => {
            await signOut();
            navigate("/");
          })}
        >
          <LogOut className="h-5 w-5 mr-3" />
          Déconnexion
        </Button>
      </div>
    );
  }

  return (
    <>
      {!isMobile && <NotificationBell />}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full"
            title={isOwner ? "Mon Espace" : "Mon Compte"}
          >
            <UserCircle className="h-6 w-6" />
            {isOwner && pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                {pendingCount > 9 ? "9+" : pendingCount}
              </span>
            )}
            {user && !isProfileComplete && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 border-2 border-white rounded-full h-3 w-3 animate-pulse" title="Profil incomplet" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-[105]">
          <DropdownMenuItem
            className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-lg hover:bg-slate-50 cursor-pointer text-slate-700"
            onClick={() => navigate("/dashboard")}
          >
            <UserCircle className="h-4 w-4 text-slate-500" />
            {isOwner ? "Mon Espace Propriétaire" : "Mon Compte Voyageur"}
          </DropdownMenuItem>
          <DropdownMenuItem
            className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-lg hover:bg-slate-50 cursor-pointer text-slate-700"
            onClick={() => navigate("/settings")}
          >
            <Settings className="h-4 w-4 text-primary" />
            Paramètres & RGPD
          </DropdownMenuItem>
          <div className="h-px bg-slate-100 my-1.5" />
          <DropdownMenuItem
            className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-lg text-destructive hover:text-destructive hover:bg-destructive/5 cursor-pointer"
            onClick={async () => {
              await signOut();
              navigate("/");
            }}
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
