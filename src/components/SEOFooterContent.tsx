import { Link } from "react-router-dom";

/**
 * SEO Footer Content - Optimisé pour les mots-clés longue traîne et le maillage interne
 * Objectif : Renforcer le positionnement sur "location camping-car algarve", "pas cher", "entre particuliers"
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
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Colonne 1 - Locations par région */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">
                Location Camping-Car par Région
              </h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Link to="/campervans/algarve" className="hover:text-primary transition-colors">
                    📍 Location camping-car <strong>Algarve</strong> - Dès 65€/jour
                  </Link>
                </li>
                <li>
                  <Link to="/campervans/lisbonne" className="hover:text-primary transition-colors">
                    📍 Location van aménagé <strong>Lisbonne</strong>
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    📍 Location camping-car <strong>Porto</strong>
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    📍 Location van <strong>Faro</strong> aéroport
                  </Link>
                </li>
                <li>
                  <Link to="/campervans/algarve" className="hover:text-primary transition-colors">
                    📍 Location camping-car <strong>Lagos</strong>
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    📍 Tous nos véhicules au Portugal
                  </Link>
                </li>
              </ul>
            </div>

            {/* Colonne 2 - Types de location */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">
                Nos Offres de Location
              </h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Link to="/location-camping-car-pas-cher" className="hover:text-primary transition-colors">
                    💰 Location camping-car <strong>pas cher</strong> - Meilleur prix
                  </Link>
                </li>
                <li>
                  <Link to="/location-entre-particuliers" className="hover:text-primary transition-colors">
                    🤝 Location <strong>entre particuliers</strong> - Économisez 40%
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    🚐 Location <strong>van aménagé</strong> Portugal
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    🏕️ Location <strong>fourgon aménagé</strong> économique
                  </Link>
                </li>
                <li>
                  <Link to="/campervans" className="hover:text-primary transition-colors">
                    👨‍👩‍👧‍👦 Camping-car <strong>familial</strong> 4-6 places
                  </Link>
                </li>
                <li>
                  <Link to="/become-owner" className="hover:text-primary transition-colors">
                    💼 Louer mon camping-car - Jusqu'à 15 000€/an
                  </Link>
                </li>
              </ul>
            </div>

            {/* Colonne 3 - Guides et ressources */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">
                Préparer Votre Road Trip
              </h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Link to="/itineraries" className="hover:text-primary transition-colors">
                    🗺️ <strong>Itinéraires</strong> road trip Portugal
                  </Link>
                </li>
                <li>
                  <Link to="/guides" className="hover:text-primary transition-colors">
                    📚 <strong>Guides</strong> camping-car Portugal
                  </Link>
                </li>
                <li>
                  <Link to="/community" className="hover:text-primary transition-colors">
                    👥 <strong>Communauté</strong> de voyageurs
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="hover:text-primary transition-colors">
                    ❓ <strong>FAQ</strong> location camping-car
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-primary transition-colors">
                    ℹ️ À propos de Nomadly
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-primary transition-colors">
                    📞 Nous contacter
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Contenu textuel SEO - Mots-clés longue traîne */}
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Nomadly - La Plateforme N°1 de Location de Camping-Cars au Portugal
            </h3>
            <p className="mb-4">
              Découvrez le Portugal en toute liberté avec <strong>Nomadly</strong>, la plateforme de référence 
              pour la <strong>location de camping-car pas cher</strong> au Portugal. Que vous rêviez d'explorer 
              les plages dorées de l'<strong>Algarve</strong>, les ruelles pittoresques de <strong>Lisbonne</strong>, 
              ou les vignobles du <strong>Porto</strong>, nous avons le véhicule parfait pour votre aventure.
            </p>
            <p className="mb-4">
              Notre modèle de <strong>location entre particuliers</strong> vous permet d'économiser jusqu'à 
              <strong> 40% par rapport aux agences traditionnelles</strong>. Avec des prix dès <strong>65€/jour</strong>, 
              assurance tous risques incluse, vous bénéficiez du meilleur rapport qualité-prix du marché. 
              Plus de <strong>500 véhicules vérifiés</strong> vous attendent : vans aménagés, fourgons, 
              camping-cars familiaux et même véhicules électriques.
            </p>
            <p className="mb-4">
              Pourquoi choisir Nomadly pour votre <strong>location de van au Portugal</strong> ? 
              Propriétaires certifiés, véhicules contrôlés, paiement sécurisé, support client 24/7, 
              et une note moyenne de <strong>4.8/5</strong> sur plus de 1 200 avis. Rejoignez les milliers 
              de voyageurs qui ont déjà fait confiance à Nomadly pour leur <strong>road trip au Portugal</strong>.
            </p>
            <p className="text-sm text-muted-foreground/70">
              Mots-clés : location camping-car algarve, location camping-car portugal, location van pas cher, 
              location entre particuliers, camping-car economique, van aménagé portugal, road trip algarve, 
              location fourgon portugal, camping-car lisbonne, camping-car porto, meilleur prix camping-car.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SEOFooterContent;
