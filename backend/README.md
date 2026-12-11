# Hidjra Voyages · back-end

Spring Boot 3.5 · Java 17 · Gradle · PostgreSQL (H2 en local) · Flyway · JWT.

## Lancer en local

```bash
cd backend
./gradlew bootRun          # http://localhost:8960, base H2 dans ~/hidjra-voyages/
```

Puis, à la racine : `npm start` → site sur http://localhost:4960, administration sur http://localhost:4960/admin.

Premier compte : `admin@hidjravoyages.com` / `Hidjra2027!`, à changer dans **Comptes → Mon mot de passe**.

## Production (PostgreSQL)

```bash
./gradlew bootJar
java -jar build/libs/hidjra-backend.jar
```

Variables d'environnement :

| Variable | Rôle | Défaut |
|---|---|---|
| `DB_URL`, `DB_UTILISATEUR`, `DB_MOT_DE_PASSE` | Base PostgreSQL | `jdbc:postgresql://localhost:5432/hidjra`, `hidjra`, `hidjra` |
| `PORT` | Port HTTP | `8960` |
| `JWT_SECRET` | Clé de signature (64 caractères aléatoires) | **à changer** |
| `ADMIN_EMAIL`, `ADMIN_MOT_DE_PASSE` | Premier compte, créé si la base n'en a aucun | voir plus haut |
| `CORS_ORIGINES` | Adresses du site autorisées | localhost:4960, hidjravoyages.com |
| `URL_PUBLIQUE` | Adresse publique de l'API (liens des images envoyées) | `http://localhost:8960` |
| `STOCKAGE_DOSSIER` | Dossier des images envoyées | `~/hidjra-voyages/fichiers` |
| `MAIL_HOTE`, `MAIL_PORT`, `MAIL_UTILISATEUR`, `MAIL_MOT_DE_PASSE`, `MAIL_EXPEDITEUR` | Serveur d'e-mails (vide : aucun e-mail) | vide |
| `DEMANDES_LIMITE_PAR_HEURE` | Demandes acceptées par adresse IP et par heure | `12` |

Le site appelle l'API sur le même domaine (`/ws/**` et `/fichiers/**` renvoyés vers ce serveur
par le serveur web) ; sinon, mettre l'adresse de l'API dans `src/environments/environment.ts`.

## Ce qui est paramétrable (menu Paramètres de l'administration)

- **Agence** : nom, numéro WhatsApp, téléphones, e-mail, adresse, horaires.
- **Hadj** : année, dates de départ et de retour (compte à rebours), ouverture des préinscriptions, documents, vaccins.
- **Oumra** : textes des saisons, ouverture des inscriptions, documents, vaccins.
- **Billetterie** : ouverture des réservations.
- **Compte séquestre** : banque, titulaire, RIB.
- **Réseaux sociaux** et lien « Suivre mon dossier ».
- **Notifications** : adresses qui reçoivent chaque demande, accusé de réception au demandeur.

S'y ajoutent les **formules** (prix « à partir de » facultatif), les **actualités** et les **galeries**, chacune avec ses écrans.

## API

| Méthode | Adresse | Accès |
|---|---|---|
| GET | `/ws/public/site` | public : réglages, formules, actualités, galeries |
| POST | `/ws/public/demandes` | public : dépôt d'un formulaire |
| POST | `/ws/securite/connexion` | public : renvoie le jeton |
| GET/PUT/DELETE | `/ws/admin/**` | administrateur connecté |

Test de bout en bout : `./gradlew test`.
