# Crypto Platform

Plateforme multi-support de trading crypto + Launchpad de meme coins.

## Plateformes

| Plateforme | Techno | Dossier | Statut |
|------------|--------|---------|--------|
| **Web** | Next.js 15 | `apps/web` | Opérationnel (simulation) |
| **iOS / iPad / Android** | Expo (React Native) | `apps/mobile` | Scaffold + marchés |
| **Windows / macOS** | Tauri 2 | `apps/desktop` | Config Tauri (shell web) |
| **API** | NestJS | `apps/api` | Backend complet |

## Modes d'exécution (obligatoire)

Le code distingue **toujours** :

1. **SIMULATION** — soldes locaux, aucun réseau blockchain réel  
2. **TESTNET** — prévu pour chaînes de test (Sepolia, Devnet…)  
3. **MAINNET** — argent réel — **bloqué** tant que :
   - `ENABLE_REAL_TRADING=false` (défaut)
   - conformité MiCA / KYC / AML / licences / audits non validés

Les dépôts et retraits réels sont également bloqués par feature flags.

## Fonctionnalités trading (web)

- Compte (inscription / connexion locale)
- Soldes et positions (simulation)
- Achat / vente
- Types d'ordres : MARKET, LIMIT, STOP_LOSS, TAKE_PROFIT
- Frais affichés et déduits
- Historique des ordres
- Mode d'exécution sélectionnable (Mainnet refusé)
- Launchpad meme coins (création + déploiement simulé testnet)

## Démarrage Web

```bash
cd apps/web
npm install
npm run dev
```

→ http://localhost:3000

## Démarrage Mobile (iOS / Android)

Prérequis : Node, Expo Go sur le téléphone (ou simulateur).

```bash
cd apps/mobile
npm install
npx expo start
```

Scanner le QR code avec Expo Go (Android) ou l’appareil photo (iOS).

## Démarrage Desktop (Windows / macOS)

1. Lancer le web : `cd apps/web && npm run dev`
2. Installer Rust + Tauri CLI si besoin
3. `cd apps/desktop && npm install && npx tauri dev`  
   (fenêtre native pointant sur http://localhost:3000)

## Backend API (optionnel pour la suite)

```bash
cd apps/api
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

→ http://localhost:3001/docs

## Smart contracts

```bash
cd contracts
# Foundry : forge build / forge test
```

## Sécurité

- Pas de clés privées exposées
- Pas d’argent réel sans Phase 5–7 (conformité)
- Audit log prévu côté API
- MFA prévu côté API

## Licence

Propriétaire — tous droits réservés.
