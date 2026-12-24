# DESIGN.md — ENSET FASHION DAYS · TOME 1

**Thème :** COSMOGONIE NOIR — « L’Afrique n’est pas un costume »  
**Scope Phase 1 :** Design & Frontend uniquement (vitrine, parcours billetterie, vue billet QR et UI contrôleur avec données de démonstration réalistes ; aucun backend ni paiement FedaPay réel dans cette phase ; les pages *Créateurs* et *Espace organisateur / admin* ont été retirées du périmètre).

---

## 1. Direction artistique & références locales

Direction **éditoriale mode contemporaine** (inspirée de l’univers mode africain et des motifs géométriques de Lagos Fashion Week, de la sobriété éditoriale grège/noir de Hikaari Event, de la structure fiche-billet de Hikaari/Shotgun, de la métaphore ticket découpé de Ticketché, et de l’achat direct de Tchatchanga Party, tout en corrigeant leurs défauts d’accessibilité, de modales intrusives et de hauteur de Hero).

- **Ce qu’on vise :** Luxe sobre, culturel, lisible sur mobile béninois, centré sur la matière textile et la photographie (`assets-source/hero-cosmogonie-couleur.jpg` et `hero-cosmogonie-nb.jpg`), sans aucune popup bloquante à l’arrivée.
- **Ce qu’on interdit :** Dégradés néon ou violet/bleu, modales/bandeaux géants à l’ouverture (Tikerama/Shotgun), header sur 2 lignes ou mélange burger+liens desktop (Lagos Fashion Week), texte blanc posé directement sur un fond clair/motif sans contraste >= 4.5:1, bandes noires vides dans les cadres d’affiche (Hikaari), cartes imbriquées dans d’autres cartes, mots isolés d’une autre couleur dans un `<h1>`, étiquettes ALL-CAPS espacées génériques, polices cartoon, fausses statistiques ou faux avis inventés.

---

## 2. Tokens de couleur (Palette du cahier des charges)

Palette issue strictement du cahier des charges (**noir, blanc, marron, vert et grège**), déclarée dans `:root` :

```css
:root {
  /* Surfaces */
  --bg-obsidian: #0d0b0a;      /* Fond sombre éditorial (Hero, Fashion Night, Footer) */
  --bg-charcoal: #181412;      /* Surface sombre secondaire / cartes sombres */
  --bg-greige: #ebe3d6;        /* Grège chaud (sections éditoriales alternées) */
  --bg-ivory: #f7f3ec;         /* Ivoire clair (lisibilité longue, formulaires) */
  --bg-white: #ffffff;         /* Blanc pur (ticket imprimable / surfaces nettes) */

  /* Encres (contraste >= 4.5:1 vérifié) */
  --ink-light: #f7f3ec;        /* Texte principal sur fond sombre */
  --ink-light-muted: #c8bfb2;  /* Texte secondaire sur fond sombre */
  --ink-dark: #161210;         /* Texte principal sur fond clair */
  --ink-dark-muted: #574e47;   /* Texte secondaire sur fond clair */

  /* Accents métier */
  --accent-earth: #6e3f24;     /* Marron terre / cuir (détails, accents éditoriaux) */
  --accent-forest: #1e4d3a;    /* Vert profond (CTA primaire sur clair, état valide) */
  --accent-forest-hover: #163b2c;
  --accent-gold-sand: #d4b483; /* Sable doré (CTA primaire sur sombre, VIP subtil) */

  /* États */
  --state-valid: #1e6b48;
  --state-warn: #9a5b13;
  --state-error: #a62626;

  /* Bordures */
  --line-dark: rgba(247, 243, 236, 0.14);
  --line-light: rgba(22, 18, 16, 0.14);
}
```

---

## 3. Typographie & règles strictes

- **Titres (Display / H1–H2) :** Serif éditoriale contrastée (ex. `Cormorant Garamond` ou `Playfair Display` chargée via `next/font/google`) — couleur unie, sans mot isolé d’une autre couleur.
- **Corps, UI & Prix (Body / UI) :** Sans-serif géométrique ou humaniste très lisible (ex. `Plus Jakarta Sans` ou `DM Sans`).
- **Tailles & mesures :**
  - Corps >= `1rem` (`16px`), `line-height: 1.55` (sans unité), longueur de ligne max `65ch–75ch`.
  - **Inputs `<input>` / `<select>` : `font-size: 16px` minimum sur mobile** (évite le zoom forcé iOS Safari détecté sur Tchatchanga et Ticketché).
  - **Prix, quantités et compte à rebours :** `font-variant-numeric: tabular-nums`.
  - **Poids :** >= `400` sous `18px`.

---

## 4. Architecture des écrans & disposition (Phase Design)

### A. Navigation (Header)
- `header` compact (`64px–72px`), **Skip link** *« Aller au contenu »* en premier élément focusable.
- Logo/titre **ENSET FASHION DAYS**, 3 liens (*À propos, Programme, Galerie*) + **1 seul bouton CTA primaire** (*Acheter un ticket*), menu tiroir accessible au clavier sur mobile.

### B. Page d’accueil (`/`) — Mobile-first
1. **Hero (100 % visible à `1280×800` et `390×844` sans scroller)** :
   - Grille asymétrique (texte à gauche, portrait `hero-cosmogonie-couleur.jpg` à droite ; empilé proprement sur mobile).
   - Titre `ENSET FASHION DAYS · TOME 1`, sous-titre **COSMOGONIE NOIR — « L’Afrique n’est pas un costume »**, dates **26 & 27 février 2027 · Lokossa**, et 2 actions max (*Acheter un ticket* + *Découvrir le programme*).
2. **À propos (COSMOGONIE NOIR)** : Manifeste éditorial court sur fond grège (`#ebe3d6`) + compte à rebours sobre (optionnel).
3. **Programme (26 & 27 février 2027)** : Structure en 2 temps clairs :
   - *26 février* : Exposition (ENSET Lokossa) & Défilé de mode (Maison des Jeunes d’Agnivedji).
   - *27 février* : Fashion Night (Maison des Jeunes d’Agnivedji) · Dress code : tenue traditionnelle.
4. **Galerie** : Grille responsive (préparatifs, créations, coulisses) sur fond grège (`#ebe3d6`) avec visionneuse accessible au clavier (`Escape`, focus piégé).
5. **Billetterie intégrée (`#billetterie` et `/billetterie`)** :
   - Sélecteur clair entre **Pass Standard (2 000 FCFA)** et **Pass VIP (5 000 FCFA)** avec boutons `-` / `+` (`>= 44×44px`) et badge « Choisi » — **ne pas afficher de liste d’avantages VIP pour le moment**, uniquement la mention commune : *Valable pour le Défilé (26 fév.) et la Fashion Night (27 fév.)*.
   - Coordonnées (Prénom, Nom, Téléphone, E-mail facultatif/recommandé) + récapitulatif transparent du total (`tabular-nums`) + note Mobile Money (MTN MoMo, Moov Money, Celtiis Cash).
   - Liens d’assistance clairs sous le formulaire : **« Retrouver mon ticket »** (accès à `/ticket/retrouver` ou recherche par référence/téléphone) et **« Créer mon badge "J’y serai" »** (affiche WhatsApp sans QR code).
6. **Infos pratiques & Footer** : Lieux, accès, contact `+229 01 52 51 54 56`, lien WhatsApp support (`wa.me/229...` à configurer avec le numéro officiel), mentions légales & confidentialité.

### C. Vues complémentaires (UI complète avec états simulés)
- **`/ticket/[code]` (Aperçu du billet électronique)** : Design inspiré d’un vrai ticket physique (encoches latérales + ligne pointillée), QR Code central, nom du participant, catégorie (Standard/VIP), mention *Valable 26 & 27 février 2027*, badges d’état **Jour 1 (Défilé)** et **Jour 2 (Fashion Night)**, bouton *Télécharger le ticket*.
- **`/controle` (Interface agent de contrôle mobile)** : Sélecteur de session (*Jour 1 — Défilé* vs *Jour 2 — Fashion Night*), zone de scan caméra + saisie manuelle de code, et 3 écrans d’état distincts (icône + texte + couleur, jamais couleur seule) : **Valide**, **Déjà utilisé**, **Invalide**.

---

## 5. Exigences techniques CSS & Accessibilité obligatoires
- `overflow-x: clip` sur `html` et `body` (jamais `100vw`).
- `scroll-padding-block-start` égal à la hauteur du header sticky.
- Images dans des grilles avec `minmax(0, 1fr)` ; `min-width: 0` sur enfants flex contenant du texte ; `flex-shrink: 0` sur icônes/avatars.
- `:focus-visible` net sur tous les éléments interactifs (contraste >= 3:1).
- `@media (hover: hover)` autour des effets `:hover`.
- `@media (prefers-reduced-motion: reduce)` coupant les animations de déplacement.
- Cibles tactiles >= `44×44px` sur mobile.
- Tous les boutons icônes et liens sans texte visible ont un `aria-label` explicite (0 contrôle vide).
- Les cadres photos/affiches utilisent `aspect-ratio` + `object-fit: cover` adapté au format réel (aucune bande noire vide).
- Sur desktop (`>= 1024px`), la navigation tient strictement sur **1 seule ligne** et le bouton menu mobile est masqué.
- Tous les formulaires avec `<label for>` explicite, `autocomplete`, `inputmode`, `method="post"` ou gestion propre sans fuite d’URL en `GET`.
