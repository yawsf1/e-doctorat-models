# Lancer le projet avec Docker

## Prérequis (sur chaque PC)
- Docker Desktop (Windows/Mac) ou Docker Engine + Docker Compose (Linux)
- Git n'est pas obligatoire si vous partagez le dossier en zip

Vérifier :
```bash
docker --version
docker compose version
```

## 1) Récupérer le projet
Cloner/copier le dossier du projet, puis se placer dedans :
```bash
cd e-doctorat-models
```

## 2) (Important) Importer la base de données
Le projet utilise MySQL. Le `docker-compose.yml` monte automatiquement les fichiers SQL placés dans :

`docker/mysql/init/`

### Option A — vous avez le dump SQL/ZIP
1. Dézippez `Dump20230303.zip`
2. Copiez les fichiers `.sql` dans `docker/mysql/init/`
   Exemple :
   ```bash
   mkdir -p docker/mysql/init
   cp /chemin/vers/Dump20230303/*.sql docker/mysql/init/
   ```

> MySQL importe ces fichiers **seulement au premier démarrage** (quand le volume DB est vide).

### Option B — pas de dump
Le backend démarre avec `spring.jpa.hibernate.ddl-auto=update`, mais pour avoir les mêmes données que le projet, il faut de préférence importer le dump.

## 3) Démarrer l'application
Depuis la racine du projet :
```bash
docker compose up --build
```

Premier lancement : un peu plus long (téléchargement images Maven/Node/MySQL).

## 4) Accéder à l'application
- Frontend (UI) : http://localhost:5173
- Backend API : http://localhost:8081
- MySQL : localhost:3306 (user: `edoct`, password: `edoct`, db: `edoct`)

## 5) Comptes / test rapide
- Inscription candidat : http://localhost:5173/register
- Connexion candidat : http://localhost:5173/login
- Professeur (OAuth2 Google) : fonctionne seulement si les variables OAuth2 sont configurées (voir ci-dessous).

## 6) Arrêter
```bash
docker compose down
```

Pour arrêter **et supprimer la base** (réimport propre du dump) :
```bash
docker compose down -v
```

## 7) Configuration OAuth2 Google (optionnel, professeur)
Dans `docker-compose.yml`, décommentez et remplissez :
- `SPRING_SECURITY_OAUTH2_CLIENT_REGISTRATION_GOOGLE_CLIENT_ID`
- `SPRING_SECURITY_OAUTH2_CLIENT_REGISTRATION_GOOGLE_CLIENT_SECRET`
- `SPRING_SECURITY_OAUTH2_CLIENT_REGISTRATION_GOOGLE_SCOPE=openid,profile,email`

Puis relancez :
```bash
docker compose up --build
```

## Problèmes fréquents
- **Port déjà utilisé** (3306/5173/8081) : arrêter le service qui utilise le port, ou changer le port côté gauche dans `docker-compose.yml` (ex: `"8082:8080"`).
- **Le dump n'a pas été importé** : vous avez probablement déjà un volume DB. Faire `docker compose down -v` puis remettre les `.sql` dans `docker/mysql/init/` puis relancer.
- **Backend ne se connecte pas à MySQL au début** : attendre quelques secondes (MySQL démarre), Compose utilise un healthcheck.

## Structure Docker
- `Dockerfile` : build + run du backend Spring Boot
- `frontend/Dockerfile` : build React + Nginx
- `frontend/nginx.conf` : proxy `/api`, `/uploads`, `/oauth2` vers le backend
- `docker-compose.yml` : orchestration `db + backend + frontend`
