import { Link } from "react-router-dom";
import { usePlatformStats } from "@/hooks/usePlatformStats";

const SEOFooterContent = () => {
  const { data: stats } = usePlatformStats();

  const vehicleCount = stats?.total_campervans || 0;
  const reviewCount = stats?.total_reviews || 0;
  const avgRating = stats?.average_owner_rating || 0;

  return (
    <section className="py-12 bg-muted/30 border-t">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 text-foreground">
            Location de Camping-Car au Portugal - Votre Aventure Commence Ici
          </h2>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6 mb-12">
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

            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">
                💰 Nos Offres
              </h3>
              <ul className="space-y-2 text-muted-foreground text-sm">
                <li>
                  <Link to="/location-camping-car-pas-cher" className="hover:text-primary transition-colors">
                    Location <strong>économique</strong>
                  </Link>
                </li>
                <li>
                  <Link to="/location-entre-particuliers" className="hover:text-primary transition-colors">
                    <strong>Entre particuliers</strong>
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

          <div className="prose prose-sm max-w-none text-muted-foreground">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Nomadly - Plateforme de Location de Camping-Cars au Portugal
            </h3>
            <p className="mb-4">
              Découvrez le Portugal en toute liberté avec <strong>Nomadly</strong>, la plateforme de référence
              pour la <strong>location de camping-car</strong> au Portugal. Que vous rêviez d'un
              <strong> road trip en Algarve</strong>, d'un <strong>surf trip à Sagres</strong>, ou d'explorer
              les vignobles du <strong>Douro depuis Porto</strong>, nous avons le véhicule parfait.
            </p>
            <p className="mb-4">
              Notre modèle de <strong>location entre particuliers</strong> vous permet d'économiser
              par rapport aux agences. Assurance incluse. Choisissez votre style : <strong>van aménagé 2 personnes</strong> pour les couples,
              <strong> fourgon aménagé</strong> avec douche pour le confort, <strong>combi Volkswagen</strong> vintage
              pour l'authenticité, ou <strong>camping-car familial 4-6 places</strong> pour les vacances en famille.
            </p>
            <p className="mb-4">
              Récupéré votre véhicule à l'<strong>aéroport de Faro</strong>, à <strong>Lisbonne</strong>,
              <strong> Porto</strong> ou <strong>Lagos</strong>.
              {vehicleCount > 0 && (
                <> <strong>{vehicleCount} véhicules vérifiés</strong> disponibles.</>
              )}
              {reviewCount > 0 && avgRating > 0 && (
                <> Note moyenne <strong>{avgRating.toFixed(1)}/5</strong> sur {reviewCount} avis.</>
              )}
              {' '}Propriétaires certifiés, support disponible.
            </p>
          </div>

          <div className="mt-12 pt-8 border-t">
            <h3 className="text-xl font-bold mb-6 text-foreground">
              Questions Fréquentes - Location de Camping-Car au Portugal
            </h3>
            <div className="grid md:grid-cols-2 gap-8 text-sm">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-foreground">Quel est le prix d'une location de camping-car au Portugal ?</h4>
                  <p className="text-muted-foreground">Les tarifs commencent dès <strong>65€ par jour</strong> pour un van aménagé économique. En moyenne, comptez entre 80€ et 120€/jour selon la saison et le type de véhicule (fourgon, profilé ou capucine).</p>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">L'assurance est-elle incluse dans la location ?</h4>
                  <p className="text-muted-foreground">Oui, toutes les locations sur Nomadly incluent une <strong>assurance multirisque</strong> et une assistance 24/7. Les détails de la franchise dépendent du véhicule choisi.</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-foreground">Peut-on louer un camping-car entre particuliers en Algarve ?</h4>
                  <p className="text-muted-foreground">Absolument. Nomadly est la plateforme n°1 pour la <strong>location entre particuliers en Algarve</strong>. Vous pouvez récupérer votre véhicule à Faro, Lagos ou Portimão directement auprès du propriétaire.</p>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Quels sont les avantages de Nomadly ?</h4>
                  <p className="text-muted-foreground">Nous offrons les tarifs les plus bas du marché, des <strong>véhicules vérifiés</strong>, une plateforme sécurisée et un support client réactif disponible en plusieurs langues.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SEOFooterContent;