import { Link } from "react-router-dom";

/**
 * SEO Footer Content - Optimisé pour les mots-clés longue traîne et le maillage interne
 * Objectif : Renforcer le positionnement sur "location camping-car algarve", "pas cher", "entre particuliers"
 * + Nouveaux mots-clés : road trip, surf trip, van aménagé, fourgon, combi, familial
 */
const SEOFooterContent = () => {
  return (
    <section className="py-12 bg-muted/30 border-t">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Titre SEO optimisé */}
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 text-foreground">
            Location de Camping-Car au Portugal - Votre Aventure Commence Ici
          </h2>

          {/* Grille de contenu SEO avec liens internes */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            {/* Colonne 1 - Locations par région */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">
                📍 Par Destination
              </h3>
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li>
                  <Link to="/campervans/algarve" className="hover:text-primary transition-colors">
                    Location camping-car <strong>Algarve</strong>
                  </Link>
                </li>
                <li>
                  <Link to="/campervans/lisbonne" className="hover:text-primary transition-colors">
                    Van aménagé <strong>Lisbonne</strong>
                  </Link>
                </li>
                <li>
                  <Link to="/campervans/porto" className="hover:text-primary transition-colors">
                    Camping-car <strong>Porto</strong> & Douro
                  </Link>
                </li>
                <li>
                  <Link to="/campervans/faro" className="hover:text-primary transition-colors">
                    Location <strong>aéroport Faro</strong>
                  </Link>
                </li>
                <li>
                  <Link to="/campervans/lagos" className="hover:text-primary transition-colors">
                    Van <strong>Lagos</strong> & Sagres
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    → Toutes les destinations
                  </Link>
                </li>
              </ul>
            </div>

            {/* Colonne 2 - Types de location */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">
                💰 Nos Offres
              </h3>
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li>
                  <Link to="/location-camping-car-pas-cher" className="hover:text-primary transition-colors">
                    Location <strong>pas cher</strong> dès 65€/jour
                  </Link>
                </li>
                <li>
                  <Link to="/location-entre-particuliers" className="hover:text-primary transition-colors">
                    <strong>Entre particuliers</strong> -40%
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    <strong>Van aménagé</strong> 2 personnes
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    <strong>Fourgon aménagé</strong> confort
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    <strong>Camping-car familial</strong> 4-6 pl.
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    <strong>Combi Volkswagen</strong> vintage
                  </Link>
                </li>
              </ul>
            </div>

            {/* Colonne 3 - Expériences */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">
                🌊 Expériences
              </h3>
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li>
                  <Link to="/road-trip-portugal" className="hover:text-primary transition-colors">
                    <strong>Road trip</strong> Portugal guide
                  </Link>
                </li>
                <li>
                  <Link to="/campervans/lagos" className="hover:text-primary transition-colors">
                    <strong>Surf trip</strong> Costa Vicentina
                  </Link>
                </li>
                <li>
                  <Link to="/campervans/algarve" className="hover:text-primary transition-colors">
                    <strong>Vacances plage</strong> famille
                  </Link>
                </li>
                <li>
                  <Link to="/campervans/porto" className="hover:text-primary transition-colors">
                    <strong>Route des vins</strong> Douro
                  </Link>
                </li>
                <li>
                  <Link to="/itineraries" className="hover:text-primary transition-colors">
                    <strong>Itinéraires</strong> 7-14 jours
                  </Link>
                </li>
                <li>
                  <Link to="/guides" className="hover:text-primary transition-colors">
                    → Guides et conseils
                  </Link>
                </li>
              </ul>
            </div>

            {/* Colonne 4 - Ressources */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">
                📚 Ressources
              </h3>
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li>
                  <Link to="/faq" className="hover:text-primary transition-colors">
                    <strong>FAQ</strong> location camping-car
                  </Link>
                </li>
                <li>
                  <Link to="/community" className="hover:text-primary transition-colors">
                    <strong>Communauté</strong> voyageurs
                  </Link>
                </li>
                <li>
                  <Link to="/become-owner" className="hover:text-primary transition-colors">
                    Louer <strong>mon camping-car</strong>
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-primary transition-colors">
                    À propos de Nomadly
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-primary transition-colors">
                    Nous contacter
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Contenu textuel SEO - Mots-clés longue traîne enrichis */}
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Nomadly - La Plateforme N°1 de Location de Camping-Cars au Portugal
            </h3>
            <p className="mb-4">
              Découvrez le Portugal en toute liberté avec <strong>Nomadly</strong>, la plateforme de référence 
              pour la <strong>location de camping-car pas cher</strong> au Portugal. Que vous rêviez d'un 
              <strong> road trip en Algarve</strong>, d'un <strong>surf trip à Sagres</strong>, ou d'explorer 
              les vignobles du <strong>Douro depuis Porto</strong>, nous avons le véhicule parfait.
            </p>
            <p className="mb-4">
              Notre modèle de <strong>location entre particuliers</strong> vous permet d'économiser 
              <strong> 30-40% par rapport aux agences</strong>. Prix dès <strong>65€/jour</strong>, 
              assurance incluse. Choisissez votre style : <strong>van aménagé 2 personnes</strong> pour les couples, 
              <strong> fourgon aménagé</strong> avec douche pour le confort, <strong>combi Volkswagen</strong> vintage 
              pour l'authenticité, ou <strong>camping-car familial 4-6 places</strong> pour les vacances en famille.
            </p>
            <p className="mb-4">
              Récupérez votre véhicule à l'<strong>aéroport de Faro</strong>, à <strong>Lisbonne</strong>, 
              <strong> Porto</strong> ou <strong>Lagos</strong>. Plus de <strong>500 véhicules vérifiés</strong>, 
              propriétaires certifiés, support 24/7. Note moyenne <strong>4.8/5</strong> sur 1 200+ avis.
            </p>
            <p className="text-xs text-muted-foreground/60">
              Mots-clés : location camping-car algarve, location camping-car portugal pas cher, location van aménagé, 
              location entre particuliers, road trip portugal, surf trip algarve, camping-car aéroport faro, 
              van lagos, fourgon aménagé portugal, combi volkswagen portugal, camping-car familial, vacances plage portugal, 
              route des vins douro camping-car, meilleur prix location van.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SEOFooterContent;
