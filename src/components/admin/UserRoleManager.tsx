import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useUserRoles } from "@/hooks/useUserRoles";
import { Shield, Crown, User, Flag } from "lucide-react";

interface UserRoleManagerProps {
  userId: string;
  userEmail?: string;
  currentRoles: string[];
  onClose?: () => void;
}

const ROLES = [
  { value: "user", label: "User", icon: User, color: "bg-blue-500", description: "Utilisateur standard" },
  { value: "owner", label: "Owner", icon: Crown, color: "bg-green-500", description: "Propriétaire de camping-car" },
  { value: "moderator", label: "Moderator", icon: Flag, color: "bg-orange-500", description: "Modérateur de contenu" },
  { value: "admin", label: "Admin", icon: Shield, color: "bg-red-500", description: "Administrateur système" },
];

export const UserRoleManager = ({ userId, userEmail, currentRoles, onClose }: UserRoleManagerProps) => {
  const { addRole, removeRole } = useUserRoles();
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    role: string;
    action: "add" | "remove";
  }>({ isOpen: false, role: "", action: "add" });

  const handleRoleToggle = (role: string, isEnabled: boolean) => {
    if (role === "admin" && userEmail !== "salomon.franck.84@gmail.com") {
      alert("Seul salomon.franck.84@gmail.com peut avoir le rôle Admin");
      return;
    }

    setConfirmDialog({
      isOpen: true,
      role,
      action: isEnabled ? "add" : "remove",
    });
  };

  const confirmAction = () => {
    if (confirmDialog.action === "add") {
      addRole.mutate({ userId, role: confirmDialog.role });
    } else {
      removeRole.mutate({ userId, role: confirmDialog.role });
    }
    setConfirmDialog({ isOpen: false, role: "", action: "add" });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {ROLES.map((role) => {
          const hasRole = currentRoles.includes(role.value);
          const RoleIcon = role.icon;
          const isAdminRole = role.value === "admin";
          const isAdminRestricted = isAdminRole && userEmail !== "salomon.franck.84@gmail.com";

          return (
            <div key={role.value} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${role.color} bg-opacity-10`}>
                  <RoleIcon className={`w-5 h-5 ${role.color.replace("bg-", "text-")}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`role-${role.value}`} className="font-semibold">
                      {role.label}
                    </Label>
                    {isAdminRestricted && (
                      <Badge variant="outline" className="text-xs">
                        Restreint
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                </div>
              </div>
              <Switch
                id={`role-${role.value}`}
                checked={hasRole}
                onCheckedChange={(checked) => handleRoleToggle(role.value, checked)}
                disabled={isAdminRestricted || addRole.isPending || removeRole.isPending}
              />
            </div>
          );
        })}
      </div>

      <AlertDialog open={confirmDialog.isOpen} onOpenChange={(open) => !open && setConfirmDialog({ ...confirmDialog, isOpen: false })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmDialog.action === "add" ? "Ajouter" : "Retirer"} le rôle
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir {confirmDialog.action === "add" ? "attribuer" : "retirer"} le rôle{" "}
              <strong>{ROLES.find((r) => r.value === confirmDialog.role)?.label}</strong> {confirmDialog.action === "add" ? "à" : "de"} cet utilisateur ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmAction}>Confirmer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
