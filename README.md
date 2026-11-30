# Portail d'événements scolaires

## Objectif

Ce mini-projet a pour but de **publier un portail d'événements** à l'aide
d'une chaîne d'intégration et de déploiement continu (CI/CD).  
La démonstration doit montrer trois comportements :

1. L'ouverture d'une _pull request_ déclenche la vérification automatique des
   tests.
2. Un test qui échoue **bloque la fusion** vers `main`.
3. La fusion d'une version validée **déploie le portail** _(déploiement Azure :
   prévu)_.

---

## Outils utilisés

| Rôle | Outil |
|---|---|
| Langages | HTML, CSS, JavaScript (sans framework) |
| Exécution | Node.js 22 |
| Tests | Module natif `node:test` + `node:assert/strict` |
| Versionnement | Git / GitHub |
| Intégration continue | GitHub Actions |
| Hébergement | Azure Static Web Apps — Free _(prévu)_ |

---

## Structure des dossiers

```
event-portal/
├── .github/
│   └── workflows/
│       └── ci.yml          # Workflow GitHub Actions (intégration continue)
├── src/
│   ├── index.html          # Page principale du portail
│   ├── app.js              # Rendu des événements dans le DOM
│   ├── events.js           # Données, validation et tri des événements
│   └── styles.css          # Mise en forme de la page
├── tests/
│   └── events.test.js      # Tests unitaires (node:test)
├── package.json            # Scripts npm et métadonnées du projet
└── README.md               # Ce fichier
```

---

## Installation, lancement et tests en local

### Prérequis

- [Node.js 22](https://nodejs.org/) ou version supérieure.

### Cloner le dépôt

```bash
git clone https://github.com/zakariya-ab/event-portal.git
cd event-portal
```

### Lancer le serveur de développement

Aucune dépendance externe à installer. Le serveur est intégré directement dans
`package.json` via un script Node.js autonome.

```bash
npm start
```

Le portail est alors accessible à l'adresse : **http://localhost:3000**

### Exécuter les tests

```bash
npm test
```

Le runner de tests natif de Node.js affiche les résultats au format TAP.  
Un code de sortie `0` signifie que tous les tests sont passés ; `1` indique au
moins un échec.

---

## Fonctionnement du workflow CI

Le fichier `.github/workflows/ci.yml` définit un **job `test`** qui s'exécute
automatiquement dans les deux situations suivantes :

- Un **commit est poussé** sur la branche `main`.
- Une **pull request** cible la branche `main`.

### Étapes du job

1. **`actions/checkout@v7`** — récupère le code source sur le runner.
2. **`actions/setup-node@v7`** — installe Node.js 22.
3. **`npm test`** — exécute `node --test` ; si un test échoue, le job se
   termine avec un code d'erreur et la fusion de la _pull request_ est bloquée.

### Protection de la branche `main` _(prévu)_

La configuration de la protection de branche sur GitHub (règle _branch
protection rule_) sera activée pour exiger que le job `test` soit vert avant
toute fusion. Cette configuration s'effectue dans les paramètres du dépôt
(_Settings → Branches → Branch protection rules_).

---

## Schéma du pipeline CI/CD

```
Développeur
    │
    ├─► git push → branche de fonctionnalité
    │       │
    │       └─► Ouverture d'une Pull Request → main
    │                   │
    │                   ▼
    │          GitHub Actions : job "test"
    │          ┌─────────────────────────────┐
    │          │  1. Checkout du code         │
    │          │  2. Installation Node.js 22  │
    │          │  3. npm test                 │
    │          └─────────────────────────────┘
    │                   │
    │          ┌────────┴────────┐
    │          ▼                 ▼
    │       ÉCHEC              SUCCÈS
    │   Fusion bloquée     Fusion autorisée
    │                           │
    │                           ▼
    │                    Merge → main
    │                           │
    │                           ▼
    │              Déploiement automatique
    │         Azure Static Web Apps (prévu)
    │
    └─► URL de prévisualisation par PR (prévu)
```

---

## Démonstration : un test bloquant

Cette démonstration illustre comment une date invalide dans les données
empêche la fusion d'une _pull request_.

### 1. Introduire une date impossible

Dans `src/events.js`, modifier la date d'un événement pour utiliser le
mois `13`, qui n'existe pas dans le calendrier :

```js
// Avant (valide)
{ title: "Cloud & CI/CD Workshop", date: "2026-12-12", place: "Room B204" }

// Après (invalide — mois 13 impossible)
{ title: "Cloud & CI/CD Workshop", date: "2026-13-12", place: "Room B204" }
```

### 2. Résultat de `npm test`

Le job CI échoue avec le message suivant :

```
not ok 1 - contains only valid events
  ---
  error: |-
    Expected event "Cloud & CI/CD Workshop" (2026-13-12) to be valid

    false !== true

  code: 'ERR_ASSERTION'
  ...
# tests 4
# pass 3
# fail 1
```

### 3. Conséquence

- Le job GitHub Actions se termine avec le code de sortie `1`.
- La _pull request_ affiche un statut **rouge** (_checks failed_).
- La protection de branche _(prévu)_ empêche la fusion tant que le job
  n'est pas vert.

### 4. Corriger l'erreur

Restaurer la date correcte dans `src/events.js`, puis pousser le correctif.
Le job repasse au vert et la fusion devient possible.
