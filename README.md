# PharmaManager – version hébergée (GitHub Pages + Firebase)

Application privée pour l'équipe de l'officine. Le site est statique (GitHub Pages) ; les données et les connexions sont gérées par Firebase (Firestore + Authentication).
Sécurité : seules les adresses e-mail listées dans `firestore.rules` peuvent lire ou écrire les données, même si quelqu'un connaît l'adresse du site.

> Rappel : cette application n'est pas certifiée HDS. N'y saisissez pas de données de santé nominatives de patients.

## 1. Créer le projet Firebase (10 min, gratuit)
1. Allez sur https://console.firebase.google.com, **Ajouter un projet** (nom : `pharmamanager`, Analytics inutile).
2. **Authentication** > Commencer > mode **E-mail/Mot de passe** > Activer.
3. Onglet **Users** > **Ajouter un utilisateur** : créez un compte par collaborateur (e-mail + mot de passe provisoire). Chacun pourra utiliser « Mot de passe oublié ? ».
4. **Firestore Database** > Créer une base > région `eur3 (europe)` ou `europe-west9 (Paris)` > mode production.
5. Onglet **Règles** : collez le contenu de `firestore.rules`, remplacez les adresses par celles de vos collaborateurs, puis **Publier**.
6. **Paramètres du projet** (engrenage) > Vos applications > icône web `</>` > enregistrez l'app, copiez l'objet `firebaseConfig`.

## 2. Renseigner `firebase-config.js`
Collez `apiKey`, `authDomain`, `projectId`, `appId`, et indiquez dans `admins` les adresses du titulaire et de l'adjoint (elles créent les profils de l'équipe et voient « Accès administrateur »).

## 3. Publier sur GitHub
1. Créez un dépôt (ex. `pharmamanager`) et envoyez-y tous les fichiers de ce dossier.
2. **Settings > Pages** > Source : branche `main`, dossier `/ (root)`.
3. Adresse du site : `https://<votre-compte>.github.io/pharmamanager/`.
   - Dépôt **privé** : GitHub Pages demande un abonnement payant (Pro/Team). Sinon, un dépôt public convient : le code ne contient aucune donnée, l'accès est protégé par la connexion et les règles.
   - Alternative gratuite : **Firebase Hosting** (`firebase deploy`) sur le même projet.
4. Firebase > Authentication > Paramètres > **Domaines autorisés** : ajoutez `<votre-compte>.github.io`.

## 4. Premier lancement
Connectez-vous avec l'adresse d'un administrateur : l'écran « Première utilisation » permet de créer le profil du titulaire (code PIN), puis le reste de l'équipe. Les modèles de tâches (mensuelles, trimestrielles, quotidiennes) et les appareils de température sont créés automatiquement.

Les données de l'application actuelle (dans Claude) ne sont pas migrées : elles servaient de démonstration. Utilisez « Paramètres > Sauvegarde » pour exporter ce que vous souhaitez conserver.
