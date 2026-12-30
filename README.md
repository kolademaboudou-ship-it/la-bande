# La Bande

Le site vidéo de la bande. On y retrouve nos vidéos classées par événement, avec un lien pour rejoindre le groupe WhatsApp.

## Lancer le site en local

Sous Windows, double-clique sur `demarrer.cmd` dans le dossier parent `LA bande` (ou lance `.\demarrer.ps1`). Le script installe les dépendances si besoin, démarre le serveur et ouvre le navigateur. Avec `.\demarrer.ps1 -Build`, il fait le build de production et lance le site comme en ligne.

Pour que la page « Publier » fonctionne en local, copie `.env.example` en `.env.local` et remplis les valeurs (voir « Mise en place » plus bas). Sans ce fichier, le site s'affiche quand même, avec seulement les vidéos écrites dans le code.

À la main :

```bash
npm install
npm run dev
```

Le site tourne sur [http://localhost:3000](http://localhost:3000).

## Publier une vidéo depuis le site

1. Va sur la page **Publier** (en haut du site).
2. Tape le **code de la bande** (il est dans le groupe WhatsApp ; le site s'en souvient ensuite sur ton téléphone).
3. Envoie un fichier vidéo (MP4, MOV ou WebM) **ou** colle un lien TikTok/YouTube complet. Au-delà de 15 Mo, la vidéo est compressée dans ton navigateur avant l'envoi (720p, environ 20 Mo par minute) : garde la page ouverte. Le fichier envoyé ne peut pas dépasser 200 Mo.
4. Remplis le titre, l'événement, la date et les personnes, puis **Publier la vidéo**.

La vidéo apparaît tout de suite sur le site. La miniature et la durée sont calculées automatiquement à partir du fichier.

Tout est stocké dans Cloudflare R2 (bucket `la-bande-media`) : les fichiers dans `videos/` et `miniatures/`, et la liste des vidéos publiées dans `donnees/videos.json`.

Pour modifier ou retirer une vidéo publiée, va sur `/publier/gerer` avec le code de la bande. Supprimer une vidéo efface aussi son fichier et sa miniature dans R2.

Si une publication échoue, le site efface les fichiers déjà envoyés. S'il en reste (page fermée au mauvais moment, par exemple), utilise « Nettoyer le stockage » en bas de `/publier/gerer`. Les fichiers déposés à la main dans R2 et ceux de moins d'une heure ne sont jamais proposés.

## Comment les vues sont comptées

- Une vidéo gagne une vue quand on lance la lecture. Un événement gagne une vue quand on ouvre sa page ou qu'on lance une de ses vidéos.
- Chaque visiteur reçoit un numéro anonyme dans un cookie gardé un an : il ne compte qu'une fois par contenu. Un autre appareil, un autre navigateur ou des cookies effacés comptent comme un nouveau visiteur.
- Les vues sont rangées dans R2, dans `vues/` : une petite marque par visiteur et par contenu. Ne supprime pas ce dossier, les compteurs repartiraient de zéro.
- Les chiffres affichés se mettent à jour toutes les 5 minutes environ.

## Ajouter une vidéo par lien (dans le code)

1. Ouvre le fichier de l'événement dans `src/data/videos/` (par exemple `vodun-days.ts`).
2. Ajoute un objet avec le **lien TikTok ou YouTube complet** :

```ts
{
  slug: "mon-titre-en-url",
  title: "Mon titre",
  src: "https://www.tiktok.com/@labande/video/1234567890",
  event: "vodun-days",
  date: "2026-12-20",
  people: ["koffi", "sena"],
  duration: "0:42",
},
```

3. `git push` — Vercel reconstruit le site automatiquement.

> **Attention** : utilise toujours le lien complet TikTok (`tiktok.com/@.../video/ID`), pas un lien court (`vm.tiktok.com`).

## Ajouter une vidéo en fichier (dans le code)

Les fichiers vidéo et les miniatures sont hébergés sur Cloudflare R2 (bucket `la-bande-media`), pas dans le dépôt GitHub. L'adresse publique du bucket est dans le champ `mediaUrl` de `src/data/site.ts`.

1. Compresse la vidéo pour qu'elle se charge vite sur mobile :

```bash
ffmpeg -i entree.mp4 -vf "scale=-2:1280" -c:v libx264 -crf 28 -preset veryfast -c:a aac -b:a 96k -movflags +faststart sortie.mp4
```

2. Dans le tableau de bord Cloudflare (R2 → `la-bande-media`), dépose le fichier dans le dossier `videos/` (et sa miniature éventuelle dans `miniatures/`).
3. Ajoute l'objet dans le fichier de l'événement avec `src: "/videos/nom.mp4"` (et `thumbnail: "/miniatures/nom.jpg"`).
4. `git push`.

## Ajouter un événement

1. Ajoute une ligne dans `src/data/events.ts`.
2. Crée un nouveau fichier dans `src/data/videos/` (par exemple `nouvel-evenement.ts`).
3. Importe-le dans `src/data/videos/index.ts`.
4. `git push`.

## Ajouter un membre

1. Ajoute une ligne dans `src/data/members.ts`.
2. (Optionnel) Mets sa photo dans `public/membres/`.
3. `git push`.

## Changer le lien WhatsApp

Modifie le champ `whatsapp` dans `src/data/site.ts`.

## Mise en place (une seule fois)

1. **Cloudflare R2** : dans *R2 → Manage API tokens*, crée un jeton avec le droit **Object Read & Write** limité au bucket `la-bande-media`. Note l'Access Key ID et la Secret Access Key.
2. **CORS du bucket** : dans *R2 → la-bande-media → Settings → CORS Policy*, colle le contenu de `cloudflare/r2-cors.json` en remplaçant `ADRESSE-DU-SITE.vercel.app` par l'adresse du site.
3. **Variables d'environnement** : remplis-les dans `.env.local` (en local) et dans Vercel (*Settings → Environment Variables*). La liste est dans `.env.example`. Choisis un `PUBLISH_CODE` difficile à deviner ; pour le changer, modifie la variable dans Vercel puis redéploie.

Ne mets jamais ces clés dans le code ni dans un commit.

## Déployer sur Vercel

Pousse le projet sur GitHub, puis importe le dépôt dans Vercel (framework : Next.js). Ajoute les variables d'environnement de `.env.example`. Chaque `git push` reconstruit et met en ligne le site.
