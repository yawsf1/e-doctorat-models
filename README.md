# E-Doctorat — backend (contenu du cours)

Projet Spring Boot **sans interface graphique** : couches `controller` → `service` → `repository`, DTO + mapper, 23 entités JPA et Spring Security.

Dépôt source : https://github.com/yawsf1/e-doctorat-models

## Ce qui est implémenté

- **Partie Candidat** (éléments non commentés du TP) :
  - candidater sur 3 sujets maximum, avec un chemin de document optionnel (`pathFile`) ;
  - modifier ses candidatures avant la date de fermeture.
- **Partie Professeur** (éléments non commentés du TP) :
  - proposer un sujet / thème de recherche ;
  - mettre à jour sa proposition ;
  - consulter les candidats à ses sujets.
- **23 entités** : les tables du schéma du professeur sont conservées.
- **Spring Security** : utilisateurs chargés depuis `auth_user`, groupes `auth_group` utilisés comme rôles, toutes les routes protégées sauf `/` et `/home`.

## Endpoints

| Méthode | URL | Description |
|---|---|---|
| GET | `/candidats?id=1` | candidat par `id` (`@RequestParam`) |
| GET | `/candidats/1` | candidat par `id` (`@PathVariable`) |
| POST | `/candidats/1/candidatures?pathFile=...` | corps `[1,2,3]` : candidater |
| PUT | `/candidats/1/candidatures?pathFile=...` | corps `[1,2,3]` : modifier avant fermeture |
| POST | `/professeurs/1/sujets` | proposer un sujet |
| PUT | `/professeurs/1/sujets/5` | mettre à jour un sujet |
| GET | `/professeurs/1/candidats` | candidats aux sujets du professeur |

## Quelques précisions simples

- **Java 17** est utilisé car c’est le JDK installé sur la machine.
- **HTTP Basic** remplace le formulaire de connexion du cours : pas de page HTML, on s’authentifie avec `curl -u`.
- Pas de nouvelle table `roles` : les groupes `auth_group` servent de rôles (ex. `ROLE_USER`).
- Le mot de passe est stocké avec BCrypt et le préfixe `{bcrypt}`.
- `@EnableMethodSecurity` remplace l’ancienne annotation `@EnableGlobalMethodSecurity`.
- Le délai des candidatures est lu dans `directeur_pole_calendrier` avec `pour = "candidature"`.
- Une option Hibernate garde les noms exacts des colonnes du professeur (ex. `villeDeNaissance`).

## Configuration locale

`application.properties` contient directement :

- URL : `jdbc:mysql://localhost:3306/edoct?useSSL=false&serverTimezone=Africa/Casablanca`
- utilisateur : `edoct`
- mot de passe : `edoct`

MySQL écoute sur le port **3306** (pas 3307). Les tables sont créées/mises à jour au démarrage avec `ddl-auto=update`.

Utilisateur API présent dans `auth_user` :

- username : `edoct`
- password : `edoct`
- groupe : `ROLE_USER`

Test rapide :

```bash
curl -u edoct:edoct http://localhost:8080/candidats?id=1
```

`/` et `/home` sont publics (`HomeController` retourne `OK`). Les autres routes renvoient `401` avec `WWW-Authenticate: Basic` sans authentification.

```bash
mvn -DskipTests package
mvn spring-boot:run
```
