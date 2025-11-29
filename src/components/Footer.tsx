import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Mail } from "lucide-react";

const Footer = () => {
  const footerLinks = {
    platform: [
      { label: "Louer un camping-car", href: "/campervans" },
      { label: "Découvrir les itinéraires", href: "/itineraries" },
      { label: "Rejoindre la Tribu", href: "#community" },
      { label: "Devenir loueur", href: "/become-owner" },
    ],
    company: [
      { label: "À propos", href: "#about" },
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
      <div className="container mx-auto px-4 py-12">
        {/* Newsletter */}
        <div className="max-w-2xl mx-auto text-center mb-12 pb-12 border-b border-border">
          <h3 className="text-xl font-bold mb-3">Recevez nos offres exclusives</h3>
          <p className="text-muted-foreground mb-6">
            Soyez les premiers informés de nos nouvelles destinations et promotions
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Votre email"
              className="flex-1 px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold whitespace-nowrap">
              S'inscrire
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          <div className="lg:col-span-1">
            <h3 className="text-2xl font-bold text-primary mb-4">Nomadly</h3>
            <p className="text-muted-foreground mb-4">
              Voyagez autrement, respectez la nature, partagez l'aventure.
            </p>
            <div className="flex gap-4 mb-6">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Facebook">
                <Facebook size={20} />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Twitter">
                <Twitter size={20} />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Email">
                <Mail size={20} />
              </a>
            </div>
            {/* Sélecteur de langue */}
            <div className="flex gap-2 text-sm">
              <button className="px-3 py-1 rounded bg-primary text-primary-foreground font-semibold">FR</button>
              <button className="px-3 py-1 rounded border border-border hover:bg-muted transition-colors">EN</button>
              <button className="px-3 py-1 rounded border border-border hover:bg-muted transition-colors">ES</button>
              <button className="px-3 py-1 rounded border border-border hover:bg-muted transition-colors">PT</button>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-4">Plateforme</h4>
            <ul className="space-y-2">
              {footerLinks.platform.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Entreprise</h4>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  {link.href.startsWith('/') ? (
                    <Link to={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                      {link.label}
                    </Link>
                  ) : (
                    <a href={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Support</h4>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  {link.href.startsWith('/') ? (
                    <Link to={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                      {link.label}
                    </Link>
                  ) : (
                    <a href={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4">Légal</h4>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Nomadly. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
