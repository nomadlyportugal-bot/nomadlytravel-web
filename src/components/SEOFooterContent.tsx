import { Link } from "react-router-dom";

const SEOFooterContent = () => {
  return (
    <section className="bg-muted/50 border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-semibold text-foreground mb-6">
            Location de Camping-Car et Van au Portugal - Meilleur Prix Garanti
          </h2>
          
          <div className="prose prose-sm text-muted-foreground max-w-none space-y-4">
            <p>
              <strong>Nomadly</strong> est la plateforme de référence pour la <strong>location de camping-car au Portugal pas cher</strong>. 
              Que vous recherchiez un <strong>van aménagé économique</strong> pour deux personnes ou un camping-car familial spacieux, 
              nous proposons le <strong>meilleur prix</strong> sur plus de 500 véhicules vérifiés.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6">
              Location de Van en Algarve - Explorez le Sud du Portugal
            </h3>
            <p>
              L'<Link to="/campervans/algarve" className="text-primary hover:underline">Algarve</Link> est la destination idéale 
              pour un road trip en camping-car. Avec notre <strong>location de van en Algarve pas cher</strong>, découvrez les 
              falaises de Lagos, les plages de Faro et les villages authentiques. Prix dès 65€/jour, assurance incluse.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6">
              Camping-Car à Lisbonne et Porto - Départs Économiques
            </h3>
            <p>
              Partez de <Link to="/campervans/lisbonne" className="text-primary hover:underline">Lisbonne</Link> ou Porto 
              pour votre aventure en camping-car. Notre <strong>loc van pas cher</strong> vous permet d'explorer le Portugal 
              sans vous ruiner. Réservation en ligne simple, véhicules vérifiés, <strong>location économique</strong> garantie.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6">
              Pourquoi Choisir Nomadly pour votre Location de Camping-Car ?
            </h3>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Meilleur prix</strong> : Location dès 75€/jour, transparence totale</li>
              <li><strong>Économique</strong> : Location entre particuliers sans intermédiaire</li>
              <li><strong>Assurance incluse</strong> : Tous risques, aucun frais caché</li>
              <li><strong>+500 véhicules</strong> : Vans, camping-cars, du 2 au 6 places</li>
              <li><strong>Portugal entier</strong> : Algarve, Lisbonne, Porto, Sintra, Cascais</li>
            </ul>

            <p className="mt-6">
              Réservez votre <strong>location de camping-car au Portugal</strong> dès maintenant et bénéficiez du 
              <strong> meilleur prix</strong> pour votre prochain road trip. Notre équipe est disponible 7j/7 pour vous 
              accompagner dans votre choix de véhicule <strong>économique</strong>.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link 
              to="/campervans" 
              className="text-sm text-primary hover:underline"
            >
              Tous nos camping-cars →
            </Link>
            <Link 
              to="/campervans/algarve" 
              className="text-sm text-primary hover:underline"
            >
              Location Algarve →
            </Link>
            <Link 
              to="/campervans/lisbonne" 
              className="text-sm text-primary hover:underline"
            >
              Location Lisbonne →
            </Link>
            <Link 
              to="/itineraries" 
              className="text-sm text-primary hover:underline"
            >
              Itinéraires Portugal →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SEOFooterContent;
