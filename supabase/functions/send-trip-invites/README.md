# Invitations e-mail Nomadly

Fonction Supabase Edge `send-trip-invites`, à déployer seulement après
application de `supabase/migrations/20261218_invitations_email_voyage.sql`.

## Secrets serveur à configurer dans Supabase

- `RESEND_API_KEY` : clé API Resend, secret serveur uniquement.
- `NOMADLY_FROM_EMAIL` : `bonjour@nomadlytravel.com`.
- `NOMADLY_SITE_URL` : `https://nomadlytravel.com`.
- `NOMADLY_IOS_APP_URL` : réservé pour plus tard, quand l’application Nomadly Travel App Store sera synchronisée avec le travail actuel.
- `NOMADLY_ANDROID_APP_URL` : réservé pour plus tard, quand un lien public officiel Google Play existera.

`SUPABASE_URL`, `SUPABASE_ANON_KEY` et `SUPABASE_SERVICE_ROLE_KEY` sont
fournis par Supabase à la fonction. Ne jamais mettre `RESEND_API_KEY` ni la
clé service_role dans le client, dans GitHub ou dans une variable `VITE_`.

Pour le moment, l'e-mail envoie uniquement vers nomadlytravel.com et le
voyage concerné : connexion ou création de compte, puis participation à
l'organisation. Aucun bouton télécharger application et aucun lien store,
même si les variables application sont déjà présentes. Elles serviront au
remplacement du lien plus tard, après synchronisation et validation.

## Sécurité

- JWT propriétaire vérifié avant préparation.
- Destinataires relus en base : adultes `member` déclarés seulement,
  aucun enfant ni adolescent, aucun e-mail fourni librement par le client.
- Code d'invitation généré côté serveur, hash seulement en base.
- Journal anti-doublon, cooldown de renvoi, plafond de tentatives,
  clé d'idempotence Resend par tentative.
- Aucun code ni e-mail destinataire dans les journaux applicatifs.
