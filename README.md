# Safar Community (`safar.oussamma.tn`)

Site vitrine et back-office d’administration pour l’association **Safar Community** — Le Plessis-Robinson (Hauts-de-Seine, créée en octobre 2025, RNA `W921011666`).

## Fonctionnalités
- **Vitrine publique** : présentation de l’association (arts vivants, culture et bien-être), théâtre amateur, coaching théâtral, expression créative et échanges interculturels, informations pratiques et lien HelloAsso.
- **Back-office (`/admin`)** :
  - Authentification sécurisée via l’écosystème `oussamma.tn` (ou `ADMIN_PASSWORD` local).
  - Configuration en direct du **lien d’inscription principal**, du texte du bouton, de l’ouverture/fermeture des inscriptions et du message associé.
  - Gestion des ateliers et événements (avec lien d’inscription spécifique optionnel par atelier).

## Développement local
```bash
# Frontend
cd frontend && npm install && npm run build

# Backend (port 8108)
cd ../backend && npm install && ADMIN_PASSWORD=devpass npm start
```
