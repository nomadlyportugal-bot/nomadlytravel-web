# Nomadly 2027

Organisateur de voyage en famille : « Qui prend quoi ? », liste répartie entre
les voyageurs, budget, rappels, missions Noma pour les enfants, GPS et
itinéraires, tribu des familles.

Base : le code React de Franck (nomadly-algarve), transformé. La location et
la vente de camping-cars ont été retirées du contenu visible ; le van reste un
mode de voyage en famille. Comptes, rôles, admin, GPS, tribu et badges sont
gardés et adaptés.

Identité 2027 : sable, océan profond, terracotta, vert profond, crème chaud.
Symbole et personnages Noma et sa maman dessinés en vectoriel dans
`src/components/Brand.tsx`, déclinés en logo, hero, mission enfants, 404 et
favicon (`public/favicon.svg`).

Sécurité : aucune clé dans le code. Copier `.env.example` en `.env.local`
et remplir les variables. Ne jamais commiter de vraie clé.

```bash
npm install
npm run build
```
