# Backend Nomadly — mise en route

Le site reste hébergé sur GitHub Pages. Supabase servira de backend pour :

1. enregistrer réellement les inscriptions bêta ;
2. créer des comptes utilisateurs ;
3. synchroniser les voyages entre participants en temps réel.

## Étapes

1. Créer un projet Supabase, de préférence dans une région européenne.
2. Ouvrir **SQL Editor** et exécuter `supabase-schema.sql`.
3. Dans **Project Settings > API**, récupérer :
   - l’URL du projet ;
   - la clé publique `anon`.
4. Renseigner ces deux valeurs dans `../config.js`.
5. Republier le site. Le formulaire bêta écrira alors dans `beta_signups`
   au lieu d’ouvrir un e-mail prérempli.

Ne jamais mettre la clé `service_role` dans le site ou dans GitHub.

## Sécurité

- Les inscriptions bêta peuvent être créées publiquement, mais pas lues publiquement.
- Les voyages ne sont lisibles que par leur propriétaire et leurs membres.
- Seuls le propriétaire et les éditeurs peuvent modifier un voyage.
- La synchronisation temps réel est activée sur la table `trips`.

## Reste à brancher après création du projet

- connexion par lien e-mail ;
- création/ouverture d’un voyage synchronisé ;
- invitation des participants ;
- résolution des modifications simultanées ;
- suppression du compte et export des données.
