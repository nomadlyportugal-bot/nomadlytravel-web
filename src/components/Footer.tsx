import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Mail } from "lucide-react";

// Footer component for site navigation
const Footer = () => {
  const footerLinks = {
    platform: [
      { label: "Louer un camping-car", href: "/campervans" },
      { label: "Découvrir les itinéraires", href: "/itineraries" },
      { label: "Rejoindre la Tribu", href: "/community" },
      { label: "Devenir loueur", href: "/become-owner" },
    ],
    company: [
      { label: "À propos", href: "/about" },
      { label: "Guides & Conseils", href: "/guides" },
      { label: "Carrières", href: "#" },
      { label: "Presse", href: "#" },
    ],
    support: [
      { label: "Centre d'aide", href: "#" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Assurance", href: "#" },
    ],
    legal: [
      { label: "CGU", href: "/terms" },
      { label: "Confidentialité", href: "/privacy" },
      { label: "Mentions légales", href: "/legal" },
      { label: "Cookies", href: "/cookies" },
    ],
  };

  return (
    <footer className="bg-muted/50 border-t border-border">
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Newsletter - Mobile optimized */}
        <div className="max-w-2xl mx-auto text-center mb-8 md:mb-12 pb-8 md:pb-12 border-b border-border">
          <h3 className="text-lg md:text-xl font-bold mb-2 md:mb-3">Recevez nos offres exclusives</h3>
          <p className="text-sm md:text-base text-muted-foreground mb-4 md:mb-6">
            Soyez les premiers informés de nos nouvelles destinations
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Votre email"
              className="flex-1 px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
            <button className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold whitespace-nowrap active:scale-[0.98]">
              S'inscrire
            </button>
          </div>
        </div>

        {/* Links Grid - Mobile: 2 columns, Desktop: 5 columns */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-6 md:gap-8 mb-8">
          {/* Brand section */}
          <div className="col-span-2 md:col-span-2 lg:col-span-1 mb-4 lg:mb-0">
            <h3 className="text-xl md:text-2xl font-bold text-primary mb-3 md:mb-4">Nomadly</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Voyagez autrement, respectez la nature, partagez l'aventure.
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
              <button className="px-3 py-2 rounded bg-primary text-primary-foreground font-semibold active:scale-95">FR</button>
              <button className="px-3 py-2 rounded border border-border hover:bg-muted transition-colors active:scale-95">EN</button>
              <button className="px-3 py-2 rounded border border-border hover:bg-muted transition-colors active:scale-95">ES</button>
              <button className="px-3 py-2 rounded border border-border hover:bg-muted transition-colors active:scale-95">PT</button>
            </div>
          </div>

          {/* Platform links */}
          <div>
            <h4 className="font-bold mb-3 md:mb-4 text-sm md:text-base">Plateforme</h4>
            <ul className="space-y-2 md:space-y-2">
              {footerLinks.platform.map((link) => (
                <li key={link.label}>
                  <Link 
                    to={link.href} 
                    className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h4 className="font-bold mb-3 md:mb-4 text-sm md:text-base">Entreprise</h4>
            <ul className="space-y-2 md:space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  {link.href.startsWith('/') ? (
                    <Link 
                      to={link.href} 
                      className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a 
                      href={link.href} 
                      className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Support links */}
          <div>
            <h4 className="font-bold mb-3 md:mb-4 text-sm md:text-base">Support</h4>
            <ul className="space-y-2 md:space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  {link.href.startsWith('/') ? (
                    <Link 
                      to={link.href} 
                      className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a 
                      href={link.href} 
                      className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal links */}
          <div>
            <h4 className="font-bold mb-3 md:mb-4 text-sm md:text-base">Légal</h4>
            <ul className="space-y-2 md:space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <Link 
                    to={link.href} 
                    className="text-sm text-muted-foreground hover:text-primary transition-colors py-1 inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-border pt-6 md:pt-8 text-center text-xs md:text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Nomadly. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
