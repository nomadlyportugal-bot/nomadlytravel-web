import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar, Home, BookOpen, MessageSquare, Shield } from "lucide-react";

interface Activity {
  id: string;
  type: "signup" | "campervan" | "booking" | "post" | "role";
  date: string;
  description: string;
}

interface UserActivityTimelineProps {
  activities: Activity[];
}

export const UserActivityTimeline = ({ activities }: UserActivityTimelineProps) => {
  const getIcon = (type: Activity["type"]) => {
    switch (type) {
      case "signup":
        return Calendar;
      case "campervan":
        return Home;
      case "booking":
        return BookOpen;
      case "post":
        return MessageSquare;
      case "role":
        return Shield;
    }
  };

  const getColor = (type: Activity["type"]) => {
    switch (type) {
      case "signup":
        return "bg-blue-500";
      case "campervan":
        return "bg-green-500";
      case "booking":
        return "bg-purple-500";
      case "post":
        return "bg-yellow-500";
      case "role":
        return "bg-red-500";
    }
  };

  if (activities.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Aucune activité récente
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {activities.map((activity, index) => {
        const Icon = getIcon(activity.type);
        const color = getColor(activity.type);

        return (
          <div key={activity.id} className="flex gap-4">
            <div className="relative flex flex-col items-center">
              <div className={`${color} p-2 rounded-full`}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              {index < activities.length - 1 && (
                <div className="w-0.5 h-full bg-border mt-2" />
              )}
            </div>
            <div className="flex-1 pb-4">
              <p className="font-medium">{activity.description}</p>
              <p className="text-sm text-muted-foreground">
                {format(new Date(activity.date), "d MMMM yyyy 'à' HH:mm", { locale: fr })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
