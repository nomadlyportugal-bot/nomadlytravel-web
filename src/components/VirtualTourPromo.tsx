
import { Button } from "@/components/ui/button";
import { Scan, Box, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";

const VirtualTourPromo = () => {
    return (
        <section className="py-16 bg-gradient-to-r from-primary/10 via-primary/5 to-background overflow-hidden relative">
            <div className="container mx-auto px-4">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6 animate-fade-in relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-medium text-sm">
                            <Scan className="w-4 h-4" />
                            <span>Nouveauté Exclusivité Nomadly</span>
                        </div>

                        <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                            Visitez avant de louer <br />
                            <span className="text-primary">en 3D Immersive</span>
                        </h2>

                        <p className="text-lg text-muted-foreground">
                            Ne prenez plus de risques. Grâce à notre technologie de scan 3D/LiDAR intégrée, visitez virtuellement chaque recoin du véhicule comme si vous y étiez.
                        </p>

                        <div className="grid sm:grid-cols-2 gap-6 pt-4">
                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-xl bg-background shadow-sm flex items-center justify-center shrink-0">
                                    <Smartphone className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Scan Mobile</h3>
                                    <p className="text-sm text-muted-foreground">Les propriétaires scannent leur véhicule en quelques minutes via l'app.</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-xl bg-background shadow-sm flex items-center justify-center shrink-0">
                                    <Box className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1">Immersion Totale</h3>
                                    <p className="text-sm text-muted-foreground">Déplacez-vous à l'intérieur, vérifiez l'agencement et les équipements.</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 pt-6">
                            <Button size="lg" className="gap-2" asChild>
                                <Link to="/campervans">
                                    Voir les véhicules 3D
                                    <Scan className="w-4 h-4" />
                                </Link>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <Link to="/add-campervan">
                                    Scanner mon véhicule
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="relative h-64 sm:h-80 lg:h-[500px] rounded-2xl overflow-hidden shadow-2xl border bg-background/50 backdrop-blur">
                        {/* Simulation d'interface de scan ou vidéo placeholder */}
                        <div className="absolute inset-0 bg-muted/50 flex items-center justify-center group cursor-pointer">
                            <div className="relative w-full h-full">
                                <img
                                    src="https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?q=80&w=2670&auto=format&fit=crop"
                                    alt="Intérieur Camping Car"
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                    <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/40 animate-pulse">
                                        <Scan className="w-10 h-10 text-white" />
                                    </div>
                                </div>

                                {/* Points d'intérêt flottants simulés */}
                                <div className="absolute top-1/3 left-1/4 w-4 h-4 rounded-full bg-white shadow-lg animate-bounce delay-75 pointer-events-none" />
                                <div className="absolute bottom-1/3 right-1/4 w-4 h-4 rounded-full bg-white shadow-lg animate-bounce delay-150 pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default VirtualTourPromo;
