import { Link } from "react-router-dom";

const SEOFooterContent = () => {
  return (
    <section className="bg-muted/50 border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-semibold text-foreground mb-6">
            Location de Camping-Car et Van au Portugal - Pas Cher Entre Particuliers
          </h2>
          
          <div className="prose prose-sm text-muted-foreground max-w-none space-y-4">
            <p>
              <strong>Nomadly</strong> est la plateforme n°1 de <strong>location de camping-car entre particuliers au Portugal</strong>. 
              Économisez jusqu'à 40% par rapport aux agences traditionnelles ! Que vous cherchiez un 
              <strong> van aménagé pas cher</strong> pour deux ou un camping-car familial spacieux, 
              notre sélection de plus de 500 véhicules vérifiés vous garantit le <strong>meilleur prix</strong>.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6">
              Location de Camping-Car en Algarve - Pas Cher dès 65€/jour
            </h3>
            <p>
              L'<Link to="/campervans/algarve" className="text-primary hover:underline font-medium">Algarve</Link> est LA destination 
              pour un road trip en camping-car. Notre <strong>location de van en Algarve pas cher</strong> vous ouvre les portes des 
              plus belles plages d'Europe : falaises de Lagos, grottes de Benagil, plages dorées de Faro. 
              Location camping-car Algarve dès 65€/jour, assurance tous risques incluse.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6">
              Location Entre Particuliers - Économisez 40%
            </h3>
            <p>
              La <Link to="/location-entre-particuliers" className="text-primary hover:underline font-medium">location de camping-car entre particuliers</Link> révolutionne 
              le voyage au Portugal. Louez directement auprès de propriétaires passionnés, bénéficiez de conseils locaux, 
              et surtout : payez <strong>30 à 40% moins cher</strong> qu'en agence. Location camping-car pas cher, c'est possible !
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6">
              Camping-Car à Lisbonne et Porto - Départs Économiques
            </h3>
            <p>
              Partez de <Link to="/campervans/lisbonne" className="text-primary hover:underline font-medium">Lisbonne</Link> ou Porto 
              pour votre aventure. Notre <strong>location van pas cher</strong> vous permet d'explorer tout le Portugal 
              sans vous ruiner. Réservation en ligne simple, véhicules vérifiés, <strong>prix économiques</strong> garantis.
            </p>

            <h3 className="text-lg font-medium text-foreground mt-6">
              Pourquoi Nomadly pour votre Location de Camping-Car au Portugal ?
            </h3>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Location entre particuliers</strong> : Économisez 30-40% vs agences</li>
              <li><strong>Pas cher</strong> : Vans dès 65€/jour, camping-cars dès 75€/jour</li>
              <li><strong>Assurance tous risques incluse</strong> : Zéro frais caché, prix transparent</li>
              <li><strong>+500 véhicules vérifiés</strong> : Vans 2 places aux camping-cars 6 places</li>
              <li><strong>Algarve, Lisbonne, Porto</strong> : Tout le Portugal couvert</li>
              <li><strong>Propriétaires vérifiés</strong> : 98% de satisfaction client</li>
            </ul>

            <p className="mt-6">
              Réservez votre <strong>location de camping-car pas cher au Portugal</strong> dès maintenant ! 
              Que ce soit pour l'<strong>Algarve</strong>, <strong>Lisbonne</strong> ou <strong>Porto</strong>, 
              notre équipe est disponible 7j/7 pour vous aider à trouver le véhicule idéal au <strong>meilleur prix</strong>.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link 
              to="/campervans" 
              className="text-sm font-medium text-primary hover:underline"
            >
              Location camping-car Portugal →
            </Link>
            <Link 
              to="/campervans/algarve" 
              className="text-sm font-medium text-primary hover:underline"
            >
              Location Algarve pas cher →
            </Link>
            <Link 
              to="/location-entre-particuliers" 
              className="text-sm font-medium text-primary hover:underline"
            >
              Location entre particuliers →
            </Link>
            <Link 
              to="/campervans/lisbonne" 
              className="text-sm font-medium text-primary hover:underline"
            >
              Location Lisbonne →
            </Link>
            <Link 
              to="/itineraries" 
              className="text-sm font-medium text-primary hover:underline"
            >
              Itinéraires Portugal →
            </Link>
            <Link 
              to="/become-owner" 
              className="text-sm font-medium text-primary hover:underline"
            >
              Louer mon camping-car →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SEOFooterContent;
