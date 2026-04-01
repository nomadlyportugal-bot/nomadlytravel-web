import { motion } from "framer-motion";
import { Handshake, Heart, Shield, Sparkles, ShoppingBag, Car } from "lucide-react";

const benefits = [
  {
    title: "Louer pour Tester",
    description: "Vous hésitez ? Louez le véhicule pour un week-end avant de vous décider. Le montant est déduit du prix si vous l'achetez.",
    icon: Car,
    color: "bg-blue-500/10 text-blue-600",
  },
  {
    title: "0% Commission",
    description: "Nous ne prenons aucune commission sur la vente. Vous payez le prix direct du propriétaire, sans intermédiaire.",
    icon: ShoppingBag,
    color: "bg-emerald-500/10 text-emerald-600",
  },
  {
    title: "Historique Vérifié",
    description: "Tous nos véhicules de flotte sont livrés avec un carnet d'entretien digital complet et transparent.",
    icon: Shield,
    color: "bg-amber-500/10 text-amber-600",
  },
  {
    title: "Magie du Contact",
    description: "Communiquez directement avec le propriétaire via notre messagerie sécurisée pour poser toutes vos questions.",
    icon: Handshake,
    color: "bg-purple-500/10 text-purple-600",
  },
];

export const SalesBenefits = () => {
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest"
          >
            <Sparkles className="w-4 h-4" />
            L'Expérience Nomadly
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black text-slate-900"
          >
            Pourquoi acheter <span className="text-primary italic">ici ?</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-500 text-lg md:text-xl font-medium leading-relaxed"
          >
            Plus qu'une simple petite annonce, nous vous offrons un service premium pour que votre rêve de vanlife se réalise en toute sécurité.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 hover:shadow-xl transition-shadow group h-full flex flex-col"
            >
              <div className={`w-16 h-16 rounded-[1.25rem] flex items-center justify-center mb-8 ${benefit.color} group-hover:scale-110 transition-transform`}>
                <benefit.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-slate-900">{benefit.title}</h3>
              <p className="text-slate-500 leading-relaxed font-medium">
                {benefit.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
