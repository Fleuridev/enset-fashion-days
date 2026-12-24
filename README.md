# ENSET FASHION DAYS · TOME 1 — Cosmogonie Noir

Site vitrine et billetterie (Phase 1 — Frontend & UI) pour l’événement **ENSET Fashion Days · Tome 1** (*« L’Afrique n’est pas un costume »*), organisé par la filière **MM-V de l’ENSET Lokossa** les **26 et 27 février 2027**.

## Aperçu des routes
- `/` : Vitrine officielle, programme 2 jours, galerie, tombola et billetterie
- `/tombola` : Participation Tombola (Standard 200 FCFA / Premium 500 FCFA)
- `/billetterie` : Accès direct au formulaire de réservation
- `/ticket/demo` : Aperçu du billet électronique QR Code (suivi Jour 1 / Jour 2)
- `/ticket/retrouver` : Recherche de billet par référence ou téléphone
- `/badge` : Générateur de badge « J’y serai » pour WhatsApp
- `/controle` : Interface mobile agent de contrôle (validation distincte Jour 1 / Jour 2)
- `/admin` : Tableau de bord organisateur (démonstration Phase 1)

## Développement local

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).
