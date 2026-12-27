import { useEffect, useState } from 'react';
import { Check, Copy, Link2, Mail, RefreshCw, ShieldCheck, UserMinus, Users } from 'lucide-react';
import type { SessionCompte } from '@/lib/supabase';
import { ErreurCompte } from '@/lib/supabase';
import {
  approuverInvitation, creerInvitationParticipant, desactiverInvitation, envoyerInvitationsEmail,
  listerInvitationsVoyage, listerMembresVoyage, listerStatutsInvitationsEmail,
  quitterVoyage, refuserInvitation, revoquerInvitation, revoquerMembre,
  type InvitationVoyage, type MembreVoyage, type StatutInvitationEmail, type VoyageCompte,
} from '@/lib/voyages';
import { formaterCodeInvitation, libelleRoleMembre, lienInvitation, peutGererPartage, VERSION_CONSENTEMENT_PARENTAL } from '@/data/partage';

const ENVOI_EMAIL_ACTIF = true;

export default function PartageVoyage({
  session, voyage, onChanged, onLeft, onBeforeSend, refreshKey = 0,
}: {
  session: SessionCompte;
  voyage: VoyageCompte;
  refreshKey?: number;
  onChanged?: () => void;
  onLeft?: () => void;
  /** Sauvegarde la saisie courante avant envoi manuel. Retourne true si
   * la sauvegarde a déjà déclenché l'invitation automatique. */
  onBeforeSend?: () => Promise<boolean>;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [membres, setMembres] = useState<MembreVoyage[]>([]);
  const [statutsEmail, setStatutsEmail] = useState<StatutInvitationEmail[]>([]);
  const [selectionEmail, setSelectionEmail] = useState<string[]>([]);
  const [invitations, setInvitations] = useState<InvitationVoyage[]>([]);
  const [codes, setCodes] = useState<Record<string, { code: string; expires_at: string }>>({});
  const [enCours, setEnCours] = useState('');
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const [attestationEnfant, setAttestationEnfant] = useState(false);
  const proprietaire = peutGererPartage(voyage.my_role);
  const adultesInvitables = membres.filter((m) =>
    proprietaire && m.role === 'member' && !m.is_me && Boolean(m.invite_email)
    && Boolean(m.client_key)
    && (m.invite_status === 'declared' || m.invite_status === 'pending'));
  const statutEmail = (m: MembreVoyage) =>
    statutsEmail.find((s) => s.participant_client_key === m.client_key);
  const invitationPour = (m: MembreVoyage) =>
    invitations.find((i) => i.participant_client_key === m.client_key
      && ['pending', 'approval_pending'].includes(i.status));
  const demandes = invitations.filter((i) => i.status === 'approval_pending');
  const invitationsActives = invitations.filter((i) => ['pending', 'approval_pending'].includes(i.status));
  const lienNominatifPossible = (m: MembreVoyage) => proprietaire && Boolean(m.client_key) && !m.is_me
    && ['declared', 'pending'].includes(m.invite_status ?? 'declared')
    && ((m.role === 'member' && Boolean(m.invite_email))
      || (m.role === 'teen' && m.age !== null && m.age >= 13 && m.age <= 16));

  const chargerMembres = async () => {
    const [liste, statuts, invites] = await Promise.all([
      listerMembresVoyage(session, voyage.id),
      proprietaire ? listerStatutsInvitationsEmail(session, voyage.id) : Promise.resolve([]),
      proprietaire ? listerInvitationsVoyage(session, voyage.id) : Promise.resolve([]),
    ]);
    setMembres(liste);
    setStatutsEmail(statuts);
    setInvitations(invites);
    const eligibles = liste
      .filter((m) => m.role === 'member' && !m.is_me && m.invite_email && m.client_key
        && (m.invite_status === 'declared' || m.invite_status === 'pending'))
      .map((m) => m.client_key as string);
    setSelectionEmail((actuelle) => {
      const gardees = actuelle.filter((cle) => eligibles.includes(cle));
      return gardees.length ? gardees : eligibles;
    });
  };

  useEffect(() => {
    if (!ouvert) return;
    let annule = false;
    Promise.all([
      listerMembresVoyage(session, voyage.id),
      proprietaire ? listerStatutsInvitationsEmail(session, voyage.id) : Promise.resolve([]),
      proprietaire ? listerInvitationsVoyage(session, voyage.id) : Promise.resolve([]),
    ])
      .then(([liste, statuts, invites]) => {
        if (annule) return;
        setMembres(liste);
        setStatutsEmail(statuts);
        setInvitations(invites);
        setSelectionEmail(liste
          .filter((m) => m.role === 'member' && !m.is_me && m.invite_email && m.client_key
            && (m.invite_status === 'declared' || m.invite_status === 'pending'))
          .map((m) => m.client_key as string));
      })
      .catch((e) => { if (!annule) setErreur(e instanceof ErreurCompte ? e.message : 'Membres illisibles pour le moment.'); });
    return () => { annule = true; };
  }, [ouvert, proprietaire, session, voyage.id, refreshKey]);

  async function action(cle: string, fn: () => Promise<void>) {
    setErreur(''); setMessage(''); setEnCours(cle);
    try { await fn(); }
    catch (e) { setErreur(e instanceof ErreurCompte ? e.message : 'Action de partage impossible pour le moment.'); }
    finally { setEnCours(''); }
  }

  const copier = async (texte: string, quoi: string) => {
    try { await navigator.clipboard.writeText(texte); setMessage(`${quoi} copié. Envoie-le seulement aux personnes du voyage.`); }
    catch { setErreur('Copie impossible sur cet appareil. Sélectionne le texte et copie-le à la main.'); }
  };

  const envoyerEmails = async (clientKeys: string[], resend = false) => {
    // Envoi manuel après modification Avec qui : sauvegarder d'abord la
    // saisie courante, sinon le serveur envoie sur l'ancienne adresse.
    // La sauvegarde déclenche déjà l'automatique sur la nouvelle adresse.
    if (!resend && onBeforeSend) {
      const dejaTraite = await onBeforeSend();
      await chargerMembres();
      if (dejaTraite) {
        setMessage('Sauvegarde effectuée : invitation automatique vérifiée sur les adresses adultes courantes. Statut visible ci-dessous.');
        onChanged?.();
        return;
      }
    }
    const resultat = await envoyerInvitationsEmail(session, voyage.id, { clientKeys, resend });
    await chargerMembres();
    const ignores = resultat.skipped.length;
    if (resultat.sent > 0) {
      setMessage(
        `${resultat.sent} invitation${resultat.sent > 1 ? 's' : ''} e-mail envoyée${resultat.sent > 1 ? 's' : ''} aux adultes sélectionnés.`
        + (resultat.failed ? ` ${resultat.failed} échec${resultat.failed > 1 ? 's' : ''}, statut visible ci-dessous.` : '')
        + (ignores ? ` ${ignores} déjà envoyé${ignores > 1 ? 's' : ''} ou en attente, pas de doublon.` : ''),
      );
    } else if (resultat.failed > 0) {
      setErreur(`${resultat.failed} invitation${resultat.failed > 1 ? 's' : ''} e-mail en échec. Vérifie les adresses adultes puis renvoie.`);
    } else {
      setMessage('Aucun nouvel e-mail envoyé : invitations déjà envoyées, en cours ou en délai anti-doublon. Utilise Renvoyer sur une personne si besoin.');
    }
    onChanged?.();
  };

  return (
    <div className="mt-4 rounded-2xl border border-[#e2d5bd] bg-[#fffdf8] p-4">
      <button type="button" onClick={() => setOuvert((v) => !v)}
        className="flex min-h-[52px] w-full items-center justify-between gap-3 text-left font-extrabold text-[#174f3a]">
        <span className="flex items-center gap-2"><Users className="h-5 w-5" /> Partager, chacun sur son téléphone</span>
        <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm">{libelleRoleMembre(voyage.my_role ?? '')}</span>
      </button>

      {ouvert && (
        <div className="mt-3">
          <p className="text-sm font-semibold text-[#5d6d63]">
            Chaque adulte rejoint avec prénom et e-mail de compte. Un adolescent de 13 à 16 ans rejoint seulement avec consentement parental explicite enregistré, prénom et âge seulement, aucun e-mail enfant collecté. De 4 à 12 ans, aucun compte autonome : mission via le compte du parent. Aucun profil public, aucune messagerie, aucune photo, aucune position enfant. Chaque invitation est nominative, avec rôle imposé par le propriétaire. La personne demande l’accès avec son compte, puis le propriétaire approuve avant tout accès au voyage.
          </p>
          <p className="mt-2 text-sm font-semibold text-[#5d6d63]">
            Synchronisation à l’enregistrement et à l’actualisation :
            si deux téléphones modifient en même temps, Nomadly bloque l’écrasement et demande d’actualiser.
          </p>

          {proprietaire ? (
            <div className="mt-4 rounded-2xl bg-[#efe0c8] p-4">
              <p className="flex items-center gap-2 font-extrabold text-[#14231d]">
                <ShieldCheck className="h-5 w-5 text-[#174f3a]" />
                Invitations nominatives et approbation
              </p>
              <p className="mt-2 text-sm font-semibold text-[#5d6d63]">
                Plus de lien unique pour tout le voyage. Chaque adulte déclaré avec prénom et e-mail,
                et chaque adolescent supervisé de 13 à 16 ans déclaré, a son propre lien valable 7 jours.
                Envoyer à une personne n’invalide pas le lien d’une autre. Après sa demande,
                tu approuves ou refuses ici avant qu’elle voie le voyage.
              </p>
              <p className="mt-2 text-sm font-bold text-[#174f3a]">
                {invitationsActives.length} invitation{invitationsActives.length > 1 ? 's' : ''} active{invitationsActives.length > 1 ? 's' : ''}
                {demandes.length ? ` · ${demandes.length} demande${demandes.length > 1 ? 's' : ''} à approuver` : ''}
              </p>
              {demandes.length > 0 && (
                <div className="mt-4 rounded-2xl bg-white p-4">
                  <h3 className="font-extrabold text-[#14231d]">Demandes d’accès à approuver</h3>
                  <ul className="mt-3 space-y-3">
                    {demandes.map((inv) => (
                      <li key={inv.id} className="rounded-xl bg-[#fff3d6] p-3">
                        <p className="font-bold text-[#14231d]">
                          {inv.requested_name || inv.invited_name} demande l’accès comme {libelleRoleMembre(inv.role).toLowerCase()}
                          {inv.role === 'teen' && inv.invited_age ? `, ${inv.invited_age} ans` : ''}
                        </p>
                        <p className="text-sm font-semibold text-[#5d6d63]">
                          Invitation pour {inv.invited_name}
                          {inv.role === 'member' && inv.invited_email ? ` · ${inv.invited_email}` : ''}
                          {inv.requested_at ? ` · demande du ${new Date(inv.requested_at).toLocaleDateString('fr-FR')}` : ''}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" disabled={enCours === `approve-${inv.id}`}
                            onClick={() => void action(`approve-${inv.id}`, async () => {
                              await approuverInvitation(session, inv.id);
                              await chargerMembres();
                              setMessage(`Accès approuvé pour ${inv.invited_name}.`);
                              onChanged?.();
                            })}
                            className="min-h-[48px] rounded-full bg-[#174f3a] px-5 font-bold text-white disabled:opacity-60">
                            Approuver
                          </button>
                          <button type="button" disabled={enCours === `reject-${inv.id}`}
                            onClick={() => {
                              if (!window.confirm(`Refuser l’accès de ${inv.invited_name} ?`)) return;
                              void action(`reject-${inv.id}`, async () => {
                                await refuserInvitation(session, inv.id);
                                await chargerMembres();
                                setMessage(`Demande de ${inv.invited_name} refusée. Aucun accès donné.`);
                                onChanged?.();
                              });
                            }}
                            className="min-h-[48px] rounded-full border-2 border-[#a84a2e] px-5 font-bold text-[#a84a2e] disabled:opacity-60">
                            Refuser
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <label className="mt-4 flex items-start gap-3 rounded-2xl bg-white p-4 font-semibold text-[#43534a]">
                <input type="checkbox" checked={attestationEnfant} onChange={(e) => setAttestationEnfant(e.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-[#174f3a]" />
                <span>Protection enfant, version {VERSION_CONSENTEMENT_PARENTAL} : je n’enverrai chaque lien nominatif qu’à la personne déclarée. Si un adolescent de 13 à 16 ans est invité, je suis son parent ou représentant légal, ou j’ai son accord explicite documenté. De 4 à 12 ans, aucun compte autonome.</span>
              </label>
              {invitationsActives.length > 0 && (
                <button type="button" disabled={enCours === 'disable'}
                  onClick={() => {
                    if (!window.confirm('Fermer toutes les invitations en attente ? Les membres déjà approuvés gardent leur accès.')) return;
                    void action('disable', async () => {
                      await desactiverInvitation(session, voyage.id);
                      setCodes({});
                      await chargerMembres();
                      setMessage('Toutes les invitations en attente sont fermées. Les membres déjà approuvés gardent leur accès jusqu’à révocation.');
                      onChanged?.();
                    });
                  }}
                  className="mt-4 min-h-[48px] rounded-full border-2 border-[#a84a2e] px-5 font-bold text-[#a84a2e] disabled:opacity-60">
                  Fermer toutes les invitations en attente
                </button>
              )}
              {ENVOI_EMAIL_ACTIF && <div className="mt-4 rounded-2xl bg-white p-4">
                <p className="flex items-center gap-2 font-extrabold text-[#14231d]">
                  <Mail className="h-5 w-5 text-[#174f3a]" /> Envoyer les invitations par e-mail
                </p>
                <p className="mt-1 text-sm font-semibold text-[#5d6d63]">
                  Automatique après sauvegarde par le propriétaire : chaque adulte déclaré non envoyé, ou dont l’e-mail a changé, reçoit son invitation sans bouton séparé et sans doublon. Ce bouton reste un secours pour rattraper ou renvoyer.
                  L’e-mail Nomadly contient ton prénom, le voyage, le lien pour se connecter et rejoindre,
                  et Nomadly web sur téléphone. Aucun e-mail enfant ou adolescent.
                  Chaque adulte reçoit son propre lien nominatif : envoyer à B ne casse pas le lien de A. Renvoyer à la même personne remplace seulement son lien. Elle devra ensuite être approuvée par toi.
                </p>
                <button type="button"
                  disabled={enCours === 'emails' || selectionEmail.length === 0}
                  onClick={() => void action('emails', () => envoyerEmails(selectionEmail))}
                  className="mt-3 flex min-h-[52px] items-center gap-2 rounded-full bg-[#174f3a] px-6 font-bold text-white disabled:opacity-60">
                  <Mail className="h-4 w-4" />
                  {enCours === 'emails'
                    ? 'Envoi en cours…'
                    : `Envoyer les invitations (${selectionEmail.length} adulte${selectionEmail.length > 1 ? 's' : ''})`}
                </button>
                {adultesInvitables.length === 0 && (
                  <p className="mt-2 text-sm font-semibold text-[#5d6d63]">
                    Aucun adulte déclaré avec e-mail en attente. Ajoute prénom et e-mail des adultes dans Avec qui puis sauvegarde le voyage : l’invitation part automatiquement.
                  </p>
                )}
              </div>}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl bg-[#efe0c8] p-4">
              <p className="font-bold text-[#14231d]">Tu participes à ce voyage partagé.</p>
              <p className="mt-1 text-sm font-semibold text-[#5d6d63]">
                Seul le propriétaire invite chaque personne, approuve les demandes, révoque un membre ou supprime le voyage.
              </p>
              <button type="button" disabled={enCours === 'leave'}
                onClick={() => {
                  if (!window.confirm('Quitter ce voyage partagé ? Tu n’y auras plus accès sur ton téléphone.')) return;
                  void action('leave', async () => {
                    await quitterVoyage(session, voyage.id);
                    setMessage('Tu as quitté le voyage partagé.');
                    onLeft?.();
                  });
                }}
                className="mt-3 flex min-h-[48px] items-center gap-2 rounded-full border-2 border-[#a84a2e] px-5 font-bold text-[#a84a2e] disabled:opacity-60">
                <UserMinus className="h-4 w-4" /> Quitter le voyage
              </button>
            </div>
          )}

          <div className="mt-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-extrabold text-[#14231d]">Les gens du voyage</h3>
              <button type="button" disabled={enCours === 'members'}
                onClick={() => void action('members', chargerMembres)}
                className="flex min-h-[44px] items-center gap-1 rounded-full px-3 font-bold text-[#174f3a] disabled:opacity-60">
                <RefreshCw className="h-4 w-4" /> Actualiser
              </button>
            </div>
            {membres.length === 0 ? (
              <p className="mt-2 text-sm font-semibold text-[#5d6d63]">Aucun membre lisible pour le moment.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {membres.map((m) => {
                  const invitable = ENVOI_EMAIL_ACTIF && adultesInvitables.some((a) => a.id === m.id);
                  const statut = invitable ? statutEmail(m) : undefined;
                  const invitation = invitationPour(m);
                  const codeAffiche = m.client_key ? codes[m.client_key] : undefined;
                  const lienAffiche = codeAffiche ? lienInvitation(window.location.origin, codeAffiche.code) : '';
                  const libelleInvitation = invitation?.status === 'approval_pending'
                    ? ' · demande en attente de ton approbation'
                    : invitation?.status === 'pending'
                      ? ` · invitation nominative active jusqu’au ${new Date(invitation.expires_at).toLocaleDateString('fr-FR')}`
                      : '';
                  const libelleStatut = !invitable ? ''
                    : statut?.status === 'sent'
                      ? ` · e-mail envoyé${statut.last_sent_at ? ` le ${new Date(statut.last_sent_at).toLocaleDateString('fr-FR')}` : ''}`
                      : statut?.status === 'failed' ? ' · e-mail en échec'
                      : statut?.status === 'sending' ? ' · e-mail en cours d’envoi'
                      : ' · e-mail à envoyer';
                  return (
                  <li key={m.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-white px-3 py-2">
                    {invitable && m.client_key && (
                      <input type="checkbox" aria-label={`Inviter ${m.name} par e-mail`}
                        checked={selectionEmail.includes(m.client_key)}
                        onChange={(e) => setSelectionEmail((actuelle) =>
                          e.target.checked
                            ? [...new Set([...actuelle, m.client_key as string])]
                            : actuelle.filter((cle) => cle !== m.client_key))}
                        className="h-6 w-6 accent-[#174f3a]" />
                    )}
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-[#14231d]">{m.name}{m.is_me ? ' (toi)' : ''}</strong>
                      <span className="text-sm font-semibold text-[#5d6d63]">
                        {libelleRoleMembre(m.role)}{m.age ? ` · ${m.age} ans` : ''}
                        {m.invite_status === 'accepted' ? ' · compte relié' : m.invite_status === 'revoked' ? ' · accès révoqué' : ' · déclaré, compte à relier'}
                        {proprietaire && m.invite_email && (m.role === 'owner' || m.role === 'member') ? ` · ${m.invite_email}` : ''}
                        {m.role === 'teen' && m.parental_consent_at ? ` · consentement parental ${m.parental_consent_version ?? ''} du ${new Date(m.parental_consent_at).toLocaleDateString('fr-FR')}` : ''}
                        {libelleInvitation}{libelleStatut}
                      </span>
                    </span>
                    {lienNominatifPossible(m) && m.client_key && (
                      <button type="button" disabled={enCours === `invite-${m.client_key}` || !attestationEnfant}
                        title={!attestationEnfant ? 'Coche d’abord l’attestation protection enfant ci-dessus' : undefined}
                        onClick={() => void action(`invite-${m.client_key}`, async () => {
                          const invite = await creerInvitationParticipant(session, voyage.id, m.client_key as string, 7);
                          setCodes((actuels) => ({ ...actuels, [m.client_key as string]: { code: invite.code, expires_at: invite.expires_at } }));
                          await chargerMembres();
                          setMessage(`Lien nominatif créé pour ${m.name}, valable 7 jours. Les liens des autres personnes restent valables.`);
                          onChanged?.();
                        })}
                        className="flex min-h-[44px] items-center gap-1 rounded-full bg-[#a84a2e] px-4 font-bold text-white disabled:opacity-60">
                        <Link2 className="h-4 w-4" /> {invitation ? 'Régénérer son lien' : 'Créer son lien'}
                      </button>
                    )}
                    {proprietaire && invitation && (
                      <button type="button" disabled={enCours === `revoke-invite-${invitation.id}`}
                        onClick={() => {
                          if (!window.confirm(`Fermer l’invitation nominative de ${m.name} ?`)) return;
                          void action(`revoke-invite-${invitation.id}`, async () => {
                            await revoquerInvitation(session, invitation.id);
                            if (m.client_key) setCodes((actuels) => {
                              const copie = { ...actuels }; delete copie[m.client_key as string]; return copie;
                            });
                            await chargerMembres();
                            setMessage(`Invitation de ${m.name} fermée.`);
                            onChanged?.();
                          });
                        }}
                        className="min-h-[44px] rounded-full border-2 border-[#a84a2e] px-4 font-bold text-[#a84a2e] disabled:opacity-60">
                        Fermer son invitation
                      </button>
                    )}
                    {codeAffiche && (
                      <span className="w-full rounded-xl bg-[#efe0c8] p-3">
                        <label className="block text-sm font-bold">Lien nominatif pour {m.name}, valable jusqu’au {new Date(codeAffiche.expires_at).toLocaleDateString('fr-FR')}
                          <input readOnly value={lienAffiche} className="mt-1 w-full rounded-xl border border-[#e2d5bd] bg-white px-3 py-3 text-sm" />
                        </label>
                        <span className="mt-2 block break-all font-mono text-base font-extrabold">{formaterCodeInvitation(codeAffiche.code)}</span>
                        <span className="mt-2 flex flex-wrap gap-2">
                          <button type="button" onClick={() => void copier(lienAffiche, `Lien pour ${m.name}`)}
                            className="flex min-h-[44px] items-center gap-1 rounded-full bg-[#174f3a] px-4 font-bold text-white">
                            <Copy className="h-4 w-4" /> Copier son lien
                          </button>
                          <button type="button" onClick={() => void copier(formaterCodeInvitation(codeAffiche.code), `Code pour ${m.name}`)}
                            className="flex min-h-[44px] items-center gap-1 rounded-full border-2 border-[#174f3a] px-4 font-bold text-[#174f3a]">
                            <Copy className="h-4 w-4" /> Copier son code
                          </button>
                        </span>
                        <span className="mt-2 block text-xs font-semibold text-[#5d6d63]">Code affiché seulement ici, empreinte seule côté serveur. Régénérer remplace seulement le lien de {m.name}.</span>
                      </span>
                    )}
                    {invitable && m.client_key && (statut?.status === 'sent' || statut?.status === 'failed') && (
                      <button type="button" disabled={enCours === `resend-${m.client_key}`}
                        onClick={() => void action(`resend-${m.client_key}`, () =>
                          envoyerEmails([m.client_key as string], true))}
                        className="min-h-[44px] rounded-full border-2 border-[#174f3a] px-4 font-bold text-[#174f3a] disabled:opacity-60">
                        Renvoyer
                      </button>
                    )}
                    {proprietaire && !m.is_me && m.invite_status === 'accepted' && (
                      <button type="button" disabled={enCours === `revoke-${m.id}`}
                        onClick={() => {
                          if (!window.confirm(`Révoquer l’accès de ${m.name} à ce voyage ?`)) return;
                          void action(`revoke-${m.id}`, async () => {
                            await revoquerMembre(session, voyage.id, m.id);
                            await chargerMembres();
                            setMessage(`Accès de ${m.name} révoqué.`);
                            onChanged?.();
                          });
                        }}
                        className="min-h-[44px] rounded-full border-2 border-[#a84a2e] px-4 font-bold text-[#a84a2e] disabled:opacity-60">
                        Révoquer
                      </button>
                    )}
                  </li>
                  );
                })}
              </ul>
            )}
          </div>

          <p className="mt-4 rounded-2xl bg-[#fff3d6] p-4 text-sm font-semibold text-[#43534a]">
            Signalement sécurité : si un membre, un lien ou un contenu met un enfant en danger, le propriétaire doit
            fermer l’invitation et révoquer l’accès immédiatement, puis écrire à{' '}
            <a className="font-bold text-[#174f3a] underline" href={`mailto:bonjour@nomadlytravel.com?subject=${encodeURIComponent('Signalement sécurité enfant Nomadly')}&body=${encodeURIComponent(`Voyage concerné : ${voyage.id}\nDécris les faits sans photo ni donnée sensible d’enfant.`)}`}>bonjour@nomadlytravel.com</a>.
            En danger immédiat, contacte d’abord les services d’urgence locaux.
          </p>
          {message && <p className="mt-3 flex items-center gap-1 text-sm font-bold text-[#174f3a]"><Check className="h-4 w-4" /> {message}</p>}
          {erreur && <p className="mt-3 rounded-xl bg-[#f6ddd2] p-3 text-sm font-bold text-[#7a2d18]" role="alert">{erreur}</p>}
        </div>
      )}
    </div>
  );
}
