import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ArrowRight, Clock, Calendar, ChevronLeft, Share2, Bookmark, User } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";
import type { Guide } from "@/hooks/useGuides";
import ReactMarkdown from "react-markdown";

const GuideDetail = () => {
  const { id } = useParams<{ id: string }>();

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

  const { data: allGuides } = useQuery({
    queryKey: ['guides', 'published', 'navigation'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guides')
        .select('id, title, display_order, image_url, excerpt, category')
        .eq('is_published', true)
        .order('display_order', { ascending: true });

      if (error) throw error;
      return data;
    },
  });

  const currentIndex = allGuides?.findIndex(g => g.id === id) ?? -1;
  const prevGuide = currentIndex > 0 ? allGuides?.[currentIndex - 1] : null;
  const nextGuide = currentIndex >= 0 && currentIndex < (allGuides?.length ?? 0) - 1
    ? allGuides?.[currentIndex + 1]
    : null;

  const suggestedGuides = allGuides?.filter(g => g.id !== id).slice(0, 3);

  const handleShare = async () => {
    try {
      await navigator.share({
        title: guide?.title,
        text: guide?.excerpt,
        url: window.location.href,
      });
    } catch {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Lien copié dans le presse-papiers");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
          <div className="container mx-auto px-4 py-12">
            <Skeleton className="h-8 w-32 mb-8" />
            <Skeleton className="h-80 w-full rounded-2xl mb-8" />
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
        <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))] flex items-center justify-center">
          <div className="text-center px-4">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
              <ChevronLeft className="h-12 w-12 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold mb-4">Guide non trouvé</h1>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Ce guide n'existe pas ou n'est plus disponible.
            </p>
            <Button asChild>
              <Link to="/guides">Retour aux guides</Link>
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
      "name": "Nomadly"
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEOHead
        title={`${guide.title} | Nomadly`}
        description={guide.excerpt}
        keywords={`${guide.category}, camping-car, Portugal, location, guide`}
        canonicalUrl={`/guides/${guide.id}`}
        ogImage={guide.image_url || undefined}
        structuredData={structuredData}
      />
      <Navbar />

      <main className="flex-1 pt-[calc(4rem+env(safe-area-inset-top,0px))] md:pt-[calc(5rem+env(safe-area-inset-top,0px))]">
        {/* Hero */}
        <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
          <img
            src={guide.image_url || "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=1200"}
            alt={guide.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />

          {/* Back button */}
          <div className="absolute top-6 left-6">
            <Button variant="secondary" size="sm" className="backdrop-blur-sm bg-background/80" asChild>
              <Link to="/guides">
                <ChevronLeft className="mr-1 h-4 w-4" />
                Guides
              </Link>
            </Button>
          </div>

          {/* Hero content */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
            <div className="container mx-auto max-w-4xl">
              <Badge className="mb-4">{guide.category}</Badge>
              <h1 className="text-3xl md:text-5xl font-bold mb-4 text-foreground">
                {guide.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>Équipe Nomadly</span>
                </div>
                {guide.read_time && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{guide.read_time}</span>
                  </div>
                )}
                {guide.created_at && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{format(new Date(guide.created_at), "d MMMM yyyy", { locale: fr })}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <article className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            {/* Actions */}
            <div className="flex items-center justify-end gap-2 mb-8">
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Partager
              </Button>
              <Button variant="outline" size="sm">
                <Bookmark className="h-4 w-4 mr-2" />
                Sauvegarder
              </Button>
            </div>

            {/* Excerpt */}
            <p className="text-xl text-muted-foreground mb-10 leading-relaxed font-medium border-l-4 border-primary pl-6">
              {guide.excerpt}
            </p>

            {/* Content */}
            <div className="prose prose-lg dark:prose-invert max-w-none prose-headings:text-foreground prose-p:text-foreground/90 prose-strong:text-foreground prose-li:text-foreground/90">
              <ReactMarkdown
                components={{
                  h1: ({ children }) => <h1 className="text-3xl font-bold mt-8 mb-4">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-2xl font-semibold mt-6 mb-3 border-b pb-2">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-xl font-semibold mt-4 mb-2">{children}</h3>,
                  p: ({ children }) => <p className="text-foreground/90 leading-relaxed mb-4 text-lg">{children}</p>,
                  ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-2">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-2">{children}</ol>,
                  li: ({ children }) => <li className="text-foreground/90">{children}</li>,
                  strong: ({ children }) => <strong className="font-bold text-foreground">{children}</strong>,
                  em: ({ children }) => <em className="italic">{children}</em>,
                  a: ({ href, children }) => (
                    <a href={href} className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                      {children}
                    </a>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground my-4">
                      {children}
                    </blockquote>
                  ),
                  img: ({ src, alt }) => (
                    <figure className="my-6">
                      <img
                        src={src}
                        alt={alt || ''}
                        className="w-full rounded-xl shadow-lg"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      {alt && (
                        <figcaption className="text-center text-sm text-muted-foreground mt-2">
                          {alt}
                        </figcaption>
                      )}
                    </figure>
                  ),
                }}
              >
                {guide.content.join("\n\n")}
              </ReactMarkdown>
            </div>

            {/* Navigation */}
            <div className="mt-16 pt-8 border-t">
              <h3 className="text-lg font-semibold mb-4">Continuer la lecture</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {prevGuide ? (
                  <Link
                    to={`/guides/${prevGuide.id}`}
                    className="group p-4 rounded-xl border hover:border-primary/50 hover:bg-muted/50 transition-all"
                  >
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <ArrowLeft className="h-4 w-4" />
                      <span>Article précédent</span>
                    </div>
                    <p className="font-medium group-hover:text-primary transition-colors line-clamp-2">
                      {prevGuide.title}
                    </p>
                  </Link>
                ) : (
                  <div />
                )}
                {nextGuide ? (
                  <Link
                    to={`/guides/${nextGuide.id}`}
                    className="group p-4 rounded-xl border hover:border-primary/50 hover:bg-muted/50 transition-all text-right"
                  >
                    <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground mb-2">
                      <span>Article suivant</span>
                      <ArrowRight className="h-4 w-4" />
                    </div>
                    <p className="font-medium group-hover:text-primary transition-colors line-clamp-2">
                      {nextGuide.title}
                    </p>
                  </Link>
                ) : (
                  <div />
                )}
              </div>
            </div>

            {/* Suggested guides */}
            {suggestedGuides && suggestedGuides.length > 0 && (
              <div className="mt-16 pt-8 border-t">
                <h3 className="text-xl font-bold mb-6">Autres guides à découvrir</h3>
                <div className="grid md:grid-cols-3 gap-6">
                  {suggestedGuides.map((suggestedGuide) => (
                    <Link
                      key={suggestedGuide.id}
                      to={`/guides/${suggestedGuide.id}`}
                      className="group"
                    >
                      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                        <div className="relative h-32 overflow-hidden">
                          <img
                            src={suggestedGuide.image_url || "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=400"}
                            alt={suggestedGuide.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <Badge className="absolute top-2 left-2 text-xs">{suggestedGuide.category}</Badge>
                        </div>
                        <div className="p-4">
                          <h4 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                            {suggestedGuide.title}
                          </h4>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="mt-16 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-8 md:p-12 text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-4">Prêt à partir à l'aventure ?</h2>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                Découvrez notre flotte de camping-cars et réservez votre véhicule pour votre prochain road trip au Portugal
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="w-full sm:w-auto" asChild>
                  <Link to="/campervans">Voir les camping-cars</Link>
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto" asChild>
                  <Link to="/guides">Tous les guides</Link>
                </Button>
              </div>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default GuideDetail;
