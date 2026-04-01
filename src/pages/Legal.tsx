import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { LegalSection } from "@/components/legal/LegalSection";
import { TableOfContents } from "@/components/legal/TableOfContents";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, Building2 } from "lucide-react";
import { Link } from "react-router-dom";

const Legal = () => {
  const sections = [
    { id: "editeur", label: "1. Éditeur du site" },
    { id: "hebergement", label: "2. Hébergement" },
    { id: "propriete", label: "3. Propriété intellectuelle" },
    { id: "credits", label: "4. Crédits" },
    { id: "conditions", label: "5. Conditions d'utilisation" },
    { id: "donnees", label: "6. Données personnelles" },
    { id: "cookies", label: "7. Cookies" },
    { id: "responsabilite", label: "8. Responsabilité" },
    { id: "liens", label: "9. Liens hypertextes" },
    { id: "reclamacoes", label: "11. Livro de Reclamações" },
    { id: "droit", label: "12. Droit applicable" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Mentions Légales"
        description="Informations légales sur Nomadly, plateforme de location de camping-cars au Portugal."
        keywords="mentions légales, éditeur, informations légales, nomadly"
        canonicalUrl="/legal"
      />
      <Navbar />
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))] pb-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <Building2 className="h-8 w-8 text-primary" />
                <h1 className="text-4xl font-bold">Mentions Légales</h1>
              </div>
              <p className="text-muted-foreground">Dernière mise à jour : 27 novembre 2024</p>
            </div>

            <div className="grid lg:grid-cols-4 gap-8">
              <aside className="lg:col-span-1 hidden lg:block">
                <TableOfContents items={sections} />
              </aside>

              <div className="lg:col-span-3 space-y-8">
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Conformément aux dispositions de la loi portugaise et européenne, voici les informations légales relatives au site Nomadly.
                  </AlertDescription>
                </Alert>

                <LegalSection id="editeur" title="1. Éditeur du site">
                  <p><strong>Raison sociale :</strong> Nomadly</p>
                  <p className="mt-2"><strong>Forme juridique :</strong> Sociedade par Quotas (Lda)</p>
                  <p className="mt-2"><strong>Capital social :</strong> 1 000 €</p>
                  <p className="mt-2"><strong>Siège social :</strong> Lisbonne, Portugal</p>
                  <p className="mt-2"><strong>Numéro d'identification fiscale (NIF) :</strong> PT 500 000 000</p>
                  <p className="mt-2"><strong>Email :</strong> <a href="mailto:support@nomadlytravel.com" className="text-primary underline">support@nomadlytravel.com</a></p>
                  <p className="mt-2"><strong>Téléphone :</strong> <a href="tel:+351912345678" className="text-primary underline">+351 912 345 678</a></p>
                  <p className="mt-2"><strong>Directeur de publication :</strong> [Nom et fonction à définir]</p>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Le site est la propriété de Nomadly, société immatriculée au registre du commerce de Lisbonne.
                  </p>
                </LegalSection>

                <LegalSection id="hebergement" title="2. Hébergement">
                  <p><strong>Hébergeur :</strong> Lovable Cloud (propulsé par Supabase)</p>
                  <p className="mt-2"><strong>Description :</strong> Infrastructure cloud sécurisée avec serveurs situés dans l'Union Européenne</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Les serveurs et bases de données sont hébergés sur une infrastructure certifiée, garantissant la sécurité et la disponibilité 
                    de la plateforme.
                  </p>
                </LegalSection>

                <LegalSection id="propriete" title="3. Propriété intellectuelle">
                  <p>
                    L'ensemble du contenu de ce site (textes, images, logos, vidéos, charte graphique, etc.) est la propriété exclusive de 
                    <strong> Nomadly</strong> ou de ses partenaires, et est protégé par les lois relatives à la propriété intellectuelle.
                  </p>
                  <p className="mt-4">
                    <strong>Copyright © 2024 Nomadly - Tous droits réservés</strong>
                  </p>
                  <p className="mt-4">
                    Toute reproduction, distribution, modification, adaptation, retransmission ou publication de ces différents éléments est 
                    strictement interdite sans l'accord exprès et écrit de Nomadly.
                  </p>
                  <p className="mt-4">
                    Les utilisateurs peuvent néanmoins imprimer ou télécharger des extraits du site pour un usage strictement personnel et privé.
                  </p>
                </LegalSection>

                <LegalSection id="credits" title="4. Crédits">
                  <h3 className="text-xl font-semibold mb-2 mt-4">4.1 Design et développement</h3>
                  <ul className="list-disc pl-6 space-y-2">
                    <li><strong>Framework frontend :</strong> React 18 avec TypeScript</li>
                    <li><strong>Framework CSS :</strong> Tailwind CSS</li>
                    <li><strong>Bibliothèque de composants :</strong> shadcn/ui</li>
                    <li><strong>Routing :</strong> React Router</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">4.2 Icônes et graphismes</h3>
                  <ul className="list-disc pl-6 space-y-2">
                    <li><strong>Icônes :</strong> Lucide React</li>
                    <li><strong>Photos :</strong> Images sous licence ou produites par Nomadly</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">4.3 Cartographie</h3>
                  <ul className="list-disc pl-6 space-y-2">
                    <li><strong>Cartes :</strong> Leaflet / OpenStreetMap</li>
                  </ul>
                </LegalSection>

                <LegalSection id="conditions" title="5. Conditions d'utilisation">
                  <p>
                    L'utilisation du site Nomadly implique l'acceptation pleine et entière de nos{" "}
                    <Link to="/terms" className="text-primary underline font-medium">
                      Conditions Générales d'Utilisation
                    </Link>
                    {" "}qui définissent les règles d'usage de la plateforme, les droits et obligations des utilisateurs, ainsi que les 
                    conditions de location de camping-cars.
                  </p>
                </LegalSection>

                <LegalSection id="donnees" title="6. Données personnelles">
                  <p>
                    Nomadly s'engage à protéger les données personnelles de ses utilisateurs conformément au Règlement Général sur la 
                    Protection des Données (RGPD). Pour plus d'informations sur la collecte, l'utilisation et la protection de vos données, 
                    consultez notre{" "}
                    <Link to="/privacy" className="text-primary underline font-medium">
                      Politique de Confidentialité
                    </Link>.
                  </p>
                </LegalSection>

                <LegalSection id="cookies" title="7. Cookies">
                  <p>
                    Le site Nomadly utilise des cookies pour améliorer l'expérience utilisateur, réaliser des statistiques de visite et 
                    personnaliser l'affichage. Pour en savoir plus sur les cookies que nous utilisons et comment les gérer, consultez notre{" "}
                    <Link to="/cookies" className="text-primary underline font-medium">
                      Politique de Cookies
                    </Link>.
                  </p>
                </LegalSection>

                <LegalSection id="responsabilite" title="8. Responsabilité">
                  <h3 className="text-xl font-semibold mb-2 mt-4">8.1 Disponibilité du site</h3>
                  <p>
                    Nomadly s'efforce d'assurer la disponibilité du site 24h/24 et 7j/7. Toutefois, nous ne pouvons garantir une disponibilité 
                    ininterrompue en raison de la nature d'Internet et de possibles opérations de maintenance.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">8.2 Exactitude des informations</h3>
                  <p>
                    Nomadly met tout en œuvre pour fournir des informations exactes et à jour. Néanmoins, nous ne pouvons être tenus responsables 
                    des erreurs, omissions ou résultats qui pourraient être obtenus par l'usage de ces informations.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">8.3 Limitation de responsabilité</h3>
                  <p>
                    Nomadly agit en tant qu'intermédiaire entre les loueurs et les voyageurs. Nous ne pouvons être tenus responsables des litiges, 
                    dommages ou préjudices survenant lors des locations, sauf en cas de faute prouvée de notre part.
                  </p>
                </LegalSection>

                <LegalSection id="liens" title="9. Liens hypertextes">
                  <h3 className="text-xl font-semibold mb-2 mt-4">9.1 Liens vers des sites tiers</h3>
                  <p>
                    Le site Nomadly peut contenir des liens vers des sites externes. Nous ne sommes pas responsables du contenu de ces sites 
                    et déclinons toute responsabilité quant à leur utilisation.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">9.2 Liens entrants</h3>
                  <p>
                    Tout site souhaitant établir un lien vers notre site doit en demander l'autorisation préalable à{" "}
                    <a href="mailto:contact@nomadly.com" className="text-primary underline">contact@nomadly.com</a>. Les liens profonds 
                    (vers des pages autres que la page d'accueil) sont autorisés, à condition qu'ils respectent la charte graphique et 
                    l'image de Nomadly.
                  </p>
                </LegalSection>

                <LegalSection id="reclamacoes" title="11. Livro de Reclamações (Livre des Réclamations)">
                  <p>
                    Conformément à la législation portugaise (Décret-loi n° 156/2005), Nomadly met à disposition de ses utilisateurs 
                    le Livre des Réclamations Électronique officiel.
                  </p>
                  <p className="mt-4">
                    Si vous souhaitez déposer une réclamation, vous pouvez accéder au livre des réclamations électronique via le lien suivant :{" "}
                    <a 
                      href="https://www.livroreclamacoes.pt" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-primary underline font-medium"
                    >
                      www.livroreclamacoes.pt
                    </a>
                  </p>
                  <Alert className="mt-4">
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      O Livro de Reclamações Eletrónico é um direito do consumidor em Portugal. 
                      (Le livre des réclamations électronique est un droit du consommateur au Portugal.)
                    </AlertDescription>
                  </Alert>
                </LegalSection>

                <LegalSection id="droit" title="12. Droit applicable">
                  <p>
                    Les présentes mentions légales sont régies par le droit portugais. En cas de litige relatif à l'interprétation ou à 
                    l'exécution des présentes, et à défaut d'accord amiable, les tribunaux de <strong>Lisbonne</strong> seront seuls compétents.
                  </p>
                  <p className="mt-4">
                    Conformément au droit européen, les consommateurs peuvent également recourir à la plateforme de règlement en ligne des 
                    litiges mise en place par la Commission européenne :{" "}
                    <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      https://ec.europa.eu/consumers/odr
                    </a>
                  </p>
                </LegalSection>

                <Alert className="mt-8">
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Pour toute question concernant ces mentions légales, contactez-nous à{" "}
                    <a href="mailto:support@nomadlytravel.com" className="text-primary underline font-medium">
                      support@nomadlytravel.com
                    </a>
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Legal;
