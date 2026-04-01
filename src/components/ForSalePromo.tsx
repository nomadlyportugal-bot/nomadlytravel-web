
import { Button } from "@/components/ui/button";
import { Tag, ArrowRight, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

const ForSalePromo = () => {
    return (
        <section className="py-12 bg-muted/30 border-y">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 bg-white p-8 rounded-2xl shadow-sm border border-border/50">
                    <div className="space-y-4 max-w-2xl">
                        <div className="inline-flex items-center gap-2 text-green-600 font-semibold text-sm uppercase tracking-wide">
                            <Tag className="w-4 h-4" />
                            <span>Nouveau Service</span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-bold">
                            Testez en location, <span className="text-primary">Achetez en confiance</span>
                        </h2>
                        <p className="text-muted-foreground">
                            Certains de nos camping-cars sont maintenant disponibles à la vente !
                            Louez-le pour un week-end, essayez-le en conditions réelles, et si c'est le coup de cœur, faites une offre.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 shrink-0">
                        <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/5" asChild>
                            <Link to="/campervans?type=for_sale">
                                <ShoppingBag className="w-4 h-4 mr-2" />
                                Voir les véhicules à vendre
                            </Link>
                        </Button>
                        <Button size="lg" asChild>
                            <Link to="/add-campervan">
                                Vendre mon véhicule
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ForSalePromo;
