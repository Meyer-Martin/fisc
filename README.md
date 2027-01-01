# FISC, des serveurs Nextcloud à la demande

**FISC** (*Files Infrastructure Sharing Cloud*) est une application web qui crée un serveur de fichiers privé à chaque commande. L'utilisateur choisit un nom et une capacité, et Terraform crée chez Scaleway une machine avec Nextcloud préinstallé.

> **Projet de fin d'études**, réalisé en équipe de février à septembre 2023, puis repris et republié en janvier 2027.

## Essayer en deux minutes

Il faut seulement Docker. Le mode démo simule la création des serveurs : pas de compte Scaleway, aucun coût.

```bash
git clone https://github.com/Meyer-Martin/fisc.git
cd fisc
docker compose up --build
```

Ouvrez ensuite <http://localhost:8080> et créez un compte. Pour voir l'administration, connectez-vous avec `admin@example.org` et `administrateur-demo`, un compte créé pour la démo locale.

Pour tout arrêter et effacer : `docker compose down -v`.

## Le problème

Une entreprise stocke ses fichiers sur un serveur local. Elle veut les partager, gérer les droits et les sécuriser, sans équipe dédiée à l'infrastructure. Installer un Nextcloud à la main demande de créer une machine, une adresse, des règles réseau et un disque. FISC réduit tout cela à un formulaire.

## Comment ça marche

```mermaid
flowchart LR
    U[Utilisateur] --> W[web<br>React, nginx]
    W -->|API REST| A[api<br>Express, TypeScript]
    A --> D[(MySQL<br>comptes et serveurs)]
    A -->|mode scaleway| T[terraform]
    T --> S[Scaleway<br>IP, instance Nextcloud,<br>security group]
    A -.->|mode démo| M[Simulation]
```

1. L'interface envoie le nom et la capacité.
2. L'API vérifie la demande, enregistre le serveur à l'état « création en cours » et répond tout de suite.
3. Terraform travaille en arrière-plan. Chaque serveur a son propre état Terraform, donc en supprimer un ne touche pas les autres.
4. L'interface relit la liste jusqu'à l'état « prêt » et affiche l'adresse IP.

| Dossier | Rôle | Technologies |
| --- | --- | --- |
| [`web/`](web) | Connexion, tableau de bord, compte, administration | React 18, Vite, RSuite, nginx |
| [`api/`](api) | Comptes, droits, inventaire, lancement de Terraform | Node.js, Express, TypeScript, Joi, JWT, MySQL |
| [`terraform/`](terraform) | Adresse IP, instance et règles réseau d'un serveur | Terraform, Scaleway |

## 2023, puis 2027

**Pourquoi cette republication ?** Le dépôt d'origine rangeait chaque composant dans une branche différente, ce qui le rendait difficile à lire et à lancer. Son historique contenait aussi des fichiers générés et des identifiants qui n'ont pas leur place dans un dépôt public. Ils ont été retirés de tout l'historique. Les commits de 2023, leurs dates et leurs auteurs sont conservés, avec des adresses e-mail anonymisées.

Le projet d'équipe tel qu'il était en 2023 reste consultable [à cette version](https://github.com/Meyer-Martin/fisc/tree/248ed38183d29c4366977e23b2733c1245d09518). Ce que la reprise a changé :

| En 2023 | Depuis la reprise |
| --- | --- |
| Quatre branches séparées | Un dépôt, une commande pour tout lancer |
| Le formulaire et l'API n'étaient plus compatibles | Parcours complet, de l'inscription à la suppression |
| Un état Terraform commun à tous les serveurs | Un état par serveur |
| Pas de suivi de la création | États affichés et adresse IP du serveur |
| Mots de passe en clair, routes des serveurs ouvertes | Mots de passe hachés (scrypt), droits vérifiés sur chaque route |
| Commande Terraform construite avec le texte saisi | Arguments passés sans shell, noms validés |
| Identifiants dans le code | Variables d'environnement uniquement |
| Create React App, dépendances de 2023 | Vite, dépendances à jour |
| Aucun test | Tests de l'API et vérification automatique à chaque changement |

**Ma part en 2023 :** surtout l'interface web, au sein de l'équipe.

## Créer de vrais serveurs

> Les serveurs créés sont **facturés** par Scaleway. Supprimez-les depuis l'interface quand vous avez fini.

Il faut un compte Scaleway, une clé d'API limitée à un projet et une image d'instance avec Nextcloud préinstallé. L'image utilisée en 2023 était privée et n'est pas fournie.

1. Copiez `.env.example` en `.env`.
2. Remplissez toutes les valeurs, avec `PROVISIONER=scaleway`.
3. Lancez `docker compose up --build`. Si vous avez déjà lancé la démo, faites d'abord `docker compose down -v`.

Le volume `terraform` contient les états. Sans lui, FISC ne peut plus supprimer les machines : sauvegardez-le avant tout `docker compose down -v`.

## Développer

```bash
# Interface, sur http://localhost:5173, avec une API locale sur le port 3000
cd web && npm ci && npm run dev

# Tests de l'API : il faut une base MySQL vide, initialisée avec api/db/init.sql
cd api && npm ci && DB_USER=... DB_PASSWORD=... npm test
```

Les tests lancent l'API en mode démo devant une vraie base. Ils couvrent les sessions, les droits, le cycle de vie d'un serveur et le refus des noms dangereux.

## État et limites

- **Vérifié :** le mode démo de bout en bout et la validité du code Terraform.
- **Non rejoué depuis la reprise :** la création réelle chez Scaleway.
- Les opérations tournent dans le processus de l'API. Un redémarrage les interrompt et le serveur passe en erreur. Une file de tâches serait l'étape suivante.
- L'état Terraform est sur un volume local. Un stockage distant chiffré serait nécessaire pour plusieurs instances de l'API.
- Il n'y a pas de HTTPS, de limite de tentatives de connexion ni de vérification des adresses e-mail. L'application n'écoute donc que sur la machine locale.
- La sauvegarde, la mise en cluster et la configuration par Ansible, prévues en 2023, n'ont pas été réalisées.
