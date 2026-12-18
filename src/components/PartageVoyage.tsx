import { useEffect, useState } from 'react';
import { Check, Copy, Link2, Mail, RefreshCw, ShieldCheck, UserMinus, Users } from 'lucide-react';
import type { SessionCompte } from '@/lib/supabase';
import { ErreurCompte } from '@/lib/supabase';
import {
  creerInvitation, desactiverInvitation, envoyerInvitationsEmail,
  listerMembresVoyage, listerStatutsInvitationsEmail,
  quitterVoyage, revoquerMembre,
  type MembreVoyage, type StatutInvitationEmail, type VoyageCompte,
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
  const [code, setCode] = useState('');
  const [expireLe, setExpireLe] = useState<string | null>(voyage.share_expires_at ?? null);
  const [actif, setActif] = useState(Boolean(voyage.share_enabled));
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

  const chargerMembres = async () => {
    const [liste, statuts] = await Promise.all([
      listerMembresVoyage(session, voyage.id),
      proprietaire ? listerStatutsInvitationsEmail(session, voyage.id) : Promise.resolve([]),
    ]);
    setMembres(liste);
    setStatutsEmail(statuts);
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
    ])
      .then(([liste, statuts]) => {
        if (annule) return;
        setMembres(liste);
        setStatutsEmail(statuts);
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

  const lien = code ? lienInvitation(window.location.origin, code) : '';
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
    if (resultat.code) {
      setCode(resultat.code);
      setExpireLe(resultat.expires_at);
      setActif(true);
    }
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
            Chaque adulte rejoint avec prénom et e-mail de compte. Un adolescent de 13 à 16 ans rejoint seulement avec consentement parental explicite enregistré, prénom et âge seulement, aucun e-mail enfant collecté. De 4 à 12 ans, aucun compte autonome : mission via le compte du parent. Aucun profil public, aucune messagerie, aucune photo, aucune position enfant. Le code seul ne donne aucun accès sans connexion.
          </p>
          <p className="mt-2 text-sm font-semibold text-[#5d6d63]">
            Synchronisation à l’enregistrement et à l’actualisation :
            si deux téléphones modifient en même temps, Nomadly bloque l’écrasement et demande d’actualiser.
          </p>

          {proprietaire ? (
            <div className="mt-4 rounded-2xl bg-[#efe0c8] p-4">
              <p className="flex items-center gap-2 font-extrabold text-[#14231d]">
                <ShieldCheck className="h-5 w-5 text-[#174f3a]" />
                {actif ? 'Invitation active' : 'Invitation fermée'}
                {actif && expireLe ? ` jusqu’au ${new Date(expireLe).toLocaleDateString('fr-FR')}` : ''}
              </p>
              {code ? (
                <>
                  <label className="mt-3 block text-sm font-bold">Lien d’invitation, valable 7 jours
                    <input readOnly value={lien} className="mt-1 w-full rounded-xl border border-[#e2d5bd] bg-white px-3 py-3 text-sm" />
                  </label>
                  <p className="mt-3 text-sm font-bold">Code à saisir dans Rejoindre un voyage</p>
                  <p className="mt-1 break-all rounded-xl bg-white px-3 py-3 font-mono text-lg font-extrabold tracking-wide">
                    {formaterCodeInvitation(code)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => void copier(lien, 'Lien')}
                      className="flex min-h-[48px] items-center gap-2 rounded-full bg-[#174f3a] px-5 font-bold text-white">
                      <Copy className="h-4 w-4" /> Copier le lien
                    </button>
                    <button type="button" onClick={() => void copier(formaterCodeInvitation(code), 'Code')}
                      className="flex min-h-[48px] items-center gap-2 rounded-full border-2 border-[#174f3a] px-5 font-bold text-[#174f3a]">
                      <Copy className="h-4 w-4" /> Copier le code
                    </button>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[#5d6d63]">
                    Le code n’est affiché qu’ici et n’est pas conservé en clair sur le serveur. Régénérer remplace immédiatement l’ancien.
                  </p>
                </>
              ) : actif ? (
                <p className="mt-2 text-sm font-semibold text-[#5d6d63]">
                  Pour des raisons de sécurité, l’ancien code ne peut pas être réaffiché. Régénère-en un si tu dois le renvoyer.
                </p>
              ) : null}
              <label className="mt-4 flex items-start gap-3 rounded-2xl bg-white p-4 font-semibold text-[#43534a]">
                <input type="checkbox" checked={attestationEnfant} onChange={(e) => setAttestationEnfant(e.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-[#174f3a]" />
                <span>Protection enfant, version {VERSION_CONSENTEMENT_PARENTAL} : je n’enverrai ce lien qu’aux personnes du voyage. Si un adolescent de 13 à 16 ans est invité, je suis son parent ou représentant légal, ou j’ai son accord explicite documenté. De 4 à 12 ans, aucun compte autonome.</span>
              </label>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" disabled={enCours === 'invite' || !attestationEnfant}
                  onClick={() => void action('invite', async () => {
                    const invite = await creerInvitation(session, voyage.id, 7);
                    setCode(invite.code); setExpireLe(invite.expires_at); setActif(true);
                    setMessage('Nouvelle invitation créée. L’ancien lien et l’ancien code ne marchent plus.');
                    onChanged?.();
                  })}
                  className="flex min-h-[48px] items-center gap-2 rounded-full bg-[#a84a2e] px-5 font-bold text-white disabled:opacity-60">
                  <Link2 className="h-4 w-4" /> {actif ? 'Régénérer le lien et le code' : 'Créer un lien et un code'}
                </button>
                {actif && (
                  <button type="button" disabled={enCours === 'disable'}
                    onClick={() => void action('disable', async () => {
                      await desactiverInvitation(session, voyage.id);
                      setCode(''); setExpireLe(null); setActif(false);
                      setMessage('Invitation fermée. Les membres déjà acceptés gardent leur accès jusqu’à révocation.');
                      onChanged?.();
                    })}
                    className="min-h-[48px] rounded-full border-2 border-[#a84a2e] px-5 font-bold text-[#a84a2e] disabled:opacity-60">
                    Fermer l’invitation
                  </button>
                )}
              </div>
              {ENVOI_EMAIL_ACTIF && <div className="mt-4 rounded-2xl bg-white p-4">
                <p className="flex items-center gap-2 font-extrabold text-[#14231d]">
                  <Mail className="h-5 w-5 text-[#174f3a]" /> Envoyer les invitations par e-mail
                </p>
                <p className="mt-1 text-sm font-semibold text-[#5d6d63]">
                  Automatique après sauvegarde par le propriétaire : chaque adulte déclaré non envoyé, ou dont l’e-mail a changé, reçoit son invitation sans bouton séparé et sans doublon. Ce bouton reste un secours pour rattraper ou renvoyer.
                  L’e-mail Nomadly contient ton prénom, le voyage, le lien pour se connecter et rejoindre,
                  et Nomadly web sur téléphone. Aucun e-mail enfant ou adolescent.
                  Un envoi crée un lien frais et remplace l’ancien lien.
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
                Seul le propriétaire invite, régénère le code, révoque un membre ou supprime le voyage.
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
                        {libelleStatut}
                      </span>
                    </span>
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
