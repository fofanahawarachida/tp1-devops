# TP 1 : Pipeline CI/CD de bout en bout

**Cours :** Devops et Aiops, EEMI M1
**Durée :** environ 1 heure
**Travail :** individuel (ou en binôme si le formateur l'autorise)

## Objectif

Construire une pipeline qui, à chaque modification du code, **construit**, **teste** et **empaquette dans une image Docker** une petite application Node.js, puis constater qu'un test cassé **bloque** la livraison.

## L'application

Une mini API en Node.js, sans dépendance externe :

| Route | Réponse |
|---|---|
| `GET /health` | `{"status":"ok"}` |
| `GET /add?a=2&b=3` | `{"result":5}` |

Structure du dépôt :

```
src/app.js          logique de l'application
src/server.js       serveur HTTP
test/app.test.js    tests automatiques
package.json        scripts npm (start, test)
```

## Prérequis

- Un compte GitHub
- Git installé
- Node.js 20 ou plus (`node -v`)
- Docker installé et démarré (`docker --version`)

## Étapes

### Étape 1. Récupérer le projet et le lancer en local

1. Créez un nouveau dépôt GitHub vide, nommé `tp1-devops`.
2. Copiez-y le contenu de ce dossier (ou utilisez le dépôt fourni par le formateur) et poussez-le sur la branche `main`.
3. Clonez le dépôt sur votre poste, puis lancez :

```bash
npm test
npm start
```

4. Dans un autre terminal, vérifiez :

```bash
curl http://localhost:3000/health
curl "http://localhost:3000/add?a=2&b=3"
```

**Attendu :** 7 tests réussis, et les deux réponses JSON du tableau ci-dessus.

### Étape 2. Écrire le Dockerfile

Créez un fichier `Dockerfile` à la racine du projet. Il doit :

- partir de l'image `node:20-alpine` ;
- se placer dans le dossier `/app` ;
- copier `package.json` et `package-lock.json`, puis installer les dépendances de production avec `npm ci --omit=dev` ;
- copier le dossier `src` ;
- exposer le port `3000` ;
- lancer l'application avec `node src/server.js`.

Créez aussi un fichier `.dockerignore` pour ne pas copier `node_modules` et `.git` dans l'image.

Construisez puis lancez l'image :

```bash
docker build -t tp1-devops .
docker run --rm -p 3000:3000 tp1-devops
```

**Attendu :** `curl http://localhost:3000/health` répond `{"status":"ok"}` depuis le conteneur.

### Étape 3. Créer le workflow d'intégration continue

Créez le fichier `.github/workflows/ci.yml`. Il doit comporter deux jobs :

1. **test** : récupère le code, installe Node.js 20, exécute `npm ci` puis `npm test`.
2. **docker** : s'exécute seulement si `test` a réussi (`needs: test`), construit l'image Docker, et la **publie** sur le registre GitHub (`ghcr.io`) **uniquement** lors d'un push sur `main`.

Pistes : les actions `actions/checkout`, `actions/setup-node`, `docker/login-action` et `docker/build-push-action`. Pour publier, le job a besoin de la permission `packages: write` et du secret `GITHUB_TOKEN`. Le nom de l'image doit être en minuscules.

Poussez le fichier et ouvrez l'onglet **Actions** de votre dépôt.

**Attendu :** la pipeline s'exécute et les deux jobs sont verts.

### Étape 4. Casser un test volontairement

1. Créez une branche : `git checkout -b test-casse`
2. Modifiez volontairement un test (par exemple, attendez `6` au lieu de `5` dans le test de `add`).
3. Commitez, poussez et ouvrez une **pull request** vers `main`.
4. Observez l'onglet **Actions**.

**Attendu :** le job `test` échoue en rouge, le job `docker` n'est pas exécuté, et la pull request affiche un échec. La livraison est bloquée.

### Étape 5. Corriger et vérifier

1. Corrigez le test sur la même branche, commitez et poussez.
2. Vérifiez que la pipeline repasse **au vert**.
3. Fusionnez la pull request dans `main`.
4. Vérifiez que l'image apparaît dans l'onglet **Packages** de votre dépôt.

## Livrable

À remettre au formateur :

1. le **lien de votre dépôt GitHub** ;
2. une **capture d'écran de la pipeline verte** (onglet Actions) ;
3. une **capture de la pipeline rouge** de l'étape 4.

## Questions de réflexion (2 à 3 lignes chacune)

1. Pourquoi le job `docker` attend-il la réussite du job `test` ?
2. Pourquoi publie-t-on l'image seulement sur `main` ?
3. Que se passerait-il si on déployait sans pipeline, à la main ?

## Dépannage

| Problème | Piste |
|---|---|
| `docker: command not found` ou erreur de connexion à Docker | Docker n'est pas démarré. Lancez Docker Desktop. |
| Le port 3000 est déjà utilisé | Changez le port : `docker run -p 3001:3000 ...` |
| `npm ci` échoue | Vérifiez que `package-lock.json` est bien dans le dépôt. |
| Erreur de permission à la publication de l'image | Vérifiez `permissions: packages: write` dans le job `docker`. |
| Le nom de l'image est refusé | Le nom doit être en minuscules. |
