import { useNavigate } from "react-router-dom";
import { Check, Shield, Zap, Globe, BarChart3, Gift, ArrowRight, Star, Clock, FileText, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import SEOHead from "@/components/SEOHead";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";

const Pricing = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const perks = [
        { icon: <Check className="w-5 h-5 text-emerald-500" />, text: "0% de commission sur vos revenus" },
        { icon: <Check className="w-5 h-5 text-emerald-500" />, text: "Contrats de location en ligne" },
        { icon: <Check className="w-5 h-5 text-emerald-500" />, text: "État des lieux digitalisé" },
        { icon: <Check className="w-5 h-5 text-emerald-500" />, text: "Visite 3D LiDAR (Exclusivité iPhone)" },
        { icon: <Check className="w-5 h-5 text-emerald-500" />, text: "Assurance affiliation incluse" },
        { icon: <Check className="w-5 h-5 text-emerald-500" />, text: "Support Business dédié" }
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-900">
            <SEOHead
                title="Tarifs Propriétaires - Nomadly"
                description="Maximisez vos revenus locatifs avec Nomadly. 39€/mois, 0% de commission, et 6 mois offerts pour nos premiers partenaires."
                canonicalUrl="/pricing"
            />
            <Navbar />

            <main className="flex-grow pt-32 pb-24">
                <div className="container mx-auto px-4">
                    {/* Header Section */}
                    <div className="max-w-3xl mx-auto text-center mb-20">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <span className="inline-block px-4 py-1.5 mb-6 text-sm font-semibold tracking-wide text-emerald-700 bg-emerald-50 rounded-full border border-emerald-100 uppercase">
                                {t("pricing.launchOffer")}
                            </span>
                            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight text-slate-900 mb-6 break-words">
                                Gérez votre flotte <br className="hidden md:block" />
                                avec une rentabilité <span className="text-emerald-600">optimale.</span>
                            </h1>
                            <p className="text-xl text-slate-600 leading-relaxed font-normal">
                                Nomadly est le partenaire des propriétaires exigeants. Pas de commissions, pas de frais cachés. Juste une solution performante pour vos locations.
                            </p>
                        </motion.div>
                    </div>

                    {/* Pricing Card Section */}
                    <div className="max-w-5xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                        >
                            <div className="grid lg:grid-cols-5 gap-0 rounded-[40px] overflow-hidden bg-white border border-slate-200 shadow-2xl shadow-slate-200/50">
                                {/* Left Content (Description) */}
                                <div className="lg:col-span-3 p-6 sm:p-10 md:p-16 border-b lg:border-b-0 lg:border-r border-slate-100">
                                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-8">Tout ce qu'il vous faut.</h2>
                                    <div className="grid md:grid-cols-2 gap-6">
                                        {perks.map((perk, i) => (
                                            <div key={i} className="flex items-center gap-4">
                                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
                                                    {perk.icon}
                                                </div>
                                                <span className="text-slate-700 font-medium text-sm">{perk.text}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-12 pt-10 border-t border-slate-100 flex flex-wrap gap-6 md:gap-10">
                                        <div className="flex items-center gap-3">
                                            <Clock className="w-5 h-5 text-slate-400" />
                                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Sans engagement</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Shield className="w-5 h-5 text-slate-400" />
                                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Paiement direct au loueur</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Content (Pricing) */}
                                <div className="lg:col-span-2 p-6 sm:p-10 md:p-16 bg-slate-50 flex flex-col justify-center text-center">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Abonnement Mensuel</span>
                                    <div className="flex items-baseline justify-center gap-2 mb-10">
                                        <span className="text-6xl md:text-7xl font-bold text-slate-900 leading-none tracking-tighter">39€</span>
                                        <span className="text-slate-400 font-semibold text-lg">/véhicule</span>
                                    </div>

                                    <Button
                                        size="lg"
                                        className="w-full min-h-[4rem] h-auto py-4 text-base sm:text-lg font-bold rounded-2xl bg-slate-900 hover:bg-slate-800 text-white shadow-lg transition-all hover:scale-[1.02] active:scale-95 group mb-4 flex-wrap whitespace-normal px-4"
                                        onClick={() => navigate("/add-campervan")}
                                    >
                                        Rejoindre le réseau
                                        <ArrowRight className="ml-2 w-5 h-5 shrink-0 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                                        Paiement facturé mensuellement. <br /> Encaissez 100% de vos loyers instantanément.
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Features Grid */}
                    <div className="mt-20 md:mt-40 grid md:grid-cols-3 gap-8 md:gap-12 max-w-6xl mx-auto">
                        {[
                            {
                                icon: <Zap className="w-6 h-6" />,
                                title: "Impact Visuel",
                                text: "Attirez plus de locataires avec nos jumeaux numériques 3D et photos haute définition."
                            },
                            {
                                icon: <FileText className="w-6 h-6" />,
                                title: "Gestion Simplifiée",
                                text: "Contrats et calendrier centralisés. Recevez vos paiements en direct, sans intermédiaire."
                            },
                            {
                                icon: <Camera className="w-6 h-6" />,
                                title: "Expérience LiDAR",
                                text: "Utilisez le scanner de votre iPhone pour créer un tour interactif en quelques minutes."
                            }
                        ].map((feature, i) => (
                            <div key={i} className="space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">{feature.title}</h3>
                                <p className="text-slate-600 leading-relaxed">{feature.text}</p>
                            </div>
                        ))}
                    </div>

                    {/* Comparison Mini Section */}
                    <div className="mt-20 md:mt-40 max-w-4xl mx-auto bg-white rounded-2xl sm:rounded-[32px] p-6 sm:p-8 md:p-12 border border-slate-100 shadow-xl shadow-slate-200/20">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold text-slate-900 mb-4">Pourquoi Nomadly ?</h2>
                            <p className="text-slate-600">Comparez et voyez la différence sur vos revenus annuels.</p>
                        </div>
                        <div className="space-y-4">
                            {[
                                { label: "Commission Propriétaire", others: "15-25%", nomadly: "0%", superior: true },
                                { label: "Frais de Réservation", others: "Inclus", nomadly: "Gratuit", superior: true },
                                { label: "Délai de Paiement", others: "J+15", nomadly: "Instantané", superior: true }
                            ].map((row, i) => (
                                <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between py-6 border-b border-slate-50 last:border-0 gap-2 sm:gap-0">
                                    <div className="font-semibold text-slate-700">{row.label}</div>
                                    <div className="flex items-center gap-4 sm:gap-12 self-start sm:self-auto">
                                        <span className="text-slate-400 line-through text-sm italic">{row.others}</span>
                                        <span className="text-emerald-600 font-bold text-xl">{row.nomadly}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Pricing;
