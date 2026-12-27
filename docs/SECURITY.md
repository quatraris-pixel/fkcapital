# Sécurité — Crypto Platform

## Compte & inscription
- Validation mot de passe (majuscule, minuscule, chiffre/symbole)
- bcrypt côté API (coût 12)
- Anti brute-force local (5 échecs → pause 2 min)
- Rate limiting NestJS Throttler
- Email normalisé / sanitizé

## Sessions
- JWT courte durée + refresh token
- Logout efface les tokens

## Portefeuilles
- Clés privées JAMAIS renvoyées par l'API
- Pas de seed phrase dans le frontend
- Wallets custodial : encryptedKey côté serveur uniquement (champ non exposé)

## HTTP
- Helmet
- CORS limité
- Validation class-validator (whitelist)

## Trading réel
- ENABLE_REAL_TRADING / dépôts / retraits = false par défaut
- Mainnet bloqué sans conformité

## Outils gratuits recommandés (ops)
- Let's Encrypt (HTTPS)
- Cloudflare (WAF / DDoS gratuit)
- Have I Been Pwned (sensibilisation)
- dependabot / npm audit
- Prisma + Postgres (pas de secrets dans le git)
