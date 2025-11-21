import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Clock, Users, Eye, TrendingUp } from "lucide-react";

export const UserAnalyticsDashboard = () => {
  const { data: stats } = useQuery({
    queryKey: ["platform-analytics"],
    queryFn: async () => {
      // Get total analytics data
      const { data: analytics, error } = await supabase
        .from("user_analytics")
        .select("*");

      if (error) throw error;

      const totalTime = analytics?.reduce((sum, a) => sum + (a.visit_duration || 0), 0) || 0;
      const uniqueUsers = new Set(analytics?.map((a) => a.user_id)).size;
      const uniqueSessions = new Set(analytics?.map((a) => a.session_id)).size;

      // Group by page
      const pageMap = new Map<string, { count: number; duration: number }>();
      analytics?.forEach((a) => {
        const current = pageMap.get(a.page_url) || { count: 0, duration: 0 };
        pageMap.set(a.page_url, {
          count: current.count + 1,
          duration: current.duration + (a.visit_duration || 0),
        });
      });

      const topPages = Array.from(pageMap.entries())
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      return {
        totalTime,
        uniqueUsers,
        uniqueSessions,
        topPages,
        avgSessionDuration: uniqueSessions > 0 ? totalTime / uniqueSessions : 0,
      };
    },
  });

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <div className="space-y-6">
      {/* Statistiques globales */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-primary" />
            <p className="font-semibold">Utilisateurs uniques</p>
          </div>
          <p className="text-3xl font-bold">{stats?.uniqueUsers || 0}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <p className="font-semibold">Sessions</p>
          </div>
          <p className="text-3xl font-bold">{stats?.uniqueSessions || 0}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-primary" />
            <p className="font-semibold">Temps moyen/session</p>
          </div>
          <p className="text-2xl font-bold">
            {formatDuration(stats?.avgSessionDuration || 0)}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-5 h-5 text-primary" />
            <p className="font-semibold">Pages vues</p>
          </div>
          <p className="text-3xl font-bold">
            {stats?.topPages.reduce((sum, p) => sum + p.count, 0) || 0}
          </p>
        </Card>
      </div>

      {/* Graphique des pages les plus visitées */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Pages les plus visitées</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={stats?.topPages || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="hsl(var(--primary))" name="Visites" />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
};
