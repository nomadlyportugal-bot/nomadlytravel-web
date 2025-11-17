import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminUser } from "@/hooks/useAdminUsers";
import { UserRoleManager } from "./UserRoleManager";
import { UserActivityTimeline } from "./UserActivityTimeline";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Mail, Phone, Globe, DollarSign, Calendar, Home, BookOpen, MessageSquare, Star } from "lucide-react";

interface UserDetailDialogProps {
  user: AdminUser | null;
  isOpen: boolean;
  onClose: () => void;
}

export const UserDetailDialog = ({ user, isOpen, onClose }: UserDetailDialogProps) => {
  if (!user) return null;

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin":
        return "destructive";
      case "owner":
        return "default";
      case "moderator":
        return "outline";
      default:
        return "secondary";
    }
  };

  // Mock activity data - would be fetched from DB in production
  const activities = [
    {
      id: "1",
      type: "signup" as const,
      date: user.created_at || new Date().toISOString(),
      description: "Inscription sur la plateforme",
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Détails de l'utilisateur</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* User Header */}
          <div className="flex items-start gap-4">
            <Avatar className="w-20 h-20">
              <AvatarImage src={user.avatar_url || ""} />
              <AvatarFallback>
                {user.first_name?.[0]}
                {user.last_name?.[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">
                {user.first_name} {user.last_name}
              </h2>
              <div className="flex flex-wrap gap-2 mt-2">
                {user.roles.map((role) => (
                  <Badge key={role} variant={getRoleBadgeVariant(role)}>
                    {role}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="info" className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="info" className="flex-1">
                Informations
              </TabsTrigger>
              <TabsTrigger value="roles" className="flex-1">
                Rôles
              </TabsTrigger>
              <TabsTrigger value="stats" className="flex-1">
                Statistiques
              </TabsTrigger>
              <TabsTrigger value="activity" className="flex-1">
                Activité
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {user.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{user.email}</p>
                    </div>
                  </div>
                )}
                {user.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Téléphone</p>
                      <p className="font-medium">{user.phone}</p>
                    </div>
                  </div>
                )}
                {user.preferred_language && (
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Langue</p>
                      <p className="font-medium">{user.preferred_language.toUpperCase()}</p>
                    </div>
                  </div>
                )}
                {user.preferred_currency && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Devise</p>
                      <p className="font-medium">{user.preferred_currency}</p>
                    </div>
                  </div>
                )}
                {user.created_at && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Inscription</p>
                      <p className="font-medium">
                        {format(new Date(user.created_at), "d MMMM yyyy", { locale: fr })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              {user.bio && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Bio</p>
                  <p className="text-sm">{user.bio}</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="roles">
              <UserRoleManager
                userId={user.id}
                userEmail={user.email}
                currentRoles={user.roles}
                onClose={onClose}
              />
            </TabsContent>

            <TabsContent value="stats" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Home className="w-5 h-5 text-primary" />
                    <p className="font-semibold">Camping-cars</p>
                  </div>
                  <p className="text-3xl font-bold">{user.campervansCount}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <p className="font-semibold">Réservations</p>
                  </div>
                  <p className="text-3xl font-bold">{user.bookingsCount}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-5 h-5 text-primary" />
                    <p className="font-semibold">Posts</p>
                  </div>
                  <p className="text-3xl font-bold">{user.postsCount}</p>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    <p className="font-semibold">Revenus</p>
                  </div>
                  <p className="text-3xl font-bold">{user.totalRevenue.toFixed(0)}€</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="activity">
              <UserActivityTimeline activities={activities} />
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
};
