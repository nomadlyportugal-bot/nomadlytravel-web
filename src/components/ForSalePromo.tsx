import { Button } from "@/components/ui/button";
import { Tag, ArrowRight, ShoppingBag, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

const ForSalePromo = () => {
    return (
        <section className="py-24 bg-white border-y border-slate-100">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12 bg-slate-50 p-6 sm:p-8 md:p-10 lg:p-16 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/20">
                    <div className="space-y-6 max-w-2xl">
                        <div className="inline-flex items-center gap-2 text-slate-900 font-bold text-[10px] uppercase tracking-[0.2em]">
                            <ShieldCheck className="w-4 h-4" />
                            <span>Vente Certifiée</span>
                        </div>
                        <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                            Essayez en location, <br/>
                            <span className="text-slate-400">Achetez en toute confiance.</span>
                        </h2>
                        <p className="text-slate-500 font-medium text-lg leading-relaxed">
                            Louez un véhicule pour un week-end, testez-le en conditions réelles, et faites une offre directe au propriétaire si c'est le coup de cœur.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 shrink-0 w-full md:w-auto">
                        <Button 
                            variant="outline" 
                            className="h-14 px-8 rounded-2xl border-slate-900 text-slate-900 font-bold hover:bg-slate-900 hover:text-white transition-all" 
                            asChild
                        >
                            <Link to="/sales">
                                <ShoppingBag className="w-4 h-4 mr-2" />
                                Voir la collection
                            </Link>
                        </Button>
                        <Button 
                            className="h-14 px-8 rounded-2xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all" 
                            asChild
                        >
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
