# 📚 GestionEcolePrimaire

Système complet de gestion administrative et pédagogique pour école primaire, développé avec **Laravel 11**, **Vue 3**, et **Inertia.js**.

## 🚀 Fonctionnalités Principales

### 🔐 Authentification & Sécurité
- 👤 **Connexion / Déconnexion**
- 🔐 **Gestion des Utilisateurs** : Administrateur, Enseignant, Parent.
- 🔐 **Protection des Routes** (Middleware `auth` et `role`).
- 🔐 **Rôles & Permissions** : Contrôle d'accès granulaire.

### 🏫 Gestion Académique
- 🏫 **Gestion des Classes** : Création, modification, suppression.
- 👨‍🎓 **Gestion des Niveaux** (Cycle I / Cycle II / Classe unique).
- 🗂️ **Classement Automatique** : Classement automatique des élèves lors de l'inscription.

### 👨‍🎓 Gestion des Élèves
- ➕ **Inscription des Élèves** :
  - Enregistrement complet avec photo.
  - **Attribution automatique** du numéro matricule (`M-${année}-${auto-increment}`).
  - **Classement automatique** dans la classe correspondante.
- 📝 **Modification / Suppression** des fiches élèves.
- 🖨️ **Impression du Registre Matricule** (Format A4 optimisé).
- 🔢 **Consultation individuelle** des élèves.

### 📋 Gestion des Absences
- 📅 **Appel Quotidien** : Interface intuitive pour marquer présence / absence / retard.
- 📋 **Historique des Absences** : Consultation des présences passées.
- 📝 **Justifications** : Ajout de motifs pour les absences.

### 👨‍🏫 Gestion des Enseignants
- ➕ **Ajout des Enseignants**.
- 📝 **Modification / Suppression** des fiches enseignants.
- 🗂️ **Attribution des Classes** : Association des enseignants à leurs classes.

### 📱 Gestion des Parents
- 👨‍👩‍👧‍👦 **Enregistrement des Parents/Tuteurs**.
- 🔗 **Liaison Élève-Parent**.

### 📊 Suivi Pédagogique
- 📝 **Évaluation** : Enregistrement des notes par matière et par trimestre.
- 📋 **Fiches de Synthèse** : Vue complète des résultats d'un élève.
- 📊 **Bulletins Scolaires** : Génération de bulletins avec moyennes et appréciation.
- 📊 **Tableaux de Bord** : Statistiques globales de l'école.

## 🛠️ Technologies Utilisées

### Backend
- **Laravel 11** : Framework PHP.
- **Eloquent ORM** : Accès base de données.
- **MySQL/MariaDB** : Base de données.

### Frontend
- **Vue 3** : Framework JavaScript.
- **Inertia.js** : Pont entre Laravel et Vue.
- **Tailwind CSS** : Framework CSS.

### Outils
- **Laravel Breeze** : Authentification et layout initial.

## 🚀 Démarrage Rapide

### Prérequis
- PHP >= 8.2
- Composer
- Node.js >= 16
- MySQL/MariaDB

### Installation

1. **Cloner le dépôt** (si applicable)

2. **Installer les dépendances PHP**
```bash
cd GestionEcolePrimaire
composer install
```

3. **Configurer l'environnement**
```bash
cp .env.example .env
```
Éditer le fichier `.env` avec vos informations de base de données :
```env
DB_CONNECTION=mysql
DB_HOST=[IP_ADDRESS]
DB_PORT=3306
DB_DATABASE=gestion_ecole
DB_USERNAME=root
DB_PASSWORD=
```

4. **Générer la clé de l'application**
```bash
php artisan key:generate
```

5. **Exécuter les migrations** (création des tables)
```bash
php artisan migrate
```

6. **Vérifier l'installation** (optionnel - pour générer les données initiales)
```bash
php artisan db:seed
```

7. **Démarrer le serveur de développement**
```bash
php artisan serve
```
Ou pour le développement frontend :
```bash
npm run dev
```

## 🔐 Identifiants par Défaut

Après `php artisan db:seed`, vous pouvez utiliser les identifiants suivants :

### Administrateur
- Email : [EMAIL_ADDRESS]`
- Mot de passe : `password`

### Enseignant
- Email : [EMAIL_ADDRESS]`
- Mot de passe : `password`

### Parent
- Email : [EMAIL_ADDRESS]`
- Mot de passe : `password`

## 📁 Structure du Projet

```
GestionEcolePrimaire/
├── app/
│   ├── Http/Controllers/Admin/      # Contrôleurs Admin (Niveaux, Classes, Élèves, Enseignants, Parents, Absences)
│   ├── Http/Controllers/Pedagogy/ # Contrôleurs Pédagogie (Évaluations, Bulletins)
│   ├── Http/Controllers/App/        # Contrôleurs Publics (Dashboard, Parents)
│   └── Http/Controllers/Auth/       # Contrôleurs d'authentification
├── database/
│   ├──migrations/                # Migrations de base de données
│   └──seeders/                     # Seeders (données initiales)
├── resources/
│   ├──js/
│   │   ├──Pages/                  # Pages Vue
│   │   │   ├──Admin/
│   │   │   ├──Pedagogy/
│   │   │   ├──App/
│   │   │   └──Auth/
│   │   ├──Layouts/                # Layouts (App, Authenticated)
│   │   ├──Components/             # Composants Vue réutilisables
│   │   └──app.js                  # Point d'entrée Inertia.js
│   ├──css/
│   │   └──app.css                 # Styles Tailwind CSS
├── routes/
│   ├──web.php                     # Routes principales
│   └──api.php                     # API (si applicable)
├── config/                         # Fichiers de configuration
└── public/                         # Fichiers accessibles publiquement
```

## 🎯 Bonnes Pratiques

### Sécurité
- Toujours utiliser les middlewares pour protéger les routes.
- Valider les données d'entrée avec les Form Requests.
- Utiliser les protections CSRF de Laravel.

### Performance
- Utiliser le `debounce` pour la recherche afin d'éviter les appels excessifs.
- Charger les relations Eloquent avec `with()` pour éviter le problème N+1.
- Utiliser la pagination pour les grandes listes.

### Accessibilité
- Ajouter des attributs `aria-label` aux boutons.
- Utiliser des balises sémantiques HTML.

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à soumettre une Pull Request.

## 📄 Licence

Ce projet est sous licence MIT (voir le fichier LICENSE).

---

**Propriété** : [Votre Nom/Organisation]
**Date de création** : 2024
**Version** : 1.0.0
