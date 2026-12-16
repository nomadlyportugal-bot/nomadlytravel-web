import { Link } from "react-router-dom";
import { usePublishedGuides } from "@/hooks/useGuides";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const LatestGuides = () => {
  const { data: guides, isLoading } = usePublishedGuides();
  const latestGuides = guides?.slice(0, 3);

  if (isLoading) {
    return (
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 flex justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  if (!latestGuides || latestGuides.length === 0) return null;

  return (
    <section className="py-20 bg-slate-50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <Badge className="mb-4 bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none px-4 py-1">Guide de Voyage</Badge>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 leading-tight">
              Nos derniers <span className="text-emerald-600">conseils d'experts</span> pour votre road trip.
            </h2>
          </div>
          <Button variant="ghost" className="group text-emerald-600 font-bold gap-2 p-0 hover:bg-transparent" asChild>
            <Link to="/guides">
              Voir tous les articles <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {latestGuides.map((guide) => (
            <Link key={guide.id} to={`/guides/${guide.slug}`} className="group h-full">
              <Card className="overflow-hidden h-full border-none shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-emerald-900/10 transition-all duration-500 rounded-3xl bg-white border border-slate-100">
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={guide.image_url || "/placeholder.svg"}
                    alt={guide.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement;
                      if (img.src !== "/placeholder.svg") {
                        img.src = "/placeholder.svg";
                      }
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <Badge className="absolute top-4 left-4 bg-white/90 backdrop-blur-md text-slate-900 border-none shadow-lg">
                    {guide.category}
                  </Badge>
                </div>
                <CardContent className="p-8">
                  <div className="flex items-center gap-3 text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                    <Clock className="h-4 w-4 text-emerald-500" />
                    <span>{guide.read_time} de lecture</span>
                  </div>
                  <h3 className="font-black text-xl mb-4 line-clamp-2 group-hover:text-emerald-600 transition-colors leading-snug">
                    {guide.title}
                  </h3>
                  <p className="text-slate-500 text-sm line-clamp-3 leading-relaxed mb-6">
                    {guide.excerpt}
                  </p>
                  <div className="flex items-center text-emerald-600 font-bold text-sm gap-2 opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all duration-500">
                    Lire la suite <ArrowRight className="w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LatestGuides;
