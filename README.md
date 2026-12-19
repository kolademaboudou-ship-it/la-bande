# La Bande

Le site vidéo de la bande. On y retrouve nos vidéos classées par événement, avec un lien pour rejoindre le groupe WhatsApp.

## Lancer le site en local

```bash
npm install
npm run dev
```

Le site tourne sur [http://localhost:3000](http://localhost:3000).

## Ajouter une vidéo par lien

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

## Ajouter une vidéo en fichier

1. Compresse la vidéo (GitHub refuse les fichiers de plus de 100 Mo, et chaque lecture consomme la bande passante de Vercel) :

```bash
ffmpeg -i entree.mp4 -vf "scale=-2:1280" -c:v libx264 -crf 28 -preset veryfast -c:a aac -b:a 96k -movflags +faststart sortie.mp4
```

2. Mets le fichier dans `public/videos/`.
3. Ajoute l'objet dans le fichier de l'événement avec `src: "/videos/nom.mp4"`.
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

## Déployer sur Vercel

Pousse le projet sur GitHub, puis importe le dépôt dans Vercel (framework : Next.js). Aucune variable d'environnement n'est nécessaire. Chaque `git push` reconstruit et met en ligne le site.
