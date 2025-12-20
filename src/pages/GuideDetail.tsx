import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ArrowRight, Clock, Calendar, ChevronLeft } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import type { Guide } from "@/hooks/useGuides";

const GuideDetail = () => {
  const { id } = useParams<{ id: string }>();

  // Fetch current guide
  const { data: guide, isLoading } = useQuery({
    queryKey: ['guide', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guides')
        .select('*')
        .eq('id', id)
        .eq('is_published', true)
        .single();

      if (error) throw error;
      return data as Guide;
    },
    enabled: !!id,
  });

  // Fetch all published guides for navigation
  const { data: allGuides } = useQuery({
    queryKey: ['guides', 'published', 'navigation'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guides')
        .select('id, title, display_order')
        .eq('is_published', true)
        .order('display_order', { ascending: true });

      if (error) throw error;
      return data;
    },
  });

  // Find previous and next guides
  const currentIndex = allGuides?.findIndex(g => g.id === id) ?? -1;
  const prevGuide = currentIndex > 0 ? allGuides?.[currentIndex - 1] : null;
  const nextGuide = currentIndex >= 0 && currentIndex < (allGuides?.length ?? 0) - 1 
    ? allGuides?.[currentIndex + 1] 
    : null;

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-20">
          <div className="container mx-auto px-4 py-12">
            <Skeleton className="h-8 w-32 mb-8" />
            <Skeleton className="h-64 w-full rounded-xl mb-8" />
            <Skeleton className="h-12 w-3/4 mb-4" />
            <Skeleton className="h-6 w-1/2 mb-8" />
            <div className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!guide) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-20">
          <div className="container mx-auto px-4 py-12 text-center">
            <h1 className="text-2xl font-bold mb-4">Guide non trouvé</h1>
            <p className="text-muted-foreground mb-8">
              Ce guide n'existe pas ou n'est plus disponible.
            </p>
            <Button asChild>
              <Link to="/guides">
                <ChevronLeft className="mr-2 h-4 w-4" />
                Retour aux guides
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": guide.title,
    "description": guide.excerpt,
    "image": guide.image_url,
    "datePublished": guide.created_at,
    "dateModified": guide.updated_at,
    "author": {
      "@type": "Organization",
      "name": "Nomadly"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Nomadly",
      "logo": {
        "@type": "ImageObject",
        "url": "https://nomadly.guestalgarve.com/logo.png"
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title={`${guide.title} | Nomadly`}
        description={guide.excerpt}
        keywords={`${guide.category}, camping-car, Portugal, location, guide`}
        canonicalUrl={`/guides/${guide.id}`}
        ogImage={guide.image_url || undefined}
        structuredData={structuredData}
      />
      <Navbar />
      <main className="flex-1 pt-20">
        {/* Hero Image */}
        <div className="relative h-64 md:h-96 overflow-hidden">
          <img
            src={guide.image_url || "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=1200"}
            alt={guide.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
            <div className="container mx-auto">
              <Button variant="ghost" size="sm" className="mb-4" asChild>
                <Link to="/guides">
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Retour aux guides
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <article className="container mx-auto px-4 py-12">
          <div className="max-w-3xl mx-auto">
            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <Badge variant="secondary">{guide.category}</Badge>
              {guide.read_time && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{guide.read_time}</span>
                </div>
              )}
              {guide.created_at && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {format(new Date(guide.created_at), "d MMMM yyyy", { locale: fr })}
                  </span>
                </div>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-bold mb-6">{guide.title}</h1>

            {/* Excerpt */}
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              {guide.excerpt}
            </p>

            {/* Content paragraphs */}
            <div className="prose prose-lg dark:prose-invert max-w-none">
              {guide.content.map((paragraph, idx) => (
                <p key={idx} className="text-foreground/90 leading-relaxed mb-6">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Navigation between guides */}
            <div className="mt-16 pt-8 border-t">
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                {prevGuide ? (
                  <Button variant="outline" className="flex-1 justify-start" asChild>
                    <Link to={`/guides/${prevGuide.id}`}>
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      <span className="truncate">{prevGuide.title}</span>
                    </Link>
                  </Button>
                ) : (
                  <div className="flex-1" />
                )}
                {nextGuide ? (
                  <Button variant="outline" className="flex-1 justify-end" asChild>
                    <Link to={`/guides/${nextGuide.id}`}>
                      <span className="truncate">{nextGuide.title}</span>
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <div className="flex-1" />
                )}
              </div>
            </div>

            {/* CTA */}
            <div className="mt-12 bg-primary/5 rounded-xl p-8 text-center">
              <h2 className="text-2xl font-bold mb-4">Prêt à partir à l'aventure ?</h2>
              <p className="text-muted-foreground mb-6">
                Découvrez notre flotte de camping-cars et réservez votre véhicule dès maintenant
              </p>
              <Button size="lg" asChild>
                <Link to="/campervans">Voir les camping-cars disponibles</Link>
              </Button>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default GuideDetail;
