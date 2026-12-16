import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Mail, BookOpen, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/i18n/config";
import { Capacitor } from "@capacitor/core";

const Footer = () => {
  const { t, i18n } = useTranslation();

  const handleLanguageChange = (lang: SupportedLanguage) => {
    i18n.changeLanguage(lang);
    localStorage.setItem("i18n_language", lang);
  };

  const footerLinks = {
    platform: [
      { labelKey: "Mes voyages", href: "/" },
      { labelKey: "Préparer un voyage", href: "/trip/new" },
      { labelKey: "GPS Nomadly", href: "/navigator" },
      { labelKey: "La Tribu", href: "/community" },
      { labelKey: "Mode Noma", href: "/noma" },
    ],
    company: [
      { labelKey: "Mon profil & famille", href: "/family" },
      { labelKey: "footer.faq", href: "/faq" },
      { labelKey: "footer.contact", href: "/contact" },
    ],
    support: [
      { labelKey: "footer.faq", href: "/faq" },
      { labelKey: "footer.contact", href: "/contact" },
    ],
    destinations: [
      { label: "Préparer un voyage", href: "/trip/new" },
      { label: "Mode Noma enfants", href: "/noma" },
      { label: "GPS hors ligne", href: "/navigator" },
      { label: "La Tribu", href: "/community" },
    ],
    legal: [
      { labelKey: "footer.terms", href: "/terms" },
      { labelKey: "footer.privacy", href: "/privacy" },
      { labelKey: "footer.legal", href: "/legal" },
    ],
  };

  return (
    <footer className="bg-slate-900 text-white border-t border-slate-800 pt-12 md:pt-24 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] md:pb-12 overflow-hidden">
      <div className="container mx-auto px-6">
        
        {/* Newsletter Section — High Definition Institutional */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 pb-16 md:pb-24 border-b border-white/5">
            <div className="space-y-6">
                <h3 className="text-3xl md:text-5xl font-black tracking-tight leading-tight text-center lg:text-left">
                    Inspiration & <br className="hidden lg:block"/>
                    <span className="text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">Itinéraires Nomadly.</span>
                </h3>
                <p className="text-slate-400 text-base md:text-lg max-w-md font-medium leading-relaxed text-center lg:text-left mx-auto lg:mx-0">
                    Rejoignez notre cercle d'aventuriers et recevez les guides certifiés directement dans votre boîte.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm mx-auto lg:mx-0">
                    <input
                        type="email"
                        placeholder="Votre adresse email"
                        className="flex-1 px-5 py-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-white/40 transition-all text-center sm:text-left text-sm"
                    />
                    <button className="px-6 py-4 bg-white text-slate-900 rounded-xl font-bold hover:bg-slate-100 transition-all active:scale-95 text-sm">
                        S'inscrire
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-12 pt-8 lg:pt-0">
                <div className="space-y-6">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Plateforme</h4>
                    <ul className="space-y-3">
                        {footerLinks.platform.map((link) => (
                            <li key={link.labelKey}><Link to={link.href} className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">{t(link.labelKey)}</Link></li>
                        ))}
                    </ul>
                </div>
                <div className="space-y-6">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Destinations</h4>
                    <ul className="space-y-3">
                        {footerLinks.destinations.map((link) => (
                            <li key={link.href}><Link to={link.href} className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">{link.label}</Link></li>
                        ))}
                    </ul>
                </div>
                <div className="space-y-6">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Expertise</h4>
                    <ul className="space-y-3">
                        {footerLinks.company
                            .filter(link => !(Capacitor.getPlatform() === 'ios' && link.href === '/pricing'))
                            .map((link) => (
                                <li key={link.labelKey}>
                                    <Link to={link.href} className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
                                        {t(link.labelKey)}
                                    </Link>
                                </li>
                            ))
                        }
                    </ul>
                </div>
                <div className="space-y-6">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Support</h4>
                    <ul className="space-y-3">
                        {footerLinks.support.map((link) => (
                            <li key={link.labelKey}><Link to={link.href} className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">{t(link.labelKey)}</Link></li>
                        ))}
                    </ul>
                </div>
                <div className="space-y-6">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">Légal</h4>
                    <ul className="space-y-3">
                        {footerLinks.legal.map((link) => (
                            <li key={link.labelKey}><Link to={link.href} className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">{t(link.labelKey)}</Link></li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>

        {/* Brand & Social Strip */}
        <div className="pt-12 flex flex-col md:flex-row items-center justify-between gap-8 border-t border-white/5 mt-8">
            <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10">
                <span className="text-3xl font-black tracking-tighter text-white">Nomadly</span>
                <div className="flex gap-2">
                    {SUPPORTED_LANGUAGES.map((lang) => (
                        <button
                            key={lang}
                            onClick={() => handleLanguageChange(lang)}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-widest transition-all ${i18n.language === lang ? "bg-white text-slate-900" : "border border-white/10 text-white/50 hover:border-white/40"}`}
                        >
                            {lang.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10">
                <div className="flex gap-6">
                    <a href="https://www.instagram.com/nomadlyportugal" target="_blank" rel="noopener noreferrer" className="text-white/40 hover:text-white transition-colors"><Instagram size={20} /></a>
                    <a href="https://www.facebook.com/nomadlyportugal" target="_blank" rel="noopener noreferrer" className="text-white/40 hover:text-white transition-colors"><Facebook size={20} /></a>
                    <a href="mailto:nomadly.portugal@gmail.com" className="text-white/40 hover:text-white transition-colors"><Mail size={20} /></a>
                </div>
                <div className="h-4 w-[1px] bg-white/10 hidden md:block" />
                <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] text-center">&copy; {new Date().getFullYear()} Nomadly. All rights reserved.</p>
            </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
