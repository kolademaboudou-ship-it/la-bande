# La Bande : instructions pour l'agent

Tu construis le site vidéo d'une bande d'amis au Bénin. On y trouve une présentation de la bande et leurs vidéos fun, classées par **événement**, avec un bouton pour rejoindre leur **groupe WhatsApp**.

Ce dossier contient tout ce qu'il te faut :

| Dossier | Contenu |
|---|---|
| `maquettes/` | Les 6 écrans de la maquette (desktop et mobile), en HTML. Ouvre `maquettes/index.html` dans un navigateur. C'est **la référence visuelle**. |
| `captures/` | Une capture de chaque écran, en mode sombre et en mode clair. Elles ont été prises sans les polices web : pour la typographie exacte, fie-toi aux maquettes. |
| `exemple-donnees/` | Les données du site sous forme de tableaux TypeScript, au format attendu. |

Les maquettes utilisent un petit moteur maison (`mini-dc.js`) uniquement pour pouvoir s'ouvrir. **Ne le reprends pas.** Reprends le rendu, les couleurs, les textes, les espacements et les comportements, puis réécris tout proprement en composants React.

---

## 1. Règles de code (non négociables)

1. **Des composants partout.** Un composant fait une seule chose. Une carte vidéo, une puce de filtre, un bouton de thème : chacun est un composant. Une section de page est un composant qui assemble des composants plus petits.
2. **Aucun fichier ne dépasse 300 lignes**, fichiers de données compris. Si un fichier approche cette limite, découpe-le. Le script `scripts/check-lines.mjs` (à créer) fait échouer `npm run build` si un fichier de `src/` dépasse 300 lignes.
3. **Du code épuré** :
   - Pas de code mort, pas de `console.log`, pas de commentaires qui répètent le code.
   - Des noms clairs. Le code est en anglais, les textes affichés en français.
   - Pas de dépendance qu'on peut éviter en 10 lignes.
   - Pas d'abstraction « au cas où ». On écrit ce dont le site a besoin aujourd'hui.
   - TypeScript strict, sans `any`.
4. **Server Components par défaut.** `"use client"` uniquement là où il le faut : filtres, recherche, bouton de thème, lecteur vidéo et menu mobile.
5. **Accessibilité** : de vrais `<button>` et `<a>`, un `aria-label` sur les boutons qui n'ont qu'une icône, des zones cliquables d'au moins 44 px, un contraste d'au moins 4,5:1 dans les deux thèmes, et le respect de `prefers-reduced-motion` (le bandeau défilant s'arrête).
6. **Graphify** : si Graphify est installé, lance `/graphify .` au début du projet puis après chaque grosse étape. Utilise `graphify query "…"` pour comprendre le code au lieu de parcourir les fichiers un par un. Ajoute `graphify-out/` au `.gitignore`.

## 2. Stack

- **Next.js** (dernière version stable, App Router) en **export statique** (`output: "export"` dans `next.config.ts`). Il n'y a **aucun backend** et **aucun fichier de contenu à lire** : les données sont des tableaux d'objets dans le code.
- **TypeScript** et **Tailwind CSS** (dernière version stable).
- **next-themes** pour le thème clair/sombre.
- Les images restent de simples `<img>` (ou `next/image` avec `unoptimized: true`), car l'export statique n'a pas d'optimiseur d'images.
- Le déploiement se fait sur **Vercel** : on pousse sur GitHub et Vercel reconstruit le site tout seul.

## 3. Structure attendue

```
public/
  videos/                   # vidéos locales (.mp4)
  miniatures/               # miniatures (optionnel)
  membres/                  # photos des membres (optionnel)
scripts/check-lines.mjs
src/
  data/
    site.ts                 # nom, lien WhatsApp, liens TikTok/YouTube
    events.ts               # tableau des événements
    members.ts              # tableau des membres
    types.ts                # type Video
    videos/
      index.ts              # assemble et trie toutes les vidéos
      vodun-days.ts         # un fichier par événement
      ...
  app/
    layout.tsx              # polices, ThemeProvider, header, footer, bouton WhatsApp
    page.tsx                # accueil
    videos/page.tsx         # toutes les vidéos + filtres
    videos/[slug]/page.tsx  # page d'une vidéo (generateStaticParams)
    not-found.tsx
  components/
    layout/                 # Header, MobileMenu, Footer, WhatsAppFab, WhatsAppBar
    home/                   # Hero, Ticker, EventsGrid, LatestVideos, Crew, FeaturedVideo, WhatsAppSection
    videos/                 # VideoCard, VideoGrid, Filters, FilterChip, SearchBox, EmptyState
    video/                  # VideoPlayer, VideoMeta, PeopleList, ShareButton, RelatedVideos
    ui/                     # Button, Pill, ThemeToggle, Icon
  lib/
    source.ts               # reconnaît YouTube, TikTok ou fichier local
    filters.ts              # filtrage par événement, personne et recherche
    queries.ts              # getVideo, getEvent, videosByEvent, related…
  styles/globals.css        # variables de thème
```

Ce découpage est indicatif. La règle des 300 lignes et « un composant = une chose » priment.

## 4. Les données : des tableaux d'objets dans `src/data/`

Copie `exemple-donnees/` dans `src/data/`. Le principe :

**`events.ts`** est un tableau `as const`. Le type `EventSlug` en est déduit, donc une faute de frappe dans le champ `event` d'une vidéo est une **erreur TypeScript**.
```ts
export const events = [
  { slug: "vodun-days", name: "Vodun Days", kind: "evenement", color: "#FFB23F" },
  // …
] as const;
export type EventSlug = (typeof events)[number]["slug"];
```
Les événements de départ sont **Vodun Days, Weloveya, Chill & Groove, Eat & Drink et Cotonou Barbecue** (`kind: "evenement"`, les grosses soirées), plus **Chill du week-end et Moments détente** (`kind: "entre-nous"`). D'autres seront ajoutés plus tard : il suffira d'ajouter une ligne, sans toucher au reste du code.

**`members.ts`** suit le même principe et donne le type `MemberSlug` (`slug`, `name`, `role`, `color`, et `photo` en option).

**Les vidéos** sont rangées **dans un fichier par événement** (`src/data/videos/vodun-days.ts`…), pour qu'aucun fichier ne dépasse 300 lignes. `videos/index.ts` les assemble et les trie de la plus récente à la plus ancienne. Si un fichier d'événement devient trop long, découpe-le par année (`vodun-days-2026.ts`).
```ts
{
  slug: "il-jure-quil-maitrise-le-pas",       // URL : /videos/il-jure-quil-maitrise-le-pas
  title: "Il jure qu'il maîtrise le pas. Il ne le maîtrise pas.",
  src: "https://www.tiktok.com/@labande/video/7450000000000000000",
  event: "chill-du-week-end",                  // EventSlug
  date: "2026-12-14",
  people: ["koffi", "sena"],                   // MemberSlug[]
  duration: "0:42",                            // optionnel
  thumbnail: "/miniatures/pas.jpg",            // optionnel
  description: "…",                            // optionnel
  featured: true,                              // optionnel : vidéo culte de l'accueil (la plus récente)
}
```

**Contrôle au build** : une petite fonction vérifie que chaque `slug` de vidéo est unique et que chaque `src` est reconnu (section 5). En cas de problème, `npm run build` échoue avec un message clair en français qui donne le slug de la vidéo en cause.

## 5. Les trois sources de vidéo (`lib/source.ts`)

Le champ `src` accepte trois formes. La fonction renvoie `{ type, id | path }` :

- **Fichier local** : un chemin qui commence par `/videos/` (le fichier est dans `public/videos/`). Le lecteur est une balise `<video controls playsInline preload="none">`, avec `thumbnail` en `poster`. Sans miniature, on affiche la tuile de la couleur de l'événement.
- **YouTube** : accepte `youtube.com/watch?v=ID`, `youtu.be/ID`, `youtube.com/shorts/ID` et `youtube.com/embed/ID`. Le lecteur est `https://www.youtube-nocookie.com/embed/ID` et la miniature par défaut `https://i.ytimg.com/vi/ID/hqdefault.jpg`.
- **TikTok** : accepte `tiktok.com/@compte/video/ID`. Le lecteur officiel est `https://www.tiktok.com/player/v1/ID` (iframe, format vertical). Les liens courts `vm.tiktok.com` ne contiennent pas l'identifiant : le build les refuse et demande le lien complet. TikTok ne fournit pas de miniature stable : on utilise `thumbnail` si elle est donnée, sinon la tuile de couleur.

Le badge des cartes affiche « TikTok », « YouTube » ou « Vidéo » (pour un fichier local).

Le lecteur (`VideoPlayer`) est une **façade** : il affiche la miniature et un bouton lecture, et ne charge l'iframe ou la vidéo qu'au clic. Le site reste ainsi rapide, même avec beaucoup de vidéos. Il garde un ratio 9:16 pour TikTok, les Shorts et les fichiers verticaux, et 16:9 pour les autres vidéos YouTube.

**Pour les fichiers locaux**, écris dans le README ces deux limites : GitHub refuse les fichiers de plus de 100 Mo, et chaque lecture consomme la bande passante de Vercel. Conseille de compresser avant d'ajouter, par exemple :
`ffmpeg -i entree.mp4 -vf "scale=-2:1280" -c:v libx264 -crf 28 -preset veryfast -c:a aac -b:a 96k -movflags +faststart sortie.mp4`

## 6. Pages et comportements (voir `maquettes/` et `captures/`)

- **Header** : logo, « Les événements », « Les vidéos », le bouton de thème, et « Rejoindre le groupe » (vert WhatsApp). Sur mobile : logo, bouton de thème et menu burger.
- **Accueil** : grand titre « On chill. On danse. On filme tout. », pastille du nombre de vidéos, bandeau défilant avec les noms des événements, **grille des événements** (couleur, type, nombre de vidéos ; un clic ouvre `/videos?evenement=slug`), 4 dernières vidéos, la bande (un clic ouvre `/videos?avec=slug`), la vidéo culte, la section WhatsApp avec ses bulles de discussion, puis le footer.
- **Toutes les vidéos** (`/videos`) : une recherche (titre, événement, prénoms), une ligne de puces « Événements » (Tout et les événements `evenement`), une ligne « Entre nous » (les `entre-nous`) et une ligne « Avec » (les membres). Les filtres se combinent et sont **reflétés dans l'URL** (`?evenement=&avec=&q=`), pour qu'on puisse partager un lien filtré : utilise `useSearchParams` dans un `<Suspense>`. Le titre devient le nom de l'événement choisi. Affiche le nombre de résultats, et un état vide « Rien trouvé. » avec un bouton « Tout réafficher ». Sur mobile, toutes les puces tiennent sur une seule ligne qu'on fait défiler.
- **Page d'une vidéo** (`/videos/[slug]`) : lecteur, puce de l'événement, date et durée, titre, description, « Dans la vidéo » (membres cliquables), « Voir sur YouTube/TikTok » (absent pour un fichier local), « Copier le lien » (Clipboard API, qui affiche « Lien copié ! »), l'encart WhatsApp « Tu étais là ce soir-là ? » et 4 suggestions (le même événement d'abord). Ajoute les balises Open Graph (titre, miniature) pour de beaux aperçus quand on partage le lien sur WhatsApp.
- **WhatsApp partout** : le lien vient de `src/data/site.ts`. Sur desktop, un bouton rond flottant en bas à droite ; sur mobile, une barre verte collée en bas. Ajoute un espace en bas de page pour qu'elle ne cache rien.

## 7. Thème clair / sombre

- Par défaut, le site suit le système (`defaultTheme="system"`, `attribute="class"`). Le bouton soleil/lune bascule le thème, et next-themes mémorise le choix.
- Les couleurs sont des **variables CSS**, reliées à Tailwind dans `globals.css` (`@theme`). Reprends exactement ces valeurs :

| Variable | Sombre | Clair |
|---|---|---|
| `--bg` | `#0E0B14` | `#F7F4EF` |
| `--surface` | `#1A1424` | `#FFFFFF` |
| `--surface2` | `#2A2236` | `#EEE8F4` |
| `--line` | `#3A3047` | `#D6CDE0` |
| `--text` | `#F4F0FA` | `#17121F` |
| `--muted` | `#C9C1D6` | `#463E52` |
| `--faint` | `#A79DB6` | `#625A70` |
| `--hl` (texte accent) | `#C6FF3D` | `#3D6600` |
| `--pink` (texte rose) | `#FF4FA3` | `#C2186E` |
| `--wa` (texte vert) | `#25D366` | `#0F7A40` |

- Ces couleurs ne changent pas avec le thème : boutons citron `#C6FF3D`, boutons WhatsApp `#25D366`, bloc « vidéo culte » `#FF4FA3`. Le texte posé sur ces fonds est toujours `#0E0B14`. Les couleurs des événements ne changent pas non plus.
- Pas de flash au chargement : `suppressHydrationWarning` sur `<html>`, comme le recommande next-themes.

## 8. Typographie et style

- Titres : **Unbounded** (900, en majuscules, interlettrage serré). Texte courant : **Inter**. Charge-les avec `next/font/google`.
- Coins très arrondis (cartes de 22 à 36 px, boutons et puces en pilule), aucune ombre sauf sur les boutons flottants, aucun dégradé décoratif, aucun emoji. Les icônes sont des SVG à trait, comme dans la maquette.
- Animations légères : le bandeau défile, les cartes se soulèvent au survol. Tout s'arrête avec `prefers-reduced-motion`.

## 9. Méthode de travail

1. Ouvre les maquettes et les captures. Lance `/graphify .` si Graphify est disponible.
2. Crée le projet Next.js et copie `exemple-donnees/` dans `src/data/`.
3. Écris `lib/` (source, filtres, requêtes), puis les composants `ui/`, puis les pages une par une, en comparant chaque fois avec la maquette en desktop (1440 px) et en mobile (390 px), dans les deux thèmes.
4. Avant de dire que c'est fini, vérifie que `npm run lint` et `npm run build` passent sans erreur ni avertissement, que `scripts/check-lines.mjs` passe, que le site exporté (`out/`) s'ouvre, et que les filtres, la recherche, le thème, les trois types de lecteur, la copie de lien et les liens WhatsApp fonctionnent.
5. Écris un `README.md` court en français, destiné à la bande :
   - **Ajouter une vidéo par lien** : ajouter un objet dans le fichier de l'événement (`src/data/videos/<evenement>.ts`) avec le lien TikTok ou YouTube complet, puis `git push`.
   - **Ajouter une vidéo en fichier** : compresser la vidéo, la mettre dans `public/videos/`, ajouter l'objet avec `src: "/videos/nom.mp4"`, puis `git push`.
   - **Ajouter un événement** : une ligne dans `events.ts` et un nouveau fichier dans `src/data/videos/`, importé dans `index.ts`.
   - **Ajouter un membre** : une ligne dans `members.ts`, et sa photo dans `public/membres/`.
   - **Changer le lien WhatsApp** : `src/data/site.ts`.

## 10. Déploiement sur Vercel

Pousse le projet sur GitHub, puis importe le dépôt dans Vercel (framework : Next.js ; aucune variable d'environnement n'est nécessaire). Ensuite, chaque `git push` reconstruit et met en ligne le site.
