# e-Doctorat

Application web pour la gestion du processus de doctorat (candidats / professeurs), basée sur le projet de cours Spring Boot.

- Backend : Spring Boot (Java 17, Maven, JPA/Hibernate, Spring Security)
- Frontend : React + Vite + Bootstrap
- Base de données : MySQL (`edoct`)

## Fonctionnalités intégrées

### Candidat
- Créer un compte (email / mot de passe)
- Se connecter (Basic Auth)
- Compléter les informations personnelles (profil + photo + CV)
- Gérer le parcours (bac + autres diplômes)
- Postuler à des sujets (maximum 3)
- Consulter les notifications (entretiens / résultats)

### Professeur
- S’authentifier via OAuth2 (Google, optionnel selon configuration)
- Proposer / modifier des sujets
- Voir les candidats ayant postulé à ses sujets
- Voir ses commissions, examiner et notifier (publication résultat)
- Voir ses inscriptions
- Voir les détails des candidats (ses candidats ou candidats des commissions où il est membre)
- Télécharger le PV par sujet (CSV)

## Structure du projet

- `src/main/java/ma/edoct/` : backend Spring Boot
  - `controller/` : API REST (`/api/auth`, `/api/candidat`, `/api/professeur`, upload)
  - `service/`, `repository/`, `model/`, `dto/`, `security/`, `config/`
- `frontend/` : application React (Vite)
- `docker-compose.yml` + `Dockerfile` + `frontend/Dockerfile` : exécution Docker
- `DOCKER.md` : guide Docker détaillé

## Lancement avec Docker (recommandé pour l’équipe)

Voir **[DOCKER.md](./DOCKER.md)**.

Résumé :
```bash
# 1) Copier les .sql du dump dans docker/mysql/init/
docker compose up --build
```

- Frontend : http://localhost:5173
- Backend : http://localhost:8081
- MySQL : localhost:3306 (`edoct` / `edoct`)

## Lancement en local (sans Docker)

### Prérequis
- Java 17
- Maven
- Node.js + npm
- MySQL (base `edoct`)

### 1) Base de données
Configurer MySQL puis vérifier `src/main/resources/application.properties` :

- URL : `jdbc:mysql://localhost:3306/edoct...`
- user : `edoct`
- password : `edoct`

> Les variables d’environnement Spring (`SPRING_DATASOURCE_URL`, etc.) peuvent aussi être utilisées.

### 2) Backend
```bash
mvn spring-boot:run
```

Par défaut le backend écoute sur `8080`. Si le port est occupé :
```bash
mvn spring-boot:run -Dspring-boot.run.arguments="--server.port=8081"
```

### 3) Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend : http://localhost:5173

> En dev, Vite proxy les appels `/api`, `/uploads`, `/oauth2` vers `http://localhost:8081` (voir `frontend/vite.config.js`). Adapte le port si nécessaire.

## Endpoints principaux (API)

### Auth
- `POST /api/auth/register` : inscription candidat
- `GET /api/auth/me` : utilisateur connecté

### Candidat (`/api/candidat`)
- `GET/PUT /me` : profil
- `GET/POST/DELETE /diplomes` : parcours
- `GET /sujets` : sujets publiés
- `GET/POST/DELETE /postulations` : candidatures (max 3)
- `GET /notifications` : notifications

### Professeur (`/api/professeur`)
- `GET/POST/PUT /sujets` : sujets
- `GET /candidats` : candidats de ses sujets
- `GET /commissions` / `GET /commissions/{id}/examens`
- `PUT /examens/{id}` : examiner / notifier
- `GET /inscriptions`
- `GET /candidats/{id}` : détail candidat (accès contrôlé)
- `GET /sujets/{id}/pv` : téléchargement PV (CSV)

### Upload
- `POST /api/upload` : upload photo/CV (retourne un chemin `/uploads/...`)

## Sécurité

- Spring Security activé
- Candidat : authentification par compte (email/mot de passe) via HTTP Basic
- Professeur : OAuth2 Google (si configuré)
- Rôles/groupes basés sur `auth_group` (`ROLE_*`)

### Configuration OAuth2 Google (optionnel)
Dans `application.properties` (ou variables d’environnement) :
```properties
spring.security.oauth2.client.registration.google.client-id=...
spring.security.oauth2.client.registration.google.client-secret=...
spring.security.oauth2.client.registration.google.scope=openid,profile,email
```

## Notes

- Le projet conserve les entités/tables du schéma e-Doctorat (23 entités).
- Le PV sujet est généré en **CSV** (simple à télécharger/ouvrir).
- Les fichiers uploadés sont stockés dans `uploads/` (ignoré par Git).
- Ne pas committer de secrets OAuth2 réels.
