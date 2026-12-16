import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { LegalSection } from "@/components/legal/LegalSection";
import { TableOfContents } from "@/components/legal/TableOfContents";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, Cookie } from "lucide-react";
import { Link } from "react-router-dom";

const Cookies = () => {
  const sections = [
    { id: "definition", label: "1. Qu'est-ce qu'un cookie ?" },
    { id: "types", label: "2. Types de cookies utilisés" },
    { id: "duree", label: "3. Durée de conservation" },
    { id: "gestion", label: "4. Gestion des cookies" },
    { id: "navigateur", label: "5. Comment gérer vos cookies ?" },
    { id: "tiers", label: "6. Cookies tiers" },
    { id: "refus", label: "7. Refus des cookies" },
    { id: "plus", label: "8. Plus d'informations" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Politique de Cookies"
        description="Tout savoir sur l'utilisation des cookies sur Nomadly et comment les gérer."
        keywords="cookies, traceurs, consentement, rgpd, navigation"
        canonicalUrl="/cookies"
      />
      <Navbar />
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))] pb-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <Cookie className="h-8 w-8 text-primary" />
                <h1 className="text-4xl font-bold">Politique de Cookies</h1>
              </div>
              <p className="text-muted-foreground">Dernière mise à jour : 5 avril 2026</p>
            </div>

            <div className="grid lg:grid-cols-4 gap-8">
              <aside className="lg:col-span-1 hidden lg:block">
                <TableOfContents items={sections} />
              </aside>

              <div className="lg:col-span-3 space-y-8">
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Cette page explique comment Nomadly utilise les cookies et autres technologies similaires pour améliorer votre expérience 
                    de navigation.
                  </AlertDescription>
                </Alert>

                <LegalSection id="definition" title="1. Qu'est-ce qu'un cookie ?">
                  <p>
                    Un <strong>cookie</strong> est un petit fichier texte stocké sur votre appareil (ordinateur, tablette, smartphone) lorsque 
                    vous visitez un site web. Les cookies permettent au site de mémoriser vos actions et préférences (identifiant de session, 
                    langue, taille de police, etc.) pendant une période donnée.
                  </p>
                  <p className="mt-4">
                    Les cookies sont utiles pour :
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li>Maintenir votre session active (rester connecté)</li>
                    <li>Se souvenir de vos préférences (langue, thème sombre/clair)</li>
                    <li>Analyser le trafic du site pour améliorer l'expérience utilisateur</li>
                    <li>Personnaliser le contenu et les publicités</li>
                  </ul>
                </LegalSection>

                <LegalSection id="types" title="2. Types de cookies utilisés">
                  <h3 className="text-xl font-semibold mb-2 mt-4">2.1 Cookies essentiels (obligatoires)</h3>
                  <p>
                    Ces cookies sont indispensables au fonctionnement du site. Ils vous permettent de naviguer et d'utiliser les fonctionnalités 
                    de base. <strong>Ils ne nécessitent pas votre consentement.</strong>
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li><strong>Session utilisateur :</strong> Maintient votre connexion active pendant votre visite.</li>
                    <li><strong>Authentification :</strong> Permet de vous identifier et d'accéder à votre compte.</li>
                    <li><strong>Panier / Favoris :</strong> Mémorise vos recherches et réservations en cours.</li>
                    <li><strong>Sécurité :</strong> Protège contre les attaques CSRF et autres menaces.</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">2.2 Cookies de performance (facultatifs)</h3>
                  <p>
                    Ces cookies collectent des informations sur la façon dont vous utilisez le site (pages visitées, durée, erreurs rencontrées). 
                    <strong> Ils nécessitent votre consentement.</strong>
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li><strong>Analyse d'audience :</strong> Comprendre comment les utilisateurs naviguent sur le site.</li>
                    <li><strong>Statistiques :</strong> Mesurer le nombre de visiteurs et identifier les pages populaires.</li>
                    <li><strong>Amélioration UX :</strong> Détecter les bugs et optimiser l'expérience utilisateur.</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">2.3 Cookies de fonctionnalité (facultatifs)</h3>
                  <p>
                    Ces cookies permettent de mémoriser vos préférences et d'améliorer votre confort de navigation. 
                    <strong> Ils nécessitent votre consentement.</strong>
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li><strong>Langue :</strong> Se souvenir de votre langue préférée (français, anglais, portugais).</li>
                    <li><strong>Devise :</strong> Afficher les prix dans votre devise (EUR, USD, etc.).</li>
                    <li><strong>Thème :</strong> Mode clair ou sombre selon vos préférences.</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">2.4 Cookies marketing (facultatifs)</h3>
                  <p>
                    Ces cookies sont utilisés pour vous proposer des publicités pertinentes et mesurer l'efficacité de nos campagnes. 
                    <strong> Ils nécessitent votre consentement explicite.</strong>
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li><strong>Publicité ciblée :</strong> Afficher des annonces adaptées à vos centres d'intérêt.</li>
                    <li><strong>Retargeting :</strong> Vous proposer des offres liées aux camping-cars consultés.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="duree" title="3. Durée de conservation">
                  <ul className="list-disc pl-6 space-y-2">
                    <li><strong>Cookies de session :</strong> Supprimés automatiquement lorsque vous fermez votre navigateur.</li>
                    <li><strong>Cookies persistants :</strong> Conservés pendant une durée maximale de <strong>13 mois</strong> conformément 
                    aux recommandations de la CNIL.</li>
                    <li><strong>Cookies d'authentification :</strong> Conservés jusqu'à votre déconnexion ou pendant 30 jours d'inactivité.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="gestion" title="4. Gestion des cookies">
                  <h3 className="text-xl font-semibold mb-2 mt-4">4.1 Bandeau de consentement</h3>
                  <p>
                    Lors de votre première visite sur Nomadly, un bandeau vous demande votre consentement pour les cookies non essentiels. 
                    Vous pouvez :
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li><strong>Tout accepter :</strong> Tous les cookies seront activés.</li>
                    <li><strong>Personnaliser :</strong> Choisir les catégories de cookies que vous souhaitez accepter.</li>
                    <li><strong>Tout refuser :</strong> Seuls les cookies essentiels seront utilisés.</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">4.2 Modifier vos préférences</h3>
                  <p>
                    Vous pouvez à tout moment modifier vos préférences de cookies en accédant aux paramètres de votre compte ou en cliquant 
                    sur le lien "Gérer les cookies" en bas de chaque page.
                  </p>
                </LegalSection>

                <LegalSection id="navigateur" title="5. Comment gérer vos cookies ?">
                  <p>
                    La plupart des navigateurs acceptent automatiquement les cookies, mais vous pouvez modifier les paramètres pour refuser 
                    tout ou partie des cookies.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.1 Google Chrome</h3>
                  <p>
                    <strong>Paramètres → Confidentialité et sécurité → Cookies et autres données de site → Gérer les cookies</strong>
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.2 Mozilla Firefox</h3>
                  <p>
                    <strong>Options → Vie privée et sécurité → Cookies et données de sites → Gérer les données</strong>
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.3 Safari</h3>
                  <p>
                    <strong>Préférences → Confidentialité → Gérer les données de sites web</strong>
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.4 Microsoft Edge</h3>
                  <p>
                    <strong>Paramètres → Confidentialité, recherche et services → Cookies et autorisations de sites</strong>
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.5 Mode navigation privée</h3>
                  <p>
                    Vous pouvez également utiliser le mode de navigation privée / incognito de votre navigateur, qui supprime automatiquement 
                    les cookies à la fin de la session.
                  </p>
                </LegalSection>

                <LegalSection id="tiers" title="6. Cookies tiers">
                  <p>
                    Certains cookies sont déposés par des services tiers pour nous aider à améliorer le site ou à proposer des fonctionnalités 
                    supplémentaires :
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li><strong>Google Analytics :</strong> Analyse du trafic et des statistiques de visite (si activé).</li>
                    <li><strong>OpenStreetMap / Leaflet :</strong> Affichage des cartes interactives.</li>
                  </ul>
                  <p className="mt-4">
                    Ces services tiers sont soumis à leurs propres politiques de confidentialité. Nous vous recommandons de les consulter pour 
                    comprendre comment vos données sont utilisées.
                  </p>
                </LegalSection>

                <LegalSection id="refus" title="7. Refus des cookies">
                  <p>
                    <strong>Attention :</strong> Si vous refusez ou supprimez les cookies, certaines fonctionnalités du site peuvent être 
                    limitées ou indisponibles :
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li>Vous devrez vous reconnecter à chaque visite.</li>
                    <li>Vos préférences (langue, devise, thème) ne seront pas mémorisées.</li>
                    <li>Les fonctionnalités de panier et de favoris ne fonctionneront pas correctement.</li>
                  </ul>
                  <p className="mt-4">
                    Les cookies essentiels ne peuvent pas être désactivés car ils sont indispensables au fonctionnement du site.
                  </p>
                </LegalSection>

                <LegalSection id="plus" title="8. Plus d'informations">
                  <p>
                    Pour en savoir plus sur les cookies et la protection de votre vie privée en ligne, vous pouvez consulter les ressources suivantes :
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li>
                      <strong>CNIL (France) :</strong>{" "}
                      <a href="https://www.cnil.fr/fr/cookies-les-outils-pour-les-maitriser" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                        www.cnil.fr/cookies
                      </a>
                    </li>
                    <li>
                      <strong>CNPD (Portugal) :</strong>{" "}
                      <a href="https://www.cnpd.pt" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                        www.cnpd.pt
                      </a>
                    </li>
                    <li>
                      <strong>Commission européenne :</strong>{" "}
                      <a href="https://ec.europa.eu/info/cookies" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                        ec.europa.eu/info/cookies
                      </a>
                    </li>
                  </ul>
                  
                  <p className="mt-6">
                    <strong>Contact :</strong> Pour toute question concernant l'utilisation des cookies sur Nomadly, contactez-nous par email (réponse sous 48h) à{" "}
                    <a href="mailto:nomadly.portugal@gmail.com" className="text-primary underline">nomadly.portugal@gmail.com</a>
                  </p>
                </LegalSection>

                <Alert className="mt-8">
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Consultez également notre{" "}
                    <Link to="/privacy" className="text-primary underline font-medium">
                      Politique de Confidentialité
                    </Link>
                    {" "}et nos{" "}
                    <Link to="/terms" className="text-primary underline font-medium">
                      Conditions Générales d'Utilisation
                    </Link>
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

export default Cookies;
