# CONCEPT NOMADLY - SOURCE DE VÉRITÉ

Ce document sert de référence ultime pour le projet Nomadly. Il résume la vision, le modèle économique, les fonctionnalités clés et l'état technique actuel du projet pour assurer la continuité du développement, même en cas de perte de mémoire contextuelle de l'IA.

---

## 🌟 1. VISION ET IDENTITÉ
**Nomadly** est la plateforme de référence pour la location de vans aménagés et camping-cars au Portugal (Algarve, Lisbonne, Porto).
- **Slogan** : "L'Aventure Commence Ici."
- **Valeur Fondamentale** : Transparence totale et rentabilité maximale pour les propriétaires.
- **Différenciateur Majeur** : **0% de commission** sur les transactions.

---

## 💰 Modèle Économique (0% Commission)
- **Concept** : Nomadly est une plateforme de gestion, pas de transaction.
- **Commission** : 0% prélevée sur les locations.
- **Flux financier** : Direct-to-Owner (Stripe Connect / PayPal / Espèces).
- **Revenu Nomadly** : Abonnement fixe de **39€/mois par véhicule** pour l'accès aux outils premium (3D, LiDAR, visibilité).
- **Responsabilité** : Nomadly décline toute responsabilité en cas de litige financier, sinistre ou problème de caution.

---

## 💳 Système de Paiement Direct
### Stripe Connect (Express)
- Utilisation des transferts directs vers les comptes connectés des propriétaires.
- Captures manuelles autorisées pour les cautions si activées par l'hôte.
- Commission plateforme configurée à 0.

### PayPal Direct
- Transfert P2P direct basé sur l'adresse email PayPal configurée par l'hôte.
- Aucun transit des fonds par Nomadly.

### Gestion des Cautions
- Système "Zero-Liability" : Les cautions sont gérées directement entre l'hôte et le voyageur.
- Nomadly ne retient aucun fonds de garantie.

---

## 🛠️ Stack Technologique & Fonctionnalités CLÉS

### 🏠 Espace Propriétaire
- **Elite Host (Hôte Élite)** : Système de confiance récompensant les meilleurs loueurs via des critères de performance et de qualité.
- **Visite Virtuelle 3D** : Utilisation du scanner LiDAR (exclusivité iPhone) pour créer des modèles 3D interactifs des véhicules.
- **Gestion Digitalisée** : État des lieux de départ/retour photo-numérique, génération automatique de contrats de location.

### 🏕️ Expérience Voyageur
- **Itinéraires Légendaires** : Parcours pré-conçus (Route de l'Atlantique, Andalousie, Alpes).
- **La Tribu** : Communauté de partage d'expériences et de conseils.
- **Les P'tits Nomades (Kids Quest)** : Espace dédié aux enfants avec des jeux intégrés pour les occuper durant le voyage.

---

## 🛠️ 4. ARCHITECTURE TECHNIQUE
- **Frontend** : React + TypeScript + Vite.
- **Styling** : Tailwind CSS + shadcn/ui + Framer Motion.
- **Backend / DB** : Supabase (Auth, PostgreSQL, Storage).
- **Mobile** : Capacitor (intégration native pour iOS/Android).
- **Plugins Natives** : NomadlyScanner (LiDAR/Codes), Haptics, Camera.

---

## 📊 5. ÉTAT TECHNIQUE ACTUEL (Mars 2026)

### ✅ Finalisé / En place
- **Audit des Paiements** : Architecture confirmée pour le modèle 0€ commission / 39€ abonnement.
- **Sécurité Supabase** : Politiques RLS (Row Level Security) durcies (accès `authenticated` uniquement par défaut).
- **Mobile** : Configuration iOS/Android via Capacitor finalisée.

### 🚧 En cours de développement
- **Noma Run** : Nouveau jeu "Endless Runner" pour enfants pour remplacer l'ancien jeu de plateau (Le Trésor de Noma). Utilise un moteur de jeu 2D Canvas performant (`EcoNomaEngine`).
- **Virtual Staging** : Amélioration de l'éditeur de visites virtuelles 3D.
- **Elite Badge** : Intégration visuelle du système Elite Host sur les annonces.

---

## ⚠️ RAPPEL DE SÉCURITÉ & LIABILITÉ
Nomadly est une solution de mise en relation. La plateforme décline toute responsabilité en cas de dommages ou accidents. L'assurance est gérée en affiliation ou par le propriétaire en direct selon les modalités du contrat généré.

---
*Ce document doit être mis à jour après chaque changement majeur de direction ou de fonctionnalité.*
