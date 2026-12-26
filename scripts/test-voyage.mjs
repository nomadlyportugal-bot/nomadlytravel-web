import { buildSync } from 'esbuild';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
const out = join(mkdtempSync(join(tmpdir(), 'voyage-')), 'voyage.mjs');
buildSync({ entryPoints: ['src/data/voyage.ts'], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' });
const { validerVoyageSnapshot, snapshotDepuisListeLocale, titreVoyage, budgetTotalVoyage,
  lignesVersPackingItems, depensesVersTripExpenses, voyageursVersTripParticipants,
  snapshotSansEmailsAdultes, fusionnerEmailsAdultesProprietaire } = await import(out);
let echecs = 0;
const check = (nom, cond) => { console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!cond) echecs++; };

const brut = {
  version: 1, universId: 'van', explorateur: 'fille-blonde', ageEnfant: 12, prenom: 'Lina',
  objetsEnfant: { velo: [], van: ['Ta gourde'], rando: [] },
  objetsFaits: { velo: [], van: ['Ta gourde'], rando: [] },
  propositions: [{ id: 'p1', univers: 'van', objet: 'Mon livre', statut: 'attente' }],
  niveauxOuverts: ['recommande', 'nimporte'],
  assistant: {
    etape: 5, profil: 'famille', destination: 'Algarve', duree: 7, lessive: 'oui',
    depart: '2027-07-03', retour: '2027-07-09', adultes: 2, enfants: 2,
    agesEnfants: [6, 12], bebes: 1, animalEspece: 'chien', animalNombre: 1, conditions: { bivouac: true, location: false, etranger: true },
    budget: '', coches: ['van|catalogue|N001'], attributions: { 'van|catalogue|N001': 'Parent 2' },
    budgetPostes: { alimentation: '300', transport: '100,50', hebergement: '400', activites: '', imprevus: '80' },
    depenses: [{ id: 'd1', poste: 'transport', libelle: 'Péage', montant: 25.5 }],
  },
};
const snap = validerVoyageSnapshot(brut);
check('snapshot famille bébé chien validé', Boolean(snap));
check('niveau inconnu retiré', snap.niveauxOuverts.length === 1);
check('titre et budget total', titreVoyage(snap).includes('Algarve') && budgetTotalVoyage(snap) === 880.5);
check('proposition enfant conservée', snap.propositions[0].statut === 'attente');
check('conditions bivouac étranger conservées', snap.assistant.conditions.bivouac && snap.assistant.conditions.etranger && !snap.assistant.conditions.location);
const trip_participants = voyageursVersTripParticipants(snap);
check('voyageurs parents enfants 12 ans sans compte bébé chien',
  trip_participants.map((p) => p.role).join(',') === 'owner,member,child,child,baby,animal');
check('âges trip_participants schéma complet', trip_participants[2].age === 6 && trip_participants[3].age === 12 && trip_participants[0].name === 'Parent 1' && !('sort_order' in trip_participants[5]));
const packing_items = lignesVersPackingItems([
  { cle: 'a', objet: 'Tente', qui: 'Parent 1', quantite: 1, enfant: false, commun: true, categorie: 'Couchage', niveau: 'essentiel' },
  { cle: 'a', objet: 'Doublon', qui: 'Parent 2', quantite: 1, enfant: false, commun: true, categorie: 'Couchage', niveau: 'essentiel' },
  { cle: 'b', objet: 'Ta gourde', qui: 'Enfant 1', quantite: 1, enfant: true, objetMission: 'Ta gourde', categorie: 'Mission Noma', niveau: 'essentiel' },
], (l) => l.cle === 'a');
check('packing_items schéma complet sans doublon, coche et mission', packing_items.length === 2 && packing_items[0].is_checked && packing_items[0].assigned_to_id === null && packing_items[0].subtitle.includes('Parent 1') && packing_items[1].from_noma && packing_items[1].subtitle.includes('Mission enfant'));
check('trip_expenses schéma complet prévu et dépensé en euros', depensesVersTripExpenses(snap).some((d) => d.planned_amount === 100.5 && d.day_label === 'Prévu') && depensesVersTripExpenses(snap).some((d) => d.spent_amount === 25.5 && d.note === 'Péage'));
const migre = snapshotDepuisListeLocale({
  profil: 'seul', universId: 'velo', destination: 'Séville', depart: '2027-07-03', retour: '2027-07-09',
  adultes: 1, enfants: 0, agesEnfants: [], bebes: 0, animalEspece: '', animalNombre: 1,
  coches: [], attributions: {}, budgetPostes: snap.assistant.budgetPostes, niveauxOuverts: [],
}, snap);
check('migration liste locale seul vélo', migre.assistant.profil === 'seul' && migre.universId === 'velo');
check('snapshot invalide refusé', validerVoyageSnapshot({ assistant: null }) === null);
check('bornes âges et voyageurs', validerVoyageSnapshot({
  ...brut, ageEnfant: 99, assistant: { ...brut.assistant, adultes: 99, agesEnfants: [1, 99] },
}).assistant.adultes === 10);
check('snapshot famille composition et étape moment enfant conservées',
  snap.assistant.etape === 5 && snap.assistant.adultes === 2 && snap.assistant.enfants === 2
  && snap.assistant.bebes === 1 && snap.assistant.agesEnfants.join(',') === '6,12'
  && snap.prenom === 'Lina' && snap.ageEnfant === 12);
const normalise = validerVoyageSnapshot({ ...brut, assistant: { ...brut.assistant, profil: 'seul', adultes: 4, enfants: 2, bebes: 1 } });
check('snapshot seul normalisé 1 voyageur sans enfant ni bébé',
  normalise.assistant.adultes === 1 && normalise.assistant.enfants === 0 && normalise.assistant.bebes === 0);
const agesCompletes = validerVoyageSnapshot({ ...brut, assistant: { ...brut.assistant, agesEnfants: [6] } });
check('snapshot âges complétés pour chaque enfant', agesCompletes.assistant.agesEnfants.join(',') === '6,12');
const prenomsSnap = validerVoyageSnapshot({ ...brut, assistant: { ...brut.assistant, prenomsAdultes: ['Franck', 'Ana'], prenomsEnfants: ['Lina', 'Noah'] } });
check('participants clés stables partage', trip_participants.map((p) => p.client_key).join(',') === 'adult-0,adult-1,child-0,child-1,baby-0,animal-0' && trip_participants[0].invite_status === 'accepted' && trip_participants[1].invite_status === 'declared' && trip_participants[3].setup === 'parents');
const teenSnap = validerVoyageSnapshot({ ...brut, assistant: { ...brut.assistant, agesEnfants: [6, 13] } });
check('adolescent compte seulement 13 ans', voyageursVersTripParticipants(teenSnap)[3].role === 'teen' && voyageursVersTripParticipants(teenSnap)[3].setup === 'supervised');
check('snapshot prénoms voyageurs conservés participants', prenomsSnap.assistant.prenomsAdultes.join(',') === 'Franck,Ana' && voyageursVersTripParticipants(prenomsSnap).map((x) => x.name).slice(0,4).join(',') === 'Franck,Ana,Lina,Noah');

const emailsSnap = validerVoyageSnapshot({ ...brut, assistant: { ...brut.assistant, prenomsAdultes: ['Franck', 'Ana'], emailsAdultes: [' Franck@Exemple.fr ', 'ana@exemple.fr'], prenomsEnfants: ['Lina', 'Noah'] } });
const participantsEmails = voyageursVersTripParticipants(emailsSnap);
check('e-mails adultes seulement, aucun enfant adolescent bébé animal',
  participantsEmails[0].invite_email === 'franck@exemple.fr' && participantsEmails[1].invite_email === 'ana@exemple.fr'
  && participantsEmails.slice(2).every((x) => x.invite_email === null));
check('snapshot partagé sans e-mails adultes',
  snapshotSansEmailsAdultes(emailsSnap).assistant.emailsAdultes.join(',') === ',');
check('fusion e-mails propriétaire par clé adulte',
  fusionnerEmailsAdultesProprietaire(snapshotSansEmailsAdultes(emailsSnap), [
    { client_key: 'adult-0', role: 'owner', invite_email: 'franck@exemple.fr' },
    { client_key: 'adult-1', role: 'member', invite_email: 'ana@exemple.fr' },
    { client_key: 'child-1', role: 'teen', invite_email: 'interdit@exemple.fr' },
  ]).assistant.emailsAdultes.join(',') === 'franck@exemple.fr,ana@exemple.fr');
check('e-mail adulte invalide nettoyé',
  validerVoyageSnapshot({ ...brut, assistant: { ...brut.assistant, emailsAdultes: ['pas-un-email', 'ana@exemple.fr'] } }).assistant.emailsAdultes.join(',') === ',ana@exemple.fr');
// Régression 18 déc. 22 h 07 : adult-1 ressaisi, puis sauvegarde, mais
// invite_email NULL en base et diagnostic « aucun adulte éligible ».
// La liste locale ne contient volontairement aucun e-mail ([]), elle ne
// doit jamais écraser la saisie adult-1 du snapshot courant.
const migreAvecAmi = snapshotDepuisListeLocale({
  profil: 'amis', universId: 'velo', destination: 'Séville', depart: '2027-07-03', retour: '2027-07-09',
  adultes: 2, enfants: 0, agesEnfants: [], bebes: 0, animalEspece: '', animalNombre: 1,
  prenomsAdultes: ['Franck', 'Ana'], emailsAdultes: [],
  coches: [], attributions: {}, budgetPostes: snap.assistant.budgetPostes, niveauxOuverts: [],
}, emailsSnap);
check('régression adult-1 liste locale sans e-mails ne vide pas la saisie',
  migreAvecAmi.assistant.emailsAdultes.join(',') === 'franck@exemple.fr,ana@exemple.fr'
  && voyageursVersTripParticipants(migreAvecAmi)[1].client_key === 'adult-1'
  && voyageursVersTripParticipants(migreAvecAmi)[1].invite_email === 'ana@exemple.fr');
check('régression adult-1 saisie locale gagne sur serveur vide ou ancien',
  fusionnerEmailsAdultesProprietaire(emailsSnap, [
    { client_key: 'adult-0', role: 'owner', invite_email: 'franck@exemple.fr' },
    { client_key: 'adult-1', role: 'member', invite_email: null },
  ]).assistant.emailsAdultes[1] === 'ana@exemple.fr'
  && fusionnerEmailsAdultesProprietaire(emailsSnap, [
    { client_key: 'adult-1', role: 'member', invite_email: 'ancienne@exemple.fr' },
  ]).assistant.emailsAdultes[1] === 'ana@exemple.fr');

console.log(echecs ? `\n${echecs} échec(s)` : '\nTous les tests voyage passent.');
process.exit(echecs ? 1 : 0);
