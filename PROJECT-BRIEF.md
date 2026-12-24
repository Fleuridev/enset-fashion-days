# ENSET FASHION DAYS – TOME 1

**Thème :** COSMOGONIE NOIR — « L’Afrique n’est pas un costume »  
**Organisateur :** Filière MM-V, ENSET Lokossa  
**Dates officielles :** 26 et 27 février 2027  
**Contact affiché :** +229 01 52 51 54 56

## Activités et lieux
- **26 février 2027 :** Exposition (ENSET Lokossa) & Défilé de mode (Maison des Jeunes d’Agnivedji)
- **27 février 2027 :** Fashion Night (Maison des Jeunes d’Agnivedji) — Dress code : tenue traditionnelle

## Billetterie
Un seul billet donne accès aux **deux journées** (Défilé + Fashion Night) :
- **Pass Standard :** 2 000 FCFA
- **Pass VIP :** 5 000 FCFA *(avantages spécifiques non affichés publiquement pour le moment)*

## Identité visuelle
Palette : Noir, Blanc, Marron, Vert, Grège.  
Visuels sources placés dans `assets-source/` et cahier des charges dans `docs/`.

## Architecture cible prévue
- **Application :** Next.js (TypeScript) — vitrine, billetterie, espace ticket, scanner QR 2 jours *(pages Créateurs et Espace organisateur / admin retirées du périmètre)*
- **Base de données :** PostgreSQL + Prisma
- **Paiement :** FedaPay (MTN MoMo, Moov Money, Celtiis Cash) avec validation serveur par Webhook
- **Environnement vérifié localement :** Node.js v24.19.0 / npm 11.6.2 / Git 2.55.0
