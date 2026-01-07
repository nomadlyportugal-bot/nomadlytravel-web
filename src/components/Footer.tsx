import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Mail, BookOpen } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES, LANGUAGE_FLAGS, type SupportedLanguage } from "@/i18n/config";

// Function to trigger cookie consent reopening
export const reopenCookieConsent = () => {
  window.dispatchEvent(new CustomEvent("reopenCookieConsent"));
};

// Footer component for site navigation
const Footer = () => {
  const { t, i18n } = useTranslation();

  const handleLanguageChange = (lang: SupportedLanguage) => {
    i18n.changeLanguage(lang);
    localStorage.setItem("i18n_language", lang);
  };

  const footerLinks = {
    platform: [
      { labelKey: "footer.rentCampervan", href: "/campervans" },
      { labelKey: "footer.discoverItineraries", href: "/itineraries" },
      { labelKey: "footer.joinTribe", href: "/community" },
      { labelKey: "footer.becomeOwner", href: "/become-owner" },
    ],
    company: [
      { labelKey: "footer.about", href: "/about" },
      { labelKey: "footer.guides", href: "/guides" },
      { labelKey: "footer.careers", href: "#" },
      { labelKey: "footer.press", href: "#" },
    ],
    support: [
      { labelKey: "footer.helpCenter", href: "#" },
      { labelKey: "footer.faq", href: "/faq" },
      { labelKey: "footer.contact", href: "/contact" },
      { labelKey: "footer.insurance", href: "#" },
    ],
    legal: [
      { labelKey: "footer.terms", href: "/terms" },
      { labelKey: "footer.privacy", href: "/privacy" },
      { labelKey: "footer.legal", href: "/legal" },
      { labelKey: "footer.cookies", href: "/cookies" },
      { labelKey: "footer.manageCookies", href: "#manage-cookies" },
    ],
  };

  return (
    <footer className="bg-muted/50 border-t border-border">
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Newsletter - Mobile optimized */}
        <div className="max-w-2xl mx-auto text-center mb-8 md:mb-12 pb-8 md:pb-12 border-b border-border">
          <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3">{t("footer.newsletterTitle")}</h3>
          <p className="text-sm md:text-base text-muted-foreground mb-4 md:mb-6">
            {t("footer.newsletterDesc")}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder={t("footer.emailPlaceholder")}
              className="flex-1 px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
            <button className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold whitespace-nowrap active:scale-[0.98]">
              {t("footer.subscribe")}
            </button>
          </div>
        </div>

        {/* Links Grid - Mobile: 2 columns, Desktop: 5 columns */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-6 md:gap-8 mb-8">
          {/* Brand section */}
          <div className="col-span-2 md:col-span-2 lg:col-span-1 mb-4 lg:mb-0">
            <h3 className="text-xl md:text-2xl font-bold text-primary mb-3 md:mb-4">Nomadly</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {t("footer.tagline")}
            </p>
            {/* Social links - Larger touch targets */}
            <div className="flex gap-4 mb-4 md:mb-6">
              <a 
                href="#" 
                className="p-2 -m-2 text-muted-foreground hover:text-primary transition-colors" 
                aria-label="Facebook"
              >
                <Facebook size={22} />
              </a>
              <a 
                href="#" 
                className="p-2 -m-2 text-muted-foreground hover:text-primary transition-colors" 
                aria-label="Instagram"
              >
                <Instagram size={22} />
              </a>
              <a 
                href="#" 
                className="p-2 -m-2 text-muted-foreground hover:text-primary transition-colors" 
                aria-label="Twitter"
              >
                <Twitter size={22} />
              </a>
              <a 
                href="#" 
                className="p-2 -m-2 text-muted-foreground hover:text-primary transition-colors" 
                aria-label="Email"
              >
                <Mail size={22} />
              </a>
            </div>
            {/* Language selector - Larger buttons */}
            <div className="flex gap-2 text-sm">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button 
                  key={lang}
                  onClick={() => handleLanguageChange(lang)}
                  className={`px-3 py-2 rounded font-semibold active:scale-95 transition-colors ${
                    i18n.language === lang 
                      ? "bg-primary text-primary-foreground" 
                      : "border border-border hover:bg-muted"
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Platform links */}
          <div>
            <h4 className="font-bold mb-3 md:mb-4 text-sm md:text-base">{t("footer.platformTitle")}</h4>
            <ul className="space-y-2 md:space-y-2">
              {footerLinks.platform.map((link) => (
                <li key={link.labelKey}>
                  <Link 
                    to={link.href} 
                    className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                  >
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h4 className="font-bold mb-3 md:mb-4 text-sm md:text-base">{t("footer.companyTitle")}</h4>
            <ul className="space-y-2 md:space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.labelKey}>
                  {link.href.startsWith('/') ? (
                    <Link 
                      to={link.href} 
                      className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                    >
                      {t(link.labelKey)}
                    </Link>
                  ) : (
                    <a 
                      href={link.href} 
                      className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                    >
                      {t(link.labelKey)}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Support links */}
          <div>
            <h4 className="font-bold mb-3 md:mb-4 text-sm md:text-base">{t("footer.supportTitle")}</h4>
            <ul className="space-y-2 md:space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.labelKey}>
                  {link.href.startsWith('/') ? (
                    <Link 
                      to={link.href} 
                      className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                    >
                      {t(link.labelKey)}
                    </Link>
                  ) : (
                    <a 
                      href={link.href} 
                      className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                    >
                      {t(link.labelKey)}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal links */}
          <div>
            <h4 className="font-bold mb-3 md:mb-4 text-sm md:text-base">{t("footer.legalTitle")}</h4>
            <ul className="space-y-2 md:space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.labelKey}>
                  {link.href === "#manage-cookies" ? (
                    <button
                      onClick={reopenCookieConsent}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block text-left"
                    >
                      {t(link.labelKey)}
                    </button>
                  ) : (
                    <Link 
                      to={link.href} 
                      className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                    >
                      {t(link.labelKey)}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            {/* Livro de Reclamações - Portuguese Complaints Book */}
            <div className="mt-4 pt-4 border-t border-border">
              <a 
                href="https://www.livroreclamacoes.pt" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                aria-label="Livro de Reclamações Eletrónico"
              >
                <BookOpen size={16} />
                <span>Livro de Reclamações</span>
              </a>
            </div>
          </div>
        </div>

        {/* Partners */}
        <div className="border-t border-border pt-6 md:pt-8 mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 flex-wrap">
            <span className="text-sm text-muted-foreground">{t("footer.partners")}</span>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a 
                href="https://iwwogroup.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-background border border-border hover:border-primary/50 transition-colors group"
                aria-label="IWWO - Marketplace Immobilier"
              >
                <span className="font-black text-xl tracking-tight text-foreground group-hover:text-primary transition-colors">IWWO</span>
                <span className="text-xs text-muted-foreground hidden sm:inline">Marketplace Immobilier</span>
              </a>
              <a 
                href="https://guestalgarve.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-background border border-border hover:border-primary/50 transition-colors group"
                aria-label="GuestAlgarve - Gestion de location de vacances"
              >
                <span className="font-bold text-lg tracking-tight text-foreground group-hover:text-primary transition-colors">GuestAlgarve</span>
                <span className="text-xs text-muted-foreground hidden sm:inline">Location Vacances Algarve</span>
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-border pt-6 md:pt-8 text-center text-xs md:text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Nomadly. {t("footer.rights")}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
