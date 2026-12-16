import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { LegalSection } from "@/components/legal/LegalSection";
import { TableOfContents } from "@/components/legal/TableOfContents";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, Shield } from "lucide-react";
import { Link } from "react-router-dom";

const Privacy = () => {
  const sections = [
    { id: "introduction", label: "1. Introduction" },
    { id: "donnees", label: "2. Données collectées" },
    { id: "finalites", label: "3. Finalités du traitement" },
    { id: "base-legale", label: "4. Base légale" },
    { id: "destinataires", label: "5. Destinataires des données" },
    { id: "conservation", label: "6. Durée de conservation" },
    { id: "droits", label: "7. Vos droits (RGPD)" },
    { id: "securite", label: "8. Sécurité des données" },
    { id: "transferts", label: "9. Transferts internationaux" },
    { id: "modifications", label: "10. Modifications" },
    { id: "contact", label: "11. Contact et réclamation" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Politique de Confidentialité"
        description="Découvrez comment Nomadly protège vos données personnelles conformément au RGPD."
        keywords="confidentialité, rgpd, données personnelles, vie privée, protection des données"
        canonicalUrl="/privacy"
      />
      <Navbar />
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))] pb-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="h-8 w-8 text-primary" />
                <h1 className="text-4xl font-bold">Politique de Confidentialité</h1>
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
                    Chez Nomadly, nous prenons la protection de vos données personnelles très au sérieux et nous nous engageons à respecter 
                    le Règlement Général sur la Protection des Données (RGPD).
                  </AlertDescription>
                </Alert>

                <LegalSection id="introduction" title="1. Introduction">
                  <p>
                    La présente Politique de Confidentialité décrit comment <strong>Nomadly</strong> (ci-après "nous", "notre") collecte, 
                    utilise, stocke et protège vos données personnelles lorsque vous utilisez notre plateforme de location de camping-cars.
                  </p>
                  <p className="mt-4">
                    <strong>Responsable de traitement :</strong> Stephane Dordoigne<br />
                    <strong>Adresse :</strong> Vale Covo - Boliqueime, Portugal<br />
                    <strong>Email :</strong> <a href="mailto:nomadly.portugal@gmail.com" className="text-primary underline">nomadly.portugal@gmail.com</a>
                  </p>
                </LegalSection>

                <LegalSection id="donnees" title="2. Données collectées">
                  <p>Nous collectons les catégories de données suivantes :</p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">2.1 Données d'inscription</h3>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>Nom et prénom</li>
                    <li>Adresse email</li>
                    <li>Numéro de téléphone</li>
                    <li>Mot de passe (chiffré)</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">2.2 Données de profil</h3>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>Photo de profil</li>
                    <li>Biographie</li>
                    <li>Préférences linguistiques et de devise</li>
                    <li>Badges et récompenses</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">2.3 Données de réservation</h3>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>Informations sur les réservations (dates, véhicule, prix)</li>
                    <li>Historique des locations</li>
                    <li>Avis et évaluations</li>
                    <li>Messages échangés avec d'autres utilisateurs</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">2.4 Données de paiement</h3>
                  <p>
                    Les informations bancaires sont collectées et traitées par notre prestataire de paiement sécurisé. Nomadly ne stocke jamais 
                    vos données bancaires complètes.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">2.5 Données de navigation</h3>
                  <ul className="list-disc pl-6 space-y-2">
                    <li>Adresse IP</li>
                    <li>Type de navigateur et appareil</li>
                    <li>Pages visitées et durée des visites</li>
                    <li>Cookies (voir notre <Link to="/cookies" className="text-primary underline">Politique de Cookies</Link>)</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">2.6 Données de localisation</h3>
                  <p>
                    Si vous l'autorisez, nous collectons votre localisation pour vous proposer des itinéraires et des camping-cars à proximité.
                  </p>
                </LegalSection>

                <LegalSection id="finalites" title="3. Finalités du traitement">
                  <p>Vos données sont traitées pour les finalités suivantes :</p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li><strong>Gestion des réservations :</strong> Traitement des demandes de location, communication entre Loueurs et Voyageurs.</li>
                    <li><strong>Paiements sécurisés :</strong> Traitement des transactions financières.</li>
                    <li><strong>Amélioration des services :</strong> Analyse statistique pour optimiser l'expérience utilisateur.</li>
                    <li><strong>Communication :</strong> Envoi d'emails de confirmation, notifications importantes.</li>
                    <li><strong>Marketing :</strong> Newsletters et offres promotionnelles (avec votre consentement).</li>
                    <li><strong>Sécurité :</strong> Prévention de la fraude et protection de la plateforme.</li>
                    <li><strong>Conformité légale :</strong> Respect de nos obligations légales et réglementaires.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="base-legale" title="4. Base légale">
                  <p>Nous traitons vos données personnelles sur les bases légales suivantes :</p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li><strong>Exécution du contrat :</strong> Nécessaire pour fournir nos services de location.</li>
                    <li><strong>Consentement :</strong> Pour les cookies non essentiels, la localisation, le marketing.</li>
                    <li><strong>Intérêt légitime :</strong> Amélioration de la plateforme, prévention de la fraude.</li>
                    <li><strong>Obligation légale :</strong> Conservation des données fiscales et comptables.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="destinataires" title="5. Destinataires des données">
                  <p>Vos données peuvent être partagées avec :</p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li><strong>Autres utilisateurs :</strong> Les Loueurs voient certaines informations des Voyageurs (nom, photo) et vice versa, uniquement dans le cadre d'une réservation.</li>
                    <li><strong>Prestataires de services :</strong> Hébergement (Lovable Cloud), paiement (prestataire certifié), analyse (avec anonymisation si possible).</li>
                    <li><strong>Autorités :</strong> Si requis par la loi (injonction judiciaire, enquête pénale).</li>
                  </ul>
                  <p className="mt-4">
                    Nous ne vendons jamais vos données à des tiers.
                  </p>
                </LegalSection>

                <LegalSection id="conservation" title="6. Durée de conservation">
                  <ul className="list-disc pl-6 space-y-2">
                    <li><strong>Comptes actifs :</strong> Pendant toute la durée d'utilisation de votre compte.</li>
                    <li><strong>Données de réservation :</strong> 5 ans après la fin de la location (obligations comptables).</li>
                    <li><strong>Données de paiement :</strong> Selon les obligations légales (généralement 5 ans).</li>
                    <li><strong>Cookies :</strong> Maximum 13 mois (voir notre <Link to="/cookies" className="text-primary underline">Politique de Cookies</Link>).</li>
                    <li><strong>Comptes supprimés :</strong> 30 jours après la suppression, puis effacement définitif (sauf obligations légales).</li>
                  </ul>
                </LegalSection>

                <LegalSection id="droits" title="7. Vos droits (RGPD)">
                  <p>Conformément au RGPD, vous disposez des droits suivants :</p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">7.1 Droit d'accès</h3>
                  <p>Vous pouvez demander une copie de toutes les données que nous détenons sur vous.</p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">7.2 Droit de rectification</h3>
                  <p>Vous pouvez corriger vos données inexactes ou incomplètes directement depuis votre profil.</p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">7.3 Droit à l'effacement ("droit à l'oubli")</h3>
                  <p>Vous pouvez demander la suppression de vos données, sauf si nous devons les conserver pour des raisons légales.</p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">7.4 Droit à la portabilité</h3>
                  <p>Vous pouvez récupérer vos données dans un format structuré et lisible par machine.</p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">7.5 Droit d'opposition</h3>
                  <p>Vous pouvez vous opposer au traitement de vos données à des fins de marketing direct.</p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">7.6 Droit à la limitation du traitement</h3>
                  <p>Vous pouvez demander de limiter temporairement l'utilisation de vos données.</p>
                  
                  <p className="mt-4 font-semibold">
                    Pour exercer vos droits, contactez-nous par email (réponse sous 48h) à{" "}
                    <a href="mailto:nomadly.portugal@gmail.com" className="text-primary underline">nomadly.portugal@gmail.com</a>
                  </p>
                </LegalSection>

                <LegalSection id="securite" title="8. Sécurité des données">
                  <p>Nous mettons en œuvre des mesures techniques et organisationnelles pour protéger vos données :</p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li><strong>Chiffrement SSL/TLS :</strong> Toutes les communications sont sécurisées.</li>
                    <li><strong>Hébergement sécurisé :</strong> Serveurs certifiés avec sauvegardes régulières.</li>
                    <li><strong>Accès limité :</strong> Seuls les employés autorisés ont accès aux données sensibles.</li>
                    <li><strong>Mots de passe :</strong> Stockés avec un algorithme de hachage sécurisé.</li>
                    <li><strong>Surveillance :</strong> Détection et prévention des intrusions.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="transferts" title="9. Transferts internationaux">
                  <p>
                    Vos données sont hébergées sur des serveurs situés dans l'Union Européenne. En cas de transfert hors UE, nous nous assurons 
                    que des garanties appropriées sont en place (clauses contractuelles types approuvées par la Commission européenne).
                  </p>
                </LegalSection>

                <LegalSection id="modifications" title="10. Modifications">
                  <p>
                    Nous pouvons modifier cette Politique de Confidentialité pour refléter les évolutions de nos pratiques ou de la réglementation. 
                    En cas de modification substantielle, nous vous en informerons par email ou via une notification sur la plateforme.
                  </p>
                </LegalSection>

                <LegalSection id="contact" title="11. Contact et réclamation">
                  <p>
                    Pour toute question concernant vos données personnelles ou pour exercer vos droits :
                  </p>
                  <p className="mt-4">
                    <strong>Email :</strong> <a href="mailto:nomadly.portugal@gmail.com" className="text-primary underline">nomadly.portugal@gmail.com</a><br />
                    <strong>Adresse :</strong> Vale Covo - Boliqueime, Portugal
                  </p>
                  <p className="mt-4">
                    Si vous estimez que vos droits ne sont pas respectés, vous pouvez déposer une réclamation auprès de l'autorité de contrôle compétente :
                  </p>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li><strong>Portugal :</strong> Comissão Nacional de Proteção de Dados (CNPD) - <a href="https://www.cnpd.pt" target="_blank" rel="noopener noreferrer" className="text-primary underline">www.cnpd.pt</a></li>
                    <li><strong>France :</strong> Commission Nationale de l'Informatique et des Libertés (CNIL) - <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer" className="text-primary underline">www.cnil.fr</a></li>
                  </ul>
                </LegalSection>

                <Alert className="mt-8">
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Consultez également nos{" "}
                    <Link to="/terms" className="text-primary underline font-medium">
                      Conditions Générales d'Utilisation
                    </Link>
                    {" "}et notre{" "}
                    <Link to="/cookies" className="text-primary underline font-medium">
                      Politique de Cookies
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

export default Privacy;
