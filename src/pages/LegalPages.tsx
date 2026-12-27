import type { ReactNode } from 'react';
import { Legal } from './Pages';

const CONTACT = 'bonjour@nomadlytravel.com';
const VERSION = '18 décembre 2026';

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="mt-9">
      <h2 className="text-2xl font-extrabold text-[#14231d]">{titre}</h2>
      <div className="mt-3 space-y-3 leading-7">{children}</div>
    </section>
  );
}

function Liste({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {items.map((item, index) => <li key={index}>{item}</li>)}
    </ul>
  );
}

function Contact() {
  return <a className="font-bold text-[#174f3a] underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>;
}

export function MentionsLegales() {
  return (
    <Legal titrePage="Mentions légales">
      <p className="font-semibold text-[#14231d]">Version du {VERSION}.</p>

      <Section titre="Éditeurs du service">
        <p>
          Nomadly, accessible à l’adresse nomadlytravel.com, est édité par <strong>Franck Salomon</strong> et
          {' '}<strong>Bruno Dos Santos</strong>, en nom propre. Ils sont conjointement responsables du service et,
          pour les traitements décrits dans la politique de confidentialité, conjointement responsables du traitement
          au sens du Règlement général sur la protection des données (RGPD).
        </p>
        <p>Contact direct : <Contact />.</p>
        <p>
          Nomadly est un service web gratuit d’aide à la préparation et à l’organisation de voyages : liste
          « Qui prend quoi ? », répartition entre voyageurs, budget, étapes, rappels, carnet de voyage et missions
          enfant supervisées par les parents. Aucun paiement n’est demandé sur ce site. Aucune peluche, aucun produit
          et aucun téléchargement d’application mobile ne sont vendus ou proposés ici.
        </p>
      </Section>

      <Section titre="Hébergement et services techniques">
        <Liste items={[
          <>Le site statique est hébergé par <strong>GitHub Pages</strong>, service de GitHub.</>,
          <>Les comptes, profils privés et voyages sauvegardés sont hébergés chez <strong>Supabase</strong>, avec le projet Nomadly configuré dans la région Europe Irlande (eu-west-1).</>,
          <>La météo de destination est fournie à la demande par <strong>Open-Meteo</strong>. Les liens de carte et d’itinéraire ouvrent, selon le choix de l’utilisateur, <strong>OpenStreetMap</strong> ou <strong>Google Maps</strong>.</>,
          <>Les invitations de voyage par e-mail aux adultes déclarés sont envoyées via <strong>Resend</strong>, depuis le domaine vérifié nomadlytravel.com configuré en région Irlande, automatiquement après la sauvegarde du voyage par son propriétaire, pour les adultes déclarés non encore invités ou dont l’adresse a changé, sans doublon lors des sauvegardes suivantes. Le propriétaire peut aussi renvoyer manuellement. Le partage reste aussi possible par lien ou code transmis par le propriétaire.</>,
        ]} />
      </Section>

      <Section titre="Propriété intellectuelle">
        <p>
          Sauf mention contraire, le nom Nomadly, les textes, l’interface, les illustrations, Noma le petit crabe,
          les explorateurs et les autres éléments du site sont protégés par les droits de propriété intellectuelle
          applicables. Toute reproduction, extraction, adaptation ou exploitation commerciale sans autorisation
          écrite préalable est interdite, hors les usages permis par la loi.
        </p>
        <p>
          Les contenus saisis par les utilisateurs dans leurs voyages restent les leurs. Les conditions
          d’utilisation précisent la licence limitée nécessaire pour héberger, afficher et partager ces contenus
          avec les membres acceptés du voyage concerné.
        </p>
      </Section>

      <Section titre="Liens et services externes">
        <p>
          Les liens vers OpenStreetMap, Google Maps, Open-Meteo ou d’autres sites ouvrent des services exploités par
          des tiers, sous leurs propres conditions et politiques de confidentialité. Nomadly ne contrôle pas ces
          services et ne garantit ni leurs cartes, ni leurs itinéraires, ni leurs prévisions.
        </p>
      </Section>

      <Section titre="Responsabilité et droit applicable">
        <p>
          Nomadly fournit des aides à la préparation. Les listes, budgets conseillés, rappels, cartes et météos ne
          remplacent pas la vérification des papiers, réservations, conditions de route, règles locales, consignes
          de sécurité et avis des professionnels compétents.
        </p>
        <p>
          Le service est régi par le droit portugais, sans priver un consommateur des protections impératives du droit
          de son pays de résidence lorsque celles-ci s’appliquent. Pour toute question ou réclamation, écris à
          {' '}<Contact />.
        </p>
      </Section>
    </Legal>
  );
}

export function Confidentialite() {
  return (
    <Legal titrePage="Confidentialité">
      <p className="font-semibold text-[#14231d]">Version du {VERSION}.</p>
      <p>
        Cette politique explique quelles données personnelles Nomadly traite, pourquoi, sur quelle base légale,
        avec qui elles sont partagées, combien de temps elles sont conservées et comment exercer tes droits.
        Nomadly ne vend pas de données personnelles, ne diffuse pas de publicité ciblée et ne crée pas de profil
        public d’enfant.
      </p>

      <Section titre="1. Responsables du traitement et contact">
        <p>
          Les responsables conjoints du traitement sont <strong>Franck Salomon</strong> et
          {' '}<strong>Bruno Dos Santos</strong>, éditeurs de Nomadly en nom propre. Pour toute question de
          confidentialité ou demande d’exercice de droits, écris à <Contact />. Aucun délégué à la protection des
          données n’est désigné à la date de cette version ; cette adresse est le point de contact confidentialité.
        </p>
      </Section>

      <Section titre="2. Données traitées, finalités et bases légales">
        <Liste items={[
          <><strong>Voyage sans compte, sur l’appareil :</strong> profil de voyage, destination, dates, composition du groupe, prénoms saisis, âges des enfants, animal, liste, coches, attributions, budget, dépenses, étapes, carnet, rappels, explorateur et propositions enfant. Ces données restent dans le stockage local du navigateur et servent à fournir le service demandé, y compris hors ligne après la première ouverture. Base légale : exécution des mesures demandées par l’utilisateur et, pour le stockage strictement nécessaire, fourniture du service expressément demandé.</>,
          <><strong>Compte et profil privé :</strong> adresse e-mail, mot de passe sous forme protégée par le service d’authentification, prénom, nom, ville, pays, avatar choisi, mode famille, dates de création et acceptations des conditions. Finalités : créer et sécuriser le compte, confirmer l’adresse, permettre la connexion, la réinitialisation du mot de passe, l’export et la suppression. Bases légales : exécution du contrat de service gratuit et intérêt légitime de sécurité.</>,
          <><strong>Voyages sauvegardés et partagés :</strong> contenu du voyage, voyageurs déclarés, prénoms, âges des enfants, rôles, attributions, coches, budget, dépenses, étapes, carnet, rappels, propositions enfant, statut d’invitation nominative, demande d’accès et décision du propriétaire et, pour les adultes seulement, adresse e-mail d’invitation déclarée par le propriétaire. Finalités : sauvegarde, accès sur plusieurs appareils, partage avec les membres acceptés et fonctionnement « Qui prend quoi ? ». Bases légales : exécution du contrat avec le titulaire du compte et intérêt légitime à permettre l’invitation des personnes choisies par le propriétaire.</>,
          <><strong>Enfants :</strong> prénom ou nom donné à l’explorateur, âge ou tranche d’âge, objets proposés, objets trouvés, étoiles, patchs et niveau. Aucun e-mail d’enfant n’est demandé pour une invitation, aucune messagerie enfant n’existe, aucun profil enfant n’est public et aucune position d’enfant n’est demandée, enregistrée ou partagée. De 4 à 12 ans, aucun compte autonome : l’enfant utilise l’espace enfant via le compte du parent, qui valide ou refuse ses propositions. L’adolescent de 13 à 16 ans ne rejoint un voyage partagé que comme membre supervisé, sur invitation du propriétaire et avec consentement parental explicite enregistré avec version et date. Aucun e-mail enfant n’est collecté dans le voyage.</>,
          <><strong>Position actuelle :</strong> si tu cliques sur « Ma position » et autorises ton navigateur, tes coordonnées arrondies s’affichent sur cet écran. Elles ne sont ni enregistrées ni partagées par Nomadly. Base légale : ton consentement donné dans le navigateur, révocable dans ses réglages.</>,
          <><strong>Météo et cartes :</strong> lorsque la météo est demandée, la destination saisie et l’adresse IP de la connexion sont transmises à Open-Meteo pour obtenir les coordonnées puis la prévision. Lorsque tu ouvres un lien de carte ou d’itinéraire, les lieux saisis sont transmis à OpenStreetMap ou Google Maps. Bases légales : service demandé par l’utilisateur et intérêt légitime à fournir la fonction choisie.</>,
          <><strong>Contact et assistance :</strong> adresse e-mail, contenu du message et échanges nécessaires pour répondre, traiter une demande de droits, un incident ou une réclamation. Bases légales : intérêt légitime de réponse et, selon la demande, obligation légale.</>,
          <><strong>Données techniques et de sécurité :</strong> adresse IP, date et heure, navigateur, journaux de connexion et d’erreurs traités par l’hébergeur et le fournisseur du compte pour livrer le site, prévenir les abus et diagnostiquer les incidents. Base légale : intérêt légitime de sécurité et de fonctionnement.</>,
        ]} />
        <p>
          Les données obligatoires sont signalées dans les formulaires. Sans adresse e-mail et mot de passe, aucun
          compte ne peut être créé. Sans sauvegarde connectée, le voyage reste sur l’appareil et peut être perdu si
          le stockage du navigateur est effacé.
        </p>
        <p>
          Si un propriétaire saisit le prénom ou l’e-mail d’un autre adulte pour l’inviter, cette personne peut
          exercer ses droits à l’adresse de contact ci-dessus, notamment s’opposer à l’invitation ou demander
          l’effacement de son adresse déclarée. L’e-mail d’invitation d’un adulte n’est visible que par le
          propriétaire du voyage, n’est pas inclus dans le contenu partagé du voyage et est retiré des exports.
        </p>
      </Section>

      <Section titre="3. Âge, compte et consentement parental">
        <p>
          Au Portugal, l’âge à partir duquel un enfant peut consentir seul au traitement de ses données pour un
          service de la société de l’information est de 13 ans, selon l’article 16 de la loi portugaise
          n.º 58/2019. D’autres pays peuvent fixer un âge plus élevé. Un compte Nomadly ne doit donc être créé que
          par une personne ayant atteint l’âge applicable dans son pays de résidence ou, à défaut, par le titulaire
          de l’autorité parentale qui crée et supervise le compte.
        </p>
        <p>
          Un enfant de moins de 13 ans ne doit pas créer de compte Nomadly. De 4 à 12 ans, il utilise les missions
          dans le voyage familial via le compte du parent. Un adolescent de 13 à 16 ans ne peut rejoindre un voyage
          partagé qu’avec le consentement explicite de son parent ou représentant légal, enregistré avec la version
          du texte et la date, et sous sa supervision. Le parent peut retirer ce consentement à tout moment en
          demandant la révocation au propriétaire ou à <Contact /> ; le retrait ne rend pas illicite le traitement
          antérieur. Les parents peuvent demander l’accès, l’export, la rectification ou l’effacement des données
          de leur enfant à la même adresse.
        </p>
      </Section>

      <Section titre="4. Destinataires, sous-traitants et transferts">
        <Liste items={[
          <><strong>Membres du voyage :</strong> chaque membre accepté voit et peut modifier le contenu partagé du voyage. Le propriétaire voit en plus les e-mails d’invitation des adultes déclarés. Un membre révoqué perd l’accès au voyage partagé.</>,
          <><strong>Supabase :</strong> authentification, base de données, règles d’accès et fonctions serveur. Le projet Nomadly est configuré en Europe, région Irlande. Supabase et ses sous-traitants peuvent toutefois traiter certaines données techniques ou d’assistance hors de l’Espace économique européen, notamment aux États-Unis ou à Singapour, dans le cadre de leur accord de traitement des données et des clauses contractuelles types de la Commission européenne.</>,
          <><strong>GitHub Pages :</strong> hébergement du site statique. GitHub indique que l’adresse IP du visiteur est journalisée et conservée pour des raisons de sécurité. Ce traitement peut impliquer des infrastructures ou sous-traitants hors de l’Espace économique européen, encadrés par les engagements contractuels et mécanismes de transfert de GitHub.</>,
          <><strong>Open-Meteo :</strong> géocodage de la destination et prévision météo à la demande. Open-Meteo agit comme responsable indépendant pour les données qu’il reçoit.</>,
          <><strong>OpenStreetMap et Google Maps :</strong> services externes ouverts uniquement lorsque tu cliques sur un lien de carte ou d’itinéraire. Ils agissent selon leurs propres politiques.</>,
          <><strong>E-mail :</strong> les e-mails de confirmation et de réinitialisation du compte sont envoyés par le service d’authentification Supabase. Les invitations de voyage aux adultes déclarés sont envoyées par <strong>Resend</strong>, automatiquement après sauvegarde du voyage par le propriétaire pour les adultes déclarés concernés, ou lors d’un renvoi manuel du propriétaire, depuis bonjour@nomadlytravel.com sur le domaine vérifié configuré en région Irlande. Resend reçoit les données strictement nécessaires à l’envoi : adresse e-mail et prénom du destinataire adulte, prénom de l’expéditeur, nom, destination et dates du voyage, lien et code d’invitation, ainsi que l’adresse de réponse du propriétaire. Aucun e-mail d’invitation n’est adressé à un enfant ou à un adolescent. Resend et ses sous-traitants peuvent traiter certaines données techniques ou d’assistance hors de l’Espace économique européen dans le cadre de leur accord de traitement des données et des clauses contractuelles types de la Commission européenne.</>,
          <><strong>Autorités :</strong> les données ne sont communiquées à une autorité que lorsque la loi l’exige ou pour établir, exercer ou défendre un droit.</>,
        ]} />
        <p>
          Nomadly ne transmet pas les données des voyages à des annonceurs, courtiers en données ou réseaux sociaux.
          Aucune décision produisant des effets juridiques ou affectant significativement une personne n’est prise
          de manière exclusivement automatisée. Les listes et budgets sont des recommandations calculées à partir
          des réponses saisies, que l’utilisateur peut modifier.
        </p>
      </Section>

      <Section titre="5. Durées de conservation">
        <Liste items={[
          <><strong>Sur l’appareil :</strong> jusqu’à effacement par l’utilisateur, réinitialisation du voyage ou suppression du stockage du navigateur. À la déconnexion ou à la suppression du compte, Nomadly efface du navigateur le voyage local, les données enfant, le budget, le carnet, les propositions et l’identifiant du voyage compte. Le bouton « Effacer cet appareil » fait le même nettoyage sans supprimer le compte ni les voyages sauvegardés. Un code d’invitation en attente peut rester au maximum 7 jours sur l’appareil pour permettre le retour après inscription ou confirmation, sauf effacement manuel.</>,
          <><strong>Compte, profil et voyages sauvegardés :</strong> jusqu’à suppression du voyage ou du compte par l’utilisateur, ou jusqu’à une demande d’effacement recevable. La suppression du compte propriétaire supprime ses voyages pour tous les membres ; les participations à des voyages appartenant à d’autres sont détachées.</>,
          <><strong>Invitations :</strong> chaque invitation est nominative, liée au voyageur déclaré par le propriétaire, à son rôle et, pour un adulte, à son adresse e-mail. Le lien et le code expirent au plus tard 7 jours après leur génération, ou plus tôt si le propriétaire les régénère ou les ferme. La personne invitée demande l’accès avec son compte, puis le propriétaire approuve ou refuse avant tout accès au voyage. Seule une empreinte du code est conservée côté serveur, jamais le code en clair.</>,
          <><strong>Journal d’invitation par e-mail :</strong> le statut, la date et l’identifiant technique d’envoi sont conservés au maximum 12 mois après la dernière tentative, pour éviter les doublons et prouver l’envoi, puis supprimés lors du nettoyage périodique. Le code d’invitation n’est pas conservé en clair dans ce journal.</>,
          <><strong>Contact, assistance et demandes de droits :</strong> pendant le traitement de la demande, puis archivage limité à 3 ans lorsque cela est nécessaire pour prouver la réponse ou défendre un droit, sauf obligation légale différente.</>,
          <><strong>Journaux techniques :</strong> selon les durées de sécurité de GitHub et Supabase, limitées à ce qui est nécessaire au fonctionnement, à la prévention des abus et au diagnostic.</>,
          <><strong>Acceptations et consentements parentaux :</strong> version et date conservées pendant la participation au voyage et la vie du compte concerné, puis suppression avec le compte ou la participation, sauf conservation limitée nécessaire à la preuve d’un litige ou d’un signalement de sécurité.</>,
        ]} />
      </Section>

      <Section titre="6. Stockage local, cookies et hors ligne">
        <p>
          Nomadly utilise le stockage local et de session du navigateur ainsi qu’un service worker pour conserver
          le voyage sur l’appareil, maintenir la session connectée, mémoriser le code d’invitation nominative pendant la
          procédure de jonction, y compris après confirmation e-mail dans un autre onglet, garder les e-mails d’invitation adultes saisis pendant la session de l’onglet
          jusqu’à la sauvegarde, et permettre la consultation hors ligne après la première ouverture. Ces stockages
          sont nécessaires aux fonctions demandées. Nomadly ne dépose pas de cookie publicitaire et n’utilise pas
          d’outil de mesure d’audience à la date de cette version.
        </p>
        <p>
          Tu peux effacer ces données avec le bouton « Effacer cet appareil » dans ton compte ou dans les réglages de ton navigateur. L’effacement peut déconnecter le compte sur cet appareil et supprimer le voyage local non sauvegardé.
        </p>
      </Section>

      <Section titre="7. Sécurité">
        <p>
          Nomadly applique des mesures techniques et organisationnelles adaptées à sa taille et à ses risques :
          connexions chiffrées, authentification par mot de passe, règles d’accès par propriétaire et membre accepté,
          profil privé, invitation nominative limitée dans le temps, rôle imposé par le propriétaire, approbation du propriétaire avant accès, code d’invitation stocké sous forme d’empreinte,
          révocation des membres et séparation des e-mails d’invitation adultes du contenu partagé.
        </p>
        <p>
          Aucun service en ligne ne peut garantir une sécurité absolue. Protège ton mot de passe, ne partage pas ton
          lien ou code d’invitation publiquement et signale rapidement tout accès suspect à <Contact />.
        </p>
      </Section>

      <Section titre="8. Tes droits">
        <p>
          Selon les conditions du RGPD, tu disposes des droits d’accès, de rectification, d’effacement, de
          limitation, d’opposition, de portabilité des données fournies lorsque le traitement repose sur le contrat
          ou le consentement et est automatisé, ainsi que du droit de retirer un consentement à tout moment sans
          affecter la licéité du traitement antérieur.
        </p>
        <p>
          Tu peux exporter tes données et supprimer ton compte depuis ton tableau de bord, supprimer un voyage dont
          tu es propriétaire, quitter un voyage partagé et modifier ton profil. Pour les autres demandes, écris à
          {' '}<Contact />, de préférence depuis l’adresse du compte. Une preuve d’identité proportionnée peut être
          demandée si l’identité du demandeur est douteuse. La réponse est apportée sans retard injustifié et au
          plus tard dans un délai d’un mois, prolongeable de deux mois pour les demandes complexes ou nombreuses,
          avec information préalable. L’exercice des droits est gratuit, sauf demande manifestement infondée ou
          excessive au sens du RGPD.
        </p>
        <p>
          Tu peux aussi introduire une réclamation auprès de la <strong>Comissão Nacional de Proteção de Dados
          (CNPD)</strong>, autorité de contrôle portugaise, via son site cnpd.pt, ou auprès de l’autorité de
          protection des données de ton pays de résidence, de travail ou du lieu de l’infraction alléguée. Tu
          conserves également le droit d’agir devant les tribunaux compétents.
        </p>
      </Section>

      <Section titre="9. Signalement et protection des enfants">
        <p>
          Nomadly ne propose ni profil public d’enfant, ni messagerie, ni contact avec des inconnus, ni envoi de
          photo, ni position d’enfant, ni publicité ciblée, ni suivi publicitaire. Le propriétaire du voyage peut
          fermer l’invitation et révoquer immédiatement un membre. Pour signaler un abus, un accès suspect ou un
          contenu mettant un enfant en danger, écris à <Contact /> sans envoyer de photo ni de donnée sensible
          d’enfant. Nomadly peut suspendre ou fermer un accès, conserver les éléments strictement nécessaires au
          traitement du signalement et coopérer avec les autorités lorsque la loi l’exige. En danger immédiat,
          contacte d’abord les services d’urgence locaux.
        </p>
      </Section>

      <Section titre="10. Modifications">
        <p>
          Cette politique peut évoluer si le service, les prestataires ou la loi changent. La version applicable est
          celle publiée sur cette page. Toute modification importante, notamment l’activation d’un paiement, d’une mesure d’audience ou d’un nouveau prestataire recevant des
          données de voyage, sera signalée avant son entrée en vigueur lorsque cela est requis.
        </p>
      </Section>
    </Legal>
  );
}

export function ConditionsUtilisation() {
  return (
    <Legal titrePage="Conditions d'utilisation">
      <p className="font-semibold text-[#14231d]">Version du {VERSION}.</p>

      <Section titre="1. Service et acceptation">
        <p>
          Nomadly est un service web gratuit édité par Franck Salomon et Bruno Dos Santos, en nom propre, pour
          préparer et organiser des voyages seul, à plusieurs ou en famille : liste « Qui prend quoi ? »,
          répartition par prénom, budget, dépenses, étapes, rappels, carnet de voyage et missions enfant avec Noma.
        </p>
        <p>
          En créant un compte, tu acceptes ces conditions et reconnais avoir pris connaissance de la politique de
          confidentialité. En utilisant le service sans compte, tu acceptes les règles d’usage qui s’appliquent à
          cette utilisation. Si tu n’acceptes pas ces conditions, n’utilise pas Nomadly.
        </p>
      </Section>

      <Section titre="2. Âge, compte et sécurité">
        <Liste items={[
          <>Un compte ne peut être créé que par une personne ayant atteint l’âge de consentement numérique applicable dans son pays de résidence, soit 13 ans au Portugal, ou par le titulaire de l’autorité parentale qui crée et supervise le compte.</>,
          <>Un enfant de moins de 13 ans ne doit pas créer de compte. De 4 à 12 ans, l’enfant utilise l’espace enfant dans le voyage familial via le compte du parent. L’adolescent de 13 à 16 ans ne rejoint un voyage partagé que comme membre supervisé, sur invitation du propriétaire et avec consentement parental explicite enregistré avec version et date.</>,
          <>Tu dois fournir une adresse e-mail valide, garder ton mot de passe confidentiel et signaler tout accès non autorisé à <Contact />. Tu es responsable des actions réalisées depuis ton compte tant que tu n’as pas signalé une compromission.</>,
          <>Un compte est personnel. Ne crée pas de compte au nom d’une autre personne sans son autorisation, et ne contourne pas les règles d’accès, d’invitation ou de révocation.</>,
        ]} />
      </Section>

      <Section titre="3. Prix et fonctions">
        <p>
          Le service web Nomadly est gratuit à la date de cette version et aucun paiement n’est demandé sur le site.
          Les fonctions présentées sont celles effectivement disponibles dans l’interface. Nomadly peut corriger,
          améliorer, suspendre ou retirer une fonction pour des raisons techniques, de sécurité ou légales. Si une
          offre payante est proposée ultérieurement, son prix, sa durée, ses conditions de renouvellement et de
          résiliation seront présentés avant tout paiement et feront l’objet de conditions adaptées.
        </p>
      </Section>

      <Section titre="4. Voyage, partage et rôles">
        <Liste items={[
          <>Sans compte, le voyage est enregistré sur l’appareil. Connecté, tu peux le sauvegarder sur ton compte et le retrouver sur tes autres appareils après actualisation.</>,
          <>Le propriétaire d’un voyage choisit chaque personne invitée et son rôle, peut régénérer ou fermer son invitation nominative, approuver ou refuser sa demande d’accès, révoquer un membre et supprimer le voyage. La suppression par le propriétaire supprime le voyage pour tous les membres.</>,
          <>Chaque membre accepté voit et peut modifier le contenu partagé du voyage, notamment la liste, les attributions, les coches, le budget, les étapes, le carnet et les rappels. N’invite que des personnes de confiance.</>,
          <>Un membre peut quitter un voyage partagé. Un adolescent membre supervisé ne peut ni inviter, ni régénérer ou fermer une invitation, ni révoquer un membre, ni supprimer le voyage.</>,
          <>Le propriétaire est responsable des prénoms, e-mails d’adultes et autres informations qu’il déclare sur d’autres personnes. Il doit les informer de l’invitation et ne déclarer que les informations nécessaires.</>,
          <>Le lien et le code d’invitation sont nominatifs et confidentiels, expirent au plus tard après 7 jours et ne donnent aucun accès à eux seuls : la personne invitée doit se connecter avec le compte correspondant, respecter les règles d’âge et obtenir l’approbation du propriétaire.</>,
        ]} />
      </Section>

      <Section titre="5. Enfants et sécurité familiale">
        <p>
          L’enfant propose des objets, le propriétaire parent valide ou refuse. Aucun profil enfant public, aucune messagerie avec des inconnus, aucun envoi de photo et aucune position d’enfant ne sont proposés. L’enfant ne doit saisir que son prénom, jamais nom de famille, adresse, école, téléphone ou autre coordonnée. Les parents ou représentants
          légaux restent responsables de la supervision de l’enfant, des informations saisies le concernant et des
          personnes invitées dans le voyage familial.
        </p>
        <p>
          Il est interdit d’utiliser Nomadly pour exposer un enfant, publier ses informations dans un voyage partagé avec des personnes non autorisées, le mettre en contact avec un inconnu, lui demander une photo, sa position ou ses coordonnées, ou contourner la validation parentale. Tout abus peut être signalé à <Contact /> ; le propriétaire doit fermer l’invitation et révoquer l’accès concerné sans attendre. Nomadly peut suspendre ou fermer un accès pour protéger un enfant.
        </p>
      </Section>

      <Section titre="6. Contenus des utilisateurs">
        <p>
          Tu conserves tes droits sur les textes, listes, budgets, étapes, souvenirs et autres contenus que tu
          saisis. Tu accordes à Nomadly une licence gratuite, non exclusive et limitée à ce qui est nécessaire pour
          héberger, copier techniquement, afficher, sauvegarder, exporter et partager ces contenus avec les membres
          acceptés du voyage, pendant la durée nécessaire au fonctionnement du service.
        </p>
        <p>
          Tu garantis disposer des droits nécessaires sur les contenus saisis et ne pas y inclure d’informations
          illicites, trompeuses, diffamatoires, dangereuses ou portant atteinte aux droits d’autrui. Nomadly peut
          retirer un contenu ou suspendre un accès lorsqu’une violation grave ou répétée est constatée, dans le
          respect de la loi.
        </p>
      </Section>

      <Section titre="7. Usages interdits">
        <Liste items={[
          <>Accéder ou tenter d’accéder au compte, au voyage ou aux données d’une autre personne sans invitation ou autorisation.</>,
          <>Contourner la sécurité, sonder les vulnérabilités sans autorisation, perturber le service, automatiser des demandes abusives ou introduire un code malveillant.</>,
          <>Usurper une identité, inviter des personnes à des fins de harcèlement, de fraude, de publicité non sollicitée ou d’atteinte à un enfant.</>,
          <>Copier, extraire ou exploiter commercialement le service, ses listes, ses personnages ou son interface sans autorisation écrite, hors usages permis par la loi.</>,
        ]} />
      </Section>

      <Section titre="8. Aides à la préparation et services externes">
        <p>
          Les listes, quantités, budgets conseillés, rappels, étapes, cartes, itinéraires et météos sont des aides
          générales. Ils peuvent être incomplets, inadaptés à une situation particulière ou temporairement
          indisponibles. Vérifie toujours les papiers d’identité, autorisations de sortie du territoire, réservations,
          assurances, règles de transport, conditions météo et de route, équipements de sécurité et règles locales
          avant de partir.
        </p>
        <p>
          Nomadly ne remplace ni les services d’urgence, ni les professionnels du voyage, de la santé, de la
          sécurité, du droit ou de la finance. Les liens OpenStreetMap et Google Maps et les données Open-Meteo sont
          fournis par des tiers selon leurs propres conditions.
        </p>
      </Section>

      <Section titre="9. Disponibilité, sauvegarde et export">
        <p>
          Nomadly s’efforce de maintenir le service disponible et les données sauvegardées accessibles, sans garantir
          une disponibilité ininterrompue. Une maintenance, un incident chez un prestataire, une perte de connexion
          ou l’effacement du stockage local peuvent empêcher temporairement ou définitivement l’accès à un voyage
          non sauvegardé.
        </p>
        <p>
          Tu peux exporter les données de ton compte depuis ton tableau de bord. Il t’appartient de conserver une
          copie des informations importantes. En cas de conflit de modification entre appareils, Nomadly peut refuser
          un enregistrement qui écraserait une version plus récente et demander une actualisation.
        </p>
      </Section>

      <Section titre="10. Suspension, suppression et fin d’utilisation">
        <p>
          Tu peux cesser d’utiliser Nomadly, quitter un voyage partagé, supprimer un voyage dont tu es propriétaire
          ou supprimer ton compte depuis ton tableau de bord. La suppression du compte est définitive pour les
          voyages dont tu es propriétaire, y compris pour leurs membres.
        </p>
        <p>
          Nomadly peut suspendre ou fermer un compte en cas de violation grave ou répétée de ces conditions, de
          risque pour un enfant, d’atteinte à la sécurité ou d’obligation légale. Lorsque la loi ou la situation le
          permet, l’utilisateur est informé et peut présenter ses observations à <Contact />.
        </p>
      </Section>

      <Section titre="11. Responsabilité">
        <p>
          Dans les limites permises par la loi, Nomadly n’est pas responsable des dommages indirects, pertes de
          données non sauvegardées, décisions de voyage, réservations, itinéraires ou dépenses résultant de
          l’utilisation des aides du service ou de services externes. Rien dans ces conditions n’exclut la
          responsabilité en cas de faute intentionnelle, de négligence grave, d’atteinte à la vie ou à l’intégrité
          physique, ni les droits impératifs des consommateurs.
        </p>
      </Section>

      <Section titre="12. Modifications, droit applicable et contact">
        <p>
          Ces conditions peuvent évoluer avec le service ou la loi. La version applicable est publiée sur cette page
          avec sa date. Une modification importante sera signalée dans le service ou par e-mail lorsque cela est
          requis. La poursuite de l’utilisation après l’entrée en vigueur vaut acceptation, sauf lorsque la loi exige
          un accord exprès.
        </p>
        <p>
          Les conditions sont régies par le droit portugais, sans priver un consommateur des protections impératives
          de son pays de résidence. Les parties chercheront d’abord une solution amiable via <Contact />, sans
          limiter le droit de saisir une autorité ou un tribunal compétent. Si une clause est invalide, les autres
          clauses restent applicables.
        </p>
      </Section>
    </Legal>
  );
}
