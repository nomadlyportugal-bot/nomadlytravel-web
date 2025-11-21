import { useUserAnalytics } from "@/hooks/useUserAnalytics";
import { Card } from "@/components/ui/card";
import { Clock, Eye, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface UserAnalyticsTabProps {
  userId: string;
}

export const UserAnalyticsTab = ({ userId }: UserAnalyticsTabProps) => {
  const { data: analytics, isLoading } = useUserAnalytics(userId);

  if (isLoading) {
    return <div className="text-muted-foreground">Chargement...</div>;
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <div className="space-y-6">
      {/* Statistiques globales */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-primary" />
            <p className="font-semibold">Temps total</p>
          </div>
          <p className="text-3xl font-bold">{formatDuration(analytics?.totalTime || 0)}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-5 h-5 text-primary" />
            <p className="font-semibold">Pages visitées</p>
          </div>
          <p className="text-3xl font-bold">{analytics?.pageVisits.length || 0}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <p className="font-semibold">Dernière visite</p>
          </div>
          <p className="text-sm">
            {analytics?.lastVisit
              ? format(new Date(analytics.lastVisit), "d MMM yyyy HH:mm", { locale: fr })
              : "Jamais"}
          </p>
        </Card>
      </div>

      {/* Pages les plus visitées */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">Pages les plus visitées</h3>
        <div className="space-y-2">
          {analytics?.pageVisits.slice(0, 5).map((page) => (
            <div key={page.page_url} className="flex items-center justify-between">
              <span className="text-sm">{page.page_url}</span>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{page.count} visites</span>
                <span>{formatDuration(page.total_duration)}</span>
              </div>
            </div>
          ))}
          {(!analytics?.pageVisits || analytics.pageVisits.length === 0) && (
            <p className="text-sm text-muted-foreground">Aucune donnée disponible</p>
          )}
        </div>
      </Card>

      {/* Historique récent */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">Historique récent</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {analytics?.recentPages.map((page, index) => (
            <div key={`${page.page_url}-${index}`} className="flex items-center justify-between text-sm">
              <span>{page.page_url}</span>
              <div className="flex items-center gap-4 text-muted-foreground">
                <span>{formatDuration(page.visit_duration)}</span>
                <span>{format(new Date(page.created_at), "HH:mm", { locale: fr })}</span>
              </div>
            </div>
          ))}
          {(!analytics?.recentPages || analytics.recentPages.length === 0) && (
            <p className="text-sm text-muted-foreground">Aucune donnée disponible</p>
          )}
        </div>
      </Card>
    </div>
  );
};
