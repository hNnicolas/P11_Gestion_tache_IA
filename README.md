# 🍑 Abricot – Gestion de tâches & IA intégrée

_Application Next.js pour gérer projets, tâches, commentaires et génération IA._

---

## 🧭 Présentation du projet

**Abricot** est une application web moderne de gestion de projets et de tâches, pensée pour être simple, rapide et collaborative.  
Elle intègre :

- ✔️ Gestion de projets
- ✔️ Gestion de tâches
- ✔️ Commentaires en temps réel
- ✔️ Authentification JWT
- ✔️ Génération de tâches intelligente via IA (Mistral)
- ✔️ Interface soignée développée avec **Next.js + TailwindCSS**

Ce projet est construit dans un contexte pédagogique et professionnel : architecture claire, API REST propre et frontend modulaire.

---

## 🖼️ Aperçu de l’application

Voici quelques captures d’écran de l’interface utilisateur :

![Screenshot 1](public/screenshot/screenshot-1.png)
![Screenshot 2](public/screenshot/screenshot-2.png)
![Screenshot 3](public/screenshot/screenshot-3.png)
![Screenshot 4](public/screenshot/screenshot-4.png)
![Screenshot 5](public/screenshot/screenshot-5.png)
![Screenshot 6](public/screenshot/screenshot-6.png)
![Screenshot 7](public/screenshot/screenshot-7.png)
![Screenshot 8](public/screenshot/screenshot-8.png)
![Screenshot 9](public/screenshot/screenshot-9.png)
![Screenshot 10](public//screenshot/screenshot-10.png)
![Screenshot 11](public//screenshot/screenshot-11.png)

---

## 🎯 Fonctionnalités principales

| Domaine              | Fonctionnalités                                            |
| -------------------- | ---------------------------------------------------------- |
| **Authentification** | JWT, sessions, gestion utilisateur                         |
| **Projets**          | Création / édition / suppression, permissions              |
| **Tâches**           | CRUD complet, association à un projet                      |
| **Commentaires**     | Ajout, modification & suppression                          |
| **IA Mistral**       | Génération automatique de tâches selon un contexte         |
| **UI/UX**            | Interface moderne Next.js + TailwindCSS                    |
| **Sécurité**         | Vérification des droits d'accès backend + tokens sécurisés |

---

## 🏗️ Stack Technique

| Catégorie     | Technologie                                          |
| ------------- | ---------------------------------------------------- |
| **Frontend**  | Next.js 16 (App Router), React 19, Tailwind CSS 4    |
| **Backend**   | Server Actions & Route Handlers Next.js              |
| **Database**  | PostgreSQL via Prisma                                |
| **IA**        | API Mistral (appel HTTP direct)                      |
| **Auth**      | JWT en cookie `HttpOnly`, proxy de routes            |
| **Hébergement** | Vercel                                             |

---

## Prérequis

- Node.js >= 20
- Une base PostgreSQL (locale, Docker, Neon, Supabase…)

---

## Installation locale

```bash
git clone https://github.com/hNnicolas/P11_Gestion_tache_IA
cd P11_Gestion_tache_IA
npm install
cp .env.example .env.local   # puis renseigner les valeurs
npm run db:deploy            # applique les migrations
npm run dev
```

### Variables d'environnement

| Variable              | Obligatoire | Description                                                        |
| --------------------- | ----------- | ------------------------------------------------------------------ |
| `DATABASE_URL`        | oui         | URL de connexion PostgreSQL (poolée en production)                 |
| `DATABASE_URL_UNPOOLED` | oui       | Connexion directe utilisée par les migrations                      |
| `JWT_SECRET`          | oui         | Secret de signature des tokens (`openssl rand -base64 48`)         |
| `MISTRAL_API_KEY`     | oui         | Clé API Mistral pour la génération de tâches                       |
| `NEXT_PUBLIC_SITE_URL`| non         | URL publique (Open Graph). Déduite automatiquement sur Vercel      |

---

## Déploiement sur Vercel

1. Importer le dépôt GitHub dans Vercel (framework détecté : Next.js).
2. Ajouter une base PostgreSQL (ex. Neon via le Marketplace Vercel) : `DATABASE_URL` et `DATABASE_URL_UNPOOLED` sont injectées automatiquement.
3. Renseigner `JWT_SECRET` et `MISTRAL_API_KEY` dans *Settings → Environment Variables*.
4. Déployer : le script `vercel-build` génère le client Prisma, applique les migrations (`prisma migrate deploy`) puis lance `next build`.
