# FKCapital — Passage en production

## 1. Stripe
1. Crée un compte sur https://stripe.com
2. Developers → API keys
3. Dans `apps/web/.env.local` :
```
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```
4. Webhook local : `stripe listen --forward-to localhost:3000/api/payments/webhook`

## 2. Base de données
1. Installe PostgreSQL
2. Crée une base `fkcapital`
3. Dans `apps/api/.env` :
```
DATABASE_URL=postgresql://user:password@localhost:5432/fkcapital
```
4. Puis :
```
cd apps/api
npx prisma db push
```

## 3. KYC (Sumsub ou Onfido)
1. Crée un compte Sumsub (https://sumsub.com) ou Onfido
2. Dans `apps/web/.env.local` :
```
NEXT_PUBLIC_KYC_PROVIDER=sumsub
SUMSUB_APP_TOKEN=...
SUMSUB_SECRET_KEY=...
```
   ou
```
NEXT_PUBLIC_KYC_PROVIDER=onfido
ONFIDO_API_TOKEN=...
```

## 4. Réglementation
- Demande d’autorisation AMF (ou équivalent selon le pays)
- Cette étape est externe à la plateforme

## 5. Mode LIVE
- Une fois les points 1–4 verts sur `/go-live`
- Le mode Production devient disponible dans Paramètres
